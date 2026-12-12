<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { PROFILE } from '#lib/content.js';
	import { FEATURED, spotlight } from '#lib/spotlight.svelte.js';

	let { id }: { id: string } = $props();

	const still = new MediaQuery('prefers-reduced-motion: reduce');

	// Each change restarts the clock, so a headline picked by pointing at its
	// card gets its full turn once the pointer leaves.
	$effect(() => {
		void spotlight.index;
		if (spotlight.held || spotlight.done || spotlight.stopped || still.current) return;
		const timer = setTimeout(() => spotlight.next(), 3800);
		return () => clearTimeout(timer);
	});
</script>

<!--
	"Dzaky has", then what he has done on one of the case studies, changing
	in step with the card lifted out of the hand below.

	A screen reader gets the plain greeting instead: a heading that rewrites
	itself would be read out again and again, and every one of these lines is
	on its card anyway.

	All the headlines sit in one grid cell, so the heading is always as tall as
	the longest one and nothing below it jumps when they change.
-->
<h2 {id} class="headline">
	<span class="sr-only">{PROFILE.greeting}</span>
	<span class="lead" aria-hidden="true">Dzaky has</span>
	<span class="reel" aria-hidden="true">
		{#each FEATURED as study, i (study.slug)}
			<span class:on={i === spotlight.index} class:past={i < spotlight.index}
				>{study.headline}</span
			>
		{/each}
	</span>
</h2>

<style>
	.headline {
		display: grid;
		justify-items: center;
		gap: 0.125rem;
	}

	.lead {
		color: var(--text-muted);
	}

	.reel {
		display: grid;
	}

	.reel > span {
		grid-area: 1 / 1;
		opacity: 0;
		transform: translateY(0.4em);
		filter: blur(6px);
		transition:
			opacity 420ms ease,
			transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1),
			filter 420ms ease;
	}

	.reel > span.past {
		transform: translateY(-0.4em);
	}

	.reel > span.on {
		opacity: 1;
		transform: none;
		filter: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.reel > span {
			transform: none;
			filter: none;
			transition: opacity 150ms linear;
		}
	}
</style>
