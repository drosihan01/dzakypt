/**
 * POST /api/ask — the live answer to anything typed (the prompt chips and
 * sidebar links keep their prepared answers).
 *
 * Streams newline-delimited JSON, one event per line, so the transcript can
 * show real tool calls on its trail as they happen and type the answer in as
 * it arrives:
 *
 *   {"type":"step","id":"…","label":"Reading the resume","icon":"read","tool":{…}}
 *   {"type":"step_done","id":"…","sources":[…]}
 *   {"type":"artifact","artifact":{"kind":"resume"}}
 *   {"type":"searches","left":2}
 *   {"type":"thought","text":"…"}   (the model's own thinking, summarised)
 *   {"type":"text","text":"…"}
 *   {"type":"done"}
 *   {"type":"error","code":"rate_limited" | "unavailable" | "failed"}
 *
 * Guarded three ways, since every call spends from Dzaky's Gemini quota:
 * a per-visitor rate limit, hard caps on what a request may carry, and a cap
 * on how many model calls one answer may make.
 */
import { env } from 'cloudflare:workers';
import { GEMINI_API_KEY, GEMINI_MODEL } from '$app/env/private';
import {
	createRunner,
	DEFAULT_MODEL,
	SEARCHES_PER_DAY,
	SOURCED_TOOLS,
	StreamingMode,
	TOOL_STEPS,
	type Source
} from '#lib/server/agent.js';
import { field, track } from '#lib/server/track.js';
import type { RequestHandler } from './$types';

/**
 * Per visitor, a burst no one typing reaches: questions about Dzaky are meant
 * to feel unlimited, so this only ever stops scripts. No daily ceiling. When
 * it does trip, the browser gives the matching prepared answer instead.
 */
const PER_MINUTE = 20;
/** What one request may carry. A question is a sentence, not an essay. */
const MAX_QUESTION = 600;
const MAX_TURN = 1500;
const MAX_HISTORY = 8;

// Fallback limiter, for `vite dev` and as a second line behind the Cloudflare
// binding. Per isolate, so it is a floor, not a guarantee; the binding is the
// real limit in production.
const hits = new Map<string, number[]>();

function allowLocally(key: string) {
	const now = Date.now();
	const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
	if (recent.length >= PER_MINUTE) {
		hits.set(key, recent);
		return false;
	}
	recent.push(now);
	hits.set(key, recent);
	if (hits.size > 5000) hits.delete(hits.keys().next().value!);
	return true;
}

/**
 * General web searches used today, per visitor. The browser keeps the real
 * count and sends it; this is the floor under it, so clearing storage buys a
 * visitor at most another isolate's worth.
 */
const searches = new Map<string, number>();
const today = () => new Date().toISOString().slice(0, 10);

function searchesLeft(ip: string, claimed: number) {
	const used = searches.get(`${ip}:${today()}`) ?? 0;
	return Math.max(0, Math.min(claimed, SEARCHES_PER_DAY - used));
}

function spendSearch(ip: string) {
	const key = `${ip}:${today()}`;
	searches.set(key, (searches.get(key) ?? 0) + 1);
	if (searches.size > 5000) searches.delete(searches.keys().next().value!);
}

type Turn = { role: 'user' | 'assistant'; content: string };

function parse(body: unknown) {
	if (!body || typeof body !== 'object') return null;
	const { question, history, searchesLeft, visitor, chat, track } = body as {
		question?: unknown;
		history?: unknown;
		searchesLeft?: unknown;
		visitor?: unknown;
		chat?: unknown;
		track?: unknown;
	};
	if (typeof question !== 'string') return null;
	const q = question.trim();
	if (!q || q.length > MAX_QUESTION) return null;
	const turns = Array.isArray(history) ? history : [];
	const clean = turns
		.filter(
			(t): t is Turn =>
				!!t &&
				(t.role === 'user' || t.role === 'assistant') &&
				typeof t.content === 'string' &&
				t.content.trim() !== ''
		)
		.slice(-MAX_HISTORY)
		.map((t) => ({ role: t.role, content: t.content.slice(0, MAX_TURN) }));
	const left = typeof searchesLeft === 'number' && Number.isFinite(searchesLeft) ? Math.floor(searchesLeft) : 0;
	return {
		question: q,
		history: clean,
		searchesLeft: Math.max(0, Math.min(left, SEARCHES_PER_DAY)),
		// For the visitor log: whether to log at all (logging switched off, or
		// Global Privacy Control), the made-up name, and which chat this is.
		logged: track !== false,
		consented: track === true,
		visitor: field(visitor, 60),
		chat: field(chat, 80)
	};
}

/** Earlier turns ride along as context in the one new message: the runner is
 *  ephemeral, so nothing is stored between requests. */
