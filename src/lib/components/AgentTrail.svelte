<script lang="ts">
	import type { Message, Step, StepIcon, StepState } from '#lib/types.js';
	import Signet from './Signet.svelte';

	let { message }: { message: Message } = $props();

	const steps = $derived(message.steps ?? []);
	const live = $derived(message.phase === 'thinking');
	const seconds = $derived(Math.max(1, Math.round((message.thinkingMs ?? 0) / 1000)));
	/* A live answer often thinks without text to show. Its row still stays, as
	   "Thinking…" then "Thought for N seconds", so the trail keeps one shape
	   instead of losing its first node when the first step arrives. */
	const showThinking = $derived(Boolean(message.reasoning) || live || message.thinkingMs !== undefined);

	/* Once the whole reply has landed, the trail is history: it rolls up into a
	   single line that expands back to the full stepper. */
	const settled = $derived(message.done === true);
	const stopped = $derived(steps.some((s) => s.state === 'stopped'));
	const rollup = $derived.by(() => {
		if (stopped) return 'Stopped partway';
		const time = `Thought for ${seconds} second${seconds === 1 ? '' : 's'}`;
		if (steps.length === 0) return time;
		return `${time} · ${steps.length} step${steps.length === 1 ? '' : 's'}`;
	});

	const WORD: Record<StepState, string> = {
		running: 'in progress',
		done: 'done',
		stopped: 'stopped'
	};

	/* One `d` per glyph so each node is a single <path>. Every one is drawn to
	   sit centred on (12,12) in the 24-unit box and to occupy roughly the same
	   14–15 units, so no glyph rides high or outweighs its neighbours inside
	   the circle. Re-measure with getBBox() if you add one. */
	const GLYPH: Record<StepIcon, string> = {
		/* Not a path: thinking wears Dzaky's signet, drawn by its own component. */
		think: 'signet',
		search: 'M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0M14.5 14.5 19 19',
		read: 'M13.5 4.5H7.5A1.5 1.5 0 0 0 6 6v12a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V9zM13.5 4.5v4.5H18M9 13h6M9 16h3.5',
		graph:
			'M8.5 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M19.5 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M14 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0M7.6 8.8 11 15.2M16.4 8.8 13 15.2',
		write: 'M4.5 19h4L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16z',
		stopped: 'M5 5l14 14M19 5 5 19'
	};

	const glyph = (step: Step) =>
		step.state === 'stopped' ? GLYPH.stopped : GLYPH[step.icon ?? 'graph'];

	const payload = (step: Step) =>
		JSON.stringify({ tool_name: step.tool?.name, input: step.tool?.input }, null, 2);

	/** The teaser Rovo shows under a collapsed row, clipped to one line in CSS. */
	const peek = (text: string) => text.replace(/\s+/g, ' ').trim();
</script>

