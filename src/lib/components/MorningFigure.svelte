<script lang="ts">
	/*
		Manager Assistant's ethnography, a store manager's morning, as three
		small animations, one under each finding (the act prop picks which).

		1. A dozen systems: the manager walks from the back office through every
		   system, logging into each, while the minutes run up to 45–60.
		2. Every report looks backwards: the line stops at yesterday; today is fog
		   with "Why?" and "What next?" in it.
		3. Nothing joins up: sales, tasks and wages pulse on their own clocks, and
		   the line from tonight's delivery to tonight's shifts breaks, so it is
		   drawn by hand.

		Every fact in it comes from the findings. The report line's shape is
		illustrative and says so. Each act loops on its own clock, fading where
		the loop joins; it pauses off screen, and with reduced motion it holds the
		finished state instead of playing.
	*/
	import { onMount } from 'svelte';

	/** Which finding this shows: 0, 1 or 2. */
	let { act }: { act: number } = $props();

	/** Seconds each act runs before it loops, and what it shows, in words. */
	const ACTS = [
		{
			dur: 9.5,
			label:
				'About a dozen systems, opened one after another from the back office: 45 to 60 minutes before the day starts.'
		},
		{
			dur: 7,
			label:
				'A report line that stops at yesterday. Today is blank, with why and what next left to the manager.'
		},
		{
			dur: 7.5,
			label:
				"Sales update live, tasks hourly and wages daily. Tonight's delivery and tonight's shifts don't connect, so they're checked by hand."
		}
	];

	let t = $state(0);
	let running = $state(false);
	let root: HTMLElement;

	const local = $derived(t);
	const dur = $derived(ACTS[act].dur);
	/** Fades out and back in where the loop joins. */
	const fade = $derived(running ? Math.min(1, local / 0.35, (dur - local) / 0.35) : 1);

	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	/** 0→1 over [a, b] seconds of the act, eased. */
	const span = (a: number, b: number) => {
		const x = clamp((local - a) / (b - a));
		return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
	};

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			t = dur - 0.01;
			return;
		}
		running = true;
		let visible = false;
		let last = 0;
		let frame = 0;
		const tick = (now: number) => {
			if (last) t = (t + Math.min(0.1, (now - last) / 1000)) % dur;
			last = now;
			frame = requestAnimationFrame(tick);
		};
		const io = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting === visible) return;
			visible = entry.isIntersecting;
			if (visible) frame = requestAnimationFrame(tick);
			else {
				cancelAnimationFrame(frame);
				last = 0;
			}
		});
		io.observe(root);
		return () => {
			io.disconnect();
			cancelAnimationFrame(frame);
		};
	});

	/* ---- Act 1: the walk ---- */

	const TILE_W = 96;
	const TILE_H = 46;
	const col = (i: number) => 40 + i * 116;
	const tiles = [
		...[1, 2, 3, 4, 5].map((n, i) => ({ label: 'Report', n, x: col(i), y: 62 })),
		...['Deliveries', 'Email', 'Training', 'Tasks', 'Schedules'].map((label, i) => ({
			label,
			n: 0,
			x: col(4 - i),
			y: 128
		}))
	];
	const DESK = { x: 245, y: 262, w: 150, h: 44 };
	const route = [
		[320, DESK.y],
		...tiles.map((tile) => [tile.x + TILE_W / 2, tile.y + TILE_H / 2]),
		[320, DESK.y]
	];
	const legs = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1]));
	const routeLength = legs.reduce((s, l) => s + l, 0);
	const routePath = 'M' + route.map(([x, y]) => `${x} ${y}`).join(' L');

	const walk = $derived(act === 0 ? span(0.4, 7.4) : 1);
	const walker = $derived.by(() => {
		let d = walk * routeLength;
		for (let i = 0; i < legs.length; i++) {
			if (d <= legs[i]) {
				const f = legs[i] ? d / legs[i] : 0;
				const [x0, y0] = route[i];
				const [x1, y1] = route[i + 1];
				return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, leg: i };
			}
			d -= legs[i];
		}
		const [x, y] = route[route.length - 1];
		return { x, y, leg: legs.length };
	});
	/** Tiles reached so far: tile i is the end of leg i. */
	const opened = $derived(Math.min(tiles.length, walker.leg));
	const minutes = $derived(Math.round(45 * walk));

	/* ---- Act 2: the line that stops at yesterday ---- */

	const NOW_X = 372;
	const BASE_Y = 248;
	const spark = [62, 70, 58, 76, 66, 88, 80, 96, 84, 104, 92, 110];
	const sparkPath =
		'M' +
		spark.map((v, i) => `${44 + (i * (NOW_X - 44)) / (spark.length - 1)} ${BASE_Y - v}`).join(' L');
	const sparkLength = 520;

	/* ---- Act 3: three clocks and a broken link ---- */

	const clocks = [
		{ label: 'Sales', cadence: 'live', x: 140, period: 0.7 },
		{ label: 'Tasks', cadence: 'hourly', x: 320, period: 2.6 },
		{ label: 'Wages', cadence: 'daily', x: 500, period: 0 }
	];
	function ring(period: number) {
		const p = period ? (local % period) / period : clamp((local - 4.2) / 1.6);
		const on = period ? local > 0.3 : local > 4.2 && local < 5.8;
		return { r: 20 + 30 * p, o: on ? (1 - p) * 0.55 : 0 };
	}
	// The hand turns once per pulse: fast for live, slower for hourly, once for daily.
	function sweep(period: number) {
		return period ? (local / period) * 360 : clamp((local - 4.2) / 1.6) * 360;
	}
	const link = $derived(act === 2 ? span(0.8, 1.8) : 1);
	const broke = $derived(act === 2 ? span(1.9, 2.3) : 1);
	const hand = $derived(act === 2 ? span(2.8, 4.4) : 1);
	const handPath = 'M232 256 C 262 300, 296 312, 322 298 S 372 274, 408 256';
