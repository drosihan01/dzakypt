<script lang="ts" module>
	import type { CaseStudy as Study } from '#lib/content.js';

	/**
	 * The sections a study's write-up has, in order, with the anchor each
	 * gets on its own page: what the page's contents list jumps between.
	 * Mirrors the conditions in the markup below.
	 */
	export function caseSections(study: Study) {
		return [
			{ id: 'problem', label: 'The problem' },
			...(study.solution ? [{ id: 'solution', label: 'The solution' }] : []),
			...(study.owned.length ? [{ id: 'owned', label: 'What I owned' }] : []),
			...(study.decisions.length ? [{ id: 'decisions', label: 'Key decisions' }] : []),
			...(study.outcome ? [{ id: 'outcome', label: 'Outcome' }] : []),
			...(study.next ? [{ id: 'next', label: "What's next" }] : [])
		];
	}
</script>

<script lang="ts">
	import Divider from './Divider.svelte';
	import Markdown from './Markdown.svelte';
	import { BOOKING, type CaseStudy } from '#lib/content.js';

	let {
		study,
		/** Heading level to start at, so sections nest under the study's title. */
		level = 4,
		/** On the study's own page, sections carry ids to jump to. In the
		    chat they don't, since a study can be there more than once. */
		anchors = false
	}: { study: CaseStudy; level?: number; anchors?: boolean } = $props();
	const anchor = (id: string) => (anchors ? id : undefined);
	/** One level under the section headings, for each decision's title. */
	const sublevel = $derived(Math.min(level + 1, 6));
	/** "01", "02"…: the calls read as a numbered run, the way an essay's parts do. */
	const nth = (i: number) => String(i + 1).padStart(2, '0');
	// Dev-only nudge so the layout is visible before any images exist.
	const dev = import.meta.env.DEV;
</script>

