<script lang="ts">
	import { BOOKING, PROFILE, RESUME } from '#lib/content.js';

	const first = PROFILE.name.split(' ')[0];
	/** The way out of the paywall is the point of it: talk to Dzaky. */
	const hire = BOOKING.url || `mailto:${RESUME.email}`;

	let tried = $state(false);
</script>

<!--
	A joke, and it has to read as one at a glance: the price is absurd, the
	"subscribe" button only ever declines, and the real action is hiring Dzaky.
	Nothing here takes a card or a payment, and the fine print says so.
	Only general questions end up here; questions about Dzaky are always free.
-->
<section class="paywall" aria-labelledby="paywall-title">
	<p class="tier">DzakyPT Pro</p>
	<h4 id="paywall-title">
		<span class="price">$999,999</span><span class="per">/month</span>
	</h4>

	<ul>
		<li>Unlimited questions that aren't about {first}</li>
		<li>The capital of Mongolia, on demand</li>
		<li>Priority skedaddling</li>
	</ul>

	<div class="actions">
		<a class="hire" href={hire} target="_blank" rel="noopener noreferrer">
			Or just hire {first}
			<span class="sr-only">{BOOKING.url ? '(opens his calendar in a new tab)' : '(opens your email)'}</span>
		</a>
		<button type="button" class="subscribe" onclick={() => (tried = true)} disabled={tried}>
			{tried ? 'Card declined (by us) 😌' : 'Subscribe'}
		</button>
	</div>

	<p class="fine">jk, not a real paywall. Questions about {first} are always free.</p>
</section>

<style>
	.paywall {
		margin-top: 0.875rem;
		padding: 1.25rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	.tier {
		margin: 0;
		color: var(--text-muted);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h4 {
		margin: 0.25rem 0 0;
		font-weight: 400;
		line-height: 1.1;
	}

	.price {
		font-family: var(--font-display);
		font-size: 2.25rem;
		font-variant-numeric: tabular-nums;
	}

	.per {
		margin-left: 0.25rem;
		color: var(--text-muted);
		font-size: 0.9375rem;
	}

	ul {
		margin: 0.875rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.9375rem;
	}

	li {
		display: flex;
		gap: 0.5rem;
		padding: 0.1875rem 0;
	}

	li::before {
		content: '✓';
		color: var(--text-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.125rem;
	}

	.hire,
	.subscribe {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: var(--tap);
		padding: 0 1.125rem;
		border-radius: 999px;
		font: inherit;
		font-size: 0.9375rem;
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background 120ms ease,
			border-color 120ms ease;
	}

	/* The site's one filled button style: this is the thing to press. */
	.hire {
		background: var(--accent);
		color: var(--accent-text);
	}

	.hire:hover {
		background: var(--accent-hover);
	}

	.subscribe {
		border: 1px solid var(--border);
		background: transparent;
		color: var(--text-muted);
	}

	.subscribe:hover:not(:disabled) {
		border-color: var(--border-strong);
		color: var(--text);
	}

	.subscribe:disabled {
		cursor: default;
	}

	.hire:focus-visible,
	.subscribe:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	.fine {
		margin: 0.875rem 0 0;
		color: var(--text-muted);
		font-size: 0.8125rem;
	}

	@media (max-width: 30rem) {
		.hire,
		.subscribe {
			flex: 1 1 100%;
		}
	}
</style>
