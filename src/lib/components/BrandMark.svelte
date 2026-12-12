<script lang="ts">
	import type { CaseStudy } from '#lib/content.js';
	import { LOGOS, logoStyle } from '#lib/logos.js';

	let {
		brand,
		scale = 1.15,
		/** Draw every logo in the text colour, even ones that keep their own
		    colours on their card: off the card, on the page, those can vanish. */
		mono = false
	}: { brand: NonNullable<CaseStudy['brand']>; scale?: number; mono?: boolean } = $props();
</script>

<!--
	A brand card's mark: its logos, drawn in the card's ink unless they keep
	their own colours, or its name in small caps when it has no logo. The
	logos are decoration; the name is what a screen reader hears.
-->
{#if brand.logos?.length}
	<span class="sr-only">{brand.label}</span>
	<span class="logos" aria-hidden="true">
		{#each brand.logos as key, i (key)}
			{#if i > 0}<span class="rule"></span>{/if}
			{#if brand.logoColour && !mono}
				<img src={LOGOS[key].src} alt="" style={logoStyle(key, false, scale)} />
			{:else}
				<span class="mark" style={logoStyle(key, true, scale)}></span>
			{/if}
		{/each}
	</span>
{:else}
	<span class="label">{brand.label}</span>
{/if}

<style>
	.label {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.logos {
		display: flex;
		align-items: center;
		gap: 0.625rem;
	}

	/* A hairline between two marks, as on a co-branded sign. */
	.rule {
		flex: none;
		width: 1px;
		height: 1.125em;
		background: currentColor;
		opacity: 0.35;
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
</style>
