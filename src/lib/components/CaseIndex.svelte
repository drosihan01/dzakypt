<script lang="ts">
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES } from '#lib/content.js';
</script>

<!--
	The index as cards rather than a numbered list. A list of three titles asks
	someone to type a follow-up before they have been given a reason to; a card
	carries the cover, the one-liner and the dates, and opening it is a click.

	Each card is one button, not a card with a link inside it. The whole thing
	is the target, which is both the larger hit area and the honest one — there
	is nothing else on a card to click.

	Clicking asks the question rather than opening a panel, so picking a study
	from the index and typing its name reach the same place: a turn in the
	transcript carrying the case-study artefact. The conversation stays the
	record of what was looked at, and the card from it can still be expanded
	full screen from its own header.
-->
<ul class="index" aria-label="Case studies">
	{#each CASE_STUDIES as study (study.slug)}
		<li>
			<button type="button" onclick={() => chat.send(`Tell me about ${study.name}`)}>
				{#if study.cover}
					<!-- Decorative here: the name and summary beside it already say
					     what this is, and the cover's own description is read in full
					     once the study is open. -->
					<img class="thumb" src={study.cover.src} alt="" />
				{:else}
					<span class="thumb blank" aria-hidden="true">{study.name.charAt(0)}</span>
				{/if}

				<span class="detail">
					<span class="name">{study.name}</span>
					<span class="summary">{study.summary}</span>
					<span class="period">{study.period}</span>
				</span>

				<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="m9 5 7 7-7 7" />
				</svg>
			</button>
		</li>
	{/each}
</ul>

<style>
	.index {
		display: grid;
		gap: 0.5rem;
		margin: 0.875rem 0 0;
		padding: 0;
		list-style: none;
	}

	button {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 1rem;
		width: 100%;
		padding: 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background 120ms ease,
			border-color 120ms ease;
	}

	button:hover {
		background: var(--surface);
		border-color: var(--border-strong);
	}

	/* Fixed box with the image cropped into it, so three covers of different
	   proportions still line their text up with each other. */
	.thumb {
		width: 5.5rem;
		height: 3.5rem;
		border-radius: 8px;
		object-fit: cover;
		background: var(--surface);
	}

	/* Studies with no cover yet get the initial rather than a broken frame —
	   the row keeps its rhythm while the images are still being made. */
	.blank {
		display: grid;
		place-items: center;
		font-family: var(--font-display);
		font-size: 1.25rem;
		color: var(--text-muted);
	}

	.detail {
		display: grid;
		gap: 0.125rem;
		min-width: 0;
	}

	.name {
		font-family: var(--font-display);
		font-size: 1.0625rem;
		line-height: 1.25;
	}

	/* Two lines of the one-liner, then clipped: enough to choose from, not
	   enough to turn the index into the case study. */
	.summary {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.period {
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.chev {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
		color: var(--text-muted);
	}

	@media (max-width: 30rem) {
		button {
			gap: 0.75rem;
			padding: 0.625rem;
		}

		.thumb {
			width: 4rem;
			height: 3rem;
		}

		/* The chevron is the first thing to go: the whole row is the target, so
		   it was only ever a hint, and the summary needs the width more. */
		.chev {
			display: none;
		}
	}
</style>
