<script lang="ts">
	import CaseBody from './CaseBody.svelte';
	import { CASE_STUDIES } from '#lib/content.js';
	import { docs } from '#lib/docs.svelte.js';
	import { trapfocus } from '#lib/trapfocus.js';

	const study = $derived(docs.expanded);

	/* Neighbours for the previous/next links at the foot of the page, the way
	   a docs site walks you through its pages in order. */
	const index = $derived(study ? CASE_STUDIES.findIndex((s) => s.slug === study.slug) : -1);
	const prev = $derived(index > 0 ? CASE_STUDIES[index - 1] : undefined);
	const next = $derived(index >= 0 ? CASE_STUDIES[index + 1] : undefined);

	/* Every word a reader would read, at 220 a minute, never under one. */
	const minutes = $derived.by(() => {
		if (!study) return 0;
		const text = [
			study.summary,
			study.problem,
			...study.owned,
			...study.decisions.flatMap((d) => [d.title, d.body]),
			study.outcome ?? '',
			...(study.quotes ?? []).map((q) => q.text)
		].join(' ');
		return Math.max(1, Math.round(text.split(/\s+/).length / 220));
	});

	/* Moving between studies from inside the sheet: back to the top of the new
	   one, and focus on its title so a screen reader announces the change. The
	   first open is left to the focus trap. */
	let shown: string | undefined;
	$effect(() => {
		const slug = study?.slug;
		if (!slug || slug === shown) return;
		const first = shown === undefined;
		shown = slug;
		if (first) return;
		scroller?.scrollTo({ top: 0 });
		document.getElementById('full-title')?.focus({ preventScroll: true });
	});

	$effect(() => {
		if (!study) shown = undefined;
	});

	/* The go-to-section list. Same order as CaseBody lays them out, and only
	   the sections a draft actually has. */
	const SECTIONS = $derived(
		[
			{ id: 'overview', label: 'Overview', has: true },
			{ id: 'problem', label: 'The problem', has: true },
			{ id: 'role', label: 'What I owned', has: Boolean(study?.owned.length) },
			{ id: 'decisions', label: 'Key decisions', has: Boolean(study?.decisions.length) },
			{ id: 'outcome', label: 'Outcome', has: Boolean(study?.outcome) }
		].filter((s) => s.has)
	);

	let scroller = $state<HTMLDivElement | null>(null);
	let active = $state('overview');
	/** Until when a jump is still scrolling, so the spy doesn't flicker through
	    the sections in between. A timestamp rather than a timer: nothing to
	    clear, so nothing can leave it stuck on. */
	let jumpUntil = 0;

	/* Scroll spy: the current section is the last one whose top has scrolled
	   up past a line just under the top of the reading area. */
	function spy() {
		if (!scroller || performance.now() < jumpUntil) return;
		// The reading area starts under the chip row when it is pinned across
		// the top (narrow screens), and at the scroller's own edge otherwise.
		const toc = scroller.querySelector<HTMLElement>('.toc');
		const pinned = window.matchMedia('(max-width: 64rem)').matches;
		const top =
			pinned && toc ? toc.getBoundingClientRect().bottom : scroller.getBoundingClientRect().top;
		const line = top + 96;
		let current = SECTIONS[0].id;
		for (const s of SECTIONS) {
			const el = document.getElementById(`full-${s.id}`);
			if (el && el.getBoundingClientRect().top <= line) current = s.id;
		}
		// The last section can be too short to reach the line; at the very
		// bottom it is the one being read.
		if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
			current = SECTIONS[SECTIONS.length - 1].id;
		}
		active = current;
	}

	function go(id: string) {
		const el = document.getElementById(`full-${id}`);
		if (!el) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		active = id;
		jumpUntil = performance.now() + (reduce ? 50 : 700);
		el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
		// Focus follows, so a keyboard or screen reader user lands in the section
		// they asked for instead of staying on the list.
		// tabindex -1 makes the section focusable without adding it to the tab
		// order. Set here rather than in the markup, where it would be on every
		// section all the time.
		el.setAttribute('tabindex', '-1');
		el.focus({ preventScroll: true });
	}

	$effect(() => {
		void study;
		active = 'overview';
	});

	/* On a phone the chips can run past the edge. Keep the current one in
	   view as the reader moves down the page, without touching the page's own
	   vertical scroll. */
	$effect(() => {
		void active;
		const row = scroller?.querySelector<HTMLElement>('.toc ul');
		const chip = row?.querySelector<HTMLElement>('[aria-current]');
		if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
		const r = row.getBoundingClientRect();
		const c = chip.getBoundingClientRect();
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const behavior = reduce ? 'auto' : 'smooth';
		if (c.left < r.left) row.scrollTo({ left: row.scrollLeft + c.left - r.left - 16, behavior });
		else if (c.right > r.right)
			row.scrollTo({ left: row.scrollLeft + c.right - r.right + 16, behavior });
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && docs.isExpanded) docs.collapse();
	}}
