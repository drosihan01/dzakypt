<script lang="ts">
	import type { CompareChart } from '#lib/content.js';
	import { reveal } from '#lib/reveal.js';

	let { chart }: { chart: CompareChart } = $props();

	/** Control is 100; the scale runs a little past the biggest result. */
	const MAX = $derived(
		Math.max(
			130,
			Math.ceil((100 * (1 + Math.max(...chart.rows.map((r) => r.change)))) / 10) * 10 + 10
		)
	);
	const pct = (n: number) => `${(n / MAX) * 100}%`;
	const signed = (c: number) => `${c > 0 ? '+' : '−'}${Math.round(Math.abs(c) * 100)}%`;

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
	Trial stores against control stores, measure by measure. Control is the
	baseline (100, in grey, with a dashed line through every row); the trial
	is the red bar under it, labelled with the difference. Where lower is
	better, the row says so. A table carries the same numbers for screen
	readers.
-->
<figure class="chart" use:reveal>
	<figcaption>
		<span class="title">{chart.title}</span>
		<span class="legend" aria-hidden="true">
			<span><i class="swatch control"></i>{chart.control}</span>
			<span><i class="swatch trial"></i>{chart.trial}</span>
		</span>
	</figcaption>

	<div class="plot" bind:this={plot} aria-hidden="true">
		<div class="baseline" style:left={pct(100)} aria-hidden="true">
			<span>Control = 100</span>
		</div>

		{#each chart.rows as row, i (row.label)}
			{@const value = Math.round(100 * (1 + row.change))}
			{@const controlTip = `${chart.control}: 100`}
			{@const trialTip = `${chart.trial}: ${value} (${signed(row.change)}${row.better === 'lower' ? ', lower is better' : ''})`}
			<div class="row" style:--i={i}>
				<span class="label"
					>{row.label}{#if row.better === 'lower'}<em> · lower is better</em>{/if}</span
				>
				<div class="track">
					<span class="bar control" style:width={pct(100)} use:hover={controlTip}></span>
				</div>
				<div class="track">
					<span class="bar trial" style:width={pct(value)} use:hover={trialTip}></span>
					<span class="value" style:left={pct(value)} aria-hidden="true">{signed(row.change)}</span>
				</div>
			</div>
		{/each}

		{#if tip}
			<div class="tip" style:left="{tip.x}px" style:top="{tip.y}px" aria-hidden="true">
				{tip.text}
			</div>
		{/if}
	</div>

	{#if chart.note}<p class="note">{chart.note}</p>{/if}

	<table class="sr-only">
		<caption>{chart.title}. {chart.note}</caption>
		<thead>
			<tr
				><th scope="col">Measure</th><th scope="col">{chart.control}</th><th scope="col"
					>{chart.trial}</th
				></tr
			>
		</thead>
		<tbody>
			{#each chart.rows as row (row.label)}
				<tr>
					<th scope="row">{row.label}{row.better === 'lower' ? ' (lower is better)' : ''}</th>
					<td>100</td>
					<td>{Math.round(100 * (1 + row.change))} ({signed(row.change)})</td>
				</tr>
			{/each}
		</tbody>
	</table>
</figure>

<style>
	.chart {
		--reserve: 3.5rem;
		margin: var(--block, 2rem) 0;
		padding: 1.25rem 1.25rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
	}

	figcaption {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		margin-bottom: 1.75rem;
	}

	.title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text);
	}

	.legend {
		display: flex;
		gap: 1rem;
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}

	.swatch {
		width: 0.75rem;
		height: 0.5rem;
		border-radius: 2px;
	}

	.swatch.control,
	.bar.control {
		background: var(--chart-control);
	}

	.swatch.trial,
	.bar.trial {
		background: var(--danger);
	}

	.plot {
		position: relative;
		margin-right: var(--reserve);
	}

	/* Control's 100, dashed through every row, labelled once at the top. */
	.baseline {
		position: absolute;
		top: -0.5rem;
		bottom: 0.75rem;
		border-left: 1px dashed var(--border-strong);
		pointer-events: none;
	}

	.baseline span {
		position: absolute;
		bottom: 100%;
		left: 0;
		font-size: 0.6875rem;
		color: var(--text-muted);
		white-space: nowrap;
		transform: translate(-50%, -0.125rem);
	}

	.row {
		padding-bottom: 1.25rem;
	}

	.label {
		display: block;
		margin-bottom: 0.375rem;
		font-size: 0.8125rem;
		color: var(--text);
	}

	.label em {
		font-style: normal;
		margin-left: 0.25em;
		color: var(--text-muted);
	}

	/* Two thin bars a pair, a 2px gap between them. */
	.track {
		position: relative;
		height: 0.75rem;
	}

	.track + .track {
		margin-top: 2px;
	}

	.bar {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		border-radius: 0 4px 4px 0;
		outline-offset: 2px;
		transform-origin: left;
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

	.note {
		margin: 0;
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

	@media (prefers-reduced-motion: no-preference) {
		:global(.armed) .bar {
			transform: scaleX(0);
			transition: transform 900ms cubic-bezier(0.2, 0.75, 0.15, 1);
			transition-delay: calc(var(--i, 0) * 160ms + 100ms);
		}

		:global(.armed) .bar.trial {
			transition-delay: calc(var(--i, 0) * 160ms + 380ms);
		}

		:global(.armed) .value {
			opacity: 0;
			transition: opacity 400ms ease;
			transition-delay: calc(var(--i, 0) * 160ms + 1000ms);
		}

		:global(.armed.in) .bar {
			transform: none;
		}

		:global(.armed.in) .value {
			opacity: 1;
		}
	}
</style>
