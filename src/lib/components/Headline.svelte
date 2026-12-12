<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, PROFILE, caseStudyPrompt } from '#lib/content.js';

	let { id }: { id: string } = $props();

	/** The case studies with a headline, in the case-study list's order. */
	const studies = CASE_STUDIES.filter((study) => study.headline);
	const n = studies.length;

	let index = $state(0);
	/** Pointing at or tabbed onto the heading: hold the line that's on it. */
	let hovered = $state(false);
	let focused = $state(false);

	const still = new MediaQuery('prefers-reduced-motion: reduce');

	// Keeps cycling for as long as the page is open. Each change restarts the
	// clock, so a line held under the pointer gets a full turn once it leaves.
	$effect(() => {
		void index;
		if (hovered || focused || still.current || n < 2) return;
		const timer = setTimeout(() => (index = (index + 1) % n), 3800);
		return () => clearTimeout(timer);
	});
</script>

<!--
	"Dzaky has", then what he has done on one of the case studies, with an
	info button that asks for that study.

	A screen reader gets the plain greeting instead of the moving words: a
	heading that rewrites itself would be read out again and again. Only the
	line on show is reachable; the rest are inert.

	All the lines sit in one grid cell, so the heading is always as tall as the
	longest one and nothing below it jumps when they change.
-->
<h2
	{id}
	class="headline"
	onpointerenter={() => (hovered = true)}
	onpointerleave={() => (hovered = false)}
	onfocusin={() => (focused = true)}
	onfocusout={() => (focused = false)}
>
	<span class="sr-only">{PROFILE.greeting}</span>
	<span class="lead" aria-hidden="true">Dzaky has</span>
	<span class="reel">
		{#each studies as study, i (study.slug)}
			<span
				class="line"
				class:on={i === index}
				class:past={i !== index && i === (index + n - 1) % n}
				inert={i !== index}
			>
				<span aria-hidden="true">{study.headline}</span><!--
				--><button
					type="button"
					class="info"
					aria-label="Read the {study.name} case study"
					title="Read the case study"
					onclick={() => chat.send(caseStudyPrompt(study))}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<circle cx="12" cy="12" r="9" />
						<path d="M12 11v5.5" />
						<circle class="dot" cx="12" cy="7.75" r="0.6" />
					</svg>
				</button>
			</span>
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

	/* Coming in from below, going out above, through a blur. */
	.line {
		grid-area: 1 / 1;
		align-self: start;
		opacity: 0;
		transform: translateY(0.4em);
		filter: blur(6px);
		transition:
			opacity 420ms ease,
			transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1),
			filter 420ms ease;
	}

	.line.past {
		transform: translateY(-0.4em);
	}

	.line.on {
		opacity: 1;
		transform: none;
		filter: none;
	}

	/* Rides on the end of the line, so it wraps with the last word rather than
	   landing on a row of its own. The hit area is bigger than the glyph. */
	.info {
		display: inline-grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		margin-left: 0.125rem;
		padding: 0;
		vertical-align: -0.2em;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--text-muted);
		cursor: pointer;
		transition:
			color 120ms ease,
			background-color 120ms ease;
	}

	.info:hover {
		color: var(--text);
		background: color-mix(in srgb, currentColor 10%, transparent);
	}

	.info svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
	}

	.info .dot {
		fill: currentColor;
	}

	@media (prefers-reduced-motion: reduce) {
		.line {
			transform: none;
			filter: none;
			transition: opacity 150ms linear;
		}
	}
</style>