</script>

<figure class="morning" bind:this={root} aria-label={ACTS[act].label}>
	<svg viewBox="0 0 640 340" style="opacity: {fade}" aria-hidden="true" focusable="false">
		{#if act === 1}
			<defs>
				<pattern
					id="fog"
					width="8"
					height="8"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<line x1="0" y1="0" x2="0" y2="8" class="hatch" />
				</pattern>
			</defs>
		{/if}

		<!-- Act 1 -->
		{#if act === 0}
			<g>
				<path
					d={routePath}
					class="trail"
					style="stroke-dasharray: {routeLength}; stroke-dashoffset: {routeLength * (1 - walk)}"
				/>
				{#each tiles as tile, i (i)}
					{@const done = i < opened}
					{@const here = i === opened && walk > 0 && walk < 1}
					<g class="tile" class:done class:here>
						<rect x={tile.x} y={tile.y} width={TILE_W} height={TILE_H} rx="9" />
						<text x={tile.x + 12} y={tile.y + 28}
							>{tile.label}{#if tile.n}<tspan class="n" dx="4">{tile.n}</tspan>{/if}</text
						>
						{#if done}
							<g class="badge" transform="translate({tile.x + TILE_W} {tile.y})">
								<circle r="9" />
								<path class="tick" d="M-4 0 l3 3 l5 -6" />
							</g>
						{:else if here}
							<g class="badge lock" transform="translate({tile.x + TILE_W} {tile.y})">
								<circle r="10" />
								<rect x="-4" y="-1" width="8" height="6" rx="1.2" />
								<path d="M-2.4 -1 V-2.8 a2.4 2.4 0 0 1 4.8 0 V-1" />
							</g>
						{/if}
					</g>
				{/each}
				<g class="desk">
					<rect x={DESK.x} y={DESK.y} width={DESK.w} height={DESK.h} rx="10" />
					<text x="320" y={DESK.y + 28} text-anchor="middle">Back office</text>
				</g>
				<circle class="walker" cx={walker.x} cy={walker.y} r="7" />
				<text class="big" x="40" y="252"
					>{walk >= 1 ? '45–60' : minutes}<tspan class="unit"> min</tspan></text
				>
				<text class="small" x="40" y="276">before the day starts</text>
				<text class="big" x="600" y="252" text-anchor="end">{walk >= 1 ? '≈12' : opened}</text>
				<text class="small" x="600" y="276" text-anchor="end">systems opened</text>
			</g>
		{/if}

		<!-- Act 2 -->
		{#if act === 1}
			<g>
				<text class="small" x="44" y="72">Five sets of reports</text>
				<line class="axis" x1="44" y1={BASE_Y} x2="600" y2={BASE_Y} />
				<rect
					class="fogbank"
					x={NOW_X}
					y="84"
					width={600 - NOW_X}
					height={BASE_Y - 84}
					style="opacity: {act === 1 ? span(2.2, 3.2) : 1}"
				/>
				<path
					d={sparkPath}
					class="spark"
					style="stroke-dasharray: {sparkLength}; stroke-dashoffset: {sparkLength *
						(1 - (act === 1 ? span(0.3, 2.2) : 1))}"
				/>
				<line class="now" x1={NOW_X} y1="84" x2={NOW_X} y2={BASE_Y} />
				<text class="label" x={NOW_X - 8} y={BASE_Y + 24} text-anchor="end">Yesterday</text>
				<text class="label muted" x={NOW_X + 8} y={BASE_Y + 24}>Today</text>
				{#each [{ text: 'Why?', x: 420, y: 140, at: 3.2 }, { text: 'What next?', x: 470, y: 196, at: 3.8 }] as q (q.text)}
					{@const s = act === 1 ? span(q.at, q.at + 0.5) : 1}
					<g
						class="ask"
						style="opacity: {s}; transform: translate({q.x}px, {q.y}px) scale({0.6 + 0.4 * s})"
					>
						<rect x="-8" y="-24" width={q.text.length * 9.5 + 16} height="34" rx="17" />
						<text x={(q.text.length * 9.5) / 2} y="-2" text-anchor="middle">{q.text}</text>
					</g>
				{/each}
				<text class="tiny" x="44" y="312">Illustrative line</text>
			</g>
		{/if}

		<!-- Act 3 -->
		{#if act === 2}
			<g>
				{#each clocks as c (c.label)}
					{@const pulse = act === 2 ? ring(c.period) : { r: 20, o: 0 }}
					<circle class="pulse" cx={c.x} cy="74" r={pulse.r} style="opacity: {pulse.o}" />
					<circle class="node" cx={c.x} cy="74" r="20" />
					<line
						class="hand"
						x1={c.x}
						y1="74"
						x2={c.x}
						y2="60"
						transform="rotate({act === 2 ? sweep(c.period) : 0} {c.x} 74)"
					/>
					<circle class="hub" cx={c.x} cy="74" r="2.5" />
					<text class="label" x={c.x} y="124" text-anchor="middle">{c.label}</text>
					<text class="small" x={c.x} y="144" text-anchor="middle">{c.cadence}</text>
				{/each}
				<g class="card">
					<rect x="40" y="232" width="190" height="48" rx="10" />
					<text x="135" y="261" text-anchor="middle">Tonight's delivery</text>
				</g>
				<g class="card">
					<rect x="410" y="232" width="190" height="48" rx="10" />
					<text x="505" y="261" text-anchor="middle">Tonight's shifts</text>
				</g>
				<line
					class="link"
					x1="232"
					y1="256"
					x2={232 + 176 * link}
					y2="256"
					style="opacity: {1 - broke * 0.75}"
				/>
				<g
					class="break"
					style="opacity: {broke}; transform: translate(320px, 256px) scale({0.5 + 0.5 * broke})"
				>
					<circle r="13" />
					<path d="M-5 -5 L5 5 M5 -5 L-5 5" />
				</g>
				<path
					d={handPath}
					class="hand"
					style="stroke-dasharray: 220; stroke-dashoffset: {220 * (1 - hand)}"
				/>
				<text class="small" x="320" y="330" text-anchor="middle" style="opacity: {hand}"
					>checked by hand</text
				>
			</g>
		{/if}
	</svg>
</figure>

<style>
	.morning {
		margin: 1.5rem 0 0;
		padding: 1.25rem 1.25rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		margin-top: 0.75rem;
		overflow: visible;
	}

	text {
		font-family: var(--font);
		font-size: 15px;
		fill: var(--text);
	}

	.small {
		font-size: 14px;
		fill: var(--text-muted);
	}

	.tiny {
		font-size: 12px;
		fill: var(--text-muted);
	}

	.label {
		font-size: 15px;
	}

	.muted {
		fill: var(--text-muted);
	}

	.big {
		font-family: var(--font-display);
		font-size: 40px;
		font-variant-numeric: tabular-nums;
	}

	.unit {
		font-family: var(--font);
		font-size: 16px;
		fill: var(--text-muted);
	}

	/* Act 1 */
	.trail {
		fill: none;
		stroke: var(--text-muted);
		stroke-width: 1.5;
		stroke-linejoin: round;
		opacity: 0.5;
	}

	.tile rect {
		fill: var(--bg);
		stroke: var(--border-strong);
		stroke-width: 1;
		transition:
			fill 250ms ease,
			stroke 250ms ease;
	}

	.tile.here rect {
		stroke: var(--text);
		stroke-width: 1.5;
	}

	.tile.done rect {
		fill: var(--surface-2);
		stroke: var(--surface-2);
	}

	.tile .n {
		fill: var(--text-muted);
	}

	/* Corner badges: a tick once a system is done, a padlock while logging in. */
	.badge circle {
		fill: var(--text);
		stroke: var(--bg);
		stroke-width: 2;
	}

	.tick {
		fill: none;
		stroke: var(--bg);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.lock circle {
		fill: var(--danger);
	}

	.lock rect,
	.lock path {
		fill: none;
		stroke: #fff;
		stroke-width: 1.4;
	}

	.lock {
		animation: jiggle 0.35s ease-in-out infinite;
	}

	@keyframes jiggle {
		50% {
			translate: 0 -1.5px;
		}
	}

	.desk rect {
		fill: var(--text);
	}

	.desk text {
		fill: var(--bg);
	}

	.walker {
		fill: var(--danger);
		stroke: var(--bg);
		stroke-width: 3;
	}

	/* Act 2 */
	.axis {
		stroke: var(--border-strong);
		stroke-width: 1;
	}

	.spark {
		fill: none;
		stroke: var(--text);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.now {
		stroke: var(--text);
		stroke-width: 1;
		stroke-dasharray: 3 4;
	}

	.fogbank {
		fill: url(#fog);
	}

	.hatch {
		stroke: var(--border-strong);
		stroke-width: 1;
		opacity: 0.45;
	}

	.ask rect {
		fill: var(--bg);
		stroke: var(--danger);
		stroke-width: 1.5;
	}

	.ask text {
		fill: var(--danger);
		font-weight: 500;
	}

	/* Act 3 */
	.node {
		fill: var(--bg);
		stroke: var(--text);
		stroke-width: 1.5;
	}

	.hand {
		stroke: var(--text);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.hub {
		fill: var(--text);
	}
	.pulse {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
	}

	.card rect {
		fill: var(--surface);
		stroke: var(--border-strong);
	}

	.link {
		stroke: var(--text-muted);
		stroke-width: 1.5;
		stroke-dasharray: 5 5;
	}

	.break circle {
		fill: var(--bg);
		stroke: var(--danger);
		stroke-width: 1.5;
	}

	.break path {
		stroke: var(--danger);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.hand {
		fill: none;
		stroke: var(--text);
		stroke-width: 2;
		stroke-linecap: round;
	}

	@media (prefers-reduced-motion: reduce) {
		.lock {
			animation: none;
		}
	}

	@media (max-width: 30rem) {
		.morning {
			padding: 1rem 0.875rem 0.75rem;
		}
	}
</style>
