<script lang="ts">
	import Signet from './Signet.svelte';
</script>

<!--
	A section break with Dzaky's signet in the middle of a hairline: his mark,
	used the way a book uses a fleuron. A separator to assistive tech, not an
	image; the signet itself is decoration.
-->
<div class="divider" role="separator">
	<Signet class="mark" />
</div>

<style>
	.divider {
		display: flex;
		align-items: center;
		gap: 1rem;
		/* Set by the page around it; a case study opens this up in reading mode. */
		margin: var(--divider-space, 2.5rem) 0;
		color: var(--text-muted);
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--border);
	}

	.divider :global(.mark) {
		flex: none;
		width: 1rem;
		height: 1rem;
	}
</style>