/>

{#if study}
	<!-- A deliberate full-screen read: modal, so Tab stays inside and Escape leaves. -->
	<div
		class="sheet"
		role="dialog"
		aria-modal="true"
		aria-labelledby="full-title"
		use:trapfocus={true}
	>
		<header class="bar">
			<nav aria-label="Breadcrumb">
				<ol class="crumbs">
					<li>DzakyPT</li>
					<li>Case studies</li>
					<li aria-current="page">{study.name}</li>
				</ol>
			</nav>
			<button type="button" class="icon-btn" onclick={() => docs.collapse()}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="m6 6 12 12M18 6 6 18" />
				</svg>
				<span class="sr-only">Close full screen</span>
			</button>
		</header>

		<div class="scroll" bind:this={scroller} onscroll={spy}>
			<div class="inner">
				<!-- Every study, so a reader can move across without going back to
				     the chat. Wide screens only; narrower ones use the links at the
				     foot of the page. -->
				<nav class="side" aria-label="Case studies">
					<p class="side-label">Case studies</p>
					<ul>
						{#each CASE_STUDIES as s (s.slug)}
							<li>
								<button
									type="button"
									aria-current={s.slug === study.slug ? 'page' : undefined}
									onclick={() => docs.expand(s.slug)}
								>
									<span class="side-name">{s.name}</span>
									{#if s.client}<span class="side-client">{s.client}</span>{/if}
								</button>
							</li>
						{/each}
					</ul>
				</nav>

				<nav class="toc" aria-label="Sections">
					<p class="toc-label" aria-hidden="true">On this page</p>
					<ul>
						{#each SECTIONS as s (s.id)}
							<li>
								<button
									type="button"
									aria-current={active === s.id ? 'location' : undefined}
									onclick={() => go(s.id)}>{s.label}</button
								>
							</li>
						{/each}
					</ul>
				</nav>

				<article class="body" aria-labelledby="full-title">
					<header class="head">
						<p class="eyebrow">Case study</p>
						<h2 id="full-title" tabindex="-1">{study.name}</h2>
						<p class="byline">{minutes} min read</p>
					</header>

					<CaseBody {study} level={3} wide />

					{#if prev || next}
						<nav class="pager" aria-label="More case studies">
							{#if prev}
								<button type="button" class="page prev" onclick={() => docs.expand(prev.slug)}>
									<span class="dir">← Previous</span>
									<span class="page-name">{prev.name}</span>
								</button>
							{/if}
							{#if next}
								<button type="button" class="page next" onclick={() => docs.expand(next.slug)}>
									<span class="dir">Next →</span>
									<span class="page-name">{next.name}</span>
								</button>
							{/if}
						</nav>
					{/if}
				</article>
			</div>
		</div>
	</div>
{/if}

<style>
	.sheet {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: flex;
		flex-direction: column;
		background: var(--bg);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex: none;
		min-height: 3.5rem;
		padding: 0 0.75rem 0 1rem;
		border-bottom: 1px solid var(--border);
	}

	/* Where you are, docs style: muted trail, current page in the text colour. */
	.crumbs {
		display: flex;
		align-items: center;
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
		color: var(--text-muted);
		white-space: nowrap;
	}

	.crumbs li:not(:last-child)::after {
		content: '/';
		margin-inline: 0.5rem;
		color: var(--border-strong);
	}

	.crumbs li[aria-current] {
		overflow: hidden;
		text-overflow: ellipsis;
		color: var(--text);
	}

	/* The page title. Serif, like the home screen's heading: Ovo only draws a
	   400, so it earns its place through size. */
	.head {
		margin-bottom: 1.5rem;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2rem, 1.5rem + 1.5vw, 2.75rem);
		font-weight: 400;
		line-height: 1.1;
		text-wrap: balance;
	}

	h2:focus {
		outline: none;
	}

	.byline {
		margin: 0.625rem 0 0;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	/* The docs layout: every study down the left, the article in the middle,
	   this page's sections down the right. Both side columns stay put while
	   the article scrolls between them. */
	.inner {
		--toc-offset: 2rem;
		display: grid;
		grid-template-columns: 13rem minmax(0, 1fr) 11rem;
		grid-template-areas: 'side main toc';
		gap: 3.5rem;
		width: 100%;
		max-width: 84rem;
		margin-inline: auto;
		padding: 2.5rem 1.5rem 4rem;
		padding-bottom: max(4rem, env(safe-area-inset-bottom));
	}

	.body {
		grid-area: main;
		min-width: 0;
		max-width: 44rem;
	}

	.side,
	.toc {
		position: sticky;
		top: 2.5rem;
		align-self: start;
	}

	.side {
		grid-area: side;
		padding-right: 1.5rem;
		border-right: 1px solid var(--border);
	}

	.toc {
		grid-area: toc;
	}

	.side-label,
	.toc-label {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.side ul,
	.toc ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.side li + li {
		margin-top: 0.125rem;
	}

	/* Each study as a nav row: name, and the client under it. The current one
	   gets a filled row, the way a docs sidebar marks the page you are on. */
	.side button {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		width: 100%;
		min-height: var(--tap);
		padding: 0.5rem 0.75rem;
		background: none;
		border: 0;
		border-radius: var(--radius);
		color: var(--text-muted);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background-color 120ms ease,
			color 120ms ease;
	}

	.side button:hover {
		background: var(--surface);
		color: var(--text);
	}

	.side button[aria-current] {
		background: var(--surface);
		color: var(--text);
	}

	.side-name {
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1.3;
	}

	.side-client {
		font-size: 0.8125rem;
		line-height: 1.3;
		color: var(--text-muted);
	}

	/* Previous and next, as two cards at the foot of the article. */
	.pager {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--border);
	}

	.page {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.875rem 1rem;
		background: none;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		color: var(--text);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition: border-color 120ms ease;
	}

	.page:hover {
		border-color: var(--border-strong);
	}

	/* A lone "next" still sits on the right, where next always is. */
	.page.next {
		grid-column: 2;
		align-items: flex-end;
		text-align: right;
	}

	.dir {
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.page-name {
		font-weight: 500;
	}

	/* A rule down the left edge; the current section darkens its piece of it,
	   so where you are reads at a glance without colour doing the work. */
	.toc button {
		display: block;
		width: 100%;
		min-height: 2.25rem;
		padding: 0.375rem 0.75rem;
		background: none;
		border: 0;
		border-left: 2px solid var(--border);
		color: var(--text-muted);
		font: inherit;
		font-size: 0.875rem;
		text-align: left;
		cursor: pointer;
		transition:
			color 120ms ease,
			border-color 120ms ease;
	}

	.toc button:hover {
		color: var(--text);
	}

	.toc button[aria-current] {
		border-left-color: var(--text);
		color: var(--text);
		font-weight: 500;
	}

	/* Laptop widths: the studies list goes first. The pager at the foot of
	   the page covers moving between them. */
	@media (max-width: 80rem) {
		.inner {
			grid-template-columns: minmax(0, 1fr) 11rem;
			grid-template-areas: 'main toc';
			max-width: 68rem;
		}

		.side {
			display: none;
		}
	}

	/* Narrower: no room for a side column, so the section list becomes a row
	   of chips pinned under the header, scrolling sideways if it has to. */
	@media (max-width: 64rem) {
		.inner {
			--toc-offset: 4.5rem;
			display: block;
			padding-top: 0;
		}

		.head {
			margin-top: 0.5rem;
		}

		.crumbs li:not(:last-child) {
			display: none;
		}

		.toc {
			top: 0;
			z-index: 1;
			margin: 0 -1.5rem 1.5rem;
			padding: 0.625rem 1.5rem;
			background: var(--bg);
			border-bottom: 1px solid var(--border);
		}

		.toc-label {
			display: none;
		}

		.toc ul {
			display: flex;
			gap: 0.375rem;
			overflow-x: auto;
			scrollbar-width: none;
		}

		.toc li {
			flex: none;
		}

		.toc button {
			width: auto;
			min-height: 2.25rem;
			padding: 0 0.875rem;
			border: 1px solid var(--border);
			border-radius: 999px;
			white-space: nowrap;
		}

		.toc button[aria-current] {
			background: var(--accent);
			border-color: var(--accent);
			color: var(--accent-text);
		}
	}

	@media (max-width: 32rem) {
		.inner {
			padding-inline: 1rem;
		}

		.toc {
			margin-inline: -1rem;
			padding-inline: 1rem;
		}
	}
</style>
