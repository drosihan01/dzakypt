<script lang="ts">
	import CaseBody from './CaseBody.svelte';
	import { docs } from '#lib/docs.svelte.js';
	import { trapfocus } from '#lib/trapfocus.js';

	const study = $derived(docs.expanded);
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && docs.isExpanded) docs.collapse();
	}}
/>

{#if study}
	<!-- A deliberate full-screen read: modal, so Tab stays inside and Escape leaves. -->
	<div
		class="sheet"
		role="dialog"
		aria-modal="true"
		aria-labelledby="full-title"
		use:trapfocus={true}
	>
		<header class="bar">
			<h2 id="full-title">{study.name}</h2>
			<button type="button" class="icon-btn" onclick={() => docs.collapse()}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="m6 6 12 12M18 6 6 18" />
				</svg>
				<span class="sr-only">Close full screen</span>
			</button>
		</header>

		<div class="scroll">
			<div class="inner">
				<CaseBody {study} level={3} wide />
			</div>
		</div>
	</div>
{/if}

<style>
	.sheet {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: flex;
		flex-direction: column;
		background: var(--bg);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex: none;
		min-height: 3.5rem;
		padding: 0 0.75rem 0 1rem;
		border-bottom: 1px solid var(--border);
	}

	h2 {
		margin: 0;
		/* Serif, and a size up: Ovo only draws a 400, so the title has to earn
		   its place in this header through size rather than weight. */
		font-family: var(--font-display);
		font-size: 1.25rem;
		font-weight: 400;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.inner {
		width: 100%;
		/* Wider than the chat column — this is the room-to-breathe view. */
		max-width: 64rem;
		margin-inline: auto;
		padding: 2rem 1.5rem 4rem;
		padding-bottom: max(4rem, env(safe-area-inset-bottom));
	}

	@media (max-width: 32rem) {
		.inner {
			padding-inline: 1rem;
		}
	}
</style>
