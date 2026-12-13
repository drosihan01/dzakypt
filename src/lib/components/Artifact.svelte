<script lang="ts">
	import AboutPanels from './AboutPanels.svelte';
	import BookingCard from './BookingCard.svelte';
	import CaseArticle from './CaseArticle.svelte';
	import CaseIndex from './CaseIndex.svelte';
	import ContactCard from './ContactCard.svelte';
	import PaywallCard from './PaywallCard.svelte';
	import ResumeSheet from './ResumeSheet.svelte';
	import { CASE_STUDIES } from '#lib/content.js';
	import type { Artifact } from '#lib/types.js';

	let { artifact }: { artifact: Artifact } = $props();

	const study = $derived(
		artifact.kind === 'case' ? CASE_STUDIES.find((s) => s.slug === artifact.slug) : undefined
	);
</script>

<!--
	The one place that knows which panel belongs to which kind of answer. A new
	artefact is a component, a branch here, and a `kind` in `types.ts` — nothing
	in the store or the transcript has to learn about it.

	A kind whose data has since been deleted renders nothing rather than an
	empty frame: conversations outlive the copy they were answered from.
-->
{#if artifact.kind === 'about'}
	<AboutPanels />
{:else if artifact.kind === 'booking'}
	<BookingCard />
{:else if artifact.kind === 'case'}
	{#if study}
		<CaseArticle {study} />
	{/if}
{:else if artifact.kind === 'cases'}
	<CaseIndex />
{:else if artifact.kind === 'contact'}
	<ContactCard />
{:else if artifact.kind === 'paywall'}
	<PaywallCard />
{:else if artifact.kind === 'resume'}
	<ResumeSheet />
{/if}