<!--
	Laid out like a long-form article (the title, blurb and byline above are
	CaseArticle's). The lead picture first, the way an essay opens on its
	image, then the numbers and the facts of the job, then the story in
	sections: why it mattered, what was made, what he owned, the calls that
	shaped it, what changed and what's next. Every section can be read on its
	own.

	Text holds to the reading column; pictures break out of it to the width of
	the chat pane, since the work is the thing worth seeing large. Sizes come
	from custom properties CaseArticle sets, so reading mode can open the whole
	page up in one place.
-->
<div class="doc">
	{#if study.draft}
		<p class="draft" role="note">
			<span class="draft-tag">In progress</span>
			This write-up is still being finished. The facts are real; the full story and the work
			itself are on the way.
			{#if BOOKING.url}
				For the walkthrough now, <a href={BOOKING.url} target="_blank" rel="noreferrer noopener"
					>book a call<span class="sr-only"> (opens in a new tab)</span></a
				>.
			{/if}
		</p>
	{/if}

	{#if study.cover}
		<figure class="bleed lead">
			<img src={study.cover.src} alt={study.cover.alt} loading="lazy" />
			{#if study.cover.caption}<figcaption>{study.cover.caption}</figcaption>{/if}
		</figure>
	{:else if dev}
		<p class="dev-note">
			No cover image yet — add <code>cover</code> to this case study in
			<code>src/lib/content.ts</code>. This note only shows in dev.
		</p>
	{/if}

	{#if study.impact?.length}
		<!-- The results as an article sets its figures: big numbers on a rule,
		     each with what it measures under it. -->
		<ul class="impact" aria-label="Results">
			{#each study.impact as stat (stat.label)}
				<li>
					<span class="value">{stat.value}</span>
					<span class="label">{stat.label}</span>
				</li>
			{/each}
		</ul>
	{/if}

	<dl class="facts">
		<div>
			<dt>Role</dt>
			<dd>{study.role}</dd>
		</div>
		{#if study.team}
			<div>
				<dt>Team</dt>
				<dd>{study.team}</dd>
			</div>
		{/if}
		{#if study.client}
			<div>
				<dt>Client</dt>
				<dd>{study.client}</dd>
			</div>
		{/if}
		{#if study.period}
			<div>
				<dt>Timeline</dt>
				<dd>{study.period}</dd>
			</div>
		{/if}
	</dl>

	<Divider />
	<section id={anchor('problem')}>
		<svelte:element this={`h${level}`} class="sub">The problem</svelte:element>
		<div class="prose"><Markdown text={study.problem} /></div>
	</section>

	{#if study.solution}
		<Divider />
		<section id={anchor('solution')}>
			<svelte:element this={`h${level}`} class="sub">The solution</svelte:element>
			<div class="prose"><Markdown text={study.solution} /></div>
		</section>
	{/if}

	{#if study.owned.length}
		<Divider />
		<section id={anchor('owned')}>
			<svelte:element this={`h${level}`} class="sub">What I owned</svelte:element>
			<ul class="owned">
				{#each study.owned as item (item)}
					<li>{item}</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if study.decisions.length}
		<Divider />
		<section id={anchor('decisions')}>
			<svelte:element this={`h${level}`} class="sub">Key decisions</svelte:element>
			{#each study.decisions as decision, i (decision.title)}
				<div class="decision">
					<svelte:element this={`h${sublevel}`} class="decision-title"
						><span class="nth" aria-hidden="true">{nth(i)}</span>{decision.title}</svelte:element
					>
					<div class="prose"><Markdown text={decision.body} /></div>
				</div>
				{#if decision.shot}
					<!-- The picture sits with the call it shows, not in a gallery
					     after all of them. -->
					<figure class="bleed">
						<img src={decision.shot.src} alt={decision.shot.alt} loading="lazy" />
						{#if decision.shot.caption}<figcaption>{decision.shot.caption}</figcaption>{/if}
					</figure>
				{/if}
			{/each}
		</section>
	{/if}

	{#each study.shots ?? [] as shot (shot.src)}
		<figure class="bleed">
			<img src={shot.src} alt={shot.alt} loading="lazy" />
			{#if shot.caption}<figcaption>{shot.caption}</figcaption>{/if}
		</figure>
	{/each}

	{#if study.outcome || study.quotes?.length || study.note}
		<Divider />
		<section id={study.outcome ? anchor('outcome') : undefined}>
			{#if study.outcome}
				<svelte:element this={`h${level}`} class="sub">Outcome</svelte:element>
				<div class="prose"><Markdown text={study.outcome} /></div>
			{/if}

			{#each study.quotes ?? [] as quote (quote.text)}
				<figure class="quote">
					<blockquote>{quote.text}</blockquote>
					<figcaption>{quote.by}</figcaption>
				</figure>
			{/each}

			{#if study.note}<p class="note">{study.note}</p>{/if}
		</section>
	{/if}

	{#if study.next}
		<Divider />
		<section id={anchor('next')}>
			<svelte:element this={`h${level}`} class="sub">What's next</svelte:element>
			<div class="prose"><Markdown text={study.next} /></div>
		</section>
	{/if}
</div>

<style>
	/* The reading sizes, with CaseArticle's values for this mode. */
	.doc {
		--size: var(--read-size, 1.0625rem);
		--leading: var(--read-leading, 1.7);
		--block: var(--read-block, 1.75rem);
		font-size: var(--size);
		line-height: var(--leading);
	}

	/* Quiet, but first: it sets expectations before the reader commits. */
	.draft {
		margin: 0 0 var(--block);
		padding: 0.75rem 1rem;
		border-left: 2px solid var(--border-strong);
		background: var(--rail);
		border-radius: 0 var(--radius) var(--radius) 0;
		font-size: 0.875rem;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.draft a {
		color: var(--text);
		text-underline-offset: 0.2em;
	}

	.draft-tag {
		margin-right: 0.375rem;
		font-weight: 600;
		color: var(--text);
	}

	/* Figures, as an article sets them: no boxes, big numbers on a hairline,
	   what each measures under it in the small muted size. As many across as
	   fit, two on a phone. */
	.impact {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 1.5rem 1.75rem;
		margin: 0 0 var(--block);
		padding: 0;
		list-style: none;
	}

	.impact li {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		padding-top: 0.875rem;
		border-top: 1px solid var(--border-strong);
	}

	/* Sans, not the display serif: a figure set in decorative type reads as
	   ornament. */
	.value {
		font-size: var(--read-figure, 2rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1;
		color: var(--text);
	}

	.label {
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--text-muted);
	}

	@media (max-width: 32rem) {
		.impact {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 1.25rem;
		}
	}

	/* The facts of the job, small and quiet in a row: the answers to "what was
	   your part, with whom, for whom, and when" before the story. */
	.facts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 1rem 1.75rem;
		margin: 0;
		padding: 1rem 0 0;
		line-height: 1.45;
	}

	dt {
		margin-bottom: 0.25rem;
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	dd {
		margin: 0;
		font-size: 0.9375rem;
	}

	section {
		margin: 0;
	}

	/* Section heads in the display serif, a clear step up from the text, with
	   room above set by the divider and a beat below. */
	.sub {
		margin: 0 0 1rem;
		font-family: var(--font-display);
		font-size: var(--read-head, 1.625rem);
		font-weight: 400;
		line-height: 1.2;
		letter-spacing: -0.005em;
		color: var(--text);
	}

	/* Paragraphs a full line apart, the way long-form text breathes. */
	.doc :global(.prose) > :global(:not(:first-child)) {
		margin-top: 1em;
	}

	.doc :global(.prose li + li) {
		margin-top: 0.5em;
	}

	.doc :global(.prose strong) {
		font-weight: 600;
		color: var(--text);
	}

	.owned {
		margin: 0;
		padding-left: 1.25rem;
	}

	.owned li {
		padding-left: 0.25rem;
	}

	.owned li + li {
		margin-top: 0.5em;
	}

	.owned li::marker {
		color: var(--text-muted);
	}

	/* Each call numbered in the serif, small and muted above its title. */
	.decision + .decision,
	figure + .decision {
		margin-top: var(--block);
	}

	.decision-title {
		margin: 0 0 0.5rem;
		font-family: var(--font-display);
		font-size: var(--read-subhead, 1.25rem);
		font-weight: 400;
		line-height: 1.3;
		color: var(--text);
	}

	.nth {
		display: block;
		margin-bottom: 0.25rem;
		font-family: var(--font-display);
		font-size: 0.8125rem;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	/* Pull quote: the display serif, big, with a hanging mark instead of a rule. */
	.quote {
		position: relative;
		margin: var(--block) 0 0;
		padding-left: 1.75rem;
	}

	.quote blockquote {
		margin: 0;
		font-family: var(--font-display);
		font-size: var(--read-quote, 1.5rem);
		line-height: 1.35;
		color: var(--text);
	}

	.quote blockquote::before {
		content: '“';
		position: absolute;
		left: 0;
		top: -0.25rem;
		font-family: var(--font-display);
		font-size: 2.75rem;
		line-height: 1;
		color: var(--text-muted);
	}

	.quote figcaption {
		margin-top: 0.75rem;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.quote figcaption::before {
		content: '— ';
	}

	.note {
		margin: var(--block) 0 0;
		font-size: 0.8125rem;
		line-height: 1.5;
		color: var(--text-muted);
	}

	figure {
		margin: var(--block) 0 0;
	}

	/* The opening picture sits right under the byline, with the figures after
	   it. */
	figure.lead {
		margin-block: 0 var(--block);
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}

	figcaption {
		margin-top: 0.75rem;
		font-size: 0.8125rem;
		line-height: 1.5;
		color: var(--text-muted);
	}

	/* Out of the reading column to the width of the chat pane, less the
	   column's gutter, centred on the column: the same breakout as cards in
	   answers (MessageItem), measured off the scroller's container. --col is
	   the column's text width, worked out the same way the page sets it. */
	.bleed {
		--w: min(80rem, 100cqw - 2 * var(--gutter, 1rem));
		--col: calc(min(var(--measure), 100cqw) - 2 * var(--gutter, 1rem));
		width: var(--w);
		margin-left: calc((var(--col) - var(--w)) / 2);
	}

	/* The caption goes back into the column, lined up with the text. */
	.bleed figcaption {
		max-width: var(--col);
		margin-left: calc((var(--w) - var(--col)) / 2);
	}

	/* Motion. The lead picture opens: it starts cropped in and a touch close,
	   and settles to its full frame as the title finishes. After that, each
	   section and picture rises into place as it scrolls into view, tied to
	   the scroll itself where the browser can do that, and simply there where
	   it can't. Nothing moves for anyone who has asked for less motion. */
	@media (prefers-reduced-motion: no-preference) {
		figure.lead img {
			animation: open 1400ms cubic-bezier(0.2, 0.75, 0.15, 1) both;
			animation-delay: calc(140ms + var(--words, 6) * 55ms + 300ms);
		}

		@supports (animation-timeline: view()) {
			section,
			figure:not(.lead),
			.impact li,
			.facts > div {
				animation: arrive linear both;
				animation-timeline: view();
				animation-range: entry 0% entry 60%;
			}
		}
	}

	@keyframes open {
		from {
			clip-path: inset(6% 8% round var(--radius-lg));
			transform: scale(1.06);
			opacity: 0;
		}
		40% {
			opacity: 1;
		}
		to {
			clip-path: inset(0 0 round var(--radius-lg));
			transform: scale(1);
		}
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(28px);
		}
	}

	.dev-note {
		margin: 0 0 var(--block);
		padding: 0.875rem 1rem;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius);
		color: var(--text-muted);
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	code {
		font-family: var(--font-mono);
		font-size: 0.9em;
	}
</style>
