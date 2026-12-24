<script lang="ts">
	import { untrack } from 'svelte';
	import { chat } from '#lib/chat.svelte.js';
	import { PROMPT_BATCHES } from '#lib/content.js';
	import { rotation } from '#lib/rotation.svelte.js';

	/** The fade-out, which has to finish before the next batch starts falling. */
	const EXIT_MS = 150;

	/**
	 * How many show at once. Four on desktop, the batches as written; a phone
	 * passes two and steps through the same lines in pairs, so every one of
	 * them still comes round.
	 */
	let { per = 4 }: { per?: number } = $props();

	const batches = $derived.by(() => {
		const all = PROMPT_BATCHES.flat();
		const out: string[][] = [];
		for (let i = 0; i < all.length; i += per) out.push(all.slice(i, i + per));
		return out;
	});
	const count = $derived(batches.length);
	/** The batch on show, which follows the home screen's clock (the ring). */
	let batch = $state(untrack(() => rotation.lap % count));
	/** False while a batch is on its way out, and before the first one arrives. */
	let shown = $state(false);

	const prompts = $derived(batches[batch % count] ?? []);

	/* The opening cascade. The hidden state has to reach the screen before the
	   class comes off, or the browser folds both into one frame and there is no
	   transition left to watch — which is what the second frame is for. */
	$effect(() => {
		const frame = requestAnimationFrame(() => requestAnimationFrame(() => (shown = true)));
		return () => cancelAnimationFrame(frame);
	});

	/* The rotation: each lap of the ring round the composer brings the next
	   batch. Pointing at or tabbing through the list holds the clock — text
	   that changes under a reader is the whole hazard WCAG 2.2.2 is about —
	   and under reduced motion the ring doesn't run, so nothing changes. */
	$effect(() => {
		const next = rotation.lap % count;
		if (next === batch) return;
		shown = false;
		const swap = setTimeout(() => {
			batch = next;
			shown = true;
		}, EXIT_MS);
		return () => {
			clearTimeout(swap);
			// Teardown can land mid-fade. Don't leave the list invisible.
			shown = true;
		};
	});

	$effect(() => () => {
		rotation.hold('prompts', false);
		rotation.hold('prompts-focus', false);
	});
</script>

<!-- Keyed by position, not by text: the four rows stay put and their labels
     change, so the cascade is a property of the row rather than something
     Svelte has to tear down and rebuild on every rotation. -->
<ul
	class="prompts"
	aria-label="Suggested questions"
	onpointerenter={() => rotation.hold('prompts', true)}
	onpointerleave={() => rotation.hold('prompts', false)}
	onfocusin={() => rotation.hold('prompts-focus', true)}
	onfocusout={() => rotation.hold('prompts-focus', false)}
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

	/* Tighter rows on a phone, above the composer; still well over the 24px
	   target. Two at a time there (see `per`). */
	@media (max-width: 52rem) {
		button {
			min-height: 2.25rem;
		}
	}
</style>
