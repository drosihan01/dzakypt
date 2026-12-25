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
			...(study.findings?.length
				? [{ id: 'findings', label: study.labels?.findings ?? 'What I found' }]
				: []),
			...(study.owned.length ? [{ id: 'owned', label: 'What I owned' }] : []),
			...(study.decisions.length
				? [{ id: 'decisions', label: study.labels?.decisions ?? 'Key decisions' }]
				: []),
			...(study.testing ? [{ id: 'testing', label: study.labels?.testing ?? 'Testing' }] : []),
			...(study.outcome ? [{ id: 'outcome', label: 'Outcome' }] : []),
			...(study.shots?.length ? [{ id: 'gallery', label: 'Gallery' }] : [])
		];
	}

	/** Plays a recording only while it's on screen, and never for anyone who
	    asked for less motion: they get its still frame and the controls. */
	function playWhenSeen(video: HTMLVideoElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			video.controls = true;
			return;
		}
		let seen = false;
		const play = () =>
			video.play().catch((e) => {
				// Autoplay refused: let them start it. Anything else (a hidden
				// tab, say) is retried when the tab is back.
				if (e.name === 'NotAllowedError') video.controls = true;
			});
		const io = new IntersectionObserver(([entry]) => {
			seen = entry.isIntersecting;
			if (seen) play();
			else video.pause();
		});
		const back = () => document.visibilityState === 'visible' && seen && play();
		io.observe(video);
		document.addEventListener('visibilitychange', back);
		return {
			destroy: () => {
				io.disconnect();
				document.removeEventListener('visibilitychange', back);
			}
		};
	}
</script>

<script lang="ts">
	import Divider from './Divider.svelte';
	import MorningFigure from './MorningFigure.svelte';
	import FloorFigure from './FloorFigure.svelte';
	import PuzzleFigure from './PuzzleFigure.svelte';
	import ThreadFigure from './ThreadFigure.svelte';
	import ValueChart from './ValueChart.svelte';
	import CompareChart from './CompareChart.svelte';
	import Markdown from './Markdown.svelte';
	import { BOOKING, type CaseStudy, type Image, type Stat } from '#lib/content.js';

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
	sections: why it mattered, what research found, what he owned, the calls
	that shaped it, how it was tested, what changed, then a gallery. Every
	section can be read on its own.

	Text holds to the reading column. The lead picture breaks out of it to the
	width of the chat pane, as the hero; every other picture stays in the
	column with the text it belongs to. Sizes come
	from custom properties CaseArticle sets, so reading mode can open the whole
	page up in one place.
