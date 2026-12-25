<script lang="ts" module>
	/** A cover's recording plays while the card is pointed at or focused, and
	    rests on its still frame otherwise. Nothing plays for anyone who asked
	    for less motion, and nothing loads until it's wanted. */
	function preview(card: HTMLElement) {
		const video = card.querySelector('video');
		if (!video || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const play = () => video.play().catch(() => {});
		const stop = () => video.pause();
		card.addEventListener('pointerenter', play);
		card.addEventListener('pointerleave', stop);
		card.addEventListener('focus', play);
		card.addEventListener('blur', stop);
		return {
			destroy() {
				card.removeEventListener('pointerenter', play);
				card.removeEventListener('pointerleave', stop);
				card.removeEventListener('focus', play);
				card.removeEventListener('blur', stop);
			}
		};
	}
</script>

<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, caseStudyPrompt, studyHeadline } from '#lib/content.js';

	/** A phone screen stands in its card; a wide one lies across it. */
	const portrait = (ratio?: string) => {
		const [w, h] = (ratio ?? '').split('/').map(Number);
		return w > 0 && h > 0 && w < h;
	};
</script>

<!--
	The case studies as a wall of covers. Each card is the client's colour
	with the work rising out of it, a phone stood up or a screen leaning in
	from the corner, and under it who it was for, what it did (the headline,
	in the display serif) and the one figure that proves it. The first leads,
	across the full width; the rest pack two by two. Wider than the text, like
	the galleries.

	Each card is one button. Clicking asks the question rather than opening a
	panel, so picking a study here and typing its name reach the same place: a
	turn in the transcript carrying the case-study artefact.
