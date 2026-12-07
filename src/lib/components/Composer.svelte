<script lang="ts">
	import { autoresize } from '#lib/autoresize.js';
	import { chat } from '#lib/chat.svelte.js';

	/**
	 * The slice of the Web Speech API this uses. It is not in TypeScript's DOM
	 * library, and the full shape is not worth importing for four properties.
	 */
	interface Dictation {
		continuous: boolean;
		interimResults: boolean;
		lang: string;
		start(): void;
		stop(): void;
		onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
		onerror: (() => void) | null;
		onend: (() => void) | null;
	}

	let draft = $state('');
	let box = $state<HTMLTextAreaElement | null>(null);
	/** True once the text wraps: the field drops its pill ends for a tighter box. */
	let grown = $state(false);

	/** Whether this browser can dictate at all. Firefox cannot. */
	let canDictate = $state(false);
	let listening = $state(false);
	let speech: Dictation | null = null;
	/** Whatever was already typed when dictation started, so speech appends. */
	let before = '';

	function recogniser(): (new () => Dictation) | undefined {
		const w = window as unknown as Record<string, new () => Dictation>;
		return w.SpeechRecognition ?? w.webkitSpeechRecognition;
	}

	/* Checked after mount rather than at render: the server has no window, and a
	   button that only sometimes exists has to appear on the client's terms. */
	$effect(() => {
		canDictate = Boolean(recogniser());
		return () => speech?.stop();
	});

	function dictate() {
		if (listening) {
			speech?.stop();
			return;
		}

		const Recogniser = recogniser();
		if (!Recogniser) return;

		const run = new Recogniser();
		run.continuous = true;
		// Interim results are what make it feel live — the words land as they are
		// said rather than in a block once you stop talking.
		run.interimResults = true;
		run.lang = navigator.language || 'en-AU';

		// Dictation adds to the draft instead of replacing it, so starting the mic
		// halfway through a typed sentence does not throw the sentence away.
		before = draft.trimEnd() ? draft.trimEnd() + ' ' : '';

		run.onresult = (event) => {
			let said = '';
			for (let i = 0; i < event.results.length; i++) said += event.results[i][0].transcript;
			draft = before + said;
		};
		// Denied, offline, or no speech heard — all of them just end the session.
		run.onerror = () => (listening = false);
		run.onend = () => {
			listening = false;
			speech = null;
			// Not on a phone: dictating was the way around the keyboard there.
			if (!touch()) box?.focus();
		};

		speech = run;
		listening = true;
		run.start();
	}

	const streaming = $derived(chat.status === 'streaming');
	const canSend = $derived(draft.trim().length > 0 && !streaming);

	/**
	 * On a touchscreen, focus in the box means the OS keyboard is up, covering
	 * half the reply someone is waiting to read. With a physical keyboard,
	 * staying in the box is what lets the next question follow straight on.
	 */
	const touch = () => matchMedia('(hover: none) and (pointer: coarse)').matches;

	function settleFocus() {
		if (touch()) box?.blur();
		else box?.focus();
	}

	function submit(event?: SubmitEvent) {
		event?.preventDefault();
		if (!canSend) return;
		speech?.stop();
		chat.send(draft);
		draft = '';
		settleFocus();
	}

	function onkeydown(event: KeyboardEvent) {
		// Enter sends; Shift+Enter inserts a newline. Described via #composer-hint.
		// isComposing guards IME input, where Enter commits a candidate.
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			submit();
			return;
		}
		if (event.key === 'Escape' && streaming) {
			event.preventDefault();
			chat.stop();
		}
	}
</script>

