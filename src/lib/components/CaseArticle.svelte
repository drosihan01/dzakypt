<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import CaseBody from './CaseBody.svelte';
	import Signet from './Signet.svelte';
	import { PROFILE, studyHeadline, type CaseStudy } from '#lib/content.js';
	import { reading } from '#lib/reading.svelte.js';

	let { study }: { study: CaseStudy } = $props();

	const brand = $derived(study.brand ?? { label: study.org, bg: '', fg: '' });
	const full = $derived(reading.slug === study.slug);
	/** The title, word by word, so it can rise into place one word at a time. */
	const words = $derived(studyHeadline(study).split(' '));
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
	style="--words: {words.length}"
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

		<h3 id="case-{study.slug}">
			{#each words as word, i (i)}<span class="word" style="--i: {i}">{word}</span
				>{i < words.length - 1 ? ' ' : ''}{/each}
		</h3>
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
		/* The room above the title that reading mode gives it, here too: the
		   reply's last line and the study are two things, and the study opens
		   like a page. The same gap in both modes, so going full screen
		   doesn't move the title. */
		--lead-in: clamp(4rem, 12vh, 8rem);
		padding-top: var(--lead-in);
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
		padding-bottom: 6rem;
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

	/* The opening. The small line rises first, then the title a word at a
	   time, each coming up out of a soft blur, then the blurb, the byline and
	   the write-up after it; the lead picture opens from a crop (CaseBody).
	   Reading mode plays it again under new names, since changing an
	   animation's name is what restarts it: going full screen is turning to a
	   new page. Nothing moves for anyone who has asked for less motion. */
	@media (prefers-reduced-motion: no-preference) {
		.case {
			--ease: cubic-bezier(0.2, 0.75, 0.15, 1);
			/* When the title's last word has started. */
			--after-title: calc(140ms + var(--words) * 55ms);
		}

		.kicker {
			animation: rise 600ms var(--ease) both;
		}

		.word {
			display: inline-block;
			animation: word 900ms var(--ease) both;
			animation-delay: calc(140ms + var(--i) * 55ms);
		}

		.blurb {
			animation: rise 800ms var(--ease) both;
			animation-delay: calc(var(--after-title) + 120ms);
		}

		.byline {
			animation: rise 800ms var(--ease) both;
			animation-delay: calc(var(--after-title) + 240ms);
		}

		.case :global(.doc) {
			animation: rise 900ms var(--ease) both;
			animation-delay: calc(var(--after-title) + 360ms);
		}

		.case[data-full] .kicker,
		.case[data-full] .blurb,
		.case[data-full] .byline,
		.case[data-full] :global(.doc) {
			animation-name: rise-again;
		}

		.case[data-full] .word {
			animation-name: word-again;
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	@keyframes rise-again {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	@keyframes word {
		from {
			opacity: 0;
			transform: translateY(0.4em);
			filter: blur(10px);
		}
	}

	@keyframes word-again {
		from {
			opacity: 0;
			transform: translateY(0.4em);
			filter: blur(10px);
		}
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

		.case {
			--lead-in: 4rem;
		}

		.case[data-full] {
			--read-size: 1.125rem;
			--read-head: 1.75rem;
			--divider-space: 3rem;
		}
	}
</style>
