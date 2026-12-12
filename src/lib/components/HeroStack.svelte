<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, caseStudyPrompt } from '#lib/content.js';
	import { LOGOS, logoStyle } from '#lib/logos.js';

	/** The case studies with a headline, in the case-study list's order. */
	const studies = CASE_STUDIES.filter((study) => study.headline);
	const n = studies.length;

	let index = $state(0);
	/** Pointing at or focused on the card: hold still while it's read. */
	let paused = $state(false);
	/** Been all the way round once, or the visitor picked one: stay put. */
	let stopped = $state(false);

	const still = new MediaQuery('prefers-reduced-motion: reduce');

	// Each change restarts the clock, so every card gets its full turn.
	$effect(() => {
		void index;
		if (paused || stopped || still.current) return;
		const timer = setTimeout(() => {
			const next = (index + 1) % n;
			// One time round, back to the flagship, then it rests: a card that
			// never stops changing is hard to read and harder to ignore.
			if (next === 0) stopped = true;
			index = next;
		}, 4200);
		return () => clearTimeout(timer);
	});

	function show(i: number) {
		index = i;
		stopped = true;
	}

	/** One card along, either way, wrapping round at the ends. */
	const step = (by: number) => show((index + by + n) % n);

	/** The arrow keys step through the stack while it or its controls have focus. */
	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowLeft') step(-1);
		else if (event.key === 'ArrowRight') step(1);
		else return;
		event.preventDefault();
	}

	/** How far back in the stack a card sits: 0 is the one on top. */
	const depth = (i: number) => (i - index + n) % n;
</script>

<!--
	The case studies as a stack of cards, one on top in its brand colour with
	what Dzaky has done on it ("Dzaky is a product designer that has…"), the
	next two peeking out behind. It deals through the stack once on its own;
	the arrows and pills underneath pick a card, and the card on top opens its
	case study, in the conversation, from the prepared answers.

	Only the top card is in the reading and tab order. The ones behind are
	the same buttons pushed back, so they are inert until they come forward.