-->
<ol class="index" aria-label="Case studies">
	{#each CASE_STUDIES as study, i (study.slug)}
		{@const stat = study.impact?.[0]}
		{@const brand = study.brand ?? { label: study.org, bg: '#2a2d33', fg: '#ffffff' }}
		{@const cover = study.cover}
		<li class:lead={i === 0} style="--i: {i}">
			<button
				type="button"
				class="card"
				style="--brand: {brand.bg}; --ink: {brand.fg}"
				onclick={() => chat.send(caseStudyPrompt(study))}
				use:preview
			>
				<span class="pane" class:phone={portrait(cover?.ratio)} aria-hidden="true">
					<span class="mark"><BrandMark {brand} scale={0.95} /></span>
					{#if cover?.src}
						<span class="shot">
							{#if cover.video}
								<video src={cover.video} poster={cover.src} muted loop playsinline preload="none"
								></video>
							{:else}
								<img src={cover.src} alt="" loading="lazy" />
							{/if}
						</span>
					{/if}
				</span>

				<span class="text">
					<span class="kicker">
						{study.name}{#if study.period}<span class="sep" aria-hidden="true">·</span
							>{study.period}{/if}
					</span>
					<span class="headline">{study.headline ? studyHeadline(study) : study.tagline}</span>
					<span class="foot">
						{#if stat}
							<span class="stat"
								><span class="value">{stat.value}</span>
								<span class="what">{stat.label}</span></span
							>
						{/if}
						<span class="go" aria-hidden="true">
							<svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h14m0 0-6-6m6 6-6 6" /></svg>
						</span>
					</span>
				</span>
			</button>
		</li>
	{/each}
</ol>

<style>
	/* Out of the reading column, the gallery's way: wider, centred on it. */
	.index {
		--gap: 1rem;
		--w: min(60rem, 100cqw - 2 * var(--gutter, 1rem));
		--col: calc(min(var(--measure), 100cqw) - 2 * var(--gutter, 1rem));
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2rem var(--gap);
		width: var(--w);
		margin: 1.25rem 0 0 calc((var(--col) - var(--w)) / 2);
		padding: 0;
		list-style: none;
	}

	.lead {
		grid-column: 1 / -1;
	}

	@container (max-width: 40rem) {
		.index {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 1.75rem;
		}
	}

	.card {
		display: grid;
		gap: 1rem;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: var(--text);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.card:focus-visible {
		outline: none;
	}

	.card:focus-visible .pane {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	/* The client's colour, lit from the top left, with the work in it. */
	.pane {
		position: relative;
		display: block;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border-radius: var(--radius-lg);
		background:
			radial-gradient(120% 90% at 0% 0%, rgb(255 255 255 / 0.18), transparent 60%),
			linear-gradient(160deg, var(--brand), color-mix(in srgb, var(--brand) 78%, #000));
		color: var(--ink);
		isolation: isolate;
	}

	.lead .pane {
		aspect-ratio: 2 / 1;
	}

	@container (max-width: 40rem) {
		.lead .pane {
			aspect-ratio: 4 / 3;
		}
	}

	.mark {
		position: absolute;
		top: 1.125rem;
		left: 1.25rem;
		z-index: 1;
		display: flex;
	}

	/* A wide screen leans in from the bottom right, cut by the card's edges. */
	.shot {
		position: absolute;
		left: 12%;
		top: 22%;
		width: 100%;
		transition: transform 700ms cubic-bezier(0.2, 0.75, 0.15, 1);
	}

	.lead .shot {
		left: 22%;
		top: 18%;
		width: 82%;
	}

	/* A phone stands up out of the bottom, centred. */
	.phone .shot,
	.lead .phone .shot {
		left: 50%;
		top: 14%;
		width: 42%;
		translate: -50% 0;
	}

	.lead .phone .shot {
		width: 24%;
	}

	.shot img,
	.shot video {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 0.625rem 0 0 0;
		box-shadow: 0 1.5rem 3rem -0.5rem rgb(0 0 0 / 0.45);
	}

	.phone .shot img,
	.phone .shot video {
		border-radius: 1.125rem 1.125rem 0 0;
	}

	.text {
		display: grid;
		gap: 0.375rem;
		padding-inline: 0.125rem;
	}

	.kicker {
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.sep {
		margin-inline: 0.5rem;
		opacity: 0.6;
	}

	.headline {
		font-family: var(--font-display);
		font-size: 1.375rem;
		line-height: 1.2;
		text-wrap: balance;
	}

	.lead .headline {
		font-size: clamp(1.5rem, 1.2rem + 1vw, 2rem);
	}

	.foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.375rem;
	}

	.stat {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		min-width: 0;
	}

	.value {
		font-family: var(--font-display);
		font-size: 1.5rem;
		line-height: 1;
		white-space: nowrap;
	}

	.what {
		font-size: 0.8125rem;
		line-height: 1.35;
		color: var(--text-muted);
	}

	.go {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		margin-left: auto;
		border: 1px solid var(--border);
		border-radius: 999px;
		transition:
			background 250ms ease,
			color 250ms ease,
			border-color 250ms ease;
	}

	.go svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.card:hover .go,
	.card:focus-visible .go {
		border-color: var(--text);
		background: var(--text);
		color: var(--bg);
	}

	/* Pointed at, the work comes up to meet you and its recording plays. */
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.card:hover .shot,
		.card:focus-visible .shot {
			transform: translateY(-5%);
		}

		.card:hover .phone .shot,
		.card:focus-visible .phone .shot {
			transform: translateY(-7%);
		}
	}

	/* The cards arrive one after another, and the work rises into each. */
	@media (prefers-reduced-motion: no-preference) {
		li {
			animation: arrive 620ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
			animation-delay: calc(80ms + var(--i) * 90ms);
		}

		.shot img,
		.shot video {
			animation: lift 1100ms cubic-bezier(0.2, 0.75, 0.15, 1) both;
			animation-delay: calc(260ms + var(--i) * 90ms);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.shot,
		.go {
			transition: none;
		}
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(0.75rem);
		}
	}

	@keyframes lift {
		from {
			opacity: 0;
			transform: translateY(18%);
		}
	}
</style>
