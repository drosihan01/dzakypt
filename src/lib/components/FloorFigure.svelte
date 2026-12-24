<script lang="ts">
	/*
		Team Assistant's ethnography in one moving picture: the shop floor, in
		three acts that match the three findings.

		1. Hands full: three jobs across a shift (replenishing with a box
		   cutter, pushing cages, helping at self checkout). A customer stops
		   each one mid-task; the job freezes while someone types, and the
		   stops show red on the shift bar below.
		2. Answers buried: 120+ documents stack up, a search lens wanders through
		   them and misses the one that holds the answer.
		3. Hard to say: "the fuzzy ball thing?" gets "It's in toys" over the
		   store radio, and that's all. It could be any of five round things,
		   and "where in toys?" sends someone wandering the aisles into dead ends.
		   It shows the confusion only; the answer to it is in the build.

		The shift, the questions, the products and the map are illustrative and say so. One
		clock drives everything (as in MorningFigure), so the chips jump between
		acts, it pauses off screen, and with reduced motion it holds each act's
		finished state.
	*/
	import { onMount } from 'svelte';

	const ACTS = [
		{
			label: 'Hands full',
			dur: 9.5,
			caption: 'Questions come mid-task. Stopping to type is slow, and often unsafe or not allowed.'
		},
		{
			label: 'Answers buried',
			dur: 7,
			caption:
				'Half a century of know-how sat in 120+ documents nobody could search. Staff asked around, or guessed.'
		},
		{
			label: 'Hard to say',
			dur: 9,
			caption:
				'Customers describe things, not names. The most the radio gives back is "It\'s in toys", so everyone is left guessing.'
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

	/* ---- Act 1: three jobs, each stopped by a customer ---- */

	const BAR = { x: 40, y: 228, w: 560, h: 10 };
	const barX = (v: number) => BAR.x + BAR.w * v;
	/** The shift in thirds, one job each, lined up over the bar. Each job is
	    interrupted part way by a customer's question. */
	const JOBS = [
		{ kind: 'box', label: 'Replenishing', q: 'Where are the yellow sweaters?' },
		{ kind: 'cage', label: 'Pushing cages', q: 'Can I return this?' },
		{ kind: 'checkout', label: 'Self checkout', q: 'Do you price match?' }
	].map((job, i) => ({
		...job,
		cx: barX((i + 0.5) / 3),
		from: i / 3,
		to: (i + 1) / 3,
		a: i / 3 + 0.12,
		b: i / 3 + 0.26
	}));
	/** How far through the shift, linear: time doesn't ease. */
	const shift = $derived(act === 0 ? clamp((local - 0.3) / 8.8) : 1);
	const stopped = $derived(JOBS.filter((j) => shift >= j.a).length);
	const typing = $derived(act === 0 && JOBS.some((j) => shift >= j.a && shift < j.b));
	const dots = $derived('.'.repeat(Math.floor(local * 4) % 4));
	/** Seconds spent working on a job so far: it stands still while stopped,
	    so the knife, the cage and the scanner freeze mid-motion. */
	const worked = (j: (typeof JOBS)[number]) =>
		(Math.max(0, Math.min(shift, j.to) - j.from) - Math.max(0, Math.min(shift, j.b) - j.a)) * 9;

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

	/* ---- Act 3: words that leave everyone guessing ---- */

	/** A fuzzy ball: a small core with a ring of short strands. */
	const fuzz = (cx: number, cy: number) =>
		Array.from({ length: 44 }, (_, i) => {
			const a = ((i + (i % 2) * 0.4) / 44) * Math.PI * 2;
			const r0 = 9;
			const r1 = 15 + ((i * 7) % 5);
			return `M${cx + r0 * Math.cos(a)} ${cy + r0 * Math.sin(a)} L${cx + r1 * Math.cos(a)} ${cy + r1 * Math.sin(a)}`;
		}).join(' ');
	/** A spiky ball: a twelve-point star. */
	const spikes = (cx: number, cy: number) =>
		'M' +
		Array.from({ length: 24 }, (_, i) => {
			const a = (i / 24) * Math.PI * 2;
			const r = i % 2 ? 9 : 16;
			return `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
		}).join(' L') +
		' Z';
	/** Five round things that could all be "the fuzzy ball thing". */
	const CANDIDATES = ['fuzzy', 'seam', 'spiky', 'pompom', 'bauble'].map((kind, i) => ({
		kind,
		x: 332 + i * 64,
		y: 100
	}));
	/** The order the guess flicks through them, never settling. */
	const GUESSES = [2, 0, 4, 1, 3, 0, 2];
	const guessing = $derived(act === 2 && local > 1.9 && local < 4);
	const guess = $derived(GUESSES[Math.floor((local - 1.9) * 3.3) % GUESSES.length]);

	const AISLES = [0, 1, 2, 3, 4].map((i) => 324 + i * 54);
	/** A walk with no destination: up a dead end, back, round, and stuck. */
	const WANDER = [
		[316, 288],
		[366, 288],
		[366, 200],
		[366, 288],
		[420, 288],
		[420, 184],
		[528, 184],
		[528, 284],
		[474, 284],
		[474, 232]
	];
	const LOST_AT = [2, 6, 9];
	const wanderLegs = WANDER.slice(1).map(([x, y], i) =>
		Math.hypot(x - WANDER[i][0], y - WANDER[i][1])
	);
	const wanderLength = wanderLegs.reduce((s, l) => s + l, 0);
	const wanderPath = 'M' + WANDER.map(([x, y]) => `${x} ${y}`).join(' L');
	const wander = $derived(act === 2 ? clamp((local - 5.2) / 3.4) : 1);
	const wanderer = $derived.by(() => {
		let d = wander * wanderLength;
		for (let i = 0; i < wanderLegs.length; i++) {
			if (d <= wanderLegs[i]) {
				const f = d / wanderLegs[i];
				const [x0, y0] = WANDER[i];
				const [x1, y1] = WANDER[i + 1];
				return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, leg: i };
			}
			d -= wanderLegs[i];
		}
		const [x, y] = WANDER[WANDER.length - 1];
		return { x, y, leg: wanderLegs.length };
	});

	const asks = [
		{ text: 'The fuzzy ball thing?', y: 52, at: 0.2 },
		{ text: 'Where in toys?', y: 190, at: 4.2 }
	];
	/** All the store radio gives back. */
	const radio = [
		{ text: "“It's in toys.”", y: 108, at: 0.8 },
		{ text: '…', y: 246, at: 4.7 }
	];
	const pop = (a: number) => (act === 2 ? span(a, a + 0.5) : 1);
	const mapIn = $derived(pop(4.8));
</script>

<figure
	class="floor"
	bind:this={root}
	aria-label="The shop floor in three acts. One: staff replenish with a box cutter in hand, push cages and help at self checkout, and a customer's question stops each job while they type. Two: the answers sit somewhere in 120-plus documents nobody could search, so staff ask around or guess. Three: a customer asks for the fuzzy ball thing, and the most the store radio gives back is “It's in toys”. It could be any of five products, and the search through the toy aisles hits dead ends."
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
			{#each JOBS as j (j.kind)}
				{@const on = shift >= j.from && shift < j.to}
				{@const halted = shift >= j.a && shift < j.b}
				{@const w = worked(j)}
				<g class="job" class:on class:halted class:past={shift >= j.to}>
					<rect class="panel" x={j.cx - 87} y="76" width="174" height="134" rx="12" />
					{#if j.kind === 'box'}
						{@const kx = Math.sin(w * 3) * 22}
						<path class="flap" d="M{j.cx - 36} 124 l-12 -14 M{j.cx + 36} 124 l12 -14" />
						<rect class="carton" x={j.cx - 36} y="124" width="72" height="46" rx="2" />
						<rect class="tape" x={j.cx - 5} y="124" width="10" height="46" />
						<g transform="translate({j.cx + kx} 118) rotate(-28)">
							<path class="blade" d="M-12 0 L-1 -4 L-1 4 Z" />
							<rect class="handle" x="-2" y="-4.5" width="30" height="9" rx="3" />
						</g>
					{:else if j.kind === 'cage'}
						{@const ox = Math.sin(w * 1.6) * 16}
						<g transform="translate({ox} 0)">
							<rect class="cage" x={j.cx - 30} y="94" width="60" height="70" rx="2" />
							{#each [15, 30, 45] as dx (dx)}
								<line class="cage" x1={j.cx - 30 + dx} y1="94" x2={j.cx - 30 + dx} y2="164" />
							{/each}
							<line class="cage" x1={j.cx - 30} y1="130" x2={j.cx + 30} y2="130" />
							<rect class="stock" x={j.cx - 24} y="140" width="22" height="20" rx="1" />
							<rect class="stock" x={j.cx + 2} y="146" width="20" height="14" rx="1" />
							<circle class="wheel" cx={j.cx - 22} cy="170" r="4.5" />
							<circle class="wheel" cx={j.cx + 22} cy="170" r="4.5" />
						</g>
					{:else}
						{@const bob = Math.sin(w * 4) * 7}
						<rect class="kiosk" x={j.cx - 24} y="92" width="48" height="32" rx="4" />
						<rect class="kiosk" x={j.cx - 4} y="124" width="8" height="34" />
						<rect class="kiosk" x={j.cx - 32} y="156" width="64" height="12" rx="3" />
						<line
							class="beam"
							x1={j.cx - 26}
							y1="153"
							x2={j.cx + 26}
							y2="153"
							style="opacity: {Math.sin(w * 18) > 0 && !halted ? 1 : 0.25}"
						/>
						<rect class="stock" x={j.cx + 10} y={134 + bob} width="18" height="12" rx="2" />
					{/if}
					<text class="label" x={j.cx} y="198" text-anchor="middle">{j.label}</text>
				</g>
			{/each}
			{#each JOBS as j (j.kind)}
				{@const bw = textWidth(j.q) + 28}
				{@const bx = Math.min(600 - bw, Math.max(40, j.cx - bw / 2))}
				<g class="bubble" style="opacity: {shift >= j.a && shift < j.b + 0.04 ? 1 : 0}">
					<rect x={bx} y="28" width={bw} height="34" rx="17" />
					<path class="tail" d="M{j.cx - 7} 61 L{j.cx} 72 L{j.cx + 7} 61" />
					<text class="say" x={bx + 14} y="50">{j.q}</text>
				</g>
			{/each}
			<rect class="track" x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx="5" />
			<rect class="work" x={BAR.x} y={BAR.y} width={BAR.w * shift} height={BAR.h} rx="5" />
			{#each JOBS as j (j.kind)}
				{#if shift > j.a}
					<rect
						class="stop"
						x={barX(j.a) + 1}
						y={BAR.y}
						width={Math.max(0, barX(Math.min(shift, j.b)) - barX(j.a) - 2)}
						height={BAR.h}
					/>
				{/if}
			{/each}
			<circle class="head" cx={barX(shift)} cy={BAR.y + BAR.h / 2} r="7" />
			{#if typing}
				<text class="typing" x={barX(shift) + 12} y={BAR.y - 8}>typing{dots}</text>
			{/if}
			<g class="legend">
				<rect x="40" y="256" width="12" height="8" rx="2" class="key-work" />
				<text class="tiny" x="58" y="264">Working</text>
				<rect x="124" y="256" width="12" height="8" rx="2" class="key-stop" />
				<text class="tiny" x="142" y="264">Stopped by a question</text>
				<text class="tiny" x="600" y="264" text-anchor="end">One shift, illustrative</text>
			</g>
			<text class="big" x="40" y="314">{stopped}</text>
			<text class="small" x="76" y="314">times stopped to type</text>
			<text class="big" x="600" y="314" text-anchor="end">0</text>
			<text class="small" x="560" y="314" text-anchor="end">hands free</text>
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
			{#each radio as r (r.y)}
				<g class="radio" style="opacity: {pop(r.at)}">
					<line x1="51" y1={r.y - 4} x2="51" y2={r.y - 14} />
					<rect x="44" y={r.y - 4} width="14" height="24" rx="3" />
					<line x1="48" y1={r.y + 4} x2="54" y2={r.y + 4} />
					<text x="68" y={r.y + 13}>{r.text}</text>
				</g>
			{/each}

			<text class="tiny" x="300" y="56">Which one?</text>
			{#each CANDIDATES as c, i (c.kind)}
				{@const s = pop(1.1 + i * 0.15)}
				{@const tilt = guessing ? Math.sin(local * 7 + i * 1.7) * 7 : 0}
				{@const q = pop(2.1 + i * 0.4)}
				<g
					class="thing"
					style="opacity: {s}; transform-origin: {c.x}px {c.y}px; transform: scale({0.7 +
						0.3 * s}) rotate({tilt}deg)"
				>
					{#if c.kind === 'fuzzy'}
						<circle class="solid" cx={c.x} cy={c.y} r="9" />
						<path class="strands" d={fuzz(c.x, c.y)} />
					{:else if c.kind === 'seam'}
						<circle cx={c.x} cy={c.y} r="15" />
						<path
							d="M{c.x - 11} {c.y - 10} C {c.x - 3} {c.y - 4}, {c.x - 3} {c.y + 4}, {c.x -
								11} {c.y + 10} M{c.x + 11} {c.y - 10} C {c.x + 3} {c.y - 4}, {c.x + 3} {c.y +
								4}, {c.x + 11} {c.y + 10}"
						/>
					{:else if c.kind === 'spiky'}
						<path d={spikes(c.x, c.y)} />
					{:else if c.kind === 'pompom'}
						{#each [[0, -7], [-7, 2], [7, 2], [0, 9], [0, 1]] as [dx, dy], j (j)}
							<circle cx={c.x + dx} cy={c.y + dy} r="7" />
						{/each}
					{:else}
						<circle cx={c.x} cy={c.y + 2} r="14" />
						<rect class="solid" x={c.x - 4} y={c.y - 17} width="8" height="5" rx="1" />
					{/if}
				</g>
				{#if guessing && guess === i}
					<circle class="guess" cx={c.x} cy={c.y} r="25" />
				{/if}
				<g class="huh" style="opacity: {q}; transform: translate({c.x + 15}px, {c.y - 22}px)">
					<circle r="9" />
					<text y="4.5" text-anchor="middle">?</text>
				</g>
			{/each}

			<g class="map" style="opacity: {mapIn}">
				<text class="tiny" x="600" y="164" text-anchor="end">Toys</text>
				<rect class="room" x="300" y="172" width="300" height="132" rx="10" />
				{#each AISLES as x (x)}
					<rect class="aisle" {x} y="188" width="30" height="84" rx="3" />
				{/each}
				<path
					class="route"
					d={wanderPath}
					style="stroke-dasharray: {wanderLength}; stroke-dashoffset: {wanderLength * (1 - wander)}"
				/>
				{#each LOST_AT as p (p)}
					<g
						class="huh"
						style="opacity: {wanderer.leg >= p || wander >= 1
							? 1
							: 0}; transform: translate({WANDER[p][0] + 12}px, {WANDER[p][1] - 12}px)"
					>
						<circle r="9" />
						<text y="4.5" text-anchor="middle">?</text>
					</g>
				{/each}
				<circle class="you" cx={wanderer.x} cy={wanderer.y} r="6" />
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

	/* Act 1 */
	.panel {
		fill: none;
		stroke: var(--border);
		transition: stroke 250ms ease;
	}

	.job {
		opacity: 0.45;
		transition: opacity 300ms ease;
	}

	.job.on {
		opacity: 1;
	}

	.job.on .panel {
		stroke: var(--border-strong);
	}

	.job.halted .panel {
		stroke: var(--danger);
		stroke-width: 1.5;
	}

	.carton,
	.cage,
	.kiosk {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.flap {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.tape {
		fill: var(--surface-2);
	}

	.handle,
	.wheel {
		fill: var(--text);
	}

	.blade {
		fill: var(--bg);
		stroke: var(--text);
		stroke-width: 1.2;
		stroke-linejoin: round;
	}

	.stock {
		fill: var(--surface-2);
		stroke: var(--text);
		stroke-width: 1.2;
	}

	.beam {
		stroke: var(--text-muted);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.tail {
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-linejoin: round;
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
	.radio rect,
	.radio line {
		fill: none;
		stroke: var(--text-muted);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.radio text {
		font-size: 14px;
		font-style: italic;
		fill: var(--text-muted);
	}

	.thing circle,
	.thing path {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.thing .solid {
		fill: var(--text);
		stroke: none;
	}

	.thing .strands {
		stroke-width: 1.1;
		stroke-linecap: round;
	}

	.guess {
		fill: none;
		stroke: var(--text-muted);
		stroke-width: 1.5;
		stroke-dasharray: 3 4;
	}

	/* A red question mark wherever the words leave them guessing. */
	.huh circle {
		fill: var(--danger);
		stroke: var(--bg);
		stroke-width: 2;
	}

	.huh text {
		font-size: 13px;
		font-weight: 600;
		fill: #fff;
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
		stroke: var(--text-muted);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.you {
		fill: var(--text);
		stroke: var(--surface);
		stroke-width: 2;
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
