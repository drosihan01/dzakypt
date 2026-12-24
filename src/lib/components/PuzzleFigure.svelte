<script lang="ts">
	/*
		Manager Assistant's problem as a jigsaw: the manager owns all of it
		(staff, shifts, deliveries, shelves, sales) and pieces the picture
		together at the back-office desk, one system at a time. The minutes run
		up to the hour while the floor waits. Loops, pauses off screen, and with
		reduced motion shows the finished picture.
	*/
	import { onMount } from 'svelte';
	import { loop } from '#lib/loop.js';

	const DUR = 10;
	const W = 96;
	const H = 72;
	const FX = 80;
	const FY = 40;
	const TAB = 11;

	const PIECES = [
		{ label: 'Staff', sx: 24, sy: 142, rot: -14 },
		{ label: 'Shifts', sx: 148, sy: 166, rot: 10 },
		{ label: 'Deliveries', sx: 272, sy: 136, rot: -8 },
		{ label: 'Shelves', sx: 396, sy: 164, rot: 12 },
		{ label: 'Sales', sx: 520, sy: 140, rot: -10 }
	].map((p, i) => ({ ...p, at: 0.6 + i * 1.3 }));
	const WAITING = 8;

	/** A piece at the origin: a tab out on the right, a slot in on the left. */
	function piece(i: number) {
		const mid = H / 2;
		const right =
			i < PIECES.length - 1
				? `V${mid - TAB} A${TAB} ${TAB} 0 1 1 ${W} ${mid + TAB} V${H}`
				: `V${H}`;
		const left = i > 0 ? `V${mid + TAB} A${TAB} ${TAB} 0 1 0 0 ${mid - TAB} V0` : 'V0';
		return `M0 0 H${W} ${right} H0 ${left} Z`;
	}

	let t = $state(0);
	let running = $state(false);
	let root: HTMLElement;

	const fade = $derived(running ? Math.min(1, t / 0.35, (DUR - t) / 0.35) : 1);
	const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
	const move = (at: number) => ease(Math.min(1, Math.max(0, (t - at) / 0.9)));
	const minutes = $derived(Math.round(60 * Math.min(1, Math.max(0, (t - 0.4) / 6.4))));
	const done = $derived(t >= 6.9);

	onMount(() => {
		running = true;
		const stop = loop(root, DUR, (v) => (t = v));
		if (!stop) running = false;
		return stop;
	});
</script>

<figure
	class="puzzle"
	bind:this={root}
	aria-label="Staff, shifts, deliveries, shelves and sales, pieced together one at a time at the back-office desk. The minutes run up to an hour while things wait on the floor."
>
	<svg viewBox="0 0 640 336" style="opacity: {fade}" aria-hidden="true" focusable="false">
		<text class="tiny" x={FX} y={FY - 12}>Back office</text>
		<rect
			class="outline"
			class:done
			x={FX - 4}
			y={FY - 4}
			width={W * PIECES.length + 8}
			height={H + 8}
			rx="6"
		/>
		{#each PIECES as p, i (p.label)}
			{@const e = move(p.at)}
			{@const x = p.sx + (FX + i * W - p.sx) * e}
			{@const y = p.sy + (FY - p.sy) * e}
			{@const lift = 1 + 0.06 * Math.sin(Math.PI * e)}
			<g
				class="piece"
				class:moving={e > 0 && e < 1}
				class:placed={e >= 1}
				style="transform: translate({x}px, {y}px) rotate({p.rot *
					(1 - e)}deg) scale({lift}); transform-origin: {W / 2}px {H / 2}px"
			>
				<path d={piece(i)} />
				<text x={W / 2} y={H / 2 + 5} text-anchor="middle">{p.label}</text>
			</g>
		{/each}
		<text class="small" x="320" y={FY + H + 30} text-anchor="middle" style="opacity: {done ? 1 : 0}"
			>The full picture, an hour later.</text
		>

		<text class="big" x="40" y="296"
			>{done ? '1' : minutes}<tspan class="unit">{done ? ' hr' : ' min'}</tspan></text
		>
		<text class="small" x="40" y="320">at the desk</text>
		{#each Array.from({ length: WAITING }, (_, k) => k) as k (k)}
			<circle
				class="wait"
				class:on={t > 0.8 + k * 0.75}
				cx={600 - (WAITING - 1 - k) * 18}
				cy="284"
				r="5"
			/>
		{/each}
		<text class="small" x="600" y="320" text-anchor="end">waiting on the floor</text>
	</svg>
</figure>

<style>
	.puzzle {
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
		transition: opacity 400ms ease;
	}

	.tiny {
		font-size: 12px;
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

	.outline {
		fill: none;
		stroke: var(--border-strong);
		stroke-dasharray: 4 5;
		transition: stroke 400ms ease;
	}

	.outline.done {
		stroke: var(--text);
		stroke-dasharray: none;
	}

	.piece path {
		fill: var(--bg);
		stroke: var(--border-strong);
		stroke-width: 1.5;
		stroke-linejoin: round;
		transition:
			fill 300ms ease,
			stroke 300ms ease;
	}

	.piece text {
		fill: var(--text-muted);
		font-size: 14px;
	}

	.piece.moving path {
		stroke: var(--text);
	}

	.piece.placed path {
		fill: var(--surface-2);
		stroke: var(--text);
	}

	.piece.placed text,
	.piece.moving text {
		fill: var(--text);
	}

	.wait {
		fill: none;
		stroke: var(--border-strong);
		stroke-width: 1.5;
		transition: fill 250ms ease;
	}

	.wait.on {
		fill: var(--danger);
		stroke: var(--danger);
	}

	@media (max-width: 30rem) {
		.puzzle {
			padding: 1rem 0.875rem 0.75rem;
		}
	}
</style>
