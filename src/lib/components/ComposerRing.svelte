<script lang="ts">
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { LAP_MS, rotation } from '#lib/rotation.svelte.js';

	/** `on` only on the home screen. The wrapper stays either way, so the
	    composer inside it is never remounted and never loses focus. */
	let { on, children }: { on: boolean; children: Snippet } = $props();

	let w = $state(0);
	let h = $state(0);
	let track = $state<SVGPathElement>();

	const still = new MediaQuery('prefers-reduced-motion: reduce');

	/** The longest the tail gets, as a share of the way round, at full speed. */
	const TAIL = 0.24;
	/** How much the pace swells and eases: 0 is steady, 1 would stop at the top. */
	const SWELL = 0.55;

	/** Where the trail is this frame: the dot, the tail's far end, the dash. */
	let head = $state({ x: 0, y: 0 });
	let tip = $state({ x: 0, y: 0 });
	let dash = $state({ array: '0 1', offset: 0 });

	/**
	 * The pill's outline as one path, starting at the top centre and running
	 * clockwise. Inset by half the stroke so it sits on the composer's border.
	 */
	const d = $derived.by(() => {
		if (!w || !h) return '';
		const s = 0.75;
		const r = h / 2 - s;
		const [left, right, top, bottom] = [s + r, w - s - r, s, h - s];
		return `M ${w / 2} ${top} H ${right} A ${r} ${r} 0 0 1 ${right} ${bottom} H ${left} A ${r} ${r} 0 0 1 ${left} ${top} Z`;
	});

	/** How far round the lap is, 0 to 1. Kept across pauses. */
	let t = 0;

	/**
	 * A seamless loop with a breath in it: the dot eases as it passes the top,
	 * where the heading and suggestions change, and picks up pace round the
	 * bottom, but never stops. Its speed coming into the top matches its speed
	 * leaving it, so one lap runs into the next with no seam.
	 */
	const ease = (x: number) => x - (SWELL * Math.sin(2 * Math.PI * x)) / (2 * Math.PI);
	/** Its speed at that point, relative to a steady pace. */
	const pace = (x: number) => 1 - SWELL * Math.cos(2 * Math.PI * x);

	function draw(path: SVGPathElement) {
		const length = path.getTotalLength();
		const at = ease(t) * length;
		// The tail stretches with speed: longest round the bottom, shortest as
		// the dot eases past the top.
		const tail = ((TAIL * pace(t)) / (1 + SWELL)) * length;
		const p = path.getPointAtLength(at);
		const q = path.getPointAtLength((at - tail + length) % length);
		head = { x: p.x, y: p.y };
		tip = { x: q.x, y: q.y };
		// One dash the tail's length, repeating once per lap, shifted so it
		// ends at the dot; the repeat lets it wrap across the start point.
		dash = { array: `${tail} ${length - tail}`, offset: tail - at };
	}

	// The clock. The ring advances unless something is holding it, and each
	// time it comes back round to the top, the heading and suggestions move on.
	$effect(() => {
		const path = track;
		if (!on || !path || !d || still.current) return;
		let frame = 0;
		let prev = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(now - prev, 100);
			prev = now;
			if (!rotation.held) {
				t += dt / LAP_MS;
				if (t >= 1) {
					t -= 1;
					rotation.lap++;
				}
			}
			draw(path);
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	// Whatever was holding the clock from here lets go when the ring goes.
	$effect(() => {
		if (!on) rotation.hold('composer', false);
		return () => rotation.hold('composer', false);
	});
</script>

<!--
	The home screen's clock, drawn round the composer: a dot that runs round
	the pill in an unbroken loop with a tail fading out behind it. Each time it
	passes the top, the heading and the suggestions move on.

	A stroke can't fade along its own length, so the tail's gradient is laid
	in a straight line from its far end to the dot, redrawn every frame. It's
	decoration, so it's hidden from assistive tech.
-->
<div
	class="host"
	bind:clientWidth={w}
	bind:clientHeight={h}
	onfocusin={() => on && rotation.hold('composer', true)}
	onfocusout={() => rotation.hold('composer', false)}
>
	{@render children()}
	{#if on && d}
		<svg class="ring" viewBox="0 0 {w} {h}" aria-hidden="true">
			<defs>
				<linearGradient
					id="composer-trail"
					gradientUnits="userSpaceOnUse"
					x1={tip.x}
					y1={tip.y}
					x2={head.x}
					y2={head.y}
				>
					<stop offset="0" stop-color="var(--text)" stop-opacity="0" />
					<stop offset="1" stop-color="var(--text)" stop-opacity="0.75" />
				</linearGradient>
			</defs>
			<path class="track" {d} bind:this={track} />
			<!-- Twelve o'clock: where each lap turns over. -->
			<circle class="mark" cx={w / 2} cy="0.75" r="1.25" />
			<path
				class="tail"
				{d}
				stroke-dasharray={dash.array}
				stroke-dashoffset={dash.offset}
			/>
			<circle class="head" cx={head.x} cy={head.y} r="2.25" />
		</svg>
	{/if}
</div>

<style>
	.host {
		position: relative;
	}

	.ring {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
		transition: opacity 200ms ease;
	}

	/* Only there to measure; never drawn. */
	.track {
		fill: none;
		stroke: none;
	}

	.tail {
		fill: none;
		stroke: url(#composer-trail);
		stroke-width: 1.5;
	}

	.mark {
		fill: var(--text-muted);
	}

	.head {
		fill: var(--text);
		filter: drop-shadow(0 0 3px color-mix(in srgb, var(--text) 70%, transparent));
	}

	/* The composer has its own focus ring; this one steps aside for it. */
	.host:focus-within .ring {
		opacity: 0;
	}

	/* No motion, no clock: nothing is drawn, and nothing rotates. */
	@media (prefers-reduced-motion: reduce) {
		.ring {
			display: none;
		}
	}
</style>
