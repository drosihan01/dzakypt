<script lang="ts">
	/*
		Team Assistant's problem as a forum thread: a staff member asks what a
		shift even is, and the replies pile up, each one another thing nobody
		was taught. The words are real public posts by the retailer's staff,
		2025–26, quoted as written (the same ones the old Reddit graphic used);
		the thread around them, the usernames and the votes are made up, and the
		note under it says so. Flairs come from what each poster said about
		themselves.
	*/
	import { onMount } from 'svelte';
	import { loop } from '#lib/loop.js';

	const POST = {
		user: 'u/backdock_bel_83',
		flair: '3 years in',
		text: 'Never once seen this shift, does anyone know what it is?',
		votes: 212
	};
	const REPLIES = [
		{
			user: 'u/aisle9_ally',
			flair: 'Team member',
			text: 'Unless we work in a specific area a lot, we have no idea where a specific item may be.',
			votes: 148,
			at: 1.6
		},
		{
			user: 'u/deskduty_dee',
			flair: 'Service desk',
			text: 'I can never pick up the phones due to how many customers need my help.',
			votes: 97,
			at: 3.4
		},
		{
			user: 'u/greeter_jo_21',
			flair: 'Greeter',
			text: "They don't teach us what to do in certain situations.",
			votes: 64,
			at: 5.2
		},
		{
			user: 'u/nightfill_ned',
			flair: 'Team member',
			text: 'Nobody even taught her to use a pdt … or how to find items with a customer.',
			votes: 41,
			at: 7
		}
	];
	const DUR = 12;

	let t = $state(0);
	let running = $state(false);
	let root: HTMLElement;

	const fade = $derived(running ? Math.min(1, t / 0.35, (DUR - t) / 0.35) : 1);
	/** Votes count up over a second once a comment lands. */
	const count = (votes: number, at: number) =>
		Math.round(votes * Math.min(1, Math.max(0, (t - at) / 1.2)));
	const shown = $derived(REPLIES.filter((r) => t >= r.at).length);

	onMount(() => {
		running = true;
		const stop = loop(root, DUR, (v) => (t = v));
		if (!stop) running = false;
		return stop;
	});
</script>

{#snippet votes(n: number, lit: boolean)}
	<span class="votes" class:lit>
		<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3 L13 9 H10 V13 H6 V9 H3 Z" /></svg>
		<span class="n">{n}</span>
		<svg viewBox="0 0 16 16" aria-hidden="true" class="down"
			><path d="M8 3 L13 9 H10 V13 H6 V9 H3 Z" /></svg
		>
	</span>
{/snippet}

<figure class="thread" bind:this={root}>
	<div class="frame" style="opacity: {fade}">
		<article class="post">
			<header class="meta">
				<span class="avatar" aria-hidden="true"></span>
				<span class="user">{POST.user}</span>
				<span class="flair">{POST.flair}</span>
			</header>
			<p class="title">{POST.text}</p>
			<footer class="actions">
				{@render votes(count(POST.votes, 0.2), true)}
				<span class="replies">{shown} {shown === 1 ? 'comment' : 'comments'}</span>
			</footer>
		</article>

		<ol class="comments">
			{#each REPLIES as r (r.user)}
				<li class:on={t >= r.at}>
					<header class="meta">
						<span class="avatar small" aria-hidden="true"></span>
						<span class="user">{r.user}</span>
						<span class="flair">{r.flair}</span>
					</header>
					<p>{r.text}</p>
					<footer class="actions">{@render votes(count(r.votes, r.at), t >= r.at + 0.6)}</footer>
				</li>
			{/each}
		</ol>
	</div>
	<figcaption>
		An illustrative thread. The words are real public posts by the retailer's staff on Reddit,
		2025–26, quoted as written; the thread, usernames and votes are made up.
	</figcaption>
</figure>

<style>
	.thread {
		margin: 1.5rem 0 0;
	}

	.frame {
		padding: 1.125rem 1.25rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	.meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.avatar {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--surface-2);
		border: 1px solid var(--border-strong);
		flex: none;
	}

	.avatar.small {
		width: 1.25rem;
		height: 1.25rem;
	}

	.user {
		color: var(--text);
		font-weight: 500;
	}

	.flair {
		padding: 0.0625rem 0.5rem;
		border-radius: 999px;
		background: var(--surface-2);
		font-size: 0.75rem;
	}

	.title {
		margin: 0.5rem 0 0.625rem;
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.35;
		color: var(--text);
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.8125rem;
		color: var(--text-muted);
	}

	.votes {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0.125rem 0.375rem;
		border-radius: 999px;
		background: var(--surface);
		font-variant-numeric: tabular-nums;
	}

	.votes svg {
		width: 0.875rem;
		height: 0.875rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linejoin: round;
	}

	.votes .down {
		rotate: 180deg;
	}

	.votes.lit svg:first-child {
		fill: var(--danger);
		stroke: var(--danger);
	}

	.votes .n {
		min-width: 1.75em;
		text-align: center;
		color: var(--text);
	}

	.comments {
		list-style: none;
		margin: 0.875rem 0 0;
		padding: 0 0 0 0.75rem;
		border-left: 2px solid var(--border);
	}

	/* Every comment keeps its space from the start, so the page never jumps
	   while they arrive. */
	.comments li {
		padding-bottom: 0.875rem;
		opacity: 0;
		translate: 0 6px;
		transition:
			opacity 350ms ease,
			translate 350ms ease;
	}

	.comments li.on {
		opacity: 1;
		translate: 0;
	}

	.comments p {
		margin: 0.375rem 0 0.375rem 1.75rem;
		font-size: 0.9375rem;
		line-height: 1.45;
		color: var(--text);
	}

	.comments .actions {
		margin-left: 1.75rem;
	}

	figcaption {
		margin-top: 0.625rem;
		color: var(--text-muted);
		font-size: 0.8125rem;
		line-height: 1.45;
	}

	@media (prefers-reduced-motion: reduce) {
		.comments li {
			transition: none;
		}
	}
</style>
