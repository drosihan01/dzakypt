<script lang="ts">
	import { PROFILE } from '#lib/content.js';
</script>

<svelte:head>
	<title>Privacy policy · {PROFILE.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<!-- A placeholder until the policy itself is written. -->
<main class="page">
	<h1>Privacy policy</h1>
	<p>This page is a placeholder. The full policy is on its way.</p>
	<a href="/">Back to DzakyPT</a>
</main>

<style>
	.page {
		max-width: var(--measure);
		margin: 0 auto;
		padding: clamp(3rem, 12vh, 7rem) 1.25rem 4rem;
	}

	h1 {
		margin: 0 0 1rem;
		font-family: var(--font-display);
		font-size: 2rem;
		font-weight: 400;
	}

	p {
		margin: 0 0 1.5rem;
		color: var(--text-muted);
	}

	a {
		color: var(--text);
		text-underline-offset: 0.2em;
	}
</style>