-->
<!-- A picture, or while there isn't one yet, an empty frame saying what
     goes there. -->
{#snippet picture(image: Image, lead = false)}
	<figure class:bleed={lead} class:lead class:tall={!!image.ratio}>
		{#if image.video}
			<video
				src={image.video}
				poster={image.src}
				aria-label={image.alt}
				muted
				loop
				playsinline
				preload="none"
				use:playWhenSeen
			></video>
		{:else if image.src}
			<img src={image.src} alt={image.alt} loading="lazy" />
		{:else}
			<div
				class="slot"
				role="img"
				aria-label="Image to come: {image.alt}"
				class:shaped={image.ratio}
				style:aspect-ratio={image.ratio}
			>
				<span class="slot-tag">Image to come</span>
				<span class="slot-text">{image.alt}</span>
			</div>
		{/if}
		{#if image.caption}<figcaption>{image.caption}</figcaption>{/if}
	</figure>
{/snippet}

<!-- A cell of the gallery's bento grid: the picture on a tile, light or
     dark, its caption a chip on top. A photo can fill the tile instead. -->
{#snippet cell(image: Image)}
	<figure
		class="cell {image.bento ?? ''}"
		class:dark={image.tone === 'dark'}
		class:fill={image.fill}
		class:captioned={!!image.caption}
	>
		<div class="tile">
			{#if image.video}
				<video
					src={image.video}
					poster={image.src}
					aria-label={image.alt}
					muted
					loop
					playsinline
					preload="none"
					use:playWhenSeen
				></video>
			{:else if image.src}
				<!-- Small in its tile, so it opens full size to read. -->
				<a class="zoom" href={image.src} target="_blank" rel="noopener">
					<img src={image.src} alt={image.alt} loading="lazy" />
					<span class="sr-only">(opens full size in a new tab)</span>
				</a>
			{/if}
		</div>
		{#if image.caption}<figcaption>{image.caption}</figcaption>{/if}
	</figure>
{/snippet}

<!-- Big numbers on a rule, each with what it measures under it. -->
{#snippet figures(stats: Stat[], label?: string)}
	<ul class="impact" aria-label={label}>
		{#each stats as stat (stat.label)}
			<li>
				<span class="value">{stat.value}</span>
				<span class="label">{stat.label}</span>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet points(items: string[])}
	<ul class="points">
		{#each items as item (item)}<li>{item}</li>{/each}
	</ul>
{/snippet}

<div class="doc">
	{#if study.draft}
		<p class="draft" role="note">
			<span class="draft-tag">In progress</span>
			This write-up is still being finished. The facts are real; the full story and the work itself are
			on the way.
			{#if BOOKING.url}
				For the walkthrough now, <a href={BOOKING.url} target="_blank" rel="noreferrer noopener"
					>book a call<span class="sr-only"> (opens in a new tab)</span></a
				>.
			{/if}
		</p>
	{/if}

	{#if study.cover}
		{@render picture(study.cover, true)}
	{:else if dev}
		<p class="dev-note">
			No cover image yet — add <code>cover</code> to this case study in
			<code>src/lib/content.ts</code>. This note only shows in dev.
		</p>
	{/if}

	{#if study.impact?.length}
		<!-- The results as an article sets its figures: big numbers on a rule,
		     each with what it measures under it. -->
		{@render figures(study.impact, 'Results')}
	{/if}

	<dl class="facts">
		<div>
			<dt>Role</dt>
			<dd>
				{study.role}
				{#if study.scope?.length}{@render points(study.scope)}{/if}
			</dd>
		</div>
		{#if study.team}
			<div>
				<dt>Team</dt>
				<dd
					>{#if typeof study.team === 'string'}{study.team}{:else}{@render points(
							study.team
						)}{/if}</dd
				>
			</div>
		{/if}
		{#if study.client}
			<div>
				<dt>Client</dt>
				<dd>{study.client}</dd>
			</div>
		{/if}
		{#if study.period && !study.factsWithoutTimeline}
			<div>
				<dt>Timeline</dt>
				<dd>{study.period}</dd>
			</div>
		{/if}
	</dl>

	{#if study.tryIt}
		<div class="try">
			<span class="try-title">{study.tryIt.title}</span>
			{#each study.tryIt.links as link (link.href)}
				<a href={link.href} target="_blank" rel="noreferrer noopener"
					>{link.label}<span class="sr-only"> (opens in a new tab)</span></a
				>
			{/each}
			{#if study.tryIt.note}<span class="try-note">{study.tryIt.note}</span>{/if}
		</div>
	{/if}

	<Divider />
	<section id={anchor('problem')}>
		<svelte:element this={`h${level}`} class="sub">The problem</svelte:element>
		<div class="prose"><Markdown text={study.problem} /></div>
		{#if study.problemFigure === 'desk-puzzle'}<PuzzleFigure />
		{:else if study.problemFigure === 'staff-thread'}<ThreadFigure />{/if}
	</section>

	{#if study.findings?.length}
		<Divider />
		<section id={anchor('findings')}>
			<svelte:element this={`h${level}`} class="sub"
				>{study.labels?.findings ?? 'What I found'}</svelte:element
			>
			{#if study.research}<div class="prose research"><Markdown text={study.research} /></div>{/if}
			{#if study.researchShot}{@render picture(study.researchShot)}{/if}
			{#each study.findings as finding, i (finding.title)}
				<div class="decision">
					<svelte:element this={`h${sublevel}`} class="decision-title"
						><span class="nth" aria-hidden="true">{nth(i)}</span>{finding.title}</svelte:element
					>
					<div class="prose"><Markdown text={finding.body} /></div>
					{#if study.researchFigure === 'manager-morning'}<MorningFigure act={i} />
					{:else if study.researchFigure === 'shop-floor'}<FloorFigure act={i} />{/if}
				</div>
			{/each}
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
			<svelte:element this={`h${level}`} class="sub"
				>{study.labels?.decisions ?? 'Key decisions'}</svelte:element
			>
			{#each study.decisions as decision, i (decision.title)}
				{@const finding = decision.answers ? study.findings?.[decision.answers - 1] : undefined}
				<div class="decision">
					<svelte:element this={`h${sublevel}`} class="decision-title"
						><span class="nth" aria-hidden="true">{nth(i)}</span>{decision.title}</svelte:element
					>
					{#if finding && decision.answers}
						<!-- The finding this part of the build answers, so the research
						     reads straight through to what was made. -->
						<p class="answers">
							<span class="answers-tag">Answers {nth(decision.answers - 1)}</span>
							{finding.title}
						</p>
					{/if}
					<div class="prose"><Markdown text={decision.body} /></div>
				</div>
				{#if decision.shot}
					<!-- The picture sits with the call it shows, not in a gallery
					     after all of them. -->
					{@render picture(decision.shot)}
				{/if}
			{/each}
		</section>
	{/if}

	{#if study.testing}
		<Divider />
		<section id={anchor('testing')}>
			<svelte:element this={`h${level}`} class="sub"
				>{study.labels?.testing ?? 'Testing'}</svelte:element
			>
			{#each [study.testing].flat() as part, i (i)}
				{#if typeof part === 'string'}
					<div class="prose"><Markdown text={part} /></div>
				{:else if Array.isArray(part)}
					{@render figures(part)}
				{:else if part.kind === 'value'}
					<ValueChart chart={part} />
				{:else}
					<CompareChart chart={part} />
				{/if}
			{/each}
		</section>
	{/if}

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

	{#if study.shots?.length}
		<Divider />
		<section id={anchor('gallery')}>
			<svelte:element this={`h${level}`} class="sub">Gallery</svelte:element>
			<div class="gallery">
				{#each study.shots as shot (shot.alt)}
					{@render cell(shot)}
				{/each}
			</div>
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

	/* Figures inside a section sit between paragraphs, spaced like them. */
	.prose + .impact {
		margin-top: var(--block);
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

	/* Dot points in the facts: short, muted bullets, scannable at a glance. */
	.points {
		margin: 0.25rem 0 0;
		padding-left: 1rem;
	}

	dd > .points:first-child {
		margin-top: 0;
	}

	.points li + li {
		margin-top: 0.125rem;
	}

	.points li::marker {
		color: var(--text-muted);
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
	.research + .decision,
	figure + .decision {
		margin-top: var(--block);
	}

	.answers {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 0.5rem;
		margin: 0 0 0.75rem;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--text-muted);
	}

	.answers-tag {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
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

	img,
	video {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}

	/* Where to try it: a short line, then the links as buttons. */
	.try {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.625rem;
		margin-top: 1.5rem;
	}

	.try-title {
		margin-right: 0.25rem;
		font-size: 0.9375rem;
		font-weight: 600;
	}

	.try a {
		padding: 0.4375rem 0.875rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		font-size: 0.875rem;
		color: var(--text);
		text-decoration: none;
	}

	.try a:hover {
		background: var(--surface);
	}

	.try-note {
		flex-basis: 100%;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	/* A tall picture, such as a phone screen, keeps to a phone's width. */
	figure.tall img,
	figure.tall video {
		width: min(100%, 22rem);
		margin-inline: auto;
	}

	/* The gallery: a bento grid, wider than the text. Four columns of square
	   cells (two where it's narrow); a picture takes one, or spans two across,
	   two down, or both, and the grid packs them tight. */
	.gallery {
		--gap: 0.75rem;
		--cols: 4;
		--w: min(60rem, 100cqw - 2 * var(--gutter, 1rem));
		--col: calc(min(var(--measure), 100cqw) - 2 * var(--gutter, 1rem));
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		grid-auto-rows: calc((var(--w) - (var(--cols) - 1) * var(--gap)) / var(--cols));
		grid-auto-flow: row dense;
		gap: var(--gap);
		width: var(--w);
		margin-top: var(--block);
		margin-left: calc((var(--col) - var(--w)) / 2);
	}

	@container (max-width: 40rem) {
		.gallery {
			--cols: 2;
		}
	}

	.cell {
		position: relative;
		margin: 0;
		min-width: 0;
	}

	.cell.big {
		grid-column: span 2;
		grid-row: span 2;
	}

	.cell.wide {
		grid-column: span 2;
	}

	.cell.tall {
		grid-row: span 2;
	}

	/* The tile: the soft gradient the recordings are shot on, or a dark one
	   for a light screen; the picture centred on it with a shadow. */
	.tile {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		place-items: center;
		height: 100%;
		padding: 1.25rem;
		overflow: hidden;
		border-radius: var(--radius-lg);
		background: linear-gradient(135deg, #f0f2f9, #d6deea 50%, #bccadd);
	}

	.big .tile {
		padding: 2.25rem;
	}

	.captioned .tile {
		padding-bottom: 3.75rem;
	}

	.dark .tile {
		background: linear-gradient(135deg, #2c2f36, #17191d 55%, #0e0f12);
	}

	.zoom {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		place-items: center;
		width: 100%;
		height: 100%;
		cursor: zoom-in;
	}

	.zoom:focus-visible {
		outline: none;
	}

	.zoom:focus-visible img {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	.tile img,
	.tile video {
		width: auto;
		height: auto;
		max-width: 100%;
		max-height: 100%;
		border: 0;
		border-radius: 0.5rem;
		background: none;
		box-shadow: 0 1rem 2rem -0.75rem rgb(30 45 70 / 0.45);
	}

	.dark .tile img,
	.dark .tile video {
		box-shadow: 0 1rem 2.5rem -0.5rem rgb(0 0 0 / 0.7);
	}

	/* A photo fills its tile, cropped to fit. */
	.fill .tile {
		padding: 0;
	}

	.fill .tile img {
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		border-radius: 0;
		object-fit: cover;
		box-shadow: none;
	}

	/* The caption, a chip in the tile's corner. */
	.cell figcaption {
		position: absolute;
		bottom: 0.75rem;
		left: 0.75rem;
		max-width: calc(100% - 1.5rem);
		margin: 0;
		padding: 0.3125rem 0.625rem;
		border-radius: 999px;
		font-size: 0.75rem;
		line-height: 1.3;
		color: #16181d;
		background: rgb(255 255 255 / 0.78);
		backdrop-filter: blur(6px);
		pointer-events: none;
	}

	.dark figcaption {
		color: #eceef2;
		background: rgb(0 0 0 / 0.5);
	}

	/* A lift on hover, for anyone who hasn't asked for less motion. */
	@media (prefers-reduced-motion: no-preference) and (hover: hover) {
		.tile img,
		.tile video {
			transition:
				transform 350ms cubic-bezier(0.2, 0.75, 0.15, 1),
				box-shadow 350ms ease;
		}

		.cell:hover .tile img,
		.cell:hover .tile video {
			transform: translateY(-4px) scale(1.02);
			box-shadow: 0 1.5rem 2.5rem -0.75rem rgb(30 45 70 / 0.55);
		}

		.fill .tile img {
			transition: transform 600ms cubic-bezier(0.2, 0.75, 0.15, 1);
		}

		.cell.fill:hover .tile img {
			transform: scale(1.04);
			box-shadow: none;
		}
	}

	/* Where a picture will go: the frame it will fill, dashed, saying what. */
	.slot {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		aspect-ratio: 16 / 10;
		max-height: 80vh;
		margin-inline: auto;
		padding: 1.5rem;
		border: 1px dashed var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
		text-align: center;
	}

	/* A frame with its own shape, such as a phone's, keeps to a phone's
	   width instead of stretching across the pane. */
	.slot.shaped {
		width: min(100%, 22rem);
		max-height: none;
	}

	.slot-tag {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.slot-text {
		max-width: 32rem;
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--text-muted);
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
		figure.lead img,
		figure.lead video {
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
