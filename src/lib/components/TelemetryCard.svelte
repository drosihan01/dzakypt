<script lang="ts">
	import { tick } from 'svelte';
	import { CASE_STUDIES } from '#lib/content.js';
	import { claimOwner, savedVisitorName } from '#lib/visitor.svelte.js';

	type Row = { label: string; n: number };
	type Data = {
		days: number;
		totals: Record<string, number | string | null>;
		latency: { p50: number | null; p95: number | null; n: number };
		series: { day: string; visitors: number; questions: number }[];
		topics: { topic: string; n: number }[];
		outbound: Row[];
		countries: Row[];
		devices: Row[];
		tools: Row[];
	};

	const RANGES = [7, 30, 90];

	/** What each prepared answer is about, in words. */
	const TOPIC_NAMES: Record<string, string> = {
		bio: 'Who he is',
		projects: 'Case studies',
		skills: 'Skills',
		resume: 'Resume',
		process: 'How he works',
		pitch: 'Why hire him',
		contact: 'Contact',
		booking: 'Book a call',
		visa: 'Visa and relocation',
		fallback: 'Off-script'
	};

	let stage = $state<'closed' | 'pin' | 'loading' | 'open'>('closed');
	let pin = $state('');
	let error = $state('');
	let shake = $state(false);
	let days = $state(30);
	let data = $state<Data | null>(null);
	let hovered = $state<number | null>(null);
	let input = $state<HTMLInputElement>();

	async function load(code: string, range: number) {
		const res = await fetch('/api/telemetry', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ pin: code, days: range, forget: savedVisitorName() })
		}).catch(() => null);
		if (!res) return 'Offline. Try again.';
		if (res.status === 401) return 'Wrong PIN.';
		if (res.status === 429) return 'Too many tries. Wait a minute.';
		if (!res.ok) return 'Telemetry is offline.';
		data = await res.json();
		claimOwner();
		return '';
	}

	async function unlock() {
		if (pin.length !== 4) return;
		stage = 'loading';
		error = await load(pin, days);
		if (!error) {
			stage = 'open';
			return;
		}
		stage = 'pin';
		pin = '';
		shake = true;
		setTimeout(() => (shake = false), 400);
		await tick();
		input?.focus();
	}

	async function range(next: number) {
		if (next === days) return;
		days = next;
		hovered = null;
		const failed = await load(pin, next);
		if (failed) error = failed;
	}

	async function start() {
		stage = 'pin';
		await tick();
		input?.focus();
	}

	function lock() {
		stage = 'closed';
		pin = '';
		error = '';
		data = null;
	}

	function typed(event: Event) {
		pin = (event.currentTarget as HTMLInputElement).value.replace(/\D/g, '').slice(0, 4);
		error = '';
		if (pin.length === 4) unlock();
	}

	// Formatting.
	const num = (v: unknown) =>
		typeof v === 'number' ? new Intl.NumberFormat('en-AU', { notation: 'compact' }).format(v) : '0';
	const pct = (part: unknown, whole: unknown) =>
		typeof part === 'number' && typeof whole === 'number' && whole > 0
			? `${Math.round((part / whole) * 100)}%`
			: '–';
	const secs = (ms: number | null) => (ms == null ? '–' : `${(ms / 1000).toFixed(1)}s`);
	const country = (code: string) => {
		try {
			return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
		} catch {
			return code;
		}
	};
	const topicName = (id: string) =>
		id.startsWith('case-')
			? (CASE_STUDIES.find((s) => `case-${s.slug}` === id)?.name ?? id.slice(5))
			: (TOPIC_NAMES[id] ?? id);
	const dayName = (day: string) =>
		new Date(`${day}T12:00:00Z`).toLocaleDateString('en-AU', {
			weekday: 'short',
			day: 'numeric',
			month: 'short',
			timeZone: 'UTC'
		});
	function ago(iso: unknown) {
		if (typeof iso !== 'string') return 'no events yet';
		const mins = Math.round((Date.now() - Date.parse(iso)) / 60_000);
		if (mins < 1) return 'last event just now';
		if (mins < 60) return `last event ${mins} min ago`;
		const hours = Math.round(mins / 60);
		if (hours < 24) return `last event ${hours} h ago`;
		return `last event ${Math.round(hours / 24)} d ago`;
	}

	const t = $derived(data?.totals ?? {});
	const peak = $derived(Math.max(1, ...(data?.series.map((d) => d.visitors) ?? [1])));
	const readout = $derived(
		data && hovered !== null
			? data.series[hovered]
			: data
				? {
						day: '',
						visitors: Number(t.visitors ?? 0),
						questions: Number(t.questions ?? 0)
					}
				: null
	);
	const askedTotal = $derived(Number(t.asks ?? 0));
	const topicRows = $derived<Row[]>(
		[
			...(data?.topics.map((r) => ({ label: topicName(r.topic), n: r.n })) ?? []),
			...(askedTotal ? [{ label: 'Typed to the AI', n: askedTotal }] : [])
		].sort((a, b) => b.n - a.n)
	);
	const countryRows = $derived(
		data?.countries.map((r) => ({ label: country(r.label), n: r.n })) ?? []
	);
	const deviceRows = $derived(
		data?.devices.map((r) => ({ label: r.label[0].toUpperCase() + r.label.slice(1), n: r.n })) ?? []
	);
