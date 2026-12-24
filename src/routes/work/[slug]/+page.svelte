<script lang="ts">
	import { goto } from '$app/navigation';
	import CaseArticle from '#lib/components/CaseArticle.svelte';
	import { caseSections } from '#lib/components/CaseBody.svelte';
	import Signet from '#lib/components/Signet.svelte';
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
	/** Past the hero picture (or, without one, the first screen): the
	    contents and the way back up appear. */
	let deep = $state(false);
	/** The section being read: the last one whose heading has passed a third
	    of the way down the screen. */
	let current = $state('');

	const sections = $derived(caseSections(study));

	function measure() {
		const room = document.documentElement.scrollHeight - window.innerHeight;
		progress = room > 0 ? Math.min(1, window.scrollY / room) : 1;
		const hero = document.querySelector('figure.lead');
		deep = hero
			? hero.getBoundingClientRect().bottom < 80
			: window.scrollY > window.innerHeight * 0.6;
		let at = '';
		for (const { id } of sections) {
			const el = document.getElementById(id);
			if (el && el.getBoundingClientRect().top < window.innerHeight / 3) at = id;
		}
		current = at;
	}

	const smooth = () =>
		matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

	/** Jump to a section, and keep the address on it so it can be shared. */
	function jump(e: MouseEvent, id: string) {
		e.preventDefault();
		menu = false;
		document.getElementById(id)?.scrollIntoView({ behavior: smooth(), block: 'start' });
		history.replaceState(history.state, '', `#${id}`);
	}

	function top() {
		window.scrollTo({ top: 0, behavior: smooth() });
		history.replaceState(history.state, '', location.pathname);
	}

	/** The contents menu in the bar, for screens too narrow for the rail. */
	let menu = $state(false);

	// A first reading on arrival, before anything has scrolled.
	$effect(() => {
		void sections;
		measure();
	});
</script>

<svelte:window
	onclick={(e) => {
		if (menu && !(e.target as Element).closest('.contents')) menu = false;
	}}
	onscroll={measure}
	onresize={measure}
	onkeydown={(e) => {
		if (e.key !== 'Escape') return;
		if (menu) menu = false;
		else close();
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

	<a class="home" href="/"><Signet class="signet" />DzakyPT</a>

	<div class="actions">
		<div class="contents">
			<button
				type="button"
				class="icon-btn"
				aria-expanded={menu}
				aria-controls="contents-menu"
				onclick={() => (menu = !menu)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />
				</svg>
				<span class="sr-only">Jump to a section</span>
			</button>
			{#if menu}
				<ul id="contents-menu" class="menu">
					{#each sections as section (section.id)}
						<li>
							<a
								href="#{section.id}"
								aria-current={current === section.id ? 'location' : undefined}
								onclick={(e) => jump(e, section.id)}>{section.label}</a
							>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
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
	<!-- Beside the article on a wide screen: where you are, and where to go. -->
	<nav class="rail" class:shown={deep} aria-label="Sections">
		<ol>
			{#each sections as section (section.id)}
				<li>
					<a
						href="#{section.id}"
						aria-current={current === section.id ? 'location' : undefined}
						onclick={(e) => jump(e, section.id)}>{section.label}</a
					>
				</li>
			{/each}
		</ol>
	</nav>

	<div class="column">
		<CaseArticle {study} page />
	</div>
</main>

<button type="button" class="up icon-btn" class:shown={deep} onclick={top} tabindex={deep ? 0 : -1}>
	<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
		<path d="M12 19V5m0 0-6 6m6-6 6 6" />
	</svg>
	<span class="sr-only">Back to the top</span>
</button>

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
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-display);
		font-size: 1rem;
		color: var(--text);
		text-decoration: none;
	}

	.home :global(.signet) {
		flex: none;
		width: 0.875rem;
		height: 0.875rem;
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

	/* A jump lands the heading below the bar, not under it. */
	.page :global(section[id]) {
		scroll-margin-top: 5.5rem;
	}

	/* The contents menu: a small sheet under its button. */
	.contents {
		position: relative;
	}

	.menu {
		position: absolute;
		top: calc(100% + 0.375rem);
		right: 0;
		min-width: 12rem;
		margin: 0;
		padding: 0.375rem;
		list-style: none;
		border: 1px solid var(--border);
		border-radius: 14px;
		background: var(--bg);
		box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
	}

	.menu a {
		display: block;
		padding: 0.5rem 0.75rem;
		border-radius: 8px;
		font-size: 0.875rem;
		color: var(--text-muted);
		text-decoration: none;
	}

	.menu a:hover,
	.menu a[aria-current] {
		background: var(--surface);
		color: var(--text);
	}

	/* The rail sits in the margin to the left of the column, out of the way
	   until the reader is into the study. Only where there's room for it;
	   narrower, the bar's contents button does the job. */
	.rail {
		display: none;
	}

	@media (min-width: 80rem) {
		.contents {
			display: none;
		}

		.rail {
			display: block;
			position: fixed;
			top: 50%;
			left: max(1.5rem, calc(50% - var(--measure) / 2 - 13rem));
			width: 10.5rem;
			translate: 0 -50%;
			opacity: 0;
			visibility: hidden;
			transition:
				opacity 300ms ease,
				visibility 300ms;
		}

		.rail.shown {
			opacity: 1;
			visibility: visible;
		}
	}

	.rail ol {
		display: grid;
		gap: 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A short rule leads each entry and lengthens on the one being read. */
	.rail a {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.375rem 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 200ms ease;
	}

	.rail a::before {
		content: '';
		flex: none;
		width: 0.75rem;
		height: 1px;
		background: currentColor;
		transition: width 200ms ease;
	}

	.rail a:hover,
	.rail a[aria-current] {
		color: var(--text);
	}

	.rail a[aria-current]::before {
		width: 1.5rem;
	}

	/* Back to the top: a round button in the corner, once there's a top to
	   go back to. */
	.up {
		position: fixed;
		right: max(1.25rem, env(safe-area-inset-right));
		bottom: max(1.25rem, env(safe-area-inset-bottom));
		z-index: 2;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--bg);
		color: var(--text);
		box-shadow: 0 6px 20px rgb(0 0 0 / 0.14);
		opacity: 0;
		visibility: hidden;
		translate: 0 0.5rem;
		transition:
			opacity 200ms ease,
			translate 200ms ease,
			visibility 200ms;
	}

	.up.shown {
		opacity: 1;
		visibility: visible;
		translate: 0 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.rail,
		.rail a,
		.rail a::before,
		.up {
			transition: none;
		}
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
