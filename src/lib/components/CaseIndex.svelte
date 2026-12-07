<script lang="ts">
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, caseStudyPrompt } from '#lib/content.js';
	import Signet from './Signet.svelte';

	/** "Stores live" reads as "300+ stores live" once it follows its figure.
	    Only the first letter drops, so "Projected ROI" keeps its acronym. */
	const lower = (label: string) => label.charAt(0).toLowerCase() + label.slice(1);
</script>

<!--
	Built to be scanned in a few seconds by someone with a stack of portfolios:
	who it was for, what it is, what it did, and what it looks like.

	The image sits on the right at a size where it can actually be read. A study
	with no image yet gets the signet on a quiet tile instead of a letter, so
	the three cards keep one rhythm and the gap reads as deliberate. Drop a
	`cover` into the study in content.ts and it replaces the tile.

	Each card is one button, not a card with a link inside it. The whole thing
	is the target, which is both the larger hit area and the honest one: there
	is nothing else on a card to click.

	Clicking asks the question rather than opening a panel, so picking a study
	from the index and typing its name reach the same place: a turn in the
	transcript carrying the case-study artefact.
-->
<ul class="index" aria-label="Case studies">
	{#each CASE_STUDIES as study (study.slug)}
		<li>
			<button type="button" onclick={() => chat.send(caseStudyPrompt(study))}>
				<span class="detail">
					<span class="meta">
						{[study.org, study.period].filter(Boolean).join(' · ')}
						{#if study.draft}<span class="draft">In progress</span>{/if}
					</span>
					<span class="name">{study.name}</span>
					<span class="tagline">{study.tagline}</span>
					{#if study.impact?.length}
						<span class="figures">
							{#each study.impact.slice(0, 2) as stat (stat.label)}
								<span class="figure"><b>{stat.value}</b> {lower(stat.label)}</span>
							{/each}
						</span>
					{/if}
				</span>

				{#if study.cover}
					<!-- Decorative here: the text beside it already says what this
					     is, and the cover's own description is read in full once the
					     study is open. -->
					<span class="media">
						<img src={study.cover.src} alt="" loading="lazy" />
					</span>
				{:else}
					<span class="media empty" aria-hidden="true">
						<Signet class="mark" />
					</span>
				{/if}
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
		grid-template-columns: 1fr 12rem;
		grid-template-areas: 'detail media';
		align-items: center;
		gap: 1.25rem;
		width: 100%;
		padding: 0.75rem 0.75rem 0.75rem 1.25rem;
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

	.detail {
		grid-area: detail;
		display: grid;
		min-width: 0;
		padding-block: 0.25rem;
	}

	/* Company first: it is the word a recruiter's eye looks for. */
	.meta {
		margin-bottom: 0.25rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	/* Outlined rather than filled: a status, not a call to action. */
	.draft {
		display: inline-block;
		margin-left: 0.375rem;
		padding: 0 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		font-size: 0.75rem;
		line-height: 1.25rem;
		color: var(--text-muted);
		white-space: nowrap;
	}

	.name {
		font-family: var(--font-display);
		font-size: 1.25rem;
		line-height: 1.25;
	}

	.tagline {
		margin-top: 0.125rem;
		font-size: 0.9375rem;
		line-height: 1.45;
		color: var(--text-muted);
	}

	/* The results, as figures: value in the text colour and weight, its label
	   muted after it, so the numbers carry the row at a glance. */
	.figures {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
		margin-top: 0.625rem;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.figure b {
		font-weight: 600;
		color: var(--text);
	}

	/* 16:10, the shape of a screen, so a UI cover crops the least. */
	.media {
		grid-area: media;
		display: block;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}

	.media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* UI reads from the top left, so that is the part worth keeping. */
		object-position: left top;
		transition: transform 300ms ease;
	}

	button:hover .media img {
		transform: scale(1.03);
	}

	.empty {
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}

	.empty :global(.mark) {
		width: 1.75rem;
		height: 1.75rem;
		opacity: 0.5;
	}

	@media (prefers-reduced-motion: reduce) {
		.media img,
		button:hover .media img {
			transition: none;
			transform: none;
		}
	}

	/* A phone has no room beside the text, so a real image moves on top and
	   runs the card's full width. The signet tile goes: a wide banner with
	   nothing in it would only push the study down the screen. */
	@media (max-width: 30rem) {
		button {
			grid-template-columns: 1fr;
			grid-template-areas:
				'media'
				'detail';
			gap: 0.75rem;
			padding: 0.5rem 0.5rem 0.875rem;
		}

		.detail {
			padding: 0 0.5rem;
		}

		.name {
			font-size: 1.125rem;
		}

		.empty {
			display: none;
		}
	}
</style>