-->
<div class="showcase" role="presentation" {onkeydown}>
	<div
		class="stack"
		role="presentation"
		onpointerenter={() => (paused = true)}
		onpointerleave={() => (paused = false)}
		onfocusin={() => (paused = true)}
		onfocusout={() => (paused = false)}
	>
		{#each studies as study, i (study.slug)}
			{@const d = depth(i)}
			{@const brand = study.brand ?? {
				label: study.org,
				bg: 'var(--accent)',
				fg: 'var(--accent-text)',
				accent: 'var(--accent-text)'
			}}
			{@const stat = study.impact?.[0]}
			<button
				type="button"
				class="card"
				class:has-cover={study.cover}
				data-depth={Math.min(d, 3)}
				inert={d !== 0}
				aria-hidden={d !== 0}
				style="--bg: {brand.bg}; --fg: {brand.fg};"
				onclick={() => chat.send(caseStudyPrompt(study))}
			>
				{#if study.cover}
					<!-- Decorative here: the button already says what the card is. -->
					<span class="cover">
						<img
							src={study.cover.src}
							alt=""
							loading="lazy"
							style:object-position={study.cover.focus ?? 'center'}
						/>
					</span>
				{/if}

				<span class="top">
					{#if 'logos' in brand && brand.logos?.length}
						<span class="sr-only">{brand.label}</span>
						<span class="logos" aria-hidden="true">
							{#each brand.logos as key (key)}
								{#if brand.logoColour}
									<img src={LOGOS[key].src} alt="" style={logoStyle(key, false, 1.15)} />
								{:else}
									<span class="mark" style={logoStyle(key, true, 1.15)}></span>
								{/if}
							{/each}
						</span>
					{:else}
						<span class="label">{brand.label}</span>
					{/if}
				</span>

				<span class="line">
					<span class="lead">Dzaky is a product designer that has</span>
					<span class="headline">{study.headline}</span>
				</span>

				<span class="foot">
					{#if stat}
						<span class="stat">
							<span class="value">{stat.value}</span>
							<span class="what">{stat.label}</span>
						</span>
					{/if}
					<span class="open">
						{study.name}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<path d="M5 12h14m0 0-6-6m6 6-6 6" />
						</svg>
					</span>
				</span>
			</button>
		{/each}
	</div>

	<div class="controls">
		<button type="button" class="arrow" aria-label="Previous case study" onclick={() => step(-1)}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M15 6l-6 6 6 6" />
			</svg>
		</button>

		<div class="pills" role="group" aria-label="Case studies">
			{#each studies as study, i (study.slug)}
				<button
					type="button"
					class="pill"
					class:on={i === index}
					aria-label={study.name}
					aria-pressed={i === index}
					onclick={() => show(i)}
				></button>
			{/each}
		</div>

		<button type="button" class="arrow" aria-label="Next case study" onclick={() => step(1)}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M9 6l6 6-6 6" />
			</svg>
		</button>
	</div>
</div>

<style>
	.showcase {
		/* Room above for the cards peeking out behind the top one. */
		padding-top: 1.75rem;
		margin-bottom: 1.25rem;
	}

	/* Every card in the same grid cell: the stack is as tall as its tallest
	   card and nothing moves when they trade places. */
	.stack {
		display: grid;
	}

	.card {
		grid-area: 1 / 1;
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: 1rem;
		min-height: 15.5rem;
		padding: 1.25rem 1.5rem 1.375rem;
		border: 0;
		border-radius: 22px;
		background: var(--bg);
		color: var(--fg);
		text-align: left;
		cursor: pointer;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.12),
			0 14px 36px rgb(0 0 0 / 0.22);
		/* A hairline in the card's own ink, so the pale cards still have an
		   edge on a white page. */
		outline: 1px solid color-mix(in srgb, var(--fg) 12%, transparent);
		outline-offset: -1px;
		transform-origin: 50% 0;
		transition:
			transform 560ms cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 360ms ease,
			box-shadow 200ms ease;
	}

	/* Behind the top card only its edge shows, so its contents stay hidden:
	   a stripe of the next brand's colour is the whole message. */
	.card:not([data-depth='0']) > * {
		opacity: 0;
	}

	.card > * {
		transition: opacity 240ms ease;
	}

	.card[data-depth='0'] {
		z-index: 4;
	}

	.card[data-depth='1'] {
		z-index: 3;
		transform: translateY(-0.875rem) scale(0.95);
	}

	.card[data-depth='2'] {
		z-index: 2;
		transform: translateY(-1.625rem) scale(0.9);
	}

	/* The rest wait at the back, out of sight. */
	.card[data-depth='3'] {
		z-index: 1;
		opacity: 0;
		transform: translateY(-1.625rem) scale(0.85);
	}

	.card[data-depth='0']:hover {
		transform: translateY(-3px);
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.12),
			0 20px 44px rgb(0 0 0 / 0.28);
	}

	.card:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: 3px;
	}

	.top {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		min-height: 1.375rem;
	}

	.label {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.logos {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.logos img,
	.mark {
		display: block;
		flex: none;
	}

	.mark {
		background: currentColor;
		mask: var(--logo) center / contain no-repeat;
	}

	.line {
		align-self: center;
		display: grid;
		font-family: var(--font-display);
		font-size: clamp(1.75rem, 1.1rem + 1.4vw, 2.375rem);
		font-weight: 400;
		line-height: 1.1;
		text-wrap: balance;
	}

	.lead {
		opacity: 0.72;
	}

	.foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
	}

	/* The figure is the proof, so it is the biggest thing on the card after
	   the headline, with what it measures sitting on its baseline. */
	.stat {
		display: flex;
		align-items: baseline;
		gap: 0.625rem;
		min-width: 0;
	}

	.value {
		font-size: clamp(2.25rem, 1.6rem + 1.2vw, 2.875rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 0.9;
	}

	.what {
		font-size: 1rem;
		font-weight: 500;
		opacity: 0.85;
	}

	.open {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		flex: none;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.open svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform 200ms ease;
	}

	.card:hover .open svg {
		transform: translateX(3px);
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 1rem;
	}

	.pills {
		display: flex;
		gap: 0.375rem;
	}

	/* Quiet round buttons either side of the pills: the same weight as the
	   page's other icon buttons, so the card stays the loudest thing. */
	.arrow {
		display: inline-grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 1px solid color-mix(in srgb, var(--text) 16%, transparent);
		border-radius: 999px;
		background: none;
		color: var(--text);
		cursor: pointer;
		transition: background-color 150ms ease;
	}

	.arrow:hover {
		background: color-mix(in srgb, var(--text) 8%, transparent);
	}

	.arrow:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.arrow svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* A dot per card in the page's ink, the current one solid and stretched
	   into a bar. 24px tall to tap, though the dot itself is small. */
	.pill {
		position: relative;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		transition: width 300ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.pill::before {
		content: '';
		position: absolute;
		inset: 50% 0.4375rem auto;
		height: 0.625rem;
		translate: 0 -50%;
		border-radius: 999px;
		background: color-mix(in srgb, var(--text) 24%, transparent);
		transition: background-color 200ms ease;
	}

	.pill:hover::before {
		background: color-mix(in srgb, var(--text) 45%, transparent);
	}

	.pill.on::before {
		background: var(--text);
	}

	.pill.on {
		width: 2.75rem;
	}

	.pill:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 1px;
		border-radius: 999px;
	}

	/* A card with a cover: the words keep the left, the picture takes the
	   right ~40%, bleeding off the card's top, right and bottom edges and
	   fading into the brand colour on its left, so it is part of the card
	   rather than a photo set into it. */
	.card.has-cover {
		grid-template-columns: minmax(0, 1fr) 40%;
		column-gap: 1.5rem;
	}

	.card.has-cover > .top {
		grid-area: 1 / 1;
	}

	.card.has-cover > .line {
		grid-area: 2 / 1;
		font-size: clamp(1.5rem, 1rem + 1.1vw, 2.125rem);
	}

	/* Half the width to work with, so the figure and the way in stack. */
	.card.has-cover > .foot {
		grid-area: 3 / 1;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.625rem;
	}

	.what {
		white-space: nowrap;
	}

	.cover {
		grid-area: 1 / 2 / 4 / 3;
		position: relative;
		margin: -1.25rem -1.5rem -1.375rem 0;
		overflow: hidden;
		border-radius: 0 22px 22px 0;
	}

	.cover img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.cover::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, var(--bg), transparent 40%);
	}

	@media (max-width: 52rem) {
		/* On a phone the picture goes across the top instead, fading down
		   into the colour, and the words run full width beneath it. */
		.card.has-cover {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: 9.5rem auto 1fr auto;
		}

		.card.has-cover > .top {
			grid-area: 2 / 1;
		}

		.card.has-cover > .line {
			grid-area: 3 / 1;
			font-size: 1.5rem;
		}

		.card.has-cover > .foot {
			grid-area: 4 / 1;
		}

		.cover {
			grid-area: 1 / 1;
			margin: -1.125rem -1.25rem 0;
			border-radius: 18px 18px 0 0;
		}

		.cover::after {
			background: linear-gradient(0deg, var(--bg), transparent 55%);
		}

		.card {
			min-height: 17rem;
			padding: 1.125rem 1.25rem 1.25rem;
			border-radius: 18px;
		}

		.line {
			font-size: 1.625rem;
		}

		.value {
			font-size: 2.25rem;
		}

		.what {
			font-size: 0.9375rem;
		}

		/* No room for the stat and the name side by side: stacked. */
		.foot {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.75rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.card > *,
		.pill {
			transition: none;
		}
	}
</style>
