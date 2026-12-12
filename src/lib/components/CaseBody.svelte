<script lang="ts">
	import Markdown from './Markdown.svelte';
	import { BOOKING, type CaseStudy } from '#lib/content.js';

	let {
		study,
		/** Heading level to start at, so the card nests correctly under its turn. */
		level = 4,
		/** Full-screen: let images use the width, but hold prose to a measure. */
		wide = false
	}: { study: CaseStudy; level?: number; wide?: boolean } = $props();

	/** Anchor for a section, in the full-screen view only. */
	const anchor = (key: string) => (wide ? `full-${key}` : undefined);
	/** One level under the section headings, for each decision's title. */
	const sublevel = $derived(Math.min(level + 1, 6));
	// Dev-only nudge so the layout is visible before any images exist.
	const dev = import.meta.env.DEV;
</script>

<!--
	Ordered for someone skimming a stack of portfolios: the one-line result and
	its numbers first, then the facts of the job, then why it mattered, what he
	personally owned, the few calls that shaped it, and what changed. Every
	section can be read on its own.
-->
<div class="doc" class:wide id={anchor('overview')}>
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

	<p class="lede">{study.summary}</p>

	{#if study.impact?.length}
		<!-- Values in the body sans and the text colours, labels in sentence
		     case under them: they are figures to read, not decoration. -->
		<ul class="impact" aria-label="Results" data-n={study.impact.length}>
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

	{#if study.cover}
		<figure>
			<img src={study.cover.src} alt={study.cover.alt} loading="lazy" />
			{#if study.cover.caption}<figcaption>{study.cover.caption}</figcaption>{/if}
		</figure>
	{:else if dev}
		<p class="dev-note">
			No cover image yet — add <code>cover</code> to this case study in
			<code>src/lib/content.ts</code>. This note only shows in dev.
		</p>
	{/if}

	<section id={anchor('problem')}>
		<svelte:element this={`h${level}`} class="sub">The problem</svelte:element>
		<div class="prose"><Markdown text={study.problem} /></div>
	</section>

	{#if study.owned.length}
	<section id={anchor('role')}>
		<svelte:element this={`h${level}`} class="sub">What I owned</svelte:element>
		<ul class="owned">
			{#each study.owned as item (item)}
				<li>{item}</li>
			{/each}
		</ul>
	</section>
	{/if}

	{#if study.decisions.length}
	<section id={anchor('decisions')}>
		<svelte:element this={`h${level}`} class="sub">Key decisions</svelte:element>
		{#each study.decisions as decision (decision.title)}
			<div class="decision">
				<svelte:element this={`h${sublevel}`} class="decision-title"
					>{decision.title}</svelte:element
				>
				<div class="prose"><Markdown text={decision.body} /></div>
				{#if decision.shot}
					<!-- The picture sits with the call it shows, not in a gallery
					     after all of them. -->
					<figure class="shot">
						<img src={decision.shot.src} alt={decision.shot.alt} loading="lazy" />
						{#if decision.shot.caption}<figcaption>{decision.shot.caption}</figcaption>{/if}
					</figure>
				{/if}
			</div>
		{/each}
	</section>
	{/if}

	{#each study.shots ?? [] as shot (shot.src)}
		<figure>
			<img src={shot.src} alt={shot.alt} loading="lazy" />
			{#if shot.caption}<figcaption>{shot.caption}</figcaption>{/if}
		</figure>
	{/each}

	{#if study.outcome || study.quotes?.length || study.note}
	<section class="last" id={anchor('outcome')}>
		{#if study.outcome}
			<svelte:element this={`h${level}`} class="sub">Outcome</svelte:element>
			<div class="prose"><Markdown text={study.outcome} /></div>
		{/if}

		{#each study.quotes ?? [] as quote (quote.text)}
			<figure class="quote">
				<blockquote>“{quote.text}”</blockquote>
				<figcaption>{quote.by}</figcaption>
			</figure>
		{/each}

		{#if study.note}<p class="note">{study.note}</p>{/if}
	</section>
	{/if}
</div>

<style>
	/* Prose past ~44rem gets hard to track line to line, so only the figures
	   take the extra width in the full-screen view. */
	/* Quiet, but first: it sets expectations before the reader commits. */
	.draft {
		margin: 0 0 1.25rem;
		padding: 0.75rem 1rem;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius);
		background: var(--rail);
		font-size: 0.875rem;
		line-height: 1.5;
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

	.doc.wide :is(.draft, .lede, .impact, .facts, section, .dev-note) {
		max-width: 44rem;
	}

	/* Jumps land below the sticky section list, not under it. */
	.doc.wide,
	.doc.wide section {
		scroll-margin-top: var(--toc-offset, 2rem);
	}

	.doc.wide:focus,
	.doc.wide section:focus {
		outline: none;
	}

	.lede {
		margin: 0 0 1.25rem;
		font-size: 1.0625rem;
		line-height: 1.5;
		text-wrap: pretty;
	}

	.doc.wide .lede {
		font-size: 1.25rem;
	}

	/* All the results in one row. On a phone, three stay in a row and four
	   make a two-by-two, so no tile is ever left alone on a line. */
	.impact {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
		margin: 0 0 1.25rem;
		padding: 0;
		list-style: none;
	}

	/* A lone figure keeps a tile's width rather than stretching. */
	.impact[data-n='1'] {
		grid-template-columns: minmax(0, 14rem);
	}

	.impact[data-n='2'] {
		grid-template-columns: repeat(2, 1fr);
	}

	.impact[data-n='3'] {
		grid-template-columns: repeat(3, 1fr);
	}

	@media (max-width: 32rem) {
		.impact[data-n='4'] {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	.impact li {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.75rem 0.875rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}

	/* Sans, not the display serif: a figure set in decorative type reads as
	   ornament. Proportional digits, since tabular ones look loose this big. */
	.value {
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.1;
		color: var(--text);
	}

	.doc.wide .value {
		font-size: 1.75rem;
	}

	.label {
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--text-muted);
	}

	/* Three across a phone is tight: a size down so the values still fit. */
	@media (max-width: 32rem) {
		.impact li {
			padding: 0.625rem 0.75rem;
		}

		.value,
		.doc.wide .value {
			font-size: 1.25rem;
		}
	}

	/* The facts of the job, in a row between rules: the answers to "what was
	   your part, with whom, for whom, and when" before any of the story. */
	.facts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 0.75rem 1.5rem;
		margin: 0 0 1.75rem;
		padding: 0.875rem 0;
		border-block: 1px solid var(--border);
	}

	dt {
		margin-bottom: 0.125rem;
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	dd {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.4;
	}

	section {
		margin-bottom: 2rem;
	}

	section.last {
		margin-bottom: 0;
	}

	/* Section headings carry the skim, so they are in the text colour and a
	   size up from the body, not muted labels. */
	.sub {
		margin: 0 0 0.625rem;
		font-size: 1rem;
		font-weight: 600;
		color: var(--text);
	}

	.doc.wide .sub {
		font-size: 1.125rem;
	}

	.owned {
		margin: 0;
		padding-left: 1.25rem;
	}

	.owned li + li {
		margin-top: 0.25rem;
	}

	/* Each decision hangs off a rule, so the titles read as a list of calls
	   down the left edge and the reasoning sits under each one. */
	.decision {
		padding-left: 1rem;
		border-left: 2px solid var(--border);
	}

	.decision + .decision {
		margin-top: 1.25rem;
	}

	.decision-title {
		margin: 0 0 0.25rem;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--text);
	}

	.shot {
		margin: 1rem 0 0;
	}

	.quote {
		margin: 1.25rem 0 0;
	}

	.quote blockquote {
		margin: 0;
		padding-left: 1rem;
		border-left: 2px solid var(--border-strong);
		font-size: 1.0625rem;
		line-height: 1.45;
	}

	.quote figcaption {
		margin-top: 0.25rem;
		padding-left: 1rem;
	}

	.note {
		margin: 1.5rem 0 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	figure {
		margin: 0 0 1.75rem;
	}

	img {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}

	figcaption {
		margin-top: 0.5rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.dev-note {
		margin: 0 0 1.75rem;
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
