<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { afterNavigate } from '$app/navigation';
	import ConsentPrompt from '#lib/components/ConsentPrompt.svelte';
	import { beacon } from '#lib/visitor.svelte.js';

	let { children } = $props();

	/**
	 * Where this visit came from, sent with the first page view only: a `ref`
	 * or `utm_source` on the link (so a link on the resume can say "resume"),
	 * else the host of the site that linked here.
	 */
	function cameFrom(url: URL) {
		const tagged = url.searchParams.get('ref') ?? url.searchParams.get('utm_source');
		if (tagged) return tagged;
		try {
			const host = new URL(document.referrer).host;
			return host && host !== location.host ? host : undefined;
		} catch {
			return undefined;
		}
	}

	let first = true;
	afterNavigate(({ to }) => {
		if (!to) return;
		beacon({
			kind: 'view',
			path: to.url.pathname,
			referrer: first ? cameFrom(to.url) : undefined,
			screen: `${screen.width}x${screen.height}`
		});
		first = false;
	});

	/** Links that leave the site: email, LinkedIn, booking, downloads. Pages
	 *  inside it are already logged as views. */
	function followed(event: MouseEvent) {
		const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
		if (!link) return;
		const leaves = link.protocol === 'mailto:' || link.protocol === 'tel:' || link.host !== location.host;
		if (!leaves && !link.hasAttribute('download')) return;
		beacon({ kind: 'click', target: link.href, path: location.pathname });
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<svelte:document onclickcapture={followed} onauxclickcapture={(e) => e.button === 1 && followed(e)} />

{@render children()}

<ConsentPrompt />
