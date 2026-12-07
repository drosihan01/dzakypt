<script lang="ts">
	import { chat } from '#lib/chat.svelte.js';
	import { PROMPT_BATCHES } from '#lib/content.js';

	/** How long a batch holds before the next one takes its place. */
	const HOLD_MS = 7000;
	/** The fade-out, which has to finish before the next batch starts falling. */
	const EXIT_MS = 150;

	let batch = $state(0);
	/** False while a batch is on its way out, and before the first one arrives. */
	let shown = $state(false);
	/** True while a pointer or the keyboard is on the list. */
	let held = $state(false);
	/** True when the visitor has asked for less motion. */
	let still = $state(false);

	const prompts = $derived(PROMPT_BATCHES[batch] ?? []);

	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const read = () => (still = mq.matches);
		read();
		mq.addEventListener('change', read);
		return () => mq.removeEventListener('change', read);
	});

	/* The opening cascade. The hidden state has to reach the screen before the
	   class comes off, or the browser folds both into one frame and there is no
	   transition left to watch — which is what the second frame is for. */
	$effect(() => {
		const frame = requestAnimationFrame(() => requestAnimationFrame(() => (shown = true)));
		return () => cancelAnimationFrame(frame);
	});

	/* The rotation. Paused while anyone is pointing at or tabbing through the
	   list — text that changes under a reader is the whole hazard WCAG 2.2.2 is
	   about — and off altogether under reduced motion, where the swap would be
	   an instant cut rather than a movement. */
	$effect(() => {
		if (PROMPT_BATCHES.length < 2 || held || still) return;
		let swap: ReturnType<typeof setTimeout>;
		const tick = setInterval(() => {
			shown = false;
			swap = setTimeout(() => {
				batch = (batch + 1) % PROMPT_BATCHES.length;
				shown = true;
			}, EXIT_MS);
		}, HOLD_MS);
		return () => {
			clearInterval(tick);
			clearTimeout(swap);
			// Teardown can land mid-fade. Don't leave the list invisible.
			shown = true;
		};
	});
</script>

<!-- Keyed by position, not by text: the four rows stay put and their labels
     change, so the cascade is a property of the row rather than something
     Svelte has to tear down and rebuild on every rotation. -->
<ul
	class="prompts"
	aria-label="Suggested questions"
	onpointerenter={() => (held = true)}
	onpointerleave={() => (held = false)}
	onfocusin={() => (held = true)}
	onfocusout={() => (held = false)}
>
	{#each prompts as prompt, i (i)}
		<li class="slot" class:out={!shown} style="--i: {i}">
			<button type="button" onclick={() => chat.send(prompt)}>{prompt}</button>
		</li>
	{/each}
</ul>

<style>
	.prompts {
		margin: 0.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	/* The cascade. A row waits above its place and transparent until its turn,
	   then drops in; the 70ms stagger is what makes four arrivals read as one
	   movement down the list. */
	.slot {
		opacity: 1;
		translate: 0;
		transition:
			opacity 280ms ease,
			translate 280ms cubic-bezier(0.2, 0, 0, 1);
		transition-delay: calc(var(--i) * 70ms);
	}

	/* Leaving is the same state, reached fast and all at once: the outgoing
	   batch has to be gone before the next one starts, and it ends up exactly
	   where the next cascade begins. */
	.slot.out {
		opacity: 0;
		translate: 0 -0.4rem;
		transition-duration: 150ms;
		transition-delay: 0ms;
	}

	/* Sized to its text rather than the column, so the hit area and the underline
	   are the same shape — a full-width row that underlines a few words in the
	   middle of it reads as a bug. The row keeps its 44px height for 2.5.8. */
	button {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		/* Lines the text up with where the composer's own text starts, so the
		   list hangs off the same column rather than floating beside it. */
		padding: 0 0.75rem 0 var(--radius-composer);
		background: none;
		border: 0;
		border-radius: var(--radius);
		color: var(--text-muted);
		font: inherit;
		text-align: left;
		cursor: pointer;
		/* Drawn in the transparent state rather than added on hover, so the text
		   does not shift by the rule's thickness when it appears. */
		text-decoration: underline 1px solid transparent;
		text-underline-offset: 0.25em;
		transition: text-decoration-color 120ms ease;
	}

	button:hover {
		text-decoration-color: currentColor;
	}

	/* Three on a narrow screen, not four. `display: none` rather than hiding it
	   visually, so the fourth is out of the tab order and out of the accessible
	   tree too — a suggestion nobody can see should not be one a screen reader
	   reads out. Each batch in `content.ts` is ordered with that in mind: the
	   line in fourth place is the one another batch covers. */
	@media (max-width: 52rem) {
		li:nth-child(n + 4) {
			display: none;
		}

		/* On a phone the list sits under the centred greeting, so it centres
		   with it, with even padding so each row centres on the column. */
		.prompts {
			text-align: center;
		}

		button {
			padding: 0 0.75rem;
			text-align: center;
		}
	}
</style>
