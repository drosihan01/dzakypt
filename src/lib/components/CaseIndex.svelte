<script lang="ts">
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, caseStudyPrompt } from '#lib/content.js';
	import BrandMark from './BrandMark.svelte';

	/** The home card's headline finishes "Dzaky has…"; on its own it needs a capital. */
	const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
</script>

<!--
	The same brand cards as the home screen, laid out side by side so all of
	them can be scanned at once: who it was for (the logo), what it did (the
	headline and the figure) and what it's called. The first study is the
	strongest, so it runs the full width; the rest pair up below it.

	Each card is one button. Clicking asks the question rather than opening a
	panel, so picking a study here and typing its name reach the same place: a
	turn in the transcript carrying the case-study artefact.
-->
<ul class="index" aria-label="Case studies">
	{#each CASE_STUDIES as study (study.slug)}
		{@const brand = study.brand ?? {
			label: study.org,
			bg: 'var(--accent)',
			fg: 'var(--accent-text)'
		}}
		{@const stat = study.impact?.[0]}
		<li>
			<button
				type="button"
				class="card"
				style="--bg: {brand.bg}; --fg: {brand.fg};"
				onclick={() => chat.send(caseStudyPrompt(study))}
			>
				<span class="top">
					<BrandMark {brand} scale={1} />
					<span class="meta">
						{#if study.draft}<span class="draft">In progress</span>{/if}
						{study.period}
					</span>
				</span>

				<span class="headline">{capital(study.headline ?? study.tagline)}</span>

				<span class="foot">
					{#if stat}
						<span class="stat">
							<span class="value">{stat.value}</span>
							<span class="what">{stat.label}</span>
						</span>
					{/if}
					<span class="open">
						{study.name}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<path d="M5 12h14m0 0-6-6m6 6-6 6" />
						</svg>
					</span>
				</span>
			</button>
		</li>
	{/each}
</ul>

<style>
	.index {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
		margin: 0.875rem 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		min-width: 0;
	}

	li:first-child {
		grid-column: 1 / -1;
	}

	.card {
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: 1rem;
		min-height: 12.5rem;
		padding: 1.125rem 1.25rem 1.25rem;
		border: 0;
		border-radius: 18px;
		background: var(--bg);
		color: var(--fg);
		font: inherit;
		text-align: left;
		cursor: pointer;
		/* A hairline in the card's own ink, so the pale cards still have an
		   edge on a white page. */
		outline: 1px solid color-mix(in srgb, var(--fg) 12%, transparent);
		outline-offset: -1px;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.1),
			0 8px 22px rgb(0 0 0 / 0.14);
		transition:
			transform 200ms ease,
			box-shadow 200ms ease;
	}

	.card:hover {
		transform: translateY(-2px);
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.12),
			0 14px 32px rgb(0 0 0 / 0.22);
	}

	.card:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: 3px;
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 1.375rem;
	}

	.meta {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8125rem;
		font-weight: 500;
		opacity: 0.8;
		white-space: nowrap;
	}

	/* Outlined rather than filled: a status, not a call to action. */
	.draft {
		padding: 0 0.5rem;
		border: 1px solid color-mix(in srgb, var(--fg) 45%, transparent);
		border-radius: 999px;
		font-size: 0.75rem;
		line-height: 1.25rem;
	}

	.headline {
		align-self: center;
		font-family: var(--font-display);
		font-size: 1.5rem;
		line-height: 1.15;
		text-wrap: balance;
	}

	li:first-child .headline {
		font-size: clamp(1.625rem, 1.2rem + 0.9vw, 2rem);
	}

	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.75rem 1rem;
	}

	/* The figure, big, with what it measures on its baseline: the same proof
	   the home card leads with. */
	.stat {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		min-width: 0;
	}

	.value {
		font-size: 1.875rem;
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 0.9;
	}

	li:first-child .value {
		font-size: 2.25rem;
	}

	.what {
		font-size: 0.875rem;
		font-weight: 500;
		opacity: 0.85;
	}

	.open {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.open svg {
		width: 1rem;
		height: 1rem;
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform 200ms ease;
	}

	.card:hover .open svg {
		transform: translateX(3px);
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.open svg {
			transition: none;
		}

		.card:hover {
			transform: none;
		}
	}

	/* A phone has room for one card across. */
	@media (max-width: 36rem) {
		.index {
			grid-template-columns: minmax(0, 1fr);
		}

		.card {
			min-height: 11rem;
		}

		.headline,
		li:first-child .headline {
			font-size: 1.5rem;
		}

		.value,
		li:first-child .value {
			font-size: 1.875rem;
		}
	}
</style>
