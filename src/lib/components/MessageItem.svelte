<script lang="ts">
	import AgentTrail from './AgentTrail.svelte';
	import { chat } from '#lib/chat.svelte.js';
	import Artifact from './Artifact.svelte';
	import Markdown from './Markdown.svelte';
	import SourceBadges from './SourceBadges.svelte';
	import { returnSpot } from '#lib/return-spot.js';
	import { resumeMarkdown } from '#lib/resume-md.js';
	import type { Message } from '#lib/types.js';

	let { message }: { message: Message } = $props();

	/* One glyph for both thumbs: the down one is this rotated half a turn, which
	   is how the pair is drawn everywhere and saves them from drifting apart. */
	const THUMB =
		'M7 10.8v9.7H4.8A1.8 1.8 0 0 1 3 18.7v-6.1a1.8 1.8 0 0 1 1.8-1.8zM7 10.8l4-7.3a1.8 1.8 0 0 1 3.3 1.2l-.8 4h5a1.9 1.9 0 0 1 1.9 2.3l-1.3 6a1.9 1.9 0 0 1-1.9 1.5H7';

	const isUser = $derived(message.role === 'user');
	const writing = $derived(message.phase === 'writing');

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		try {
			await navigator.clipboard.writeText(message.content);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2000);
		} catch {
			/* clipboard denied — the text stays selectable on the page */
		}
	}

	/* A reply's link to a case study's own page works like the study's expand
	   button: closing the page comes back to this spot in the chat. */
	function remember(e: MouseEvent) {
		/* "#copy-resume" in a reply copies the resume as Markdown, and says so
		   on the link for a moment. */
		const copyLink = (e.target as Element).closest?.(
			'a[href="#copy-resume"]'
		) as HTMLElement | null;
		if (copyLink) {
			e.preventDefault();
			navigator.clipboard
				.writeText(resumeMarkdown())
				.then(() => {
					copyLink.dataset.copied = '';
					setTimeout(() => delete copyLink.dataset.copied, 2000);
				})
				.catch(() => {});
			return;
		}
		const link = (e.target as Element).closest?.('a[href^="/work/"]');
		if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		returnSpot.chat = chat.activeId;
		returnSpot.top = link.closest('.scroll')?.scrollTop ?? 0;
	}

	/* One tap and the thumbs give way to a thank-you. */
	function rate(value: 'up' | 'down') {
		chat.rate(message.id, value);
	}
</script>

<article class="turn" class:user={isUser} data-role={message.role}>
	<!-- Alignment identifies the speaker visually; this keeps it available to
	     screen readers and makes the transcript navigable by heading. -->
	<h2 class="sr-only">{isUser ? 'You' : 'DzakyPT'}</h2>

	{#if isUser}
		<div class="bubble">{message.content}</div>
	{:else}
		<div class="reply">
			<div class="body">
				<AgentTrail {message} />

				{#if message.content}
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions
					     (only listens for clicks on the links inside, which keyboards click too) -->
					<div class="prose" onclick={remember}>
						<Markdown text={message.content} caret={writing} />
					</div>
				{/if}

				{#if message.sources?.length && message.done}
					<SourceBadges sources={message.sources} />
				{/if}

				{#if message.artifact && message.done}
					<!-- Every card reads at the column's width; only a case study's
					     lead picture and opening rule break out (CaseArticle). -->
					<Artifact artifact={message.artifact} />
				{/if}

				{#if message.done}
					<div class="actions">
						<button type="button" class="action" onclick={copy}>
							{#if copied}
								<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<path d="m5 13 4 4 10-10" />
								</svg>
							{:else}
								<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<rect x="9" y="9" width="11" height="11" rx="2" />
									<path d="M5 15V5h10" />
								</svg>
							{/if}
							<span class="sr-only">{copied ? 'Copied' : 'Copy reply'}</span>
						</button>

						{#if message.rating}
							<span class="thanks" role="status">Thanks!</span>
						{:else}
							<button type="button" class="action" onclick={() => rate('up')}>
								<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<path d={THUMB} />
								</svg>
								<span class="sr-only">Good reply</span>
							</button>

							<button type="button" class="action" onclick={() => rate('down')}>
								<svg class="flip" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<path d={THUMB} />
								</svg>
								<span class="sr-only">Bad reply</span>
							</button>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/if}
</article>

<style>
	/* The "copy it as an .md" link confirms in place. */
	.prose :global(a[data-copied])::after {
		content: ' (copied)';
		color: var(--text-muted);
	}

	.turn {
		display: flex;
		flex-direction: column;
	}

	.turn.user {
		align-items: flex-end;
	}

	.bubble {
		max-width: min(100%, 36rem);
		padding: 0.625rem 1rem;
		border-radius: var(--radius-lg);
		background: var(--surface);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.reply {
		display: flex;
	}

	.body {
		min-width: 0;
		flex: 1;
	}

	.actions {
		display: flex;
		gap: 0.125rem;
		margin-top: 0.375rem;
		margin-left: -0.375rem;
		opacity: 0;
		transition: opacity 120ms ease;
	}

	/* Hover is a convenience, not the only route: focus reveals them too, and
	   touch devices get them permanently. */
	.turn:hover .actions,
	.actions:focus-within {
		opacity: 1;
	}

	@media (hover: none) {
		.actions {
			opacity: 1;
		}
	}

	.action {
		display: grid;
		place-items: center;
		width: 1.875rem;
		height: 1.875rem;
		background: none;
		border: 0;
		border-radius: 6px;
		color: var(--text-muted);
		cursor: pointer;
	}

	.action:hover:not(:disabled) {
		background: var(--surface);
		color: var(--text);
	}

	.thanks {
		display: grid;
		place-items: center;
		height: 1.875rem;
		padding: 0 0.375rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.action:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.flip {
		rotate: 180deg;
	}

	.action svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
