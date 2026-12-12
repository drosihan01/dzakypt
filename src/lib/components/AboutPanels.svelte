<script lang="ts">
	import { PERSONAL, releaseIsOut } from '#lib/content.js';

	/** Pre-save until release day, then the same link lists the streaming services. */
	const out = releaseIsOut();
</script>

<div class="panels" style="--links: {PERSONAL.links.length}">
	<section class="music" aria-labelledby="about-music">
		<h3 id="about-music">Music</h3>

		<!-- Loaded with the panel rather than behind a click: it is the one piece
		     of third-party code on the page, but hiding the player behind a button
		     to save it is a worse trade than it sounds — the whole point of the
		     panel is that you can hear the thing. `loading="lazy"` keeps it off the
		     wire until it is actually near the viewport. -->
		<iframe
			title="{PERSONAL.moniker} on Spotify"
			src="https://open.spotify.com/embed/artist/{PERSONAL.spotifyArtistId}?utm_source=generator"
			height="152"
			loading="lazy"
			allowfullscreen
			allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
		></iframe>

		<div class="aside">
			<!-- The single being pushed gets the card's one filled button: it is the
			     thing he wants people to do here. -->
			{#if PERSONAL.newRelease}
				<a class="presave" href={PERSONAL.newRelease.href} target="_blank" rel="noreferrer noopener">
					<span class="tag">New single</span>
					{out ? 'Listen to' : 'Pre-save'} “{PERSONAL.newRelease.title}”
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M9 7h8v8" /></svg>
					<span class="sr-only"> (opens in a new tab)</span>
				</a>
			{/if}
			<a class="spotify" href={PERSONAL.spotifyUrl} target="_blank" rel="noreferrer noopener"
				>Open in Spotify<span class="sr-only"> (opens in a new tab)</span></a
			>
		</div>
	</section>

	{#each PERSONAL.links as link (link.href)}
		<a class="tile" href={link.href} target="_blank" rel="noreferrer noopener">
			<span class="label">
				<span class="title">{link.label}<span class="sr-only"> (opens in a new tab)</span></span>
				<span class="note">{link.note}</span>
			</span>
			<svg class="out" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
			</svg>
		</a>
	{/each}
</div>

<style>
	.panels {
		display: grid;
		gap: 0.5rem;
		margin-top: 0.875rem;
	}

	/* With room, side by side: the player on the left, the links stacked
	   beside it and sharing its height. */
	@container answer (min-width: 40rem) {
		.panels {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			grid-auto-rows: 1fr;
		}

		.music {
			grid-row: span var(--links);
		}
	}

	.music {
		padding: 0.875rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	h3 {
		margin: 0 0 0.625rem;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	iframe {
		display: block;
		width: 100%;
		height: 152px;
		border: 0;
		border-radius: 12px;
	}

	.tile {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.875rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
		color: inherit;
		text-decoration: none;
		transition:
			background 120ms ease,
			border-color 120ms ease;
	}

	.tile:hover {
		background: var(--surface);
		border-color: var(--border-strong);
	}

	.label {
		display: grid;
		gap: 0.125rem;
		min-width: 0;
	}

	.title {
		font-family: var(--font-display);
		font-size: 1.0625rem;
		line-height: 1.25;
	}

	.note {
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.aside {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		margin: 0.625rem 0 0;
		font-size: 0.875rem;
	}

	.spotify {
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.spotify:hover {
		color: var(--text);
	}

	.presave {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: var(--tap);
		padding: 0 1rem 0 0.375rem;
		border-radius: 999px;
		background: var(--accent);
		color: var(--accent-text);
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
		transition: background 120ms ease;
	}

	.presave:hover {
		background: var(--accent-hover);
	}

	.presave:focus-visible,
	.spotify:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	/* A chip inside the button, inverted from it, so "new" reads before the title. */
	.tag {
		padding: 0.25rem 0.5rem;
		border-radius: 999px;
		background: var(--accent-text);
		color: var(--accent);
		font-size: 0.6875rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.presave svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* On a phone the button takes its own row, where a thumb finds it. */
	@media (max-width: 30rem) {
		.presave {
			flex: 1 1 100%;
			justify-content: center;
		}
	}

	.out {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
		color: var(--text-muted);
	}
</style>