</script>

{#snippet bars(title: string, rows: Row[], empty: string)}
	<section class="list">
		<h5>{title}</h5>
		{#if rows.length}
			{@const max = Math.max(...rows.map((r) => r.n))}
			<ul>
				{#each rows as row (row.label)}
					<li>
						<span class="name">{row.label}</span>
						<span class="count">{num(row.n)}</span>
						<span class="track" aria-hidden="true"
							><span class="fill" style:width="{(row.n / max) * 100}%"></span></span
						>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="empty">{empty}</p>
		{/if}
	</section>
{/snippet}

{#snippet tile(value: string, label: string, note = '')}
	<div class="tile">
		<span class="value">{value}</span>
		<span class="label">{label}</span>
		{#if note}<span class="note">{note}</span>{/if}
	</div>
{/snippet}

<!--
	Observability for the site itself: the same habit as every project at
	work, pointed at the portfolio. Locked behind a PIN that only the server
	knows; what comes back is totals, never what anyone typed.
-->
<section class="telemetry" class:open={stage === 'open'} aria-label="Telemetry">
	{#if stage === 'open' && data}
		<header class="head">
			<div>
				<h4>Telemetry</h4>
				<p class="live"><span class="dot" aria-hidden="true"></span>Live · {ago(t.last)}</p>
			</div>
			<div class="controls">
				<div class="ranges" role="group" aria-label="Range">
					{#each RANGES as r (r)}
						<button type="button" aria-pressed={days === r} onclick={() => range(r)}>{r}d</button>
					{/each}
				</div>
				<button type="button" class="lock" onclick={lock}>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<rect x="5" y="10.5" width="14" height="10" rx="2" />
						<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
					</svg>
					<span class="sr-only">Lock</span>
				</button>
			</div>
		</header>
		{#if error}<p class="error" role="alert">{error}</p>{/if}

		<h5 class="group">Traffic</h5>
		<div class="tiles">
			{@render tile(num(t.visitors), 'Visitors')}
			{@render tile(num(t.conversations), 'Conversations')}
			{@render tile(num(t.questions), 'Questions')}
			{@render tile(num(t.views), 'Page views')}
		</div>

		<figure class="chart">
			<figcaption>
				{#if readout}
					<span class="when">{readout.day ? dayName(readout.day) : `Last ${data.days} days`}</span>
					<span><b>{readout.visitors}</b> visitors · <b>{readout.questions}</b> questions</span>
				{/if}
			</figcaption>
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="plot" onmouseleave={() => (hovered = null)}>
				{#each data.series as d, i (d.day)}
					<button
						type="button"
						class="col"
						class:on={hovered === i}
						onmouseenter={() => (hovered = i)}
						onfocus={() => (hovered = i)}
						onblur={() => (hovered = null)}
						aria-label="{dayName(d.day)}: {d.visitors} visitors, {d.questions} questions"
					>
						<span class="bar" style:height="{(d.visitors / peak) * 100}%"></span>
					</button>
				{/each}
			</div>
			<div class="axis" aria-hidden="true">
				<span>{dayName(data.series[0].day)}</span>
				<span>Today</span>
			</div>
		</figure>

		<h5 class="group">AI health</h5>
		<div class="tiles">
			{@render tile(pct(t.answered, t.asks), 'Answered', `${num(t.answered)} of ${num(t.asks)}`)}
			{@render tile(secs(data.latency.p50), 'Median reply')}
			{@render tile(secs(data.latency.p95), 'p95 reply')}
			{@render tile(
				pct(t.up, Number(t.up ?? 0) + Number(t.down ?? 0)),
				'Rated helpful',
				`${num(t.up)} up · ${num(t.down)} down`
			)}
		</div>
		{#if Number(t.errors ?? 0) || Number(t.limited ?? 0)}
			<p class="incidents">
				{num(t.errors)} errors · {num(t.limited)} rate-limited
			</p>
		{/if}

		<div class="lists">
			{@render bars('What they ask', topicRows, 'No questions yet.')}
			{@render bars('Where they go next', data.outbound, 'No clicks out yet.')}
			{@render bars('Where from', countryRows, 'No visits yet.')}
			{@render bars(
				'Agent tools',
				data.tools.map((r) => ({ ...r, label: r.label.replaceAll('_', ' ') })),
				'No tool calls yet.'
			)}
			{@render bars('Devices', deviceRows, 'No visits yet.')}
		</div>

		<p class="foot">Totals only: no questions, names or anything finer than a country.</p>
	{:else if stage === 'closed'}
		<button type="button" class="enter" onclick={start}>
			<span class="text">
				<span class="title">Enter telemetry</span>
				<span class="sub">Live observability for this site</span>
			</span>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<rect x="5" y="10.5" width="14" height="10" rx="2" />
				<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
			</svg>
		</button>
	{:else}
		<form
			class="gate"
			onsubmit={(e) => {
				e.preventDefault();
				unlock();
			}}
		>
			<label for="telemetry-pin">
				<span class="title">Enter telemetry</span>
				<span class="sub">{error || 'Four-digit PIN'}</span>
			</label>
			<div class="pin" class:shake>
				<input
					bind:this={input}
					id="telemetry-pin"
					type="password"
					inputmode="numeric"
					autocomplete="off"
					maxlength="4"
					value={pin}
					oninput={typed}
					disabled={stage === 'loading'}
					aria-invalid={!!error}
				/>
				<span class="dots" aria-hidden="true">
					{#each [0, 1, 2, 3] as i (i)}
						<span class="slot" class:filled={i < pin.length}></span>
					{/each}
				</span>
			</div>
			<button type="button" class="cancel" onclick={lock}>Cancel</button>
		</form>
	{/if}
</section>

<style>
	.telemetry {
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	.telemetry.open {
		padding: 1rem;
	}

	.enter,
	.gate {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		width: 100%;
		padding: 0.875rem;
		border: 0;
		border-radius: inherit;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
	}

	.enter {
		cursor: pointer;
		transition: background 120ms ease;
	}

	.enter:hover {
		background: var(--surface);
	}

	.enter:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	.enter svg,
	.lock svg {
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

	.text,
	label {
		display: grid;
		gap: 0.125rem;
		min-width: 0;
	}

	.title {
		font-family: var(--font-display);
		font-size: 1.0625rem;
		line-height: 1.25;
	}

	.sub {
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.gate label {
		flex: 1;
	}

	/* The real input sits on top, invisible; the dots are what shows. */
	.pin {
		position: relative;
		flex: none;
	}

	.pin input {
		position: absolute;
		inset: 0;
		width: 100%;
		opacity: 0;
		font-size: 16px;
		cursor: text;
	}

	.dots {
		display: flex;
		gap: 0.5rem;
		padding: 0.625rem 0.875rem;
		border: 1px solid var(--border);
		border-radius: 999px;
	}

	.pin:focus-within .dots {
		border-color: var(--text);
	}

	.slot {
		width: 0.625rem;
		height: 0.625rem;
		border: 1.5px solid var(--text-muted);
		border-radius: 50%;
		transition: background 100ms ease;
	}

	.slot.filled {
		border-color: var(--text);
		background: var(--text);
	}

	.shake {
		animation: shake 360ms ease;
	}

	@keyframes shake {
		20%,
		60% {
			translate: -5px 0;
		}
		40%,
		80% {
			translate: 5px 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.shake {
			animation: none;
		}
	}

	.cancel {
		flex: none;
		padding: 0.5rem;
		border: 0;
		background: none;
		color: var(--text-muted);
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}

	.cancel:hover {
		color: var(--text);
	}

	/* Dashboard */
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}

	h4 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.125rem;
		font-weight: 400;
	}

	.live {
		display: flex;
		align-items: center;
		gap: 0.4375rem;
		margin: 0.125rem 0 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.dot {
		width: 0.4375rem;
		height: 0.4375rem;
		border-radius: 50%;
		background: #22a861;
		animation: pulse 2s ease-in-out infinite;
	}

	@keyframes pulse {
		50% {
			opacity: 0.35;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dot {
			animation: none;
		}
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	.ranges {
		display: flex;
		padding: 0.1875rem;
		border-radius: 999px;
		background: var(--surface);
	}

	.ranges button {
		padding: 0.3125rem 0.625rem;
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--text-muted);
		font: inherit;
		font-size: 0.8125rem;
		cursor: pointer;
	}

	.ranges button[aria-pressed='true'] {
		background: var(--bg);
		color: var(--text);
	}

	.lock {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: pointer;
	}

	.lock:hover {
		background: var(--surface);
	}

	.error {
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
	}

	h5 {
		margin: 0;
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.group {
		margin: 1.25rem 0 0.5rem;
	}

	.tiles {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.5rem;
	}

	.tile {
		display: grid;
		align-content: start;
		gap: 0.125rem;
		padding: 0.75rem;
		border-radius: var(--radius);
		background: var(--surface);
	}

	.value {
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.1;
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.02em;
	}

	.label {
		font-size: 0.8125rem;
	}

	.note {
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.incidents {
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.chart {
		margin: 0.75rem 0 0;
	}

	figcaption {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		min-height: 1.25rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}

	figcaption b {
		color: var(--text);
		font-weight: 600;
	}

	.when {
		color: var(--text);
	}

	.plot {
		display: flex;
		align-items: flex-end;
		gap: 2px;
		height: 6.5rem;
		margin-top: 0.5rem;
		border-bottom: 1px solid var(--border);
	}

	/* The whole column is the hover target, not just the bar. */
	.col {
		display: flex;
		align-items: flex-end;
		flex: 1;
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: default;
	}

	.col:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 1px;
	}

	.bar {
		width: 100%;
		min-height: 2px;
		border-radius: 4px 4px 0 0;
		background: color-mix(in srgb, var(--text) 55%, transparent);
		transition: background 100ms ease;
	}

	.col.on .bar {
		background: var(--text);
	}

	.axis {
		display: flex;
		justify-content: space-between;
		margin-top: 0.375rem;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.lists {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem 1.5rem;
		margin-top: 1.25rem;
	}

	.list ul {
		display: grid;
		gap: 0.5rem;
		margin: 0.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	.list li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.25rem 0.75rem;
		font-size: 0.8125rem;
	}

	.name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.count {
		font-variant-numeric: tabular-nums;
		color: var(--text-muted);
	}

	.track {
		grid-column: 1 / -1;
		height: 4px;
		border-radius: 2px;
		background: var(--surface);
	}

	.fill {
		display: block;
		height: 100%;
		border-radius: 2px;
		background: color-mix(in srgb, var(--text) 55%, transparent);
	}

	.empty {
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.foot {
		margin: 1.25rem 0 0;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	@media (max-width: 30rem) {
		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.lists {
			grid-template-columns: 1fr;
		}
	}
</style>
