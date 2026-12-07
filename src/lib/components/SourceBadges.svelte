<script lang="ts">
	import type { Source } from '#lib/types.js';

	let { sources }: { sources: Source[] } = $props();

	/** Three fit on a phone line; the rest wait behind "+N". */
	const SHOWN = 3;
	let expanded = $state(false);
	const visible = $derived(expanded ? sources : sources.slice(0, SHOWN));
	const hidden = $derived(sources.length - SHOWN);

	/** A grounding title is the site's domain; trim the "www." for the badge. */
	const label = (source: Source) => source.title.replace(/^www\./, '');

	const favicon = (source: Source) =>
		`https://www.google.com/s2/favicons?domain=${encodeURIComponent(label(source))}&sz=32`;
</script>

<!--
	Where a live answer's outside facts came from, as the badges every answer
	engine puts under its reply: the site's icon and domain, each one a link.
	Only web lookups produce these; answers from Dzaky's own content cite the
	case study by name in the text instead.
-->
<nav class="sources" aria-label="Sources">
	<ul>
		{#each visible as source (source.uri)}
			<li>
				<a class="badge" href={source.uri} target="_blank" rel="noopener noreferrer">
					<img
						src={favicon(source)}
						alt=""
						width="16"
						height="16"
						loading="lazy"
						onerror={(event) => ((event.currentTarget as HTMLImageElement).hidden = true)}
					/>
					<span class="name">{label(source)}</span>
					<span class="sr-only">(opens in a new tab)</span>
				</a>
			</li>
		{/each}
		{#if hidden > 0 && !expanded}
			<li>
				<button type="button" class="badge more" onclick={() => (expanded = true)}>
					+{hidden}
					<span class="sr-only">more source{hidden === 1 ? '' : 's'}</span>
				</button>
			</li>
		{/if}
	</ul>
</nav>

<style>
	.sources {
		margin-top: 0.75rem;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.badge {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		max-width: 14rem;
		height: 1.875rem;
		padding: 0 0.75rem 0 0.5rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text-muted);
		font: inherit;
		font-size: 0.8125rem;
		text-decoration: none;
		cursor: pointer;
		transition:
			color 120ms ease,
			border-color 120ms ease;
	}

	.badge:hover {
		color: var(--text);
		border-color: var(--border-strong);
	}

	.badge:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	/* No icon, so it sits centred rather than inset for one. */
	.more {
		padding: 0 0.75rem;
	}

	img {
		flex: none;
		width: 1rem;
		height: 1rem;
		border-radius: 4px;
	}

	.name {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
</style>
