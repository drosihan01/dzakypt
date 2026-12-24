<script lang="ts">
	import BookingCard from './BookingCard.svelte';
	import { RESUME } from '#lib/content.js';
	import { beacon } from '#lib/visitor.svelte.js';

	const linkedin = RESUME.links.find((l) => l.href.includes('linkedin.com'));

	const rows = [
		{
			id: 'email',
			label: 'Email',
			value: RESUME.email,
			href: `mailto:${RESUME.email}`,
			copy: RESUME.email
		},
		...(linkedin
			? [
					{
						id: 'linkedin',
						label: 'LinkedIn',
						value: linkedin.label,
						href: linkedin.href,
						copy: linkedin.href
					}
				]
			: [])
	];

	let copied = $state<string | null>(null);
	let timer: ReturnType<typeof setTimeout>;

	async function copy(row: (typeof rows)[number]) {
		try {
			await navigator.clipboard.writeText(row.copy);
		} catch {
			return;
		}
		copied = row.id;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = null), 1600);
		beacon({ kind: 'click', target: `copy:${row.href}`, path: location.pathname });
	}
</script>

<!--
	Each way to reach him on its own row, with a copy button: recruiters paste
	an address into an ATS or a message far more often than they click it.
	The calendar sits underneath for anyone who'd rather talk.
-->
<section class="contact" aria-label="Contact details">
	{#each rows as row (row.id)}
		<div class="row">
			<span class="icon" aria-hidden="true">
				<svg viewBox="0 0 24 24" focusable="false">
					{#if row.id === 'email'}
						<rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
						<path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
					{:else}
						<rect x="3.5" y="3.5" width="17" height="17" rx="3" />
						<path d="M8 11v5M8 8v.01M12 16v-5M12 13.5a2.5 2.5 0 0 1 5 0V16" />
					{/if}
				</svg>
			</span>

			<div class="text">
				<h4>{row.label}</h4>
				<a
					href={row.href}
					target={row.id === 'email' ? undefined : '_blank'}
					rel={row.id === 'email' ? undefined : 'noopener noreferrer'}>{row.value}</a
				>
			</div>

			<button type="button" class="copy" onclick={() => copy(row)}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					{#if copied === row.id}
						<path d="m5 12.5 4.5 4.5L19 7.5" />
					{:else}
						<rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
						<path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
					{/if}
				</svg>
				<span aria-live="polite">{copied === row.id ? 'Copied' : 'Copy'}</span>
				<span class="sr-only">{row.label.toLowerCase()}</span>
			</button>
		</div>
	{/each}
</section>

<BookingCard />

<style>
	.contact {
		margin-top: 0.875rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	.row {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 1rem;
		padding: 1rem 1rem 1rem 1.25rem;
	}

	.row + .row {
		border-top: 1px solid var(--border);
	}

	.icon {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: var(--radius);
		background: var(--surface);
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.icon svg {
		width: 1.375rem;
		height: 1.375rem;
		stroke-width: 1.6;
	}

	.text {
		min-width: 0;
	}

	h4 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.125rem;
		font-weight: 400;
		line-height: 1.25;
	}

	.text a {
		display: block;
		margin-top: 0.125rem;
		overflow: hidden;
		font-size: 0.875rem;
		color: var(--text-muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.text a:hover {
		color: var(--text);
	}

	/* Outlined, so the booking card's filled button stays the one to press. */
	.copy {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: var(--tap);
		padding: 0 1rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: none;
		color: var(--text);
		font: inherit;
		font-size: 0.9375rem;
		font-weight: 600;
		justify-content: center;
		min-width: 6.5rem;
		white-space: nowrap;
		cursor: pointer;
		transition: background 120ms ease;
	}

	.copy:hover {
		background: var(--surface);
	}

	.copy:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	.copy svg {
		width: 1rem;
		height: 1rem;
		stroke-width: 2;
	}
</style>
