<script lang="ts">
	import { goto } from '$app/navigation';
	import CaseArticle from '#lib/components/CaseArticle.svelte';
	import { CASE_STUDIES, PROFILE, studyHeadline } from '#lib/content.js';
	import { returnSpot } from '#lib/return-spot.js';

	let { data } = $props();

	// The load function has already 404'd anything that isn't a study.
	const study = $derived(CASE_STUDIES.find((s) => s.slug === data.slug)!);
	const url = $derived(`https://dzakypt.com/work/${data.slug}`);

	/* Closing goes back to the chat it was opened from, to the same spot
	   (the chat puts its scroll back). Someone who arrived on a shared link
	   has no chat behind them, so they go to the home screen instead. */
	function close(e?: Event) {
		e?.preventDefault();
		if (returnSpot.chat !== undefined) history.back();
		else goto('/');
	}

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1600);
		} catch {
			/* clipboard blocked: the address bar still has it */
		}
	}

	/* How far through the study the reader is, for the line across the top.
	   The page is the study, so the window's scroll is the reading progress. */
	let progress = $state(0);
	function measure() {
		const room = document.documentElement.scrollHeight - window.innerHeight;
		progress = room > 0 ? Math.min(1, window.scrollY / room) : 1;
	}
</script>

<svelte:window
	onscroll={measure}
	onresize={measure}
	onkeydown={(e) => {
		if (e.key === 'Escape') close();
	}}
/>

<svelte:head>
	<title>{study.name} · {PROFILE.name}</title>
	<link rel="canonical" href={url} />
	<meta name="description" content={study.summary} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="DzakyPT" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content="{studyHeadline(study)} · {study.name}" />
	<meta property="og:description" content={study.summary} />
	<meta property="og:image" content="https://dzakypt.com/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<!--
	A case study on a page of its own, read the way a long-form article is:
	the browser's own scroll, a slim bar that stays out of the way, and a line
	across the top that fills as you read. The article is the same one the
	chat shows (CaseArticle), opened up.
-->
<header class="bar">
	<div class="progress" style="--progress: {progress}" aria-hidden="true"></div>

	<a class="home" href="/">DzakyPT</a>

	<div class="actions">
		<button type="button" class="icon-btn" onclick={copy}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				{#if copied}
					<path d="m5 12 5 5 9-10" />
				{:else}
					<path
						d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"
					/>
				{/if}
			</svg>
			<span class="sr-only">{copied ? 'Link copied' : 'Copy link to this case study'}</span>
		</button>
		<a class="icon-btn" href="/" onclick={close}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="m6 6 12 12M18 6 6 18" />
			</svg>
			<span class="sr-only">Close and go back</span>
		</a>
	</div>
</header>

<main class="page">
	<div class="column">
		<CaseArticle {study} page />
	</div>
</main>

<p class="sr-only" role="status">{copied ? 'Link copied.' : ''}</p>

<style>
	/* Stays at the top, fading into the page like the chat's own bars, so the
	   text scrolls away under it rather than being cut off at an edge. */
	.bar {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 3.5rem;
		padding: 0 0.75rem 1rem 1.25rem;
		background: linear-gradient(to bottom, var(--bg) calc(100% - 1rem), transparent);
	}

	.home {
		font-family: var(--font-display);
		font-size: 1.125rem;
		color: var(--text);
		text-decoration: none;
	}

	.home:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 4px;
		border-radius: 4px;
	}

	.actions {
		display: flex;
		gap: 0.25rem;
	}

	.actions :global(.icon-btn) {
		color: var(--text);
	}

	.actions :global(.icon-btn:focus-visible) {
		outline: 2px solid var(--focus);
		outline-offset: -2px;
	}

	/* A hairline that fills as the study is read. */
	.progress {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 2px;
		background: var(--text);
		transform: scaleX(var(--progress));
		transform-origin: 0 50%;
		pointer-events: none;
	}

	/* The article measures its pictures off this (CaseBody's breakout), and
	   the column matches the chat's, so the study sits exactly as it does
	   there. */
	.page {
		container-type: inline-size;
	}

	.column {
		--gutter: 1rem;
		width: 100%;
		max-width: var(--measure);
		margin-inline: auto;
		padding-inline: var(--gutter);
	}

	/* The bar's height is already above the article, so less of the lead-in. */
	.page :global(.case) {
		--lead-in: clamp(2rem, 8vh, 5rem);
	}

	@media (max-width: 52rem) {
		.column {
			--gutter: 1.25rem;
		}

		.bar {
			padding-left: 1.25rem;
		}
	}
</style>
