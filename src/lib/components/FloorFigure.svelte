<script lang="ts">
	/*
		Team Assistant's ethnography in one moving picture: the shop floor, in
		three acts that match the three findings.

		1. Hands full: a shift runs along a bar; each question that comes in
		   mid-task stops the work while someone types, and the stops show red.
		2. Answers buried: 120+ documents stack up, a search lens wanders through
		   them and misses the one that holds the answer.
		3. Seen, not said: "the fuzzy ball thing" and "where is it?" are hard to
		   answer in words; the words give way to products and a map.

		The shift, the questions and the map are illustrative and say so. One
		clock drives everything (as in MorningFigure), so the chips jump between
		acts, it pauses off screen, and with reduced motion it holds each act's
		finished state.
	*/
	import { onMount } from 'svelte';

	const ACTS = [
		{
			label: 'Hands full',
			dur: 8,
			caption: 'Questions come mid-task. Stopping to type is slow, and often unsafe or not allowed.'
		},
		{
			label: 'Answers buried',
			dur: 7,
			caption:
				'Half a century of know-how sat in 120+ documents nobody could search. Staff asked around, or guessed.'
		},
		{
			label: 'Seen, not said',
			dur: 9,
			caption:
				'Some answers are easier to see than to say: a product nobody knows the name of, or where it is.'
		}
	];
	const START = ACTS.map((_, i) => ACTS.slice(0, i).reduce((s, a) => s + a.dur, 0));
	const TOTAL = ACTS.reduce((s, a) => s + a.dur, 0);

	let t = $state(0);
	let still = $state(false);
	let root: HTMLElement;

	const act = $derived(START.findLastIndex((s) => t >= s));
	const local = $derived(t - START[act]);

	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	/** 0→1 over [a, b] seconds of the current act, eased. */
	const span = (a: number, b: number) => {
		const x = clamp((local - a) / (b - a));
		return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
	};

	function jump(i: number) {
		t = still ? START[i] + ACTS[i].dur - 0.01 : START[i];
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (still) {
			t = ACTS[0].dur - 0.01;
			return;
		}
		let visible = false;
		let last = 0;
		let frame = 0;
		const tick = (now: number) => {
			if (last) t = (t + Math.min(0.1, (now - last) / 1000)) % TOTAL;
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

	/** Rough width of a line of 14px text, for sizing bubbles around it. */
	const textWidth = (s: string) => s.length * 7.1;

	/* ---- Act 1: a shift, stopped by every question ---- */

	const BAR = { x: 40, y: 222, w: 560, h: 12 };
	const barX = (v: number) => BAR.x + BAR.w * v;
	const STOPS = [
		{ a: 0.16, b: 0.3, q: 'Where are the yellow sweaters?', x: 40, y: 56 },
		{ a: 0.46, b: 0.6, q: 'Can I return this?', x: 232, y: 102 },
		{ a: 0.74, b: 0.88, q: 'How do I unpack this safely?', x: 360, y: 148 }
	];
	/** How far through the shift, linear: time doesn't ease. */
	const shift = $derived(act === 0 ? clamp((local - 0.3) / 7) : 1);
	const stopped = $derived(STOPS.filter((s) => shift >= s.a).length);
	const typing = $derived(act === 0 && STOPS.some((s) => shift >= s.a && shift < s.b));
	const dots = $derived('.'.repeat(Math.floor(local * 4) % 4));

	/* ---- Act 2: 120 documents and a lens that misses ---- */

	const COLS = 12;
	const docs = Array.from({ length: 120 }, (_, i) => ({
		x: 40 + (i % COLS) * 27,
		y: 50 + Math.floor(i / COLS) * 24
	}));
	const ANSWER = 7 * COLS + 10;
	const lensPts = [
		[70, 80],
		[190, 110],
		[300, 70],
		[340, 150],
		[230, 190],
		[110, 240],
		[60, 160],
		[150, 150]
	];
	const lensLegs = lensPts
		.slice(1)
		.map(([x, y], i) => Math.hypot(x - lensPts[i][0], y - lensPts[i][1]));
	const lensLength = lensLegs.reduce((s, l) => s + l, 0);
	const scan = $derived(act === 1 ? clamp((local - 2) / 3) : 1);
	const lens = $derived.by(() => {
		let d = scan * lensLength;
		for (let i = 0; i < lensLegs.length; i++) {
			if (d <= lensLegs[i]) {
				const f = d / lensLegs[i];
				return {
					x: lensPts[i][0] + (lensPts[i + 1][0] - lensPts[i][0]) * f,
					y: lensPts[i][1] + (lensPts[i + 1][1] - lensPts[i][1]) * f
				};
			}
			d -= lensLegs[i];
		}
		const [x, y] = lensPts[lensPts.length - 1];
		return { x, y };
	});
	const scanning = $derived(act === 1 && scan > 0 && scan < 1);
	const stacked = $derived(act === 1 ? clamp((local - 0.2) / 1.6) : 1);
	const answerGlow = $derived(act === 1 ? span(5.1, 5.7) : 1);
	const PILLS = [
		{ text: 'Ask around', at: 4.3 },
		{ text: 'Guess', at: 4.7 },
		{ text: 'Tell them the wrong thing', at: 5.1, red: true }
	];

	/* ---- Act 3: from words to things ---- */

	/** A fuzzy ball: a circle with a ring of short strands. */
	const fuzz = (cx: number, cy: number) =>
		Array.from({ length: 44 }, (_, i) => {
			const a = ((i + (i % 2) * 0.4) / 44) * Math.PI * 2;
			const r0 = 9;
			const r1 = 15 + ((i * 7) % 5);
			return `M${cx + r0 * Math.cos(a)} ${cy + r0 * Math.sin(a)} L${cx + r1 * Math.cos(a)} ${cy + r1 * Math.sin(a)}`;
		}).join(' ');
	const cards = [0, 1, 2].map((i) => ({ x: 300 + i * 104, y: 40 }));
	const AISLES = [0, 1, 2, 3, 4].map((i) => 324 + i * 54);
	const ROUTE = 'M316 288 H474 V224';
	const ROUTE_LENGTH = 158 + 64;
	const asks = [
		{ text: 'The fuzzy ball thing?', y: 52, at: 0.2 },
		{ text: 'Where is it?', y: 190, at: 4.2 }
	];
	const mutters = [
		{ text: '“Round… fluffy… toys, maybe?”', y: 120, at: 0.7 },
		{ text: '“Past the… then left at…”', y: 258, at: 4.7 }
	];
	/** Each mutter fades in, gets struck through, and fades back. */
	const mutter = (at: number) =>
		act === 2
			? {
					o: span(at, at + 0.5) * (1 - 0.75 * span(at + 1.5, at + 1.9)),
					strike: span(at + 1, at + 1.4)
				}
			: { o: 0.25, strike: 1 };
	const pop = (a: number) => (act === 2 ? span(a, a + 0.5) : 1);
	const mapIn = $derived(pop(6));
	const route = $derived(act === 2 ? span(6.6, 7.8) : 1);
	const pin = $derived(pop(7.8));
</script>

<figure
	class="floor"
	bind:this={root}
	aria-label="The shop floor in three acts. One: questions arrive mid-task, and each one stops the work while someone types. Two: the answers sit somewhere in 120-plus documents nobody could search, so staff ask around or guess. Three: some answers are hard to say, like the fuzzy ball thing or where it is, and are easier to show as products and a map."
>
	<div class="acts" role="group" aria-label="Acts">
		{#each ACTS as a, i (a.label)}
			<button
				type="button"
				class="act"
				class:on={act === i}
				aria-pressed={act === i}
				onclick={() => jump(i)}
			>
				<span class="bar"
					><span
						class="fill"
						style="transform: scaleX({i < act ? 1 : i === act ? local / a.dur : 0})"
					></span></span
				>
				<span class="num">0{i + 1}</span>
				<span class="name">{a.label}</span>
			</button>
		{/each}
	</div>

	<svg viewBox="0 0 640 340" aria-hidden="true" focusable="false">
		<!-- Act 1 -->
		<g class="scene" class:shown={act === 0}>
			{#each STOPS as s (s.q)}
				{@const shown = shift >= s.a}
				{@const w = textWidth(s.q) + 28}
				<g class="bubble" class:past={shift >= s.b} style="opacity: {shown ? 1 : 0}">
					<line class="leader" x1={barX(s.a)} y1={s.y + 34} x2={barX(s.a)} y2={BAR.y - 4} />
					<rect x={s.x} y={s.y} width={w} height="34" rx="17" />
					<text class="say" x={s.x + 14} y={s.y + 22}>{s.q}</text>
				</g>
			{/each}
			<rect class="track" x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx="6" />
			<rect class="work" x={BAR.x} y={BAR.y} width={BAR.w * shift} height={BAR.h} rx="6" />
			{#each STOPS as s (s.q)}
				{#if shift > s.a}
					<rect
						class="stop"
						x={barX(s.a) + 1}
						y={BAR.y}
						width={Math.max(0, barX(Math.min(shift, s.b)) - barX(s.a) - 2)}
						height={BAR.h}
					/>
				{/if}
			{/each}
			<circle class="head" cx={barX(shift)} cy={BAR.y + BAR.h / 2} r="7" />
			{#if typing}
				<text class="typing" x={barX(shift) + 12} y={BAR.y - 8}>typing{dots}</text>
			{/if}
			<g class="legend">
				<rect x="40" y="252" width="12" height="8" rx="2" class="key-work" />
				<text class="tiny" x="58" y="260">Working</text>
				<rect x="124" y="252" width="12" height="8" rx="2" class="key-stop" />
				<text class="tiny" x="142" y="260">Stopped to type</text>
				<text class="tiny" x="600" y="260" text-anchor="end">One shift, illustrative</text>
			</g>
			<text class="big" x="40" y="312">{stopped}</text>
			<text class="small" x="76" y="312">times stopped to type</text>
			<text class="big" x="600" y="312" text-anchor="end">0</text>
			<text class="small" x="560" y="312" text-anchor="end">hands free</text>
		</g>

		<!-- Act 2 -->
		<g class="scene" class:shown={act === 1}>
			{#each docs as d, i (i)}
				{@const on = clamp(stacked * 120 - i)}
				{@const peek = scanning && Math.hypot(d.x + 8 - lens.x, d.y + 9 - lens.y) < 26}
				<g
					class="doc"
					class:peek
					class:answer={i === ANSWER && answerGlow > 0}
					style="opacity: {on}; transform: translateY({(1 - on) * -6}px)"
				>
					<rect x={d.x} y={d.y} width="16" height="19" rx="2" />
					<line x1={d.x + 4} y1={d.y + 7} x2={d.x + 12} y2={d.y + 7} />
					<line x1={d.x + 4} y1={d.y + 12} x2={d.x + 10} y2={d.y + 12} />
				</g>
			{/each}
			<g class="lens" style="opacity: {act === 1 ? span(1.8, 2.2) : 1}">
				<circle cx={lens.x} cy={lens.y} r="22" />
				<line x1={lens.x + 16} y1={lens.y + 16} x2={lens.x + 30} y2={lens.y + 30} />
			</g>
			<text class="big" x="400" y="86">{stacked >= 1 ? '120+' : Math.floor(stacked * 120)}</text>
			<text class="small" x="400" y="110">documents nobody</text>
			<text class="small" x="400" y="128">could search</text>
			<g class="bubble" style="opacity: {act === 1 ? span(1.9, 2.3) : 1}">
				<rect
					x="400"
					y="146"
					width={textWidth('Return without a receipt?') + 28}
					height="34"
					rx="17"
				/>
				<text class="say" x="414" y="168">Return without a receipt?</text>
			</g>
			{#each PILLS as p, i (p.text)}
				{@const s = act === 1 ? span(p.at, p.at + 0.4) : 1}
				<g
					class="pill"
					class:red={p.red}
					style="opacity: {s}; transform: translateX({(1 - s) * 10}px)"
				>
					<rect x="400" y={196 + i * 38} width={textWidth(p.text) + 24} height="28" rx="14" />
					<text class="say" x="412" y={215 + i * 38}>{p.text}</text>
				</g>
			{/each}
		</g>

		<!-- Act 3 -->
		<g class="scene" class:shown={act === 2}>
			{#each asks as a (a.text)}
				{@const s = pop(a.at)}
				<g class="bubble" style="opacity: {s}; transform: translateY({(1 - s) * 6}px)">
					<rect x="40" y={a.y} width={textWidth(a.text) + 28} height="34" rx="17" />
					<text class="say" x="54" y={a.y + 22}>{a.text}</text>
				</g>
			{/each}
			{#each mutters as m (m.text)}
				{@const s = mutter(m.at)}
				<g class="mutter" style="opacity: {s.o}">
					<text x="44" y={m.y}>{m.text}</text>
					<line x1="42" y1={m.y - 5} x2={42 + (textWidth(m.text) - 8) * s.strike} y2={m.y - 5} />
				</g>
			{/each}

			{#each cards as c, i (i)}
				{@const s = pop(2.3 + i * 0.25)}
				<g
					class="product"
					style="opacity: {s}; transform-origin: {c.x + 46}px {c.y + 52}px; transform: scale({0.8 +
						0.2 * s})"
				>
					<rect x={c.x} y={c.y} width="92" height="104" rx="10" />
					<circle class="ball" cx={c.x + 46} cy={c.y + 40} r="12" />
					<path class="strands" d={fuzz(c.x + 46, c.y + 40)} />
					<rect class="line" x={c.x + 14} y={c.y + 72} width="64" height="6" rx="3" />
					<rect class="line soft" x={c.x + 14} y={c.y + 86} width="40" height="6" rx="3" />
				</g>
			{/each}

			<g class="map" style="opacity: {mapIn}">
				<rect class="room" x="300" y="172" width="300" height="132" rx="10" />
				{#each AISLES as x (x)}
					<rect class="aisle" {x} y="188" width="30" height="84" rx="3" />
				{/each}
				<path
					class="route"
					d={ROUTE}
					style="stroke-dasharray: {ROUTE_LENGTH}; stroke-dashoffset: {ROUTE_LENGTH * (1 - route)}"
				/>
				<circle class="you" cx="316" cy="288" r="5" />
				<g
					class="pin"
					style="opacity: {pin}; transform: translate(474px, {222 - (1 - pin) * 14}px)"
				>
					<path d="M0 0 C -3 -6, -8 -10, -8 -16 a8 8 0 0 1 16 0 C 8 -10, 3 -6, 0 0 Z" />
					<circle cy="-16" r="3" />
				</g>
			</g>
			<text class="tiny" x="600" y="326" text-anchor="end">Illustrative</text>
		</g>
	</svg>

	<figcaption>
		{#key act}<span class="caption">{ACTS[act].caption}</span>{/key}
	</figcaption>
</figure>

<style>
	.floor {
		margin: 1.5rem 0 0;
		padding: 1.25rem 1.25rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	/* The acts as chips, each with a bar that fills while it plays. */
	.acts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.75rem;
	}

	.act {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: baseline;
		gap: 0.375rem 0.5rem;
		padding: 0 0 0.25rem;
		background: none;
		border: 0;
		color: var(--text-muted);
		font: inherit;
		font-size: 0.8125rem;
		text-align: left;
		cursor: pointer;
		transition: color 160ms ease;
	}

	.act.on,
	.act:hover {
		color: var(--text);
	}

	.bar {
		grid-column: 1 / -1;
		height: 2px;
		border-radius: 1px;
		background: var(--border);
		overflow: hidden;
	}

	.fill {
		display: block;
		height: 100%;
		background: var(--text);
		transform-origin: left;
	}

	.num {
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		margin-top: 0.75rem;
		overflow: visible;
	}

	.scene {
		opacity: 0;
		transition: opacity 400ms ease;
	}

	.scene.shown {
		opacity: 1;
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

	.say {
		font-size: 14px;
	}

	.big {
		font-family: var(--font-display);
		font-size: 40px;
		font-variant-numeric: tabular-nums;
	}

	.bubble rect {
		fill: var(--surface);
		stroke: var(--border-strong);
	}

	.bubble {
		transition: opacity 300ms ease;
	}

	.bubble.past {
		opacity: 0.55 !important;
	}

	/* Act 1 */
	.leader {
		stroke: var(--border-strong);
		stroke-dasharray: 2 4;
	}

	.track {
		fill: var(--surface-2);
	}

	.work,
	.key-work {
		fill: var(--text);
	}

	.stop,
	.key-stop {
		fill: var(--danger);
	}

	.head {
		fill: var(--text);
		stroke: var(--bg);
		stroke-width: 3;
	}

	.typing {
		font-size: 13px;
		fill: var(--danger);
		font-family: var(--font-mono);
	}

	/* Act 2 */
	.doc rect {
		fill: var(--bg);
		stroke: var(--border-strong);
		transition:
			stroke 200ms ease,
			fill 200ms ease;
	}

	.doc line {
		stroke: var(--border-strong);
		stroke-linecap: round;
	}

	.doc.peek rect {
		stroke: var(--text);
		fill: var(--surface-2);
	}

	.doc.answer rect {
		stroke: var(--danger);
		stroke-width: 1.5;
	}

	.doc.answer line {
		stroke: var(--danger);
	}

	.lens circle {
		fill: color-mix(in srgb, var(--bg) 35%, transparent);
		stroke: var(--text);
		stroke-width: 2;
	}

	.lens line {
		stroke: var(--text);
		stroke-width: 4;
		stroke-linecap: round;
	}

	.pill rect {
		fill: none;
		stroke: var(--border-strong);
	}

	.pill text {
		fill: var(--text-muted);
	}

	.pill.red rect {
		stroke: var(--danger);
		stroke-width: 1.5;
	}

	.pill.red text {
		fill: var(--danger);
		font-weight: 500;
	}

	/* Act 3 */
	.mutter text {
		font-size: 14px;
		font-style: italic;
		fill: var(--text-muted);
	}

	.mutter line {
		stroke: var(--danger);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.product > rect:first-child {
		fill: var(--surface);
		stroke: var(--border-strong);
	}

	.ball {
		fill: var(--text);
	}

	.strands {
		stroke: var(--text);
		stroke-width: 1.1;
		stroke-linecap: round;
	}

	.line {
		fill: var(--border-strong);
	}

	.line.soft {
		opacity: 0.6;
	}

	.room {
		fill: var(--surface);
		stroke: var(--border-strong);
	}

	.aisle {
		fill: var(--surface-2);
		stroke: var(--border-strong);
	}

	.route {
		fill: none;
		stroke: var(--text);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.you {
		fill: var(--text);
		stroke: var(--surface);
		stroke-width: 2;
	}

	.pin path {
		fill: var(--danger);
	}

	.pin circle {
		fill: #fff;
	}

	figcaption {
		min-height: 2.6em;
		margin-top: 0.75rem;
		color: var(--text-muted);
		font-size: 0.875rem;
		line-height: 1.45;
	}

	.caption {
		display: block;
		animation: rise 400ms ease both;
	}

	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 4px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.caption {
			animation: none;
		}

		.scene,
		.bubble {
			transition: none;
		}
	}

	@media (max-width: 30rem) {
		.floor {
			padding: 1rem 0.875rem 0.75rem;
		}

		.name {
			display: none;
		}
	}
</style>
