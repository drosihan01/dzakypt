<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, PROFILE, caseStudyPrompt, type CaseStudy } from '#lib/content.js';
	import BrandMark from './BrandMark.svelte';

	let { id }: { id: string } = $props();

	const LEAD = 'Dzaky is a product designer that has';

	/** The case studies with a headline, in the case-study list's order. */
	const studies = CASE_STUDIES.filter((study) => study.headline);
	const n = studies.length;

	/** How long a line holds, and the fade between one and the next. */
	const HOLD_MS = 3800;
	const SWAP_MS = 260;

	let index = $state(0);
	/** False while the impact line is fading out, before the next one fades in. */
	let shown = $state(true);
	/** Pointing at or tabbed onto the heading: hold the line that's on it. */
	let hovered = $state(false);
	let focused = $state(false);

	const study = $derived(studies[index]);
	const still = new MediaQuery('prefers-reduced-motion: reduce');

	// Keeps cycling for as long as the page is open. Each change restarts the
	// clock, so a line held under the pointer gets a full turn once it leaves.
	$effect(() => {
		void index;
		if (hovered || focused || still.current || n < 2) return;
		let swap: ReturnType<typeof setTimeout>;
		const timer = setTimeout(() => {
			shown = false;
			swap = setTimeout(() => {
				index = (index + 1) % n;
				shown = true;
			}, SWAP_MS);
		}, HOLD_MS);
		return () => {
			clearTimeout(timer);
			clearTimeout(swap);
			// Teardown can land mid-fade. Don't leave the line invisible.
			shown = true;
		};
	});

	/** The last word rides with the info mark, so the mark never wraps alone. */
	function split(line: string) {
		const at = line.lastIndexOf(' ');
		return at < 0 ? ['', line] : [line.slice(0, at + 1), line.slice(at + 1)];
	}
</script>

{#snippet sentence(of: CaseStudy)}
	{@const [head, last] = split(of.headline ?? '')}
	<span class="lead">{LEAD}</span>
	<span class="impact" class:out={!shown}
		>{head}<span class="last"
			>{last}<svg class="info" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<circle cx="12" cy="12" r="9" />
				<path d="M12 11v5.5" />
				<circle class="dot" cx="12" cy="7.75" r="0.6" />
			</svg></span
		></span
	>
{/snippet}

<!--
	One sentence: "Dzaky is a product designer that has", then what he has done
	on one of the case studies, which changes every few seconds. The whole
	sentence asks for that study; the small "i" says so.

	A screen reader gets the plain greeting as the heading and the button's own
	label, rather than words that rewrite themselves under it.

	Every sentence is also laid out, invisibly, in the same grid cell, so the
	heading is always as tall as the longest one and nothing below it jumps
	when the line changes.
-->
<!-- Whose work the line is about: the client's logo, changing with it. -->
<div class="crest" aria-hidden="true">
	{#each studies as each, i (each.slug)}
		{#if each.brand}
			<span class="logo" class:on={i === index && shown}><BrandMark brand={each.brand} scale={1.3} mono /></span>
		{/if}
	{/each}
</div>

<h2
	{id}
	class="headline"
	onpointerenter={() => (hovered = true)}
	onpointerleave={() => (hovered = false)}
	onfocusin={() => (focused = true)}
	onfocusout={() => (focused = false)}
>
	<span class="sr-only">{PROFILE.greeting}</span>
	{#each studies as ghost (ghost.slug)}
		<span class="ghost" aria-hidden="true">{@render sentence(ghost)}</span>
	{/each}
	<button
		type="button"
		class="pick"
		aria-label="Read the {study.name} case study"
		onclick={() => chat.send(caseStudyPrompt(study))}
	>
		<span aria-hidden="true">{@render sentence(study)}</span>
	</button>
</h2>

<style>
	.crest {
		display: grid;
		place-items: center;
		height: 1.75rem;
		margin-bottom: 1rem;
		color: var(--text);
	}

	.logo {
		grid-area: 1 / 1;
		opacity: 0;
		filter: blur(4px);
		transform: scale(0.96);
		transition:
			opacity 260ms ease,
			filter 260ms ease,
			transform 260ms ease;
	}

	.logo.on {
		opacity: 1;
		filter: none;
		transform: none;
	}

	.headline {
		display: grid;
	}

	.ghost,
	.pick {
		grid-area: 1 / 1;
		/* Sits at the top of the reserved space, right under the signet;
		   a shorter line leaves the room below it. */
		align-self: start;
		text-wrap: balance;
	}

	.ghost {
		visibility: hidden;
	}

	.pick {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		line-height: inherit;
		text-align: inherit;
		cursor: pointer;
	}

	.lead {
		color: var(--text-muted);
	}

	/* The underline is drawn transparent and coloured in on hover, so nothing
	   shifts when it appears. */
	.impact {
		text-decoration: underline 1px solid transparent;
		text-underline-offset: 0.18em;
		transition:
			opacity 260ms ease,
			filter 260ms ease,
			text-decoration-color 120ms ease;
	}

	.impact.out {
		opacity: 0;
		filter: blur(6px);
	}

	.pick:hover .impact {
		text-decoration-color: var(--text-muted);
	}

	.last {
		white-space: nowrap;
	}

	/* A small mark up at the line's top right, like a footnote. Nudged up
	   with `top` rather than `vertical-align`, which would push the line box
	   taller and spread a two-line heading apart. */
	.info {
		position: relative;
		top: -0.3em;
		width: 0.45em;
		height: 0.45em;
		margin-left: 0.12em;
		fill: none;
		stroke: var(--text-muted);
		stroke-width: 2.25;
		stroke-linecap: round;
		transition: stroke 120ms ease;
	}

	.info .dot {
		fill: var(--text-muted);
	}

	.pick:hover .info {
		stroke: var(--text);
	}

	.pick:hover .info .dot {
		fill: var(--text);
	}

	@media (prefers-reduced-motion: reduce) {
		.impact.out,
		.logo {
			filter: none;
			transform: none;
		}
	}
</style>
