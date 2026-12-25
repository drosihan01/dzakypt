<script lang="ts">
	/**
	 * Asks visitors in the EEA, the UK and Switzerland before anything is logged or stored for the
	 * visitor log (the ePrivacy rules require consent first). Accept and
	 * Decline carry equal weight, and either answer is kept, so it asks once.
	 * The same choice can be changed later in the privacy policy.
	 */
	import { fly } from 'svelte/transition';
	import { consent } from '#lib/visitor.svelte.js';
</script>

{#if consent.asking}
	<section class="consent" aria-labelledby="consent-title" transition:fly={{ y: 12, duration: 200 }}>
		<h2 id="consent-title">May DzakyPT log your visit?</h2>
		<p>
			With your consent, your questions, the pages you view and your approximate location are
			recorded under a random pseudonym, to improve the Site. Nothing is recorded unless you
			accept. <a href="/#privacy">Privacy Policy</a>
		</p>
		<div class="actions">
			<button type="button" onclick={() => consent.set(false)}>Decline</button>
			<button type="button" onclick={() => consent.set(true)}>Accept</button>
		</div>
	</section>
{/if}

<style>
	/* Bottom right on a wide screen, clear of the composer in the middle. */
	.consent {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 50;
		width: min(22rem, calc(100vw - 2rem));
		padding: 1rem 1rem 0.875rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg, 16px);
		background: var(--bg);
		box-shadow: 0 12px 40px rgb(0 0 0 / 0.25);
	}

	h2 {
		margin: 0 0 0.375rem;
		font-size: 0.9375rem;
		font-weight: 600;
	}

	p {
		margin: 0 0 0.875rem;
		color: var(--text-muted);
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	a {
		color: var(--text);
		text-underline-offset: 0.2em;
	}

	/* Equal weight: neither answer is the highlighted one. */
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}

	button {
		min-height: 2.25rem;
		border: 1px solid var(--border-strong, var(--border));
		border-radius: 999px;
		background: transparent;
		color: var(--text);
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}

	button:hover {
		background: var(--surface);
	}

	/* On a phone the composer owns the bottom of the screen, so the prompt
	   sits under the top bar instead. */
	@media (max-width: 52rem) {
		.consent {
			top: calc(env(safe-area-inset-top) + 4rem);
			right: 0.75rem;
			bottom: auto;
			width: auto;
			left: 0.75rem;
		}
	}
</style>
