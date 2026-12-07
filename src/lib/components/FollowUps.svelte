<script lang="ts">
	import { chat } from '#lib/chat.svelte.js';
</script>

<!-- Deliberately the same plain rows as the home screen's suggestions, not a
     second style of button: two questions offered quietly under a reply. The
     store caps the count at two. -->
{#if chat.followUps.length > 0}
	<ul class="follow" aria-label="Suggested follow-ups">
		{#each chat.followUps as prompt (prompt)}
			<li>
				<button type="button" onclick={() => chat.send(prompt)}>{prompt}</button>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.follow {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Sized to its text rather than the column, so the hit area and the
	   underline are the same shape. 2rem clears the 24px minimum in 2.5.8
	   without the composer's full 44px — these follow a reply, they are not the
	   main thing on screen. No left padding: they line up with the reply above
	   them rather than with the composer below. */
	button {
		display: inline-flex;
		align-items: center;
		min-height: 2rem;
		padding: 0 0.5rem 0 0;
		background: none;
		border: 0;
		color: var(--text-muted);
		font: inherit;
		font-size: 0.9375rem;
		text-align: left;
		cursor: pointer;
		/* Drawn transparent rather than added on hover, so the text does not
		   shift by the rule's thickness when it appears. */
		text-decoration: underline 1px solid transparent;
		text-underline-offset: 0.25em;
		transition: text-decoration-color 120ms ease;
	}

	button:hover {
		text-decoration-color: currentColor;
	}
</style>
