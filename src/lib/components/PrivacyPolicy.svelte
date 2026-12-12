<script lang="ts">
	/**
	 * The privacy policy, inside the home screen's popup. It lists every field
	 * the visitor log keeps (src/lib/server/track.ts and
	 * migrations/0001_events.sql): change one, change the other.
	 */
	import { onMount } from 'svelte';
	import { RESUME } from '#lib/content.js';
	import { blockedByBrowser, setTracking, tracking, visitorName } from '#lib/visitor.js';

	let name = $state('');
	let on = $state(true);
	let blocked = $state(false);

	onMount(() => {
		name = visitorName();
		on = tracking();
		blocked = blockedByBrowser();
	});

	function toggle() {
		setTracking(!on);
		on = tracking();
	}
</script>

<p class="updated">Last updated 12 December 2026</p>

<p>
	This site keeps a log of how it's used, so Dzaky can see what people want to know and make it
	better. Here is everything in it.
</p>

<h3>Your made-up name</h3>
<p>
	{#if name}You're <strong>{name}</strong>.{' '}{/if}Your browser picked that name on your first visit
	and keeps it, so one visitor's questions can be told apart from another's without knowing who
	anyone is. Clear this site's data and you get a new one.
</p>

<h3>What's logged</h3>
<ul>
	<li>
		The questions you type, the answer DzakyPT gave, how long it took and what it looked up.
		Email addresses and phone numbers are taken out of questions first.
	</li>
	<li>The suggestions you tap, the pages you open, the links you follow, and your thumbs up or down.</li>
	<li>
		Roughly where you are (country, region and city) and your internet provider or company
		network, as Cloudflare sees them from your connection.
	</li>
	<li>Your browser, operating system, type of device, screen size and language, and the site that linked you here.</li>
</ul>

<h3>What isn't</h3>
<ul>
	<li>Your IP address. It's used to stop spam, then dropped.</li>
	<li>No cookies, no ads, no tracking across other sites.</li>
</ul>
<p>Questions are kept as you write them, so leave out anything private.</p>

<h3>Who else is involved</h3>
<ul>
	<li>Typed questions go to Google's Gemini, which writes the answers and may search the web.</li>
	<li>The site and its log run on Cloudflare.</li>
	<li>The fonts load from Google Fonts.</li>
</ul>
<p>Only Dzaky reads the log. It isn't sold or shared.</p>

<h3>Your chats</h3>
<p>
	Your chat history is saved in your browser, not on a server. Deleting a chat removes it from
	your browser, but not from the log.
</p>

<h3>Turning it off</h3>
{#if blocked}
	<p>Your browser sends Global Privacy Control, so nothing you do here is logged.</p>
{:else}
	<p>
		Switch logging off and nothing you do here is logged from then on. Typed questions still go to
		Gemini, since that's how they get answered.
	</p>
	<button type="button" class="switch" aria-pressed={!on} onclick={toggle}>
		{on ? 'Stop logging my visits' : 'Logging is off. Turn it back on'}
	</button>
{/if}

<h3>Questions</h3>
<p>
	To see or delete what's logged about you, email <a href="mailto:{RESUME.email}">{RESUME.email}</a>
	{#if name}and say you're {name}{:else}with your made-up name{/if}.
</p>

<style>
	p,
	li {
		color: var(--text-muted);
		font-size: 0.9375rem;
		line-height: 1.55;
	}

	p {
		margin: 0 0 0.75rem;
	}

	.updated {
		font-size: 0.8125rem;
	}

	h3 {
		margin: 1.25rem 0 0.375rem;
		color: var(--text);
		font-size: 0.9375rem;
		font-weight: 600;
	}

	ul {
		margin: 0 0 0.75rem;
		padding-left: 1.125rem;
	}

	li + li {
		margin-top: 0.25rem;
	}

	strong {
		color: var(--text);
		font-weight: 600;
	}

	a {
		color: var(--text);
		text-underline-offset: 0.2em;
	}

	.switch {
		min-height: 2.25rem;
		margin-bottom: 0.25rem;
		padding: 0 1rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: transparent;
		color: var(--text);
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}

	.switch:hover {
		background: var(--surface);
	}
</style>
