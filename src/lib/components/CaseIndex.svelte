<script lang="ts">
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, caseStudyPrompt, studyHeadline } from '#lib/content.js';
</script>

<!--
	The case studies as a contents page rather than a wall of cards: numbered
	rows between hairlines, read down the column at the same width as the text.
	Each row says who it was for and when, what it did (the headline, in the
	display serif) and the one figure that proves it. The brand survives as a
	single dot of its colour, so the list stays quiet.

	Each row is one button. Clicking asks the question rather than opening a
	panel, so picking a study here and typing its name reach the same place: a
	turn in the transcript carrying the case-study artefact.
-->
<ol class="index" aria-label="Case studies">
	{#each CASE_STUDIES as study, i (study.slug)}
		{@const stat = study.impact?.[0]}
		<li style="--i: {i}">
			<button
				type="button"
				class="row"
				style="--dot: {study.brand?.bg ?? 'var(--text-muted)'}"
				onclick={() => chat.send(caseStudyPrompt(study))}
			>
				<span class="nth" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>

				<span class="main">
					<span class="kicker">
						<span class="dot" aria-hidden="true"></span>
						{study.brand?.label ?? study.org}{#if study.period}<span class="sep" aria-hidden="true"
								>·</span
							>{study.period}{/if}
					</span>
					<span class="headline">{study.headline ? studyHeadline(study) : study.tagline}</span>
					<span class="name">
						{study.name}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<path d="M5 12h14m0 0-6-6m6 6-6 6" />
						</svg>
					</span>
				</span>

				{#if stat}
					<span class="stat">
						<span class="value">{stat.value}</span>
						<span class="what">{stat.label}</span>
					</span>
				{/if}
			</button>
		</li>
	{/each}
</ol>

<style>
	.index {
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border);
	}

	li {
		border-bottom: 1px solid var(--border);
	}

	.row {
		position: relative;
		display: grid;
		grid-template-columns: 2.25rem minmax(0, 1fr) auto;
		align-items: start;
		gap: 0 1.25rem;
		width: 100%;
		padding: 1.375rem 0 1.5rem;
		border: 0;
		background: none;
		color: var(--text);
		font: inherit;
		text-align: left;
		cursor: pointer;
		isolation: isolate;
	}

	/* The hover wash runs a little past the text on both sides, so the words
	   stay on the column's edge while the highlight has room to breathe. */
	.row::before {
		content: '';
		position: absolute;
		inset: 0.25rem -0.75rem;
		z-index: -1;
		border-radius: 14px;
		background: var(--surface);
		opacity: 0;
		transition: opacity 200ms ease;
	}

	.row:hover::before {
		opacity: 1;
	}

	.row:focus-visible {
		outline: none;
	}

	.row:focus-visible::before {
		opacity: 1;
		outline: 2px solid var(--focus);
	}

	/* Old-style figures in the serif, like a book's contents. */
	.nth {
		padding-top: 0.125rem;
		font-family: var(--font-display);
		font-size: 0.9375rem;
		color: var(--text-muted);
		font-variant-numeric: oldstyle-nums;
	}

	.main {
		display: grid;
		gap: 0.375rem;
		min-width: 0;
	}

	.kicker {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	/* The brand, reduced to its colour. The ring keeps a pale one visible. */
	.dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--dot);
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--text) 18%, transparent);
	}

	.sep {
		opacity: 0.6;
	}

	.headline {
		font-family: var(--font-display);
		font-size: 1.4375rem;
		line-height: 1.2;
		text-wrap: balance;
	}

	.name {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		margin-top: 0.125rem;
		font-size: 0.875rem;
		color: var(--text-muted);
		transition: color 200ms ease;
	}

	.name svg {
		width: 0.9375rem;
		height: 0.9375rem;
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0;
		transform: translateX(-4px);
		transition:
			opacity 200ms ease,
			transform 200ms ease;
	}

	.row:hover .name {
		color: var(--text);
	}

	.row:hover .name svg,
	.row:focus-visible .name svg {
		opacity: 1;
		transform: none;
	}

	/* The proof, set like a pull figure: big serif numerals, what they
	   measure in small type under them. */
	.stat {
		display: grid;
		justify-items: end;
		gap: 0.25rem;
		max-width: 10rem;
		padding-top: 1.125rem;
		text-align: right;
	}

	.value {
		font-family: var(--font-display);
		font-size: 2rem;
		line-height: 1;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.what {
		font-size: 0.75rem;
		line-height: 1.35;
		color: var(--text-muted);
		text-wrap: balance;
	}

	/* The rows arrive one after another, like a page being set. */
	@media (prefers-reduced-motion: no-preference) {
		li {
			animation: arrive 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
			animation-delay: calc(80ms + var(--i) * 70ms);
		}
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(0.5rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.row::before,
		.name,
		.name svg {
			transition: none;
		}

		.name svg {
			transform: none;
		}
	}

	/* A phone: the figure moves under the headline instead of beside it. */
	@media (max-width: 36rem) {
		.row {
			grid-template-columns: 1.75rem minmax(0, 1fr);
			gap: 0 0.75rem;
		}

		.stat {
			grid-column: 2;
			grid-row: 2;
			display: flex;
			align-items: baseline;
			gap: 0.5rem;
			max-width: none;
			padding-top: 0.75rem;
			text-align: left;
		}

		.value {
			font-size: 1.5rem;
		}

		.headline {
			font-size: 1.3125rem;
		}

		.name svg {
			opacity: 1;
			transform: none;
		}
	}
</style>
