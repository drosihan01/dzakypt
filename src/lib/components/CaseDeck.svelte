<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { chat } from '#lib/chat.svelte.js';
	import { spotlight } from '#lib/spotlight.svelte.js';
	import { CASE_STUDIES, caseStudyPrompt, type BrandLogo } from '#lib/content.js';
	import kmart from '#lib/assets/logos/kmart.svg';
	import target from '#lib/assets/logos/target.svg';
	import suzuki from '#lib/assets/logos/suzuki.svg';
	import asahi from '#lib/assets/logos/asahi.svg';

	/**
	 * Each logo's file, its width over its height (from its viewBox) and how
	 * tall it sits on the card. Heights are set by eye so the marks look the
	 * same size: a square bullseye needs more height than a long wordmark.
	 */
	const LOGOS: Record<BrandLogo, { src: string; ratio: number; h: string }> = {
		kmart: { src: kmart, ratio: 593.9 / 180.5, h: '1.125rem' },
		target: { src: target, ratio: 55.8 / 55.5, h: '1rem' },
		suzuki: { src: suzuki, ratio: 144 / 28, h: '0.9375rem' },
		asahi: { src: asahi, ratio: 251.354 / 97.977, h: '1.375rem' }
	};

	/**
	 * Where each card sits in the hand. The middle of the fan is zero; cards
	 * either side step out, turn a little further and drop down an arc, the
	 * way cards held in one hand do. Only the wide layout uses these — on a
	 * phone the hand becomes a row you swipe.
	 */
	const n = CASE_STUDIES.length;
	function place(i: number) {
		const o = i - (n - 1) / 2;
		// --tilt is the phone layout's: alternate cards lean opposite ways.
		const tilt = i % 2 ? 1.5 : -1.5;
		return `--o: ${o}; --r: ${o * 4.5}deg; --y: ${o * o * 0.4}rem; --i: ${i}; --tilt: ${tilt}deg;`;
	}

	const number = (i: number) => String(i + 1).padStart(2, '0');

	/**
	 * On a phone the hand is a row you swipe, so the card the heading names
	 * can be off-screen: the row glides to it. Only while the heading is
	 * cycling on its own; once a visitor touches the row it is theirs.
	 */
	let deck = $state<HTMLUListElement>();
	const narrow = new MediaQuery('max-width: 52rem');
	const still = new MediaQuery('prefers-reduced-motion: reduce');

	$effect(() => {
		const slug = spotlight.slug;
		if (!deck || !narrow.current || spotlight.held || spotlight.stopped) return;
		const card = deck.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
		if (!card) return;
		const inset = parseFloat(getComputedStyle(deck).paddingLeft) || 0;
		deck.scrollTo({ left: card.offsetLeft - inset, behavior: still.current ? 'auto' : 'smooth' });
	});

	/**
	 * A logo's size, and for the masked ones its file. The URL is quoted:
	 * small SVGs are inlined as data URLs, which break bare inside url().
	 */
	function logoStyle(key: BrandLogo, mask: boolean) {
		const { src, ratio, h } = LOGOS[key];
		const size = `height: ${h}; width: calc(${h} * ${ratio});`;
		return mask ? `${size} --logo: url("${src}");` : size;
	}
</script>

<!--
	The case studies as a hand of cards. Each one is a solid brand colour, its
	strongest figure and its name: enough to pick from without reading a word
	of the case study. Picking one asks for it, the same as clicking its card
	in the case-study index, so it arrives in the conversation instantly from
	the prepared answers.

	Buttons, not links: there is no page to go to, the answer comes here.
