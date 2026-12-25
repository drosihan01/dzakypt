<script lang="ts">
	import { page } from '$app/state';
	import Signet from '#lib/components/Signet.svelte';
	import TelemetryCard from '#lib/components/TelemetryCard.svelte';

	/** On its own subdomain, home is the main site; "/" there is this page. */
	const home = $derived(page.url.hostname.startsWith('telemetry.') ? 'https://dzakypt.com/' : '/');
</script>

<svelte:head>
	<title>Telemetry · DzakyPT</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<!--
	Observability for the site, on a page of its own and off every menu: the
	link is the way in, the PIN is the lock.
-->
<main>
	<header>
		<a class="home" href={home}><Signet class="signet" /> DzakyPT</a>
		<span class="crumb">Telemetry</span>
	</header>
	<TelemetryCard />
</main>

<style>
	main {
		box-sizing: border-box;
		max-width: 78rem;
		min-height: 100dvh;
		margin: 0 auto;
		padding: 1rem clamp(1rem, 3vw, 2rem) 3rem;
	}

	header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
		font-size: 0.9375rem;
	}

	.home {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-display);
		color: var(--text);
		text-decoration: none;
	}

	.home :global(.signet) {
		width: 1rem;
		height: 1rem;
	}

	.crumb {
		color: var(--text-muted);
	}

	.crumb::before {
		content: '/';
		margin-right: 0.75rem;
		opacity: 0.5;
	}
</style>
