import { FALLBACK, RESUME, matchTopic, wantsLive, type Topic } from './content.js';
import type { Artifact, Conversation, Message, Source, StepIcon, ToolCall } from './types.js';
import { beacon, consent, visitorName } from './visitor.svelte.js';

const STREAM_MS = 22;
const THINK_MS = 30;
/** A live step spins at least this long, so it reads as a step and not a flicker. */
const STEP_MIN_MS = 700;
/** The beat between one live step ticking off and whatever comes next. */
const STEP_GAP_MS = 150;
const STORE_KEY = 'dzakypt:conversations';
/** Earlier turns sent along with a live question, for follow-ups like "and then?". */
const LIVE_HISTORY = 8;
/** General questions a visitor gets a day; the server holds the same number. */
const SEARCHES_PER_DAY = 4;
const SEARCHES_KEY = 'dzakypt:searches';

const today = () => new Date().toISOString().slice(0, 10);

/** How many general web searches this visitor has left today. */
function searchesLeft(): number {
	try {
		const saved = JSON.parse(localStorage.getItem(SEARCHES_KEY) ?? 'null') as { day?: string; left?: number } | null;
		if (saved?.day === today() && typeof saved.left === 'number') return saved.left;
	} catch {
		/* unreadable or blocked storage: a fresh day */
	}
	return SEARCHES_PER_DAY;
}

function saveSearchesLeft(left: number) {
	try {
		localStorage.setItem(SEARCHES_KEY, JSON.stringify({ day: today(), left }));
	} catch {
		/* private mode: the server's count still applies */
	}
}

/** One line of the /api/ask stream. */
type LiveEvent =
	| { type: 'step'; id: string; label: string; icon?: StepIcon; tool?: ToolCall }
	| { type: 'step_done'; id: string; sources?: Source[] }
	| { type: 'artifact'; artifact: Artifact }
	| { type: 'searches'; left: number }
	| { type: 'thought'; text: string }
	| { type: 'text'; text: string }
	| { type: 'done' }
	| { type: 'error'; code: 'rate_limited' | 'unavailable' | 'failed' };

function uid() {
	return Math.random().toString(36).slice(2, 10);
}

function titleFrom(text: string) {
	const clean = text.replace(/\s+/g, ' ').trim();
	return clean.length > 42 ? `${clean.slice(0, 42).trimEnd()}…` : clean || 'New chat';
}

function prefersReducedMotion() {
	return (
		typeof window !== 'undefined' &&
		window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
	);
}

class ChatStore {
	conversations = $state<Conversation[]>([]);
	activeId = $state<string | null>(null);
	status = $state<'idle' | 'streaming'>('idle');

	/**
	 * Current agent activity, announced politely as it changes so a screen
	 * reader user hears "Thinking", then each step, then the finished reply.
	 */
	activity = $state('');

	/**
	 * Set only when a response *completes* — piping a stream into aria-live
	 * makes screen readers re-announce on every token, which is unusable.
	 */
	announcement = $state('');

	/**
	 * Two counters the transcript watches to decide where to put the scroll.
	 * Neither says *what* happened to the messages, only that something did —
	 * which is the point. The message list changes constantly while a reply
	 * streams, and the view should move exactly twice: when a question is
	 * asked, and when a different conversation is opened.
	 */
	asked = $state(0);
	opened = $state(0);

	#timer: ReturnType<typeof setTimeout> | null = null;
	/** The live request in flight, so Stop can cancel it. */
	#abort: AbortController | null = null;
	#restored = false;

	get active(): Conversation | null {
		return this.conversations.find((c) => c.id === this.activeId) ?? null;
	}

	get messages(): Message[] {
		return this.active?.messages ?? [];
	}

	get isEmpty() {
		return this.messages.length === 0;
	}