-->
<section class="hand" aria-labelledby="hand-label">
	<!-- The heading above already points at the cards, so this only names
	     the list for screen readers. -->
	<p class="sr-only" id="hand-label">Case studies: pick a card, any card</p>

	<ul
		class="deck"
		style="--gaps: {n - 1};"
		bind:this={deck}
		onpointerdown={() => spotlight.stop()}
		onwheel={() => spotlight.stop()}
	>
		{#each CASE_STUDIES as study, i (study.slug)}
			{@const brand = study.brand ?? {
				label: study.org,
				bg: 'var(--accent)',
				fg: 'var(--accent-text)',
				accent: 'var(--accent-text)'
			}}
			{@const stat = study.impact?.[0]}
			<!-- The card the heading is talking about rises a little; pointing at
			     a card makes the heading talk about it instead. -->
			<li
				data-slug={study.slug}
				class:spot={spotlight.slug === study.slug}
				style="{place(i)} --bg: {brand.bg}; --fg: {brand.fg}; --flourish: {brand.accent};"
				onpointerenter={() => spotlight.hold(study.slug)}
				onpointerleave={() => spotlight.release()}
				onfocusin={() => spotlight.hold(study.slug)}
				onfocusout={() => spotlight.release()}
			>
				<button type="button" class="card" onclick={() => chat.send(caseStudyPrompt(study))}>
					<!-- Name first in the reading order, so a screen reader hears
					     what the card is before its figure. Laid out at the foot. -->
					<span class="name">{study.name}</span>
					<span class="top">
						<span class="no" aria-hidden="true">{number(i)}</span>
						{#if 'logos' in brand && brand.logos?.length}
							<!-- The label is still what a screen reader hears; the
							     logos are only how it looks. Pale cards keep the
							     brand's own colours, the rest draw the logo in the
							     card's ink through a mask. -->
							<span class="sr-only">{brand.label}</span>
							<span class="logos" aria-hidden="true">
								{#each brand.logos as key (key)}
									{#if brand.logoColour}
										<img src={LOGOS[key].src} alt="" style={logoStyle(key, false)} />
									{:else}
										<span class="mark" style={logoStyle(key, true)}></span>
									{/if}
								{/each}
							</span>
						{:else}
							{brand.label}
						{/if}
					</span>
					{#if stat}
						<span class="stat">
							<span class="value">{stat.value}</span>
							<span class="what">{stat.label}</span>
						</span>
					{/if}
				</button>
			</li>
		{/each}
	</ul>
</section>

<style>
	.hand {
		margin-top: 0.75rem;
	}


	.deck {
		/* Cards step apart by as much as the column allows, up to the point
		   where each one shows its whole left side: the label, the figure and
		   the name all sit there, and the next card covers only the margin. */
		--card: 9.25rem;
		--step: min(8rem, calc((100cqw - var(--card)) / var(--gaps)));
		container-type: inline-size;
		position: relative;
		/* A card, the arc the outer ones drop down, and headroom for the lift. */
		height: 17.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: absolute;
		top: 1.75rem;
		left: 50%;
		width: var(--card);
		margin-left: calc(var(--card) / -2);
		z-index: var(--i);
		transform: translate(calc(var(--o) * var(--step)), var(--y)) rotate(var(--r));
		transform-origin: 50% 120%;
		transition:
			transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1),
			z-index 0s;
		animation: deal 560ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
		animation-delay: calc(var(--i) * 70ms + 120ms);
	}

	/* Dealt from a single pile below the middle of the hand. Only `from` is
	   given, so each card lands wherever its own transform puts it. */
	@keyframes deal {
		from {
			opacity: 0;
			transform: translate(0, 4rem) rotate(0deg);
		}
	}

	/* Named in the heading: nudged up, enough to find it in the hand. It stays
	   in its place in the stack, so it never covers its neighbour's figure. */
	li.spot {
		transform: translate(calc(var(--o) * var(--step)), calc(var(--y) - 1rem)) rotate(calc(var(--r) * 0.4));
	}

	/* Drawn out of the hand: up, straight and on top. */
	li:hover,
	li:focus-within {
		z-index: 20;
		transform: translate(calc(var(--o) * var(--step)), calc(var(--y) - 1.75rem)) rotate(0deg) scale(1.06);
	}

	.card {
		display: grid;
		grid-template-areas:
			'top'
			'stat'
			'name';
		grid-template-rows: auto 1fr auto;
		gap: 0.25rem;
		width: 100%;
		height: 13.5rem;
		padding: 0.875rem 0.875rem 1rem;
		border: 0;
		border-radius: 14px;
		background: var(--bg);
		color: var(--fg);
		text-align: left;
		cursor: pointer;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.12),
			0 10px 28px rgb(0 0 0 / 0.22);
		/* A hairline in the card's own ink, so the pale cards still have an edge
		   on a white page. */
		outline: 1px solid color-mix(in srgb, var(--fg) 12%, transparent);
		outline-offset: -1px;
	}

	.card:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: 3px;
	}

	/* Number and brand together on the left, where the hand never covers. */
	.top {
		grid-area: top;
		display: flex;
		gap: 0.5rem;
		align-self: start;
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.logos {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		/* Optically on the number's baseline rather than its box. */
		margin-top: -0.125rem;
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

	.no {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		color: var(--flourish);
	}

	.stat {
		grid-area: stat;
		align-self: center;
		display: grid;
		gap: 0.125rem;
	}

	.value {
		font-size: 1.875rem;
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.02em;
	}

	.what {
		font-size: 0.75rem;
		line-height: 1.3;
		opacity: 0.85;
	}

	.name {
		grid-area: name;
		font-family: var(--font-display);
		font-size: 1.125rem;
		font-weight: 400;
		line-height: 1.15;
	}

	/* On a phone there's no room to fan six cards, so the hand lays them out
	   in a row you swipe, each one still tipped a little, alternately, as if
	   it had just been put down. */
	@media (max-width: 52rem) {
		.hand {
			margin-top: 1.5rem;
		}


		.deck {
			display: flex;
			gap: 0.75rem;
			height: auto;
			/* Out to the screen's edges, so a card can sit half off it and say
			   "there's more this way". */
			margin-inline: -1.25rem;
			padding: 0.75rem 1.25rem 1.25rem;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: 1.25rem;
			scrollbar-width: none;
		}

		.deck::-webkit-scrollbar {
			display: none;
		}

		li {
			position: static;
			flex: none;
			width: 9.5rem;
			margin-left: 0;
			scroll-snap-align: start;
			transform: rotate(var(--tilt));
			transform-origin: 50% 50%;
		}

		li.spot,
		li:hover,
		li:focus-within {
			transform: rotate(0deg) translateY(-0.375rem);
		}

		.card {
			height: 12.5rem;
		}

		.value {
			font-size: 1.875rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		li {
			animation: none;
			transition: none;
		}
	}
</style>
