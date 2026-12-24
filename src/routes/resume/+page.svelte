<script lang="ts">
	import { PROFILE, RESUME } from '#lib/content.js';
	import ResumeSheet from '#lib/components/ResumeSheet.svelte';
</script>

<svelte:head>
	<title>Resume · {PROFILE.name}</title>
	<link rel="canonical" href="https://dzakypt.com/resume" />
	<meta name="description" content={RESUME.summary} />
	<meta name="robots" content="noindex" />
</svelte:head>

<main>
	<ResumeSheet standalone />
</main>

<style>
	main {
		min-height: 100dvh;
		background: #e9e9ec;
	}

	/* One sheet of A4, edge to edge, with the margins drawn by the page itself. */
	@page {
		size: A4;
		margin: 0;
	}

	@media print {
		main {
			min-height: 0;
			background: none;
		}
	}
</style>
