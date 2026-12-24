<script lang="ts">
	import { parseMarkdown, type Span } from '#lib/markdown.js';

	let { text, caret = false }: { text: string; caret?: boolean } = $props();

	/* The caret is only ever on the message being written, so it doubles as the
	   signal that more text is coming — which is what lets a half-typed `**`
	   render as bold rather than as two asterisks. */
	const blocks = $derived(parseMarkdown(text, caret));
</script>

{#snippet inline(
	spans: Span[]
)}{#each spans as span}{#if span.kind === 'text'}{span.text}{:else if span.kind === 'strong'}<strong
				>{span.text}</strong
			>{:else if span.kind === 'em'}<em>{span.text}</em>{:else if span.kind === 'code'}<code
				>{span.text}</code
			>{:else if span.external}<a href={span.href} target="_blank" rel="noreferrer noopener"
				>{span.text}<span class="sr-only"> (opens in a new tab)</span></a
			>{:else}<a href={span.href} download={span.href.endsWith('.pdf') ? '' : undefined}
				>{span.text}</a
			>{/if}{/each}{/snippet}

<!-- The caret rides inside the last block rather than after them all, so it
     sits at the end of the sentence being written instead of dropping to a
     line of its own under it. -->
{#snippet tail(last: boolean)}{#if last && caret}<span class="caret" aria-hidden="true"
		></span>{/if}{/snippet}

{#each blocks as block, i}
	{@const last = i === blocks.length - 1}
	{#if block.kind === 'p'}
		<p>{@render inline(block.spans)}{@render tail(last)}</p>
	{:else if block.kind === 'h'}
		{#if block.level === 3}
			<h3>{@render inline(block.spans)}{@render tail(last)}</h3>
		{:else}
			<h4>{@render inline(block.spans)}{@render tail(last)}</h4>
		{/if}
	{:else if block.kind === 'ul'}
		<ul>
			{#each block.items as item, j}
				<li>{@render inline(item)}{@render tail(last && j === block.items.length - 1)}</li>
			{/each}
		</ul>
	{:else if block.kind === 'ol'}
		<ol start={block.start}>
			{#each block.items as item, j}
				<li>{@render inline(item)}{@render tail(last && j === block.items.length - 1)}</li>
			{/each}
		</ol>
	{:else if block.kind === 'quote'}
		<blockquote>{@render inline(block.spans)}{@render tail(last)}</blockquote>
	{:else}
		<pre>{block.text}{@render tail(last)}</pre>
	{/if}
{/each}

<style>
	/* Paragraphs keep `pre-wrap` so single line breaks inside one still show —
	   a chat reply uses them as structure, and collapsing them would run a
	   two-line résumé entry into one sentence. */
	p,
	blockquote {
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	/* The gap between blocks lives here rather than on each block's margin, so
	   the first and last never contribute space the turn above and below have
	   to absorb. */
	:global(.prose) > :not(:first-child) {
		margin-top: 0.75rem;
	}

	h3,
	h4 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 400;
		line-height: 1.3;
	}

	h3 {
		font-size: 1.125rem;
	}

	h4 {
		font-size: 1rem;
	}

	ul,
	ol {
		margin: 0;
		/* Enough to hold a two-digit marker without the text stepping right. */
		padding-left: 1.5rem;
	}

	li {
		overflow-wrap: anywhere;
	}

	li + li {
		margin-top: 0.25rem;
	}

	blockquote {
		padding-left: 0.875rem;
		border-left: 2px solid var(--border-strong);
		color: var(--text-muted);
	}

	code {
		padding: 0.1em 0.3em;
		background: var(--surface);
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 0.875em;
	}

	pre {
		margin: 0;
		padding: 0.75rem 0.875rem;
		overflow-x: auto;
		background: var(--surface);
		border-radius: var(--radius);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.5;
	}

	a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
	}

	a:hover {
		text-decoration-thickness: 2px;
	}

	/* Matches the caret MessageItem drew before the text became blocks. */
	.caret {
		display: inline-block;
		width: 0.5rem;
		height: 1rem;
		margin-left: 0.125rem;
		vertical-align: text-bottom;
		background: currentColor;
		animation: blink 1s steps(2, start) infinite;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
