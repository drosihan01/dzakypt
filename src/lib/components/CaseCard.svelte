<script lang="ts">
	import CaseBody from './CaseBody.svelte';
	import type { CaseStudy } from '#lib/content.js';
	import { docs } from '#lib/docs.svelte.js';

	let { study }: { study: CaseStudy } = $props();
</script>

<article class="card" aria-labelledby="case-{study.slug}">
	<header>
		<h3 id="case-{study.slug}">{study.name}</h3>
		<button type="button" class="icon-btn" onclick={() => docs.expand(study.slug)}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
			</svg>
			<span class="sr-only">Read {study.name} full screen</span>
		</button>
	</header>

	<div class="body">
		<CaseBody {study} level={4} />
	</div>
</article>

<style>
	.card {
		margin-top: 0.875rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
		overflow: hidden;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.375rem 0.5rem 0.375rem 1.25rem;
		border-bottom: 1px solid var(--border);
		background: var(--rail);
	}

	h3 {
		margin: 0;
		/* Serif, and a size up: Ovo only draws a 400, so the title has to earn
		   its place in this header through size rather than weight. */
		font-family: var(--font-display);
		font-size: 1.125rem;
		font-weight: 400;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.body {
		padding: 1.25rem;
	}

	@media (max-width: 32rem) {
		header {
			padding-left: 1rem;
		}

		.body {
			padding: 1rem;
		}
	}
</style>
