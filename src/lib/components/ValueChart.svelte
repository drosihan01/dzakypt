<script lang="ts">
	import type { ValueChart } from '#lib/content.js';
	import { reveal } from '#lib/reveal.js';

	let { chart }: { chart: ValueChart } = $props();

	const pct = (n: number) => `${(n / chart.max) * 100}%`;
	const ticks = $derived(
		Array.from({ length: Math.floor(chart.max / chart.step) + 1 }, (_, i) => i * chart.step)
	);

	let tip: { text: string; x: number; y: number } | null = $state(null);
	let plot: HTMLDivElement | undefined = $state();

	function show(e: PointerEvent, text: string) {
		if (!plot) return;
		const box = plot.getBoundingClientRect();
		const target = (e.currentTarget as HTMLElement).getBoundingClientRect();
		tip = { text, x: e.clientX - box.left, y: target.top - box.top };
	}

	/** The tooltip, on a bar: its text follows the pointer, and goes with it. */
	function hover(node: HTMLElement, text: string) {
		let current = text;
		const move = (e: PointerEvent) => show(e, current);
		const leave = () => (tip = null);
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerleave', leave);
		return {
			update: (next: string) => (current = next),
			destroy: () => {
				node.removeEventListener('pointermove', move);
				node.removeEventListener('pointerleave', leave);
			}
		};
	}
</script>

<!--
	Modelled value on one money scale, so the sizes compare honestly: a range
	shows as a floating bar, the headline in the red accent, everything else in
	ink. Each bar grows in from zero once, as it scrolls into view. The numbers
	also sit in a table for screen readers.
-->
<figure class="chart" use:reveal>
	<figcaption class="title">{chart.title}</figcaption>

	<div class="plot" bind:this={plot} aria-hidden="true">
		<div class="grid" aria-hidden="true">
			{#each ticks as t (t)}<span style:left={pct(t)}></span>{/each}
		</div>

		{#each chart.bars as bar, i (bar.label)}
			{@const tipText = `${bar.display}: ${bar.label}`}
			<div class="row" style:--i={i}>
				<span class="label">{bar.label}</span>
				<div class="track">
					<span
						class="bar"
						class:accent={bar.accent}
						class:range={bar.from !== undefined}
						style:left={pct(bar.from ?? 0)}
						style:width={pct(bar.to - (bar.from ?? 0))}
						use:hover={tipText}
					></span>
					<span class="value" style:left={pct(bar.to)} aria-hidden="true">{bar.display}</span>
				</div>
			</div>
		{/each}

		<div class="axis" aria-hidden="true">
			{#each ticks as t (t)}<span style:left={pct(t)}>{t}</span>{/each}
			<span class="unit">{chart.unit}</span>
		</div>

		{#if tip}
			<div class="tip" style:left="{tip.x}px" style:top="{tip.y}px" aria-hidden="true">
				{tip.text}
			</div>
		{/if}
	</div>

	{#if chart.note}<p class="note">{chart.note}</p>{/if}

	<table class="sr-only">
		<caption>{chart.title}</caption>
		<tbody>
			{#each chart.bars as bar (bar.label)}
				<tr><th scope="row">{bar.label}</th><td>{bar.display}</td></tr>
			{/each}
		</tbody>
	</table>
</figure>

<style>
	.chart {
		--reserve: 4.5rem;
		margin: var(--block, 2rem) 0;
		padding: 1.25rem 1.25rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
	}

	.title {
		margin-bottom: 1.25rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text);
	}

	.plot {
		position: relative;
	}

	/* Faint lines at each step, behind the bars, over the track's width. */
	.grid {
		position: absolute;
		inset: 0 var(--reserve) 1.5rem 0;
		pointer-events: none;
	}

	.grid span {
		position: absolute;
		top: 0;
		bottom: 0;
		border-left: 1px solid var(--border);
	}

	.row {
		position: relative;
		padding-bottom: 1.125rem;
	}

	.label {
		display: block;
		margin-bottom: 0.375rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.track {
		position: relative;
		height: 0.875rem;
		margin-right: var(--reserve);
	}

	.bar {
		position: absolute;
		top: 0;
		bottom: 0;
		min-width: 3px;
		border-radius: 0 4px 4px 0;
		background: var(--chart-control);
		outline-offset: 2px;
		transform-origin: left;
	}

	.bar.range {
		border-radius: 4px;
	}

	.bar.accent {
		background: var(--danger);
	}

	.value {
		position: absolute;
		top: 50%;
		padding-left: 0.5rem;
		font-size: 0.875rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--text);
		white-space: nowrap;
		transform: translateY(-50%);
	}

	.axis {
		position: relative;
		height: 1.5rem;
		margin-right: var(--reserve);
		font-size: 0.6875rem;
		font-variant-numeric: tabular-nums;
		color: var(--text-muted);
	}

	.axis span {
		position: absolute;
		top: 0.25rem;
		transform: translateX(-50%);
	}

	.axis span:first-child {
		transform: none;
	}

	.axis .unit {
		left: 100%;
		padding-left: 0.75rem;
		transform: none;
	}

	.note {
		margin: 0.5rem 0 0;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.tip {
		position: absolute;
		z-index: 2;
		max-width: 16rem;
		padding: 0.375rem 0.625rem;
		border-radius: var(--radius);
		font-size: 0.75rem;
		color: var(--bg);
		background: var(--text);
		pointer-events: none;
		transform: translate(-50%, calc(-100% - 0.5rem));
	}

	/* Grows in from zero once it's in view; still for anyone who asked for
	   less motion, and before scripts run. */
	@media (prefers-reduced-motion: no-preference) {
		:global(.armed) .bar {
			transform: scaleX(0);
			transition: transform 900ms cubic-bezier(0.2, 0.75, 0.15, 1);
			transition-delay: calc(var(--i, 0) * 140ms + 100ms);
		}

		:global(.armed) .value {
			opacity: 0;
			transition: opacity 400ms ease;
			transition-delay: calc(var(--i, 0) * 140ms + 700ms);
		}

		:global(.armed.in) .bar {
			transform: none;
		}

		:global(.armed.in) .value {
			opacity: 1;
		}
	}
</style>
