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

	/* As it scrolls into view the lines draw out from the signet and the
	   signet turns into place: a small flourish at each turn of the page. */
	@media (prefers-reduced-motion: no-preference) {
		@supports (animation-timeline: view()) {
			.divider::before,
			.divider::after,
			.divider :global(.mark) {
				animation-timeline: view();
				animation-range: entry 10% cover 45%;
				animation-fill-mode: both;
				animation-timing-function: cubic-bezier(0.2, 0.75, 0.15, 1);
			}

			.divider::before {
				transform-origin: 100% 50%;
				animation-name: draw;
			}

			.divider::after {
				transform-origin: 0 50%;
				animation-name: draw;
			}

			.divider :global(.mark) {
				animation-name: turn;
			}
		}
	}

	@keyframes draw {
		from {
			transform: scaleX(0);
		}
	}

	@keyframes turn {
		from {
			opacity: 0;
			transform: rotate(-120deg) scale(0.5);
		}
	}
</style>