function compose({ question, history }: { question: string; history: Turn[] }) {
	if (!history.length) return question;
	const transcript = history
		.map((t) => `${t.role === 'user' ? 'Visitor' : 'You'}: ${t.content}`)
		.join('\n\n');
	return `Conversation so far:\n${transcript}\n\nVisitor's new question: ${question}`;
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const json = (status: number, code: string) =>
		new Response(JSON.stringify({ type: 'error', code }) + '\n', {
			status,
			headers: { 'content-type': 'application/x-ndjson' }
		});

	const apiKey = env.GEMINI_API_KEY ?? GEMINI_API_KEY;
	if (!apiKey) return json(503, 'unavailable');

	const input = parse(await request.json().catch(() => null));
	if (!input) return json(400, 'failed');
	const started = Date.now();
	const log = (outcome: string, extra: { answer?: string; tools?: string } = {}) =>
		input.logged &&
		track(request, {
			kind: 'ask',
			consented: input.consented,
			visitor: input.visitor,
			chat: input.chat,
			question: input.question,
			outcome,
			ms: Date.now() - started,
			...extra
		});

	const ip = request.headers.get('cf-connecting-ip') ?? getClientAddress();
	const limiter = env.ASK_LIMIT;
	let allowed = true;
	if (limiter) allowed = (await limiter.limit({ key: ip })).success;
	// Not logged: a script hammering the endpoint would fill the table.
	if (!allowed || !allowLocally(ip)) return json(429, 'rate_limited');

	// What the tools produce mid-run (web sources, a panel, a search spent) is
	// held until their step completes, then sent with it, so the transcript
	// always sees the step before what came of it.
	let sources: Source[] = [];
	const pending: object[] = [];
	const runner = createRunner(apiKey, env.GEMINI_MODEL ?? GEMINI_MODEL ?? DEFAULT_MODEL, {
		searchesLeft: searchesLeft(ip, input.searchesLeft),
		onSources: (found) => (sources = found),
		onPanel: (artifact) => pending.push({ type: 'artifact', artifact }),
		onSearchUsed: (left) => {
			spendSearch(ip);
			pending.push({ type: 'searches', left });
		}
	});
	const encoder = new TextEncoder();

	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			const send = (event: object) => controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
			// Partial events carry the text as it streams; the final event repeats
			// all of it. Track what was sent so the final one never doubles it.
			let streamedThisTurn = false;
			const open = new Map<string, string>();
			// What the visitor got, for the log.
			let answer = '';
			const tools: string[] = [];
			let outcome = 'answered';

			try {
				const events = runner.runEphemeral({
					userId: ip,
					newMessage: { role: 'user', parts: [{ text: compose(input) }] },
					runConfig: { streamingMode: StreamingMode.SSE, maxLlmCalls: 6 }
				});

				for await (const event of events) {
					if (request.signal.aborted) break;
					const parts = event.content?.parts ?? [];

					for (const part of parts) {
						if (part.functionCall) {
							const name = part.functionCall.name ?? '';
							const args = (part.functionCall.args ?? {}) as Record<string, unknown>;
							const step = TOOL_STEPS[name];
							tools.push(name);
							const id = part.functionCall.id ?? `${name}-${open.size}`;
							open.set(name, id);
							send({
								type: 'step',
								id,
								label: step ? step.label(args) : 'Looking something up',
								icon: step?.icon ?? 'search',
								tool: { name, input: args }
							});
						} else if (part.functionResponse) {
							const id = open.get(part.functionResponse.name ?? '');
							if (id) {
								send(
									sources.length && SOURCED_TOOLS.has(part.functionResponse.name ?? '')
										? { type: 'step_done', id, sources }
										: { type: 'step_done', id }
								);
								sources = [];
							}
							for (const extra of pending.splice(0)) send(extra);
						}
					}

					const written = (thought: boolean) =>
						parts
							.filter((p: { text?: string; thought?: boolean }) => typeof p.text === 'string' && !!p.thought === thought)
							.map((p: { text?: string }) => p.text)
							.join('');
					const thought = written(true);
					const text = written(false);
					if (!text && !thought) continue;

					const emit = () => {
						if (thought) send({ type: 'thought', text: thought });
						if (text) {
							send({ type: 'text', text });
							answer += text;
						}
					};
					if (event.partial) {
						streamedThisTurn = true;
						emit();
					} else if (!streamedThisTurn) {
						emit();
					} else {
						// The final copy of a turn that already streamed: skip it, and
						// reset for any later turn after another tool call.
						streamedThisTurn = false;
					}
				}
				for (const extra of pending.splice(0)) send(extra);
				send({ type: 'done' });
			} catch (err) {
				const status = (err as { status?: number })?.status;
				console.error('ask failed', status, err instanceof Error ? err.message : err);
				send({ type: 'error', code: status === 429 ? 'rate_limited' : 'failed' });
				outcome = status === 429 ? 'rate_limited' : 'error';
			} finally {
				controller.close();
				if (request.signal.aborted) outcome = 'stopped';
				log(outcome, { answer, tools: tools.join(',') });
			}
		}
	});

	return new Response(stream, {
		headers: {
			'content-type': 'application/x-ndjson',
			'cache-control': 'no-store'
		}
	});
};
