<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import CaseBody from './CaseBody.svelte';
	import Signet from './Signet.svelte';
	import { PROFILE, studyHeadline, type CaseStudy } from '#lib/content.js';
	import { reading } from '#lib/reading.svelte.js';

	let { study }: { study: CaseStudy } = $props();

	const brand = $derived(study.brand ?? { label: study.org, bg: '', fg: '' });
	const full = $derived(reading.slug === study.slug);
	let article = $state<HTMLElement>();

	/* Every word a reader would read, at 220 a minute, never under one. */
	const minutes = $derived.by(() => {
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

	function toggle() {
		if (full) reading.exit();
		else reading.enter(study.slug);
	}

	/* Going in or out of reading mode, however it happens (this button, the
	   close button, Escape), the rest of the chat appears or vanishes around
	   the study and the page reflows. Hold the study where it was on screen:
	   note its top before the change, and scroll it back there after. Two
	   frames, so the bars' new heights have been measured first. */
	let was = false;
	$effect.pre(() => {
		const now = full;
		if (now === was || !article) {
			was = now;
			return;
		}
		was = now;
		const el = article;
		const before = el.getBoundingClientRect().top;
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				el.closest('.scroll')?.scrollBy({ top: el.getBoundingClientRect().top - before });
			})
		);
	});
</script>

<!--
	A case study, read where it was asked for: on the page, not in a card, and
	set like a long-form article. The client and the study's name in a small
	line, the result as the title, a blurb under it, and a byline; then the
	write-up (CaseBody), and the signet to close it.

	Reading mode (the expand button) puts the rest of the app away and opens
	the whole page up: more room above, bigger type, more air between
	sections. The sizes are custom properties set here, so CaseBody and the
	dividers pick them up without knowing which mode they're in.
-->
<article
	class="case"
	aria-labelledby="case-{study.slug}"
	data-full={full || undefined}
	bind:this={article}
>
	<header>
		<div class="kicker">
			<BrandMark {brand} scale={0.9} mono />
			<span class="meta">
				{study.name}{#if study.period}<span class="dot" aria-hidden="true">·</span><span
						class="sr-only">,</span
					>{study.period}{/if}
			</span>
			<!-- Puts the app away so the study has the whole screen; the study
			     itself doesn't move. -->
			<button type="button" class="icon-btn expand" aria-pressed={full} onclick={toggle}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					{#if full}
						<path d="M4 14h6v6M10 14l-7 7M20 10h-6V4M14 10l7-7" />
					{:else}
						<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
					{/if}
				</svg>
				<span class="sr-only">{full ? 'Exit full screen' : 'Read full screen'}</span>
			</button>
		</div>

		<h3 id="case-{study.slug}">{studyHeadline(study)}</h3>
		<p class="blurb">{study.summary}</p>

		<p class="byline">
			<span class="avatar" aria-hidden="true"><Signet class="signet" /></span>
			<span>
				<span class="author">{PROFILE.name}</span>
				<span class="role"
					>{study.role}<span class="dot" aria-hidden="true">·</span><span class="sr-only">, </span
					>{minutes} min read</span
				>
			</span>
		</p>
	</header>

	<CaseBody {study} level={4} />

	<!-- The end, marked the way a magazine closes a piece. -->
	<div class="end" aria-hidden="true"><Signet class="signet" /></div>
</article>

<style>
	/* The type and spacing for reading in the chat. Reading mode raises them
	   below; CaseBody and the dividers read these. */
	.case {
		--read-size: 1.0625rem;
		--read-leading: 1.7;
		--read-block: 1.75rem;
		--read-head: 1.625rem;
		--read-subhead: 1.25rem;
		--read-figure: 2rem;
		--read-quote: 1.5rem;
		--divider-space: 3rem;
		margin-top: 2.25rem;
	}

	/* Reading mode: a page of its own. Room above the title, as an article
	   gives its headline, and room after the last line. */
	.case[data-full] {
		--read-size: 1.1875rem;
		--read-leading: 1.75;
		--read-block: 2.25rem;
		--read-head: 2rem;
		--read-subhead: 1.4375rem;
		--read-figure: 2.5rem;
		--read-quote: 1.75rem;
		--divider-space: 4rem;
		margin-top: 0;
		padding-block: clamp(4rem, 12vh, 8rem) 6rem;
	}

	header {
		margin-bottom: 2.5rem;
	}

	.case[data-full] header {
		margin-bottom: 3.5rem;
	}

	.kicker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.375rem 0.75rem;
		margin: 0 0 1.25rem;
		color: var(--text);
	}

	.meta {
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.dot {
		margin-inline: 0.375rem;
	}

	/* Out on the right of the row, its icon's edge on the column's. */
	.expand {
		margin: -0.625rem -0.625rem -0.625rem auto;
	}

	.expand:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: -2px;
	}

	/* The result is the title: big, in the display serif, as on the home
	   card. Ovo only draws a 400, so it earns its place through size. */
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2.125rem, 1.5rem + 1.6vw, 2.875rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}

	.case[data-full] h3 {
		font-size: clamp(2.5rem, 1.5rem + 2.6vw, 3.75rem);
	}

	/* The standfirst: a size up from the text, muted, under the title. */
	.blurb {
		margin: 1.125rem 0 0;
		font-size: 1.1875rem;
		line-height: 1.5;
		color: var(--text-muted);
		text-wrap: pretty;
	}

	.case[data-full] .blurb {
		margin-top: 1.5rem;
		font-size: 1.375rem;
	}

	/* Who wrote it and how long it takes, on a rule, as a byline sits. */
	.byline {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 1.75rem 0 0;
		padding-top: 1.25rem;
		border-top: 1px solid var(--border);
		line-height: 1.35;
	}

	.avatar {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
	}

	.avatar :global(.signet) {
		width: 1.125rem;
		height: 1.125rem;
	}

	.author {
		display: block;
		font-size: 0.9375rem;
		font-weight: 600;
	}

	.role {
		display: block;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.end {
		display: flex;
		justify-content: center;
		margin-top: var(--divider-space);
		color: var(--text-muted);
	}

	.end :global(.signet) {
		width: 1.25rem;
		height: 1.25rem;
	}

	@media (max-width: 32rem) {
		h3 {
			font-size: 2rem;
		}

		.case[data-full] h3 {
			font-size: 2.25rem;
		}

		.blurb,
		.case[data-full] .blurb {
			font-size: 1.125rem;
		}

		.case[data-full] {
			--read-size: 1.125rem;
			--read-head: 1.75rem;
			--divider-space: 3rem;
			padding-top: 4.5rem;
		}
	}
</style>