	/** Restore from localStorage. Browser only; safe to call more than once. */
	restore() {
		if (this.#restored) return;
		this.#restored = true;
		try {
			const raw = localStorage.getItem(STORE_KEY);
			if (!raw) return;
			const saved = JSON.parse(raw) as Conversation[];
			if (!Array.isArray(saved)) return;
			this.conversations = saved
				.filter((c) => c?.id && Array.isArray(c.messages))
				.map((c) => ({
					...c,
					// A reply that was still streaming when the tab closed would come
					// back as an empty turn that can never finish. Drop it.
					messages: c.messages.filter((m) => m.done && (m.content || m.role === 'user'))
				}));
			// Every visit starts on the home screen, with the greeting and the
			// suggestions; earlier chats wait in the sidebar. Reopening the last one
			// made a fresh tab look like it was stuck on an old question.
			this.activeId = null;
		} catch {
			/* corrupt or blocked storage — start fresh */
		}
	}

	newChat() {
		this.#reset();
		this.activeId = null;
		this.announcement = 'New chat started.';
	}

	open(id: string) {
		if (id === this.activeId) return;
		this.#reset();
		this.activeId = id;
		this.opened += 1;
		this.announcement = `Opened ${this.conversations.find((c) => c.id === id)?.title ?? 'chat'}.`;
	}

	remove(id: string) {
		const title = this.conversations.find((c) => c.id === id)?.title ?? 'chat';
		this.conversations = this.conversations.filter((c) => c.id !== id);
		if (this.activeId === id) {
			this.#reset();
			this.activeId = null;
		}
		this.#persist();
		this.announcement = `Deleted ${title}.`;
	}

	send(text: string) {
		const content = text.trim();
		if (!content || this.status === 'streaming') return;

		let conversation = this.active;
		if (!conversation) {
			const fresh = { id: uid(), title: titleFrom(content), messages: [], updatedAt: Date.now() };
			this.conversations.unshift(fresh);
			// Read it back out: $state wraps what goes into the array, so the
			// object we just pushed is NOT the reactive one. Mutating `fresh`
			// here would silently never reach the UI.
			conversation = this.conversations[0];
			this.activeId = conversation.id;
		}

		conversation.messages.push({ id: uid(), role: 'user', content, done: true });
		conversation.updatedAt = Date.now();
		this.asked += 1;

		// The hybrid: a tapped chip or sidebar link keeps its prepared answer
		// (instant, exact, free); anything typed goes to the live agent, with the
		// prepared answer it matches as the fallback.
		const topic = matchTopic(content);
		if (wantsLive(content)) {
			this.#runLive(conversation, content, topic);
		} else {
			// Typed questions are logged by the server with their answer; a tap
			// never reaches it, so it is logged from here.
			beacon({ kind: 'tap', question: content, topic: topic.id, chat: conversation.title });
			this.#run(conversation, topic);
		}
	}

	/**
	 * What to offer asking next. Only ever off the newest reply, and only once
	 * it has landed: a row of suggestions under a half-written answer is an
	 * invitation to interrupt it.
	 *
	 * Capped at two here rather than trusted to the content file. They sit
	 * directly above the composer, and a third turns a quiet hint into a menu
	 * competing with the thing someone came to type into.
	 */
	get followUps(): string[] {
		const last = this.messages.at(-1);
		if (!last || last.role !== 'assistant' || !last.done) return [];
		return (last.followUps ?? []).slice(0, 2);
	}

	/** Thumbs up or down on one reply. Passing the current value clears it. */
	rate(id: string, value: 'up' | 'down' | undefined) {
		const message = this.active?.messages.find((m) => m.id === id);
		if (!message) return;
		message.rating = value;
		this.#persist();
		const messages = this.active!.messages;
		const asked = messages.slice(0, messages.indexOf(message)).findLast((m) => m.role === 'user');
		beacon({ kind: 'rate', outcome: value ?? 'cleared', question: asked?.content, chat: this.active!.title });
	}

	/** Interrupt a run, keeping whatever already arrived. */
	stop() {
		if (this.status !== 'streaming') return;
		this.#clearTimer();
		this.#abort?.abort();
		this.#abort = null;

		const last = this.active?.messages.at(-1);
		if (last && !last.done) {
			for (const step of last.steps ?? []) {
				if (step.state === 'running') step.state = 'stopped';
			}
			last.phase = 'done';
			last.done = true;
			if (last.content === '') last.content = '(stopped before the answer started)';
		}
		this.status = 'idle';
		this.activity = '';
		this.announcement = 'Response stopped.';
		this.#persist();
	}

	// --- the live run ----------------------------------------------------------

	/**
	 * Ask the agent. The trail shows what it really does: each tool call it
	 * makes arrives as a step, and the answer streams in as it is written.
	 * Anything going wrong lands on a useful reply, never a dead end.
	 */
	async #runLive(conversation: Conversation, question: string, topic: Topic) {
		const history = conversation.messages
			.slice(0, -1)
			.filter((m) => m.done && m.content)
			.slice(-LIVE_HISTORY)
			.map((m) => ({ role: m.role, content: m.content }));

		conversation.messages.push({
			id: uid(),
			role: 'assistant',
			content: '',
			reasoning: '',
			steps: [],
			phase: 'thinking',
			done: false,
			followUps: FALLBACK.followUps
		});
		const message = conversation.messages[conversation.messages.length - 1];
		this.status = 'streaming';
		this.announcement = '';
		this.activity = 'Thinking';

		const abort = new AbortController();
		this.#abort = abort;
		const started = Date.now();
		const steps = message.steps!;

		const settleThinking = () => {
			if (message.thinkingMs === undefined) message.thinkingMs = Date.now() - started;
		};
		let handedOff = false;
		const fail = (text: string) => {
			if (message.done || handedOff) return;
			// Nothing written yet and a prepared answer fits: give that instead,
			// so a busy or unreachable agent costs the visitor nothing.
			if (!message.content && topic !== FALLBACK) {
				const index = conversation.messages.findIndex((m) => m.id === message.id);
				if (index !== -1) conversation.messages.splice(index, 1);
				handedOff = true;
				this.#abort?.abort();
				this.#abort = null;
				this.#run(conversation, topic);
				return;
			}
			settleThinking();
			for (const step of steps) if (step.state === 'running') step.state = 'done';
			this.#finish(message, message.content || text);
		};
		const contact = `[${RESUME.email}](mailto:${RESUME.email})`;

		try {
			const res = await fetch('/api/ask', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					question,
					history,
					searchesLeft: searchesLeft(),
					// For the visitor log; `track: false` keeps the question out of it.
					track: consent.allowed,
					visitor: consent.allowed ? visitorName() : undefined,
					chat: conversation.title
				}),
				signal: abort.signal
			});
			if (res.status === 429) {
				fail(`Whoa, that's a lot of questions at once 😅 Give me a minute and try again, or email me at ${contact}.`);
				return;
			}
			if (!res.ok || !res.body) {
				fail(FALLBACK.reply);
				return;
			}

			// Paced like the prepared answers, whatever speed the network delivers
			// at: each step spins for a beat before it ticks off, the next thing
			// waits for it, and the words type in at the same rate. Events queue
			// in arrival order; the reader keeps reading while the queue plays.
			const calm = prefersReducedMotion();
			const wait = (ms: number) =>
				calm || ms <= 0 ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms));
			const live = () => !message.done && !handedOff;
			const stepStarted = new Map<string, number>();
			let queue = Promise.resolve();

			const play = async (event: LiveEvent) => {
				if (!live()) return;
				if (event.type === 'step_done') {
					await wait(STEP_MIN_MS - (Date.now() - (stepStarted.get(event.id) ?? 0)));
					if (!live()) return;
				}
				if (event.type === 'text' || event.type === 'thought') {
					const pace = event.type === 'text' ? STREAM_MS : THINK_MS / 2;
					for (const word of event.text.match(/\s*\S+\s*/g) ?? [event.text]) {
						if (!live()) return;
						this.#applyLive(message, { type: event.type, text: word }, settleThinking, fail, contact);
						await wait(pace);
					}
					return;
				}
				this.#applyLive(message, event, settleThinking, fail, contact);
				if (event.type === 'step') stepStarted.set(event.id, Date.now());
				if (event.type === 'step_done') await wait(STEP_GAP_MS);
			};

			const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
			let buffer = '';
			for (;;) {
				const { value, done } = await reader.read();
				if (done || !live()) break;
				buffer += value;
				const lines = buffer.split('\n');
				buffer = lines.pop() ?? '';
				for (const line of lines) {
					if (!line.trim()) continue;
					const event = JSON.parse(line) as LiveEvent;
					queue = queue.then(() => play(event));
				}
			}
			await queue;
			fail(FALLBACK.reply);
		} catch {
			// Stopped by the visitor (stop() settled the message) or handed off.
			if (abort.signal.aborted) return;
			fail(FALLBACK.reply);
		} finally {
			if (this.#abort === abort) this.#abort = null;
		}
	}

	#applyLive(
		message: Message,
		event: LiveEvent,
		settleThinking: () => void,
		fail: (text: string) => void,
		contact: string
	) {
		const steps = message.steps!;
		switch (event.type) {
			case 'step':
				settleThinking();
				message.phase = 'working';
				steps.push({ id: event.id, label: event.label, icon: event.icon, tool: event.tool, state: 'running' });
				this.activity = event.label;
				break;
			case 'step_done': {
				const step = steps.find((s) => s.id === event.id);
				if (step) {
					step.state = 'done';
					if (event.sources?.length) step.detail = `${event.sources.length} source${event.sources.length === 1 ? '' : 's'}`;
				}
				if (event.sources?.length) {
					const known = new Set((message.sources ?? []).map((s) => s.title));
					message.sources = [
						...(message.sources ?? []),
						...event.sources.filter((s) => !known.has(s.title))
					];
				}
				break;
			}
			case 'artifact':
				message.artifact = event.artifact;
				break;
			case 'searches':
				saveSearchesLeft(event.left);
				break;
			case 'thought':
				// Only before the first step: the thinking row sits above the
				// steps, so later thinking would land out of order.
				if (message.phase === 'thinking') message.reasoning = (message.reasoning ?? '') + event.text;
				break;
			case 'text':
				settleThinking();
				if (message.phase !== 'writing') {
					message.phase = 'writing';
					this.activity = 'Writing the reply';
				}
				message.content += event.text;
				break;
			case 'done':
				if (message.content.trim()) this.#finish(message, message.content);
				else fail(FALLBACK.reply);
				break;
			case 'error':
				fail(
					event.code === 'rate_limited'
						? `Whoa, that's a lot of questions at once 😅 Give me a minute and try again, or email me at ${contact}.`
						: FALLBACK.reply
				);
				break;
		}
	}

	// --- the scripted run ---------------------------------------------------

	#run(conversation: Conversation, topic: Topic) {
		conversation.messages.push({
			id: uid(),
			role: 'assistant',
			content: '',
			reasoning: '',
			steps: [],
			phase: 'thinking',
			done: false,
			followUps: topic.followUps
		});
		// Read it back: $state proxies what goes into the array, so mutating the
		// object literal above would never reach the UI.
		const message = conversation.messages[conversation.messages.length - 1];
		this.status = 'streaming';
		this.announcement = '';
		this.activity = 'Thinking';

		if (prefersReducedMotion()) {
			// No simulated latency when motion is unwelcome: show the settled result.
			message.reasoning = topic.reasoning;
			message.steps = topic.steps.map((s) => ({ id: uid(), ...s, state: 'done' as const }));
			message.thinkingMs = 1200;
			message.artifact = topic.artifact;
			this.#finish(message, topic.reply);
			return;
		}

		// Derived from the scripted pace, not the wall clock: a backgrounded tab
		// throttles timers to ~1/s, which would report "Thought for 21 seconds".
		const words = (topic.reasoning.match(/\s*\S+/g) ?? []).length;

		this.#streamText(
			topic.reasoning,
			THINK_MS,
			(chunk) => (message.reasoning += chunk),
			() => {
				message.thinkingMs = words * THINK_MS;
				message.artifact = topic.artifact;
				message.phase = 'working';
				this.#runSteps(message, topic, 0);
			}
		);
	}

	#runSteps(message: Message, topic: Topic, index: number) {
		if (index >= topic.steps.length) {
			message.phase = 'writing';
			this.activity = 'Writing the reply';
			this.#streamText(
				topic.reply,
				STREAM_MS,
				(chunk) => (message.content += chunk),
				() => this.#finish(message, message.content)
			);
			return;
		}

		const spec = topic.steps[index];
		const steps = message.steps ?? (message.steps = []);
		steps.push({
			id: uid(),
			label: spec.label,
			icon: spec.icon,
			detail: spec.detail,
			tool: spec.tool,
			state: 'running'
		});
		const step = steps[steps.length - 1];
		this.activity = spec.label;

		this.#schedule(spec.ms, () => {
			step.state = 'done';
			this.#runSteps(message, topic, index + 1);
		});
	}

	#streamText(text: string, pace: number, apply: (chunk: string) => void, done: () => void) {
		// Chunk on whitespace so words never split mid-render.
		const chunks = text.match(/\s*\S+/g) ?? [text];
		let i = 0;

		const step = () => {
			apply(chunks[i]);
			i += 1;
			if (i >= chunks.length) {
				done();
				return;
			}
			this.#schedule(pace, step);
		};

		this.#schedule(pace, step);
	}

	#finish(message: Message, content: string) {
		message.content = content;
		message.phase = 'done';
		message.done = true;

		this.#clearTimer();
		this.status = 'idle';
		this.activity = '';
		this.announcement = `DzakyPT replied: ${content}`;
		if (this.active) this.active.updatedAt = Date.now();
		this.#persist();
	}

	#reset() {
		this.#clearTimer();
		this.#abort?.abort();
		this.#abort = null;
		this.status = 'idle';
		this.activity = '';
	}

	#schedule(ms: number, fn: () => void) {
		this.#timer = setTimeout(fn, ms);
	}

	#clearTimer() {
		if (this.#timer !== null) {
			clearTimeout(this.#timer);
			this.#timer = null;
		}
	}

	#persist() {
		try {
			localStorage.setItem(STORE_KEY, JSON.stringify(this.conversations.slice(0, 50)));
		} catch {
			/* quota or private mode — the session works, it just won't survive a reload */
		}
	}
}

export const chat = new ChatStore();
