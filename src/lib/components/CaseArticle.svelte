<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import CaseBody from './CaseBody.svelte';
	import Signet from './Signet.svelte';
	import { PROFILE, studyHeadline, type CaseStudy } from '#lib/content.js';
	import { chat } from '#lib/chat.svelte.js';
	import { returnSpot } from '#lib/return-spot.js';

	let {
		study,
		/** On the study's own page (/work/[slug]) rather than in a chat answer. */
		page = false
	}: { study: CaseStudy; page?: boolean } = $props();

	const brand = $derived(study.brand ?? { label: study.org, bg: '', fg: '' });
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

	/** Opening the study's own page in this tab: note where the chat was, so
	    closing the page comes back to the same spot. A new tab or window
	    leaves the chat where it is, so there's nothing to note. */
	function remember(e: MouseEvent) {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		returnSpot.chat = chat.activeId;
		returnSpot.top = article?.closest('.scroll')?.scrollTop ?? 0;
	}
</script>

<!--
	A case study, read where it was asked for: on the page, not in a card, and
	set like a long-form article. The client and the study's name in a small
	line, the result as the title, a blurb under it, and a byline; then the
	write-up (CaseBody), and the signet to close it.

	The same article is the study's own page (/work/[slug], the expand link),
	where it opens up: bigger type and more air between sections. The sizes
	are custom properties set here, so CaseBody and the dividers pick them up
	without knowing where they are.
-->
<article
	class="case"
	aria-labelledby="case-{study.slug}"
	data-full={page || undefined}
	style="--words: {words.length}"
	bind:this={article}
>
	{#if !page}
		<!-- In the chat, a rule across the whole pane marks where the study
		     starts and the conversation leaves off. -->
		<hr class="span" />
	{/if}
	<header>
		<div class="kicker">
			<BrandMark {brand} scale={0.9} mono />
			<span class="meta">
				{study.name}{#if study.period}<span class="dot" aria-hidden="true">·</span><span
						class="sr-only">,</span
					>{study.period}{/if}
			</span>
			{#if !page}
				<!-- A real link to the study's own page: full screen in this tab,
				     or a new one, or copied and sent on. -->
				<a class="icon-btn expand" href="/work/{study.slug}" onclick={remember}>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
					</svg>
					<span class="sr-only">Open {study.name} full screen</span>
				</a>
			{/if}
		</div>

		<!-- The page's own heading on its own page; under the turn's in a chat. -->
		<svelte:element this={page ? 'h1' : 'h3'} id="case-{study.slug}" class="title">
			{#each words as word, i (i)}<span class="word" style="--i: {i}">{word}</span>{i <
				words.length - 1
					? ' '
					: ''}{/each}
		</svelte:element>
		<p class="blurb">{study.summary}</p>

		<p class="byline">
			<span class="avatar" aria-hidden="true"><Signet class="signet" /></span>
			<span>
				<span class="author">{PROFILE.name}</span>
				<span class="role"
					>{study.role}<span class="dot" aria-hidden="true">·</span><span class="sr-only"
						>,
					</span>{minutes} min read</span
				>
			</span>
		</p>
	</header>

	<CaseBody {study} level={page ? 2 : 4} anchors={page} />

	<!-- The end, marked the way a magazine closes a piece. -->
	<div class="end" aria-hidden="true"><Signet class="signet" /></div>
</article>

<style>
	/* The type and spacing for reading in the chat. The study's own page
	   raises them below; CaseBody and the dividers read these. */
	.case {
		--read-size: 1.0625rem;
		--read-leading: 1.7;
		--read-block: 1.75rem;
		--read-head: 1.625rem;
		--read-subhead: 1.25rem;
		--read-figure: 2rem;
		--read-quote: 1.5rem;
		--divider-space: 3rem;
		/* The room above the title that its own page gives it, here too: the
		   reply's last line and the study are two things, and the study opens
		   like a page. */
		--lead-in: clamp(4rem, 12vh, 8rem);
		padding-top: var(--lead-in);
	}

	/* On its own page: bigger type, more air, and room after the last line. */
	/* Edge to edge of the chat pane, from the column: the same breakout
	   CaseBody's pictures use, measured off the scroller's container. */
	.span {
		--col: calc(min(var(--measure), 100cqw) - 2 * var(--gutter, 1rem));
		width: 100cqw;
		/* As far below as the heading sits under the bar on the study's own
		   page (its lead-in there), so the two open the same way. */
		margin: -0.75rem 0 clamp(2rem, 8vh, 5rem) calc((var(--col) - 100cqw) / 2);
		border: 0;
		border-top: 1px solid var(--border);
	}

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
	.title {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2.125rem, 1.5rem + 1.6vw, 2.875rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}

	.case[data-full] .title {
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
	   It plays wherever the study appears: in the chat, and again on its own
	   page. Nothing moves for anyone who has asked for less motion. */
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
	}

	@keyframes rise {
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

	@media (max-width: 32rem) {
		.title {
			font-size: 2rem;
		}

		.case[data-full] .title {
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
