<script lang="ts" module>
	export type FeedEvent = {
		id: number;
		at: string;
		visitor: string | null;
		kind: string;
		topic: string | null;
		outcome: string | null;
		ms: number | null;
		tools: string | null;
		path: string | null;
		/** Where a link went, already in words ("LinkedIn opened"). */
		target: string | null;
		referrer: string | null;
		country: string | null;
		device: string | null;
		/** Looks like a bot (a data centre, no language, a headless window): greyed out. */
		bot: boolean;
	};
</script>

<script lang="ts">
	import { CASE_STUDIES } from '#lib/content.js';

	let {
		events,
		/** Ids that arrived since the page opened: they slide in. */
		fresh,
		topicName,
		now
	}: {
		events: FeedEvent[];
		fresh: Set<number>;
		topicName: (id: string) => string;
		/** The clock, ticked by the page, so "2m" keeps counting. */
		now: number;
	} = $props();

	const LINKS: Record<string, string> = {
		'Email opened': 'opened your email',
		'Email copied': 'copied your email',
		'LinkedIn opened': 'opened your LinkedIn',
		'LinkedIn copied': 'copied your LinkedIn',
		'Calendar opened': 'opened the booking calendar',
		'summit.party': 'went to summit.party',
		Music: 'opened the music',
		'App stores': 'opened an app store',
		'Other links': 'followed a link out'
	};

	/** What happened, as a sentence after the name. */
	function said(e: FeedEvent) {
		const about = e.topic && e.topic !== 'fallback' ? topicName(e.topic) : '';
		switch (e.kind) {
			case 'view': {
				const path = e.path ?? '/';
				const study = path.startsWith('/work/')
					? CASE_STUDIES.find((s) => `/work/${s.slug}` === path)?.name
					: undefined;
				const where =
					path === '/'
						? 'arrived'
						: study
							? `opened ${study} full screen`
							: path === '/resume'
								? 'opened the resume page'
								: path === '/telemetry'
									? 'found the telemetry page'
									: `opened ${path}`;
				return e.referrer ? `${where} from ${e.referrer}` : where;
			}
			case 'tap':
				return about ? `tapped ${about}` : 'tapped a suggestion';
			case 'ask':
				if (e.outcome === 'rate_limited') return 'hit the rate limit';
				if (e.outcome === 'error') return 'asked the AI, and it errored';
				if (e.outcome === 'stopped') return 'asked the AI, then stopped it';
				return about ? `asked the AI about ${about}` : 'asked the AI something off-script';
			case 'click':
				return LINKS[e.target ?? ''] ?? 'followed a link out';
			case 'rate':
				return e.outcome === 'up'
					? 'said a reply helped'
					: e.outcome === 'down'
						? 'said a reply missed'
						: 'took back a rating';
			default:
				return e.kind;
		}
	}

	/** The small print under it: how fast, with what, from where. */
	function detail(e: FeedEvent) {
		const bits: string[] = [];
		if (e.kind === 'ask' && e.ms != null && e.outcome === 'answered')
			bits.push(`${(e.ms / 1000).toFixed(1)}s`);
		if (e.kind === 'ask' && e.tools) bits.push(e.tools.replaceAll('_', ' ').replaceAll(',', ', '));
		return bits.join(' · ');
	}

	const country = (code: string) => {
		try {
			return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
		} catch {
			return code;
		}
	};

	/** Each pseudonym keeps one colour, so a visitor is easy to follow down the feed. */
	function hue(name: string) {
		let h = 0;
		for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
		return h;
	}
	const initials = (name: string) =>
		name
			.split(' ')
			.map((w) => w[0])
			.join('')
			.slice(0, 2);

	function ago(iso: string) {
		const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
		if (s < 45) return 'now';
		const m = Math.round(s / 60);
		if (m < 60) return `${m}m`;
		const h = Math.round(m / 60);
		if (h < 24) return `${h}h`;
		return `${Math.round(h / 24)}d`;
	}

	/** Who's been active in the last five minutes, bots aside. */
	const here = $derived(
		new Set(
			events
				.filter((e) => now - Date.parse(e.at) < 5 * 60_000 && e.visitor && !e.bot)
				.map((e) => e.visitor)
		).size
	);
</script>

<!--
	What visitors are doing, newest first, as it happens: who (their
	pseudonym), what (a page, a topic, a question to the AI, a link out),
	where from and when. Never what anyone typed. A run of things by one
	visitor sits under their name once, like messages in a thread. Bots
	stay in, greyed out and marked, so a crawler doesn't pass for a person.