{#if showThinking || steps.length > 0}
	{#if settled}
		<!--
			Settled, the rollup header IS the thinking row — same glyph, same
			circle, same column. Rendering a separate thinking node underneath it
			would print the signet and the duration twice.
		-->
		<details class="rollup">
			<summary class="node">
				{@render gutter(GLYPH.think, false)}
				<span class="body">
					<span class="head">
						<span class="label">{rollup}</span>
						{@render chevron()}
					</span>
				</span>
			</summary>
			{#if message.reasoning}
				<p class="reasoning rolled">{message.reasoning}</p>
			{/if}
			{@render trail(false)}
		</details>
	{:else}
		{@render trail(true)}
	{/if}
{/if}

{#snippet trail(withThinking: boolean)}
	<ol class="trail">
		{#if withThinking && showThinking}
			<li class="node" class:running={live}>
				{@render gutter(GLYPH.think, live)}
				<div class="body">
					{#if message.reasoning}
						<details>
							<summary>
								{@render thinkingLabel()}
								{@render chevron()}
							</summary>
							<div class="reasoning">{message.reasoning}</div>
						</details>
						{#if live}
							<p class="peek">{peek(message.reasoning)}</p>
						{/if}
					{:else}
						<!-- Nothing behind it to open, so no chevron promising otherwise. -->
						<div class="plain">{@render thinkingLabel()}</div>
					{/if}
				</div>
			</li>
		{/if}

		{#each steps as step (step.id)}
			<li class="node {step.state}">
				{@render gutter(glyph(step), step.state === 'running')}
				<div class="body">
					{#if step.tool}
						<details>
							<summary>
								{@render title(step)}
								{@render chevron()}
							</summary>
							<pre class="payload">{payload(step)}</pre>
						</details>
						{#if step.state === 'running'}
							<p class="peek mono">{peek(payload(step))}</p>
						{/if}
					{:else}
						<div class="plain">{@render title(step)}</div>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
{/snippet}

{#snippet gutter(d: string, current: boolean)}
	<!-- The rail and glyph are decorative; every state is also named in text. -->
	<span class="gutter" aria-hidden="true">
		<span class="mark" class:current>
			{#if d === GLYPH.think}
				<Signet class="signet" />
			{:else}
				<svg viewBox="0 0 24 24" focusable="false"><path {d} /></svg>
			{/if}
		</span>
	</span>
{/snippet}

{#snippet title(step: Step)}
	<span class="text">
		<span class="label" class:phasing={step.state === 'running'}>{step.label}</span>
		<!-- The glyph alone would carry state by shape and colour only (1.4.1). -->
		<span class="sr-only">— {WORD[step.state]}</span>
		{#if step.detail}<span class="detail">{step.detail}</span>{/if}
	</span>
{/snippet}

{#snippet thinkingLabel()}
	<span class="label" class:phasing={live}>
		{#if live}Thinking…{:else}Thought for {seconds} second{seconds === 1 ? '' : 's'}{/if}
	</span>
{/snippet}

{#snippet chevron()}
	<svg class="chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
		<path d="m6 4 4 4-4 4" />
	</svg>
{/snippet}

<style>
	.rollup {
		margin-bottom: 1rem;
	}

	/* The header reuses .node, so its circle and column line up with the steps
	   that appear beneath it when it opens. */
	.rollup > summary {
		font-size: 0.875rem;
		cursor: pointer;
		list-style: none;
	}

	.rollup > summary::-webkit-details-marker {
		display: none;
	}

	.rollup > summary:hover {
		color: var(--text);
	}

	.head {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 1.75rem;
	}

	/* Closed, nothing follows it, so it needs neither the rail nor the gap the
	   rail lives in. */
	.rollup:not([open]) > summary .body {
		padding-bottom: 0;
	}

	/* Closed, the header is a label for a trail that is not on screen, so its
	   connector would be a stub pointing at nothing — which reads as a line that
	   has been cut off. `summary.node` is needed to out-specify
	   `.node:not(:last-child) .gutter::after`, which otherwise wins and puts the
	   stub back. */
	.rollup > summary.node .gutter::after {
		content: none;
	}

	/* Open, the header is the first stop on the trail, so the rail runs on down
	   to step one. Only when there is a step to run to: with no steps the
	   disclosure holds nothing but the thinking text, and the line would dangle
	   again. The other declarations come from the base rule above it. */
	.rollup[open]:has(.trail > li) > summary.node .gutter::after {
		content: '';
	}

	.reasoning.rolled {
		position: relative;
		margin: 0 0 0.5rem 2.375rem;
	}

	/* The missing link. The thinking text sits between the header and step one
	   but is not a node, so it has no gutter to carry the rail — it draws the
	   segment itself. -1.5rem walks its own 2.375rem indent back to the glyph
	   centre at 0.875rem, and the negative bottom crosses its margin to meet the
	   first step's gutter. */
	.rollup[open]:has(.trail > li) .reasoning.rolled::before {
		content: '';
		position: absolute;
		left: -1.5rem;
		top: 0;
		bottom: -0.5rem;
		width: 1px;
		margin-left: -0.5px;
		background: var(--border-strong);
		opacity: 0.6;
	}

	/* Already inside a disclosure, so it carries no bottom margin of its own. */
	.rollup .trail {
		margin: 0;
	}

	.trail {
		margin: 0 0 1rem;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
	}

	/* The columns stretch, so the gutter is as tall as the row and the rail has
	   something to run down. Pinning the glyph to the top is the gutter's job
	   (`align-content` below) — doing it here with `align-items: start` collapses
	   the gutter to the glyph and cuts the rail off. */
	.node {
		display: grid;
		grid-template-columns: 1.75rem 1fr;
		gap: 0.625rem;
		color: var(--text-muted);
	}

	.node.running {
		color: var(--text);
	}

	.gutter {
		position: relative;
		display: grid;
		/* Glyph at the top of the row, not floating in the middle of however tall
		   the body grows — while the gutter itself still fills the row. */
		align-content: start;
		justify-items: center;
	}

	/* The rail: joins this node's glyph to the next one's. */
	.node:not(:last-child) .gutter::after {
		content: '';
		position: absolute;
		/* Pinned to the glyph's centre rather than left to the static position,
		   which only lands there while the gutter happens to be a centred grid. */
		left: 50%;
		top: 1.75rem;
		bottom: -0.125rem;
		width: 1px;
		margin-left: -0.5px;
		background: var(--border-strong);
		opacity: 0.6;
	}

	.mark {
		position: relative;
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--border);
		border-radius: 50%;
		/* Opaque, so the rail reads as joining the circles rather than passing
		   behind them. */
		background: var(--bg);
	}

	/* The step in progress wears a spinning outline. The circle's own border is
	   handed over to the ring so the two never double up and the node keeps its
	   exact size. */
	.mark.current {
		border-color: transparent;
		/* Not linear: each lap starts as a crawl and ends at a whip. Both the
		   tails and the bodies read this one token — give them separate easings
		   and they come apart mid-lap.

		   The loop seam is deliberate, not an oversight. Ease-in finishes at full
		   speed and the next lap starts from a standing stop, so every 1200ms the
		   pair snaps back and begins the wind-up again. That catch is the
		   character of it; a symmetric curve would smooth it away along with the
		   effect. */
		--orbit-ease: ease-in;
	}

	/* Two trails, half a turn apart. Each body owns 180deg of the ring but only
	   trails over the last 90 of it — the quarter before that is held at fully
	   transparent, so there is clear dark sky between one tail's end and the
	   body behind it. Widen that 90 and the two tails meet and it goes back to
	   reading as a weighted ring. */
	.mark.current::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: conic-gradient(
			from 0deg,
			#0000 0deg,
			#0000 90deg,
			var(--text) 180deg,
			#0000 180deg,
			#0000 270deg,
			var(--text) 360deg
		);
		-webkit-mask: radial-gradient(farthest-side, #0000 calc(100% - 2px), #000 calc(100% - 2px));
		mask: radial-gradient(farthest-side, #0000 calc(100% - 2px), #000 calc(100% - 2px));
		animation: spin 1200ms var(--orbit-ease) infinite;
	}

	/* The two bodies. Drawn into one full-size box so a single rotation carries
	   both, keeping each welded to the bright end of its own tail — one at 0deg,
	   one at 180deg, which is where the two sweeps terminate. */
	.mark.current::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background:
			radial-gradient(circle 1.6px at 50% 1px, var(--text) 98%, #0000 100%),
			radial-gradient(circle 1.6px at 50% calc(100% - 1px), var(--text) 98%, #0000 100%);
		animation: spin 1200ms var(--orbit-ease) infinite;
	}

	/* Stopping the animation leaves the bright arc parked somewhere on the ring,
	   so "running" is still a visible shape and not a hue — which matters,
	   because reduced motion also flattens the shimmer on the label (1.4.1). */
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}

	/* The glyph ink fills about 15 of the 24 box units, so a 1rem icon left the
	   circle looking mostly empty. */
	.mark svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Solid, so it reads heavier than the line glyphs at the same size: a
	   touch smaller keeps the column even. */
	.mark :global(.signet) {
		display: block;
		width: 0.6875rem;
		height: 0.6875rem;
	}

	.body {
		min-width: 0;
		padding-bottom: 0.75rem;
	}

	/* The row is exactly the circle's height and centres its contents, so the
	   label sits on the glyph's centre line. Label and detail keep their shared
	   baseline inside .text — two different alignments, so they need the two
	   boxes. */
	.trail summary,
	.trail .plain {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 1.75rem;
		list-style: none;
	}

	.text {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.375rem;
		min-width: 0;
	}

	summary {
		cursor: pointer;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:hover {
		color: var(--text);
	}

	.detail {
		color: var(--text-muted);
		font-size: 0.8125rem;
	}

	.node.stopped .label {
		text-decoration: line-through;
	}

	.chev {
		align-self: center;
		width: 0.875rem;
		height: 0.875rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.6;
		transition: transform 150ms ease;
	}

	details[open] .chev {
		transform: rotate(90deg);
	}

	/* A one-line teaser of what this node is working on, shown only while it is
	   running. A finished node collapses to its summary line — the detail is
	   still there behind the chevron, it just stops competing for attention
	   once the step is no longer the thing happening. */
	.peek {
		margin: 0.0625rem 0 0;
		overflow: hidden;
		color: var(--text-muted);
		font-size: 0.8125rem;
		white-space: nowrap;
		text-overflow: ellipsis;
		opacity: 0.85;
	}

	.peek.mono {
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}

	.body:has(details[open]) .peek {
		display: none;
	}

	.reasoning {
		margin: 0.25rem 0 0;
		color: var(--text-muted);
		font-size: 0.9375rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.payload {
		margin: 0.375rem 0 0;
		padding: 0.625rem 0.75rem;
		overflow-x: auto;
		background: var(--surface);
		border-radius: var(--radius);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.5;
	}
</style>