<form class="composer" onsubmit={submit}>
	<div class="field" class:grown>
		<label class="sr-only" for="composer-input">Message DzakyPT</label>
		<textarea
			id="composer-input"
			bind:this={box}
			bind:value={draft}
			use:autoresize={{ value: draft, max: 200, onresize: (g) => (grown = g) }}
			{onkeydown}
			rows="1"
			placeholder="Message DzakyPT…"
			aria-describedby="composer-hint"
			autocomplete="off"></textarea>

		{#if canDictate}
			<!-- `aria-pressed` carries the state. The filled circle says the same
			     thing visually, and the label changes with it, so neither colour nor
			     a hover is doing the work on its own (1.4.1). -->
			<button
				type="button"
				class="mic"
				class:on={listening}
				aria-pressed={listening}
				onclick={dictate}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<rect x="9.25" y="2.75" width="5.5" height="11" rx="2.75" />
					<path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.25" />
				</svg>
				<span class="sr-only">{listening ? 'Stop dictating' : 'Dictate a message'}</span>
			</button>
		{/if}

		{#if streaming}
			<button type="button" class="send stop" onclick={() => chat.stop()}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor" stroke="none" />
				</svg>
				<span class="sr-only">Stop replying</span>
			</button>
		{:else}
			<button type="submit" class="send" disabled={!canSend}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M12 19V6M6 12l6-6 6 6" />
				</svg>
				<span class="sr-only">Send message</span>
			</button>
		{/if}
	</div>

	<!-- Not shown, but the shortcut must still be announced: a keyboard
	     convention that is never stated is not discoverable (WCAG 3.3.2). -->
	<p id="composer-hint" class="sr-only">
		Press Enter to send. Press Shift plus Enter for a new line.
	</p>
</form>

<style>
	.composer {
		display: block;
	}

	/* One row: the box and the button share a line, and the button stays with
	   the last line once the text wraps. */
	.field {
		display: flex;
		align-items: flex-end;
		gap: 0.5rem;
		/* The left inset is the corner radius, so the text starts exactly where the
		   edge stops bending rather than inside the curve. Held constant when the
		   box grows and the corner tightens — text that shifted sideways as you
		   typed past the first line would be worse than a little extra room. */
		padding: 0.5rem 0.5rem 0.5rem var(--radius-composer);
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-composer);
		box-shadow: var(--shadow);
		transition:
			border-color 120ms ease,
			box-shadow 120ms ease,
			border-radius 120ms ease;
	}

	/* At rest the ends are semicircles wrapping the round send button. Once the
	   text wraps, pill ends would bow away from it, so the box tightens —
	   except at the bottom right, where the button sits: that corner keeps the
	   full radius and stays concentric with it. Order: TL TR BR BL. */
	/* Slimmer on a phone: 4px around the buttons makes a 54px pill, about the
	   height of the composers in the platform's own chat apps. */
	@media (max-width: 52rem) {
		.field {
			padding: 0.25rem 0.25rem 0.25rem var(--radius-composer);
		}
	}

	.field.grown {
		border-radius: var(--radius-lg) var(--radius-lg) var(--radius-composer) var(--radius-lg);
	}

	/* The ring lives on the wrapper, since the textarea fills it edge to edge. */
	.field:focus-within {
		border-color: var(--focus);
		box-shadow: 0 0 0 2px var(--focus);
	}

	/* min-height matches the button exactly and padding-block is half the
	   leftover, so a single line sits centred against it; past one line the
	   box grows downward and flex-end keeps the button on the last line. */
	textarea {
		flex: 1;
		min-width: 0;
		min-height: 2.75rem;
		padding: 0.625rem 0;
		background: none;
		border: 0;
		resize: none;
		font-size: 1rem;
		line-height: 1.5;
	}

	textarea:focus {
		outline: none; /* the wrapper shows the ring */
	}

	/* Square-on to the send button in size so the pair sits level in the pill,
	   but unfilled: dictation is an alternative way in, not the primary action.
	   No circle until it is doing something. */
	.mic {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		background: none;
		border: 0;
		border-radius: 50%;
		color: var(--text-muted);
		cursor: pointer;
		transition:
			background-color 120ms ease,
			color 120ms ease;
	}

	.mic:hover {
		background: var(--surface);
		color: var(--text);
	}

	.mic.on {
		background: var(--accent);
		color: var(--accent-text);
	}

	.mic svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.send {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		background: var(--accent);
		border: 0;
		border-radius: 50%;
		color: var(--accent-text);
		cursor: pointer;
		transition: background-color 120ms ease;
	}

	.send:hover:not(:disabled) {
		background: var(--accent-hover);
	}

	.send:disabled {
		background: var(--surface-2);
		color: var(--text-muted);
		cursor: not-allowed;
	}

	/* Stop is the one control that interrupts work already running, so it gets
	   the only hue in the palette and a square big enough to hit without
	   aiming. Colour is not carrying this on its own — the glyph changes from
	   an arrow to a square, and the label changes to "Stop replying" (1.4.1). */
	.send.stop {
		background: var(--danger);
		color: var(--danger-text);
	}

	.send.stop:hover {
		background: var(--danger-hover);
	}

	/* Bigger box for the square than for the arrow: an outlined chevron reads
	   at 20px, a solid fill needs the extra to feel like a deliberate target. */
	.send.stop svg {
		width: 1.5rem;
		height: 1.5rem;
	}

	.send svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