-->
<section class="feed" aria-label="Live feed">
	<header>
		<h2>Live feed</h2>
		<p class="here">
			<span class="pulse" aria-hidden="true"></span>
			{here ? `${here} here now` : 'Quiet right now'}
		</p>
	</header>

	{#if events.length}
		<ol aria-live="polite" aria-relevant="additions">
			{#each events as e, i (e.id)}
				{@const name = e.visitor ?? 'Someone'}
				{@const same = i > 0 && events[i - 1].visitor === e.visitor}
				<li class:same class:fresh={fresh.has(e.id)} class:bot={e.bot} style="--hue: {hue(name)}">
					{#if !same}
						<span class="avatar" aria-hidden="true">{e.bot ? '' : initials(name)}</span>
					{/if}
					<div class="body">
						<p class="line">
							{#if !same}<b>{name}</b>{#if e.bot}<span class="tag">Bot</span>{/if}{/if}
							<span class:cap={same}>{said(e)}</span>
						</p>
						{#if detail(e)}<p class="detail">{detail(e)}</p>{/if}
					</div>
					<span class="meta">
						{#if e.country && !same}<abbr class="cc" title={country(e.country)}>{e.country}</abbr
							>{/if}
						<time datetime={e.at}>{ago(e.at)}</time>
					</span>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="empty">Nothing yet. It fills in as people visit.</p>
	{/if}
</section>

<style>
	.feed {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
		overflow: hidden;
	}

	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 1rem 1rem 0.75rem;
		border-bottom: 1px solid var(--border);
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.125rem;
		font-weight: 400;
	}

	.here {
		display: flex;
		align-items: center;
		gap: 0.4375rem;
		margin: 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.pulse {
		width: 0.4375rem;
		height: 0.4375rem;
		border-radius: 50%;
		background: #22a861;
		box-shadow: 0 0 0 0 rgb(34 168 97 / 0.5);
	}

	ol {
		flex: 1;
		margin: 0;
		padding: 0.5rem 0;
		list-style: none;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr) auto;
		gap: 0 0.75rem;
		padding: 0.625rem 1rem 0.25rem;
	}

	li.same {
		padding-top: 0.125rem;
	}

	li + li:not(.same) {
		margin-top: 0.375rem;
		border-top: 1px solid var(--border);
		padding-top: 0.875rem;
	}

	.avatar {
		grid-column: 1;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: color-mix(in oklch, hsl(var(--hue) 70% 55%) 24%, var(--bg));
		color: color-mix(in oklch, hsl(var(--hue) 65% 42%) 65%, var(--text));
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.02em;
	}

	.body {
		grid-column: 2;
		min-width: 0;
	}

	.line {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.45;
	}

	.line b {
		font-weight: 600;
		margin-right: 0.25em;
	}

	.cap {
		display: inline-block;
	}

	.cap::first-letter {
		text-transform: uppercase;
	}

	.detail {
		margin: 0.125rem 0 0;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.meta {
		grid-column: 3;
		display: flex;
		align-items: baseline;
		gap: 0.375rem;
		font-size: 0.75rem;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	/* The country as its code, in a small chip: flags don't draw everywhere. */
	.cc {
		padding: 0 0.3125rem;
		border: 1px solid var(--border);
		border-radius: 0.25rem;
		font-size: 0.625rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		line-height: 1.4;
		text-decoration: none;
	}

	/* A bot: no colour, no initials, a dashed ring and a tag, the line faded. */
	li.bot .avatar {
		background: none;
		border: 1px dashed var(--border);
	}

	li.bot .line,
	li.bot .meta {
		color: var(--text-muted);
		opacity: 0.75;
	}

	li.bot .line b {
		font-weight: 500;
	}

	.tag {
		margin-right: 0.375em;
		padding: 0 0.3125rem;
		border: 1px solid var(--border);
		border-radius: 0.25rem;
		font-size: 0.625rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		vertical-align: 0.0625rem;
	}

	.empty {
		margin: 0;
		padding: 1.5rem 1rem;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	@media (prefers-reduced-motion: no-preference) {
		.pulse {
			animation: ping 2s ease-out infinite;
		}

		li.fresh {
			animation: in 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
		}

		li.fresh .body {
			animation: glow 2.4s ease-out both;
		}
	}

	@keyframes ping {
		to {
			box-shadow: 0 0 0 0.5rem rgb(34 168 97 / 0);
		}
	}

	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(-0.5rem);
		}
	}

	@keyframes glow {
		from {
			color: hsl(var(--hue) 60% 40%);
		}
	}
</style>
