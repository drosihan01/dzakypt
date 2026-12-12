<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import CaseBody from './CaseBody.svelte';
	import { studyHeadline, type CaseStudy } from '#lib/content.js';
	import { reading } from '#lib/reading.svelte.js';

	let { study }: { study: CaseStudy } = $props();

	const brand = $derived(study.brand ?? { label: study.org, bg: '', fg: '' });
	const full = $derived(reading.slug === study.slug);
	let article = $state<HTMLElement>();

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
	A case study, read where it was asked for: on the page, not in a card.
	It opens the way the home card does, with the result as a big line, then a
	short blurb, then the write-up at reading width. Its pictures run the
	width of the chat pane (see CaseBody), since that's where the work is.
-->
<article
	class="case"
	aria-labelledby="case-{study.slug}"
	data-full={full || undefined}
	bind:this={article}
>
	<header>
		<div class="eyebrow">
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
	</header>

	<CaseBody {study} level={4} />
</article>

<style>
	.case {
		margin-top: 1.25rem;
	}

	header {
		margin-bottom: 1.75rem;
	}

	.eyebrow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.375rem 0.75rem;
		margin: 0 0 0.875rem;
		color: var(--text);
	}

	/* Out on the right of the row, its icon's edge on the column's. */
	.expand {
		margin: -0.625rem -0.625rem -0.625rem auto;
	}

	.expand:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: -2px;
	}

	.meta {
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.dot {
		margin-inline: 0.375rem;
	}

	/* The result is the title: big, in the display serif, as on the home
	   card. Ovo only draws a 400, so it earns its place through size. */
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2rem, 1.4rem + 1.6vw, 2.75rem);
		font-weight: 400;
		line-height: 1.1;
		text-wrap: balance;
	}

	.blurb {
		margin: 0.875rem 0 0;
		font-size: 1.125rem;
		line-height: 1.5;
		color: var(--text-muted);
		text-wrap: pretty;
	}

	@media (max-width: 32rem) {
		h3 {
			font-size: 1.875rem;
		}

		.blurb {
			font-size: 1.0625rem;
		}
	}
</style>
