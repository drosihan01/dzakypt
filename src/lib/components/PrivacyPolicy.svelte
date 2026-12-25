<script lang="ts">
	/**
	 * The privacy policy, inside the home screen's popup. It describes exactly
	 * what the site does: the visitor log (src/lib/server/track.ts and
	 * migrations/0001_events.sql), consent (src/lib/visitor.svelte.ts), the
	 * Worker's logging (wrangler.jsonc) and the providers. Change one, change
	 * this too, and the date.
	 *
	 * Written to the APPs (Australia), the GDPR and ePrivacy rules (EEA), the UK
	 * GDPR and PECR, CalOPPA (California) and Article 50 of the EU AI Act.
	 */
	import { onMount } from 'svelte';
	import { RESUME } from '#lib/content.js';
	import { consent, visitorName } from '#lib/visitor.svelte.js';

	let name = $state('');

	onMount(() => {
		consent.ready().then(() => (name = visitorName()));
	});

	function toggle() {
		consent.set(!consent.allowed);
		name = visitorName();
	}

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	async function copy() {
		try {
			await navigator.clipboard.writeText(name);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1600);
		} catch {
			/* clipboard blocked: the name is on screen to copy by hand */
		}
	}
</script>

<!-- This browser's pseudonym, said plainly, with a way to copy it for a
     request about its data. None while nothing is logged. -->
{#snippet pseudonym()}
	<div class="you" role="note">
		<span class="you-label">Your pseudonym on this browser</span>
		{#if name}
			<span class="you-row">
				<strong class="you-name">{name}</strong>
				<button type="button" class="copy" onclick={copy}>
					{copied ? 'Copied' : 'Copy'}
				</button>
			</span>
			<span class="you-note">What this browser does on the Site is logged under this name.</span>
		{:else}
			<span class="you-row"><strong class="you-name">None</strong></span>
			<span class="you-note">Nothing from this browser is being logged.</span>
		{/if}
	</div>
{/snippet}

<p class="updated">Effective 13 December 2026</p>

<p>
	This Privacy Policy explains how personal information is collected, used, disclosed and retained
	when you use DzakyPT at dzakypt.com (the "Site"), and the choices and rights you have.
</p>

{@render pseudonym()}

<h3>1. Who is responsible</h3>
<p>
	The Site is operated by Dzaky Rosihan, an individual based in Melbourne, Victoria, Australia
	("Dzaky", "we", "us"). Dzaky is responsible for the personal information described in this policy
	and is the controller of it for the purposes of the EU and UK General Data Protection Regulation.
	Contact details are in section 13.
</p>

<h3>2. DzakyPT is an AI system</h3>
<p>
	DzakyPT is an artificial intelligence chat assistant. Answers to questions you type are generated
	by Google's Gemini model, working from material Dzaky has provided. They may be incomplete or
	wrong, and do not come from Dzaky personally. Suggested questions and sidebar links return answers
	that Dzaky has prepared in advance.
</p>

<h3>3. Information we collect</h3>
<p>Where logging is permitted (see section 7), the Site records the following in a visitor log:</p>
<ul>
	<li>
		<strong>Your questions and the responses.</strong> The text of questions you type, the answer DzakyPT
		gave, how long it took, and which tools it used. Email addresses and phone numbers are automatically
		removed from questions before they are stored.
	</li>
	<li>
		<strong>How you use the Site.</strong> Suggested questions you select, pages you view, links to other
		sites you follow, ratings you give to answers, and the time of each.
	</li>
	<li>
		<strong>Approximate location and network.</strong> Country, region, city and time zone, and the name
		of the network operator (for example, an internet provider or an organisation's network), as estimated
		by Cloudflare from your connection.
	</li>
	<li>
		<strong>Device and referral information.</strong> Browser, operating system, device type, screen size,
		preferred language, and the website or tagged link that referred you.
	</li>
	<li>
		<strong>A pseudonym.</strong> A randomly generated name, such as "Amazing Otter", stored in your
		browser so that your activity can be grouped without identifying you.
		{#if name}Your pseudonym on this browser is <strong>{name}</strong>.{/if}
	</li>
</ul>

<h3>4. Information we do not collect</h3>
<ul>
	<li>
		<strong>IP addresses are not stored.</strong> Your IP address is used briefly in memory to prevent
		abuse and to apply usage limits, and is not written to the visitor log or to request logs.
	</li>
	<li>We do not ask for your name, email address or any account details.</li>
	<li>
		We do not use cookies, advertising, or tracking technologies that follow you across other
		websites, and no third party collects information about your activity on other websites through
		the Site.
	</li>
</ul>
<p>
	Questions are stored as you write them, apart from the removal of email addresses and phone
	numbers. Please do not include sensitive or confidential information in a question.
</p>

<h3>5. Information stored on your device</h3>
<p>The Site uses your browser's local storage, not cookies, to keep:</p>
<ul>
	<li>your chat history, so your conversations remain available on this browser;</li>
	<li>your theme preference and your daily allowance of general web searches;</li>
	<li>your logging choice; and</li>
	<li>your pseudonym, only once logging is permitted.</li>
</ul>
<p>
	The first three are needed to provide features you use. Your chat history is not sent to us except
	as part of a question you ask. Deleting a chat removes it from your browser but not from the
	visitor log.
</p>

<h3>6. How and why we use information</h3>
<ul>
	<li>
		<strong>To answer your questions and run the Site</strong>, including preventing abuse. This is
		in our legitimate interest in providing a working, secure site.
	</li>
	<li>
		<strong>To understand how the Site is used and improve it</strong>, including what visitors want
		to know and how well DzakyPT answers. For visitors in the European Economic Area this relies on
		your consent. Elsewhere it relies on our legitimate interest in improving the Site, and you may
		object at any time by turning logging off.
	</li>
</ul>
<p>
	We do not sell personal information, use it for advertising, or use it to make decisions that have
	legal or similarly significant effects on you.
</p>

<h3>7. Your choices about logging</h3>
<ul>
	<li>
		<strong>European Economic Area.</strong> Nothing is logged and no pseudonym is stored until you accept.
		You may withdraw your consent at any time.
	</li>
	<li><strong>Elsewhere.</strong> Logging is on unless you turn it off.</li>
	<li>
		<strong>Browser signals.</strong> If your browser sends a Global Privacy Control or Do Not Track signal,
		nothing is logged.
	</li>
</ul>
{#if consent.signal}
	<p>Your browser is sending one of these signals, so your visits are not logged.</p>
{:else}
	<p>
		Turning logging off stops all logging from this browser and deletes your pseudonym from it.
		Typed questions are still sent to Google so that they can be answered.
	</p>
	<button type="button" class="switch" aria-pressed={!consent.allowed} onclick={toggle}>
		{consent.allowed ? 'Turn off logging' : 'Allow logging'}
	</button>
{/if}

<h3>8. Who we share information with</h3>
<p>We use the following service providers, which process information on our behalf:</p>
<ul>
	<li>
		<strong>Cloudflare, Inc.</strong> hosts the Site and stores the visitor log, in its Oceania region.
	</li>
	<li>
		<strong>Google LLC</strong> provides the Gemini model that answers typed questions, along with recent
		messages from the same conversation, and may search the web to answer them. Under Google's terms for
		paid use of the Gemini API, Google does not use these questions or responses to improve its products.
		It keeps them for a limited period solely to detect and prevent misuse and to meet legal requirements.
	</li>
</ul>
<p>
	Access to the visitor log is limited to Dzaky. We may also disclose information where required by
	law.
</p>

<h3>9. International transfers</h3>
<p>
	Information may be processed in Australia, the United States and other countries where our service
	providers operate, which may not have the same data protection laws as your country. For transfers
	from the European Economic Area and the United Kingdom, we rely on the data processing terms these
	providers offer, which include standard contractual clauses.
</p>

<h3>10. How long we keep information</h3>
<ul>
	<li>Visitor log entries are deleted automatically after twelve months.</li>
	<li>
		Technical error logs, which contain no personal information, are kept by Cloudflare for up to
		seven days.
	</li>
	<li>Information in your browser stays there until you delete it or clear the Site's data.</li>
	<li>Google retains Gemini requests as described in section 8.</li>
</ul>

<h3>11. Security</h3>
<p>
	The Site is served only over encrypted connections, access to the visitor log is restricted, and
	we keep the information we collect to what is described here. No method of transmission or storage
	is completely secure, but we take reasonable steps to protect the information we hold.
</p>

<h3>12. Your rights</h3>
<p>
	Depending on where you live, you may have the right to access the information we hold about you,
	to have it corrected or deleted, to restrict or object to its use, to receive a copy of it, and to
	withdraw consent. Because the log is pseudonymous, please include your pseudonym when you contact
	us so that we can find your information.
</p>

{@render pseudonym()}
<p>
	We handle personal information in line with the Australian Privacy Principles. If you are not
	satisfied with our response to a request or complaint, you may contact the Office of the
	Australian Information Commissioner, the data protection authority in your EEA country, or the UK
	Information Commissioner's Office.
</p>

<h3>13. Contact</h3>
<p>
	For questions, requests or complaints about privacy, email
	<a href="mailto:{RESUME.email}">{RESUME.email}</a>. We aim to respond within 30 days.
</p>

<h3>14. Children</h3>
<p>
	The Site is not directed at children under 16, and we do not knowingly collect their personal
	information. If you believe a child has used the Site, contact us and we will delete the related
	information.
</p>

<h3>15. Changes to this policy</h3>
<p>
	We may update this policy. The effective date above shows when it last changed, and significant
	changes will be noted on the Site.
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
		margin-top: 0.375rem;
	}

	strong {
		color: var(--text);
		font-weight: 600;
	}

	a {
		color: var(--text);
		text-underline-offset: 0.2em;
	}

	/* The pseudonym, set apart so nobody has to hunt for it. */
	.you {
		display: grid;
		gap: 0.25rem;
		margin: 0 0 1rem;
		padding: 0.875rem 1rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}

	.you-label {
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.you-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.you-name {
		font-family: var(--font-display);
		font-size: 1.375rem;
		font-weight: 400;
		line-height: 1.25;
	}

	.you-note {
		font-size: 0.8125rem;
		line-height: 1.45;
		color: var(--text-muted);
	}

	.copy {
		flex: none;
		min-height: 2rem;
		padding: 0 0.875rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--bg);
		color: var(--text);
		font: inherit;
		font-size: 0.8125rem;
		cursor: pointer;
	}

	.copy:hover {
		border-color: var(--text);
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
