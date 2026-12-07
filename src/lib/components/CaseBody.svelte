<script lang="ts">
	import type { CaseStudy } from '#lib/content.js';

	let {
		study,
		/** Heading level to start at, so the card nests correctly under its turn. */
		level = 4,
		/** Full-screen: let images use the width, but hold prose to a measure. */
		wide = false
	}: { study: CaseStudy; level?: number; wide?: boolean } = $props();

	// Dev-only nudge so the layout is visible before any images exist.
	const dev = import.meta.env.DEV;
</script>

<div class="doc" class:wide>
	<p class="meta">{study.role} · {study.period}</p>
	<p class="lede">{study.summary}</p>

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

	<section>
		<svelte:element this={`h${level}`} class="sub">The problem</svelte:element>
		<p>{study.problem}</p>
	</section>

	<section>
		<svelte:element this={`h${level}`} class="sub">What I did</svelte:element>
		<p>{study.approach}</p>
	</section>

	{#each study.shots ?? [] as shot (shot.src)}
		<figure>
			<img src={shot.src} alt={shot.alt} loading="lazy" />
			{#if shot.caption}<figcaption>{shot.caption}</figcaption>{/if}
		</figure>
	{/each}

	<section class="last">
		<svelte:element this={`h${level}`} class="sub">Outcome</svelte:element>
		<p>{study.outcome}</p>
	</section>
</div>

<style>
	/* Prose past ~44rem gets hard to track line to line, so only the figures
	   take the extra width in the full-screen view. */
	.doc.wide :is(.meta, .lede, section, .dev-note) {
		max-width: 44rem;
	}

	.doc.wide .lede {
		font-size: 1.1875rem;
	}

	.meta {
		margin: 0 0 0.25rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.lede {
		margin: 0 0 1.5rem;
		font-size: 1.0625rem;
		line-height: 1.55;
	}

	section {
		margin-bottom: 1.75rem;
	}

	section.last {
		margin-bottom: 0;
	}

	.sub {
		margin: 0 0 0.375rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--text-muted);
	}

	section p {
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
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
