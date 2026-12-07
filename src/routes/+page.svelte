<script lang="ts">
	import CaseFull from '#lib/components/CaseFull.svelte';
	import Composer from '#lib/components/Composer.svelte';
	import FollowUps from '#lib/components/FollowUps.svelte';
	import MessageItem from '#lib/components/MessageItem.svelte';
	import PromptList from '#lib/components/PromptList.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import { chat } from '#lib/chat.svelte.js';
	import { PROFILE } from '#lib/content.js';

	const RAIL_KEY = 'dzakypt:rail';

	let drawer = $state(false);
	let collapsed = $state(false);
	let scroller = $state<HTMLDivElement | null>(null);

	$effect(() => {
		chat.restore();
		try {
			collapsed = localStorage.getItem(RAIL_KEY) === 'collapsed';
		} catch {
			/* storage blocked — default to expanded */
		}
	});

	function toggleRail() {
		collapsed = !collapsed;
		try {
			localStorage.setItem(RAIL_KEY, collapsed ? 'collapsed' : 'open');
		} catch {
			/* storage blocked — the choice just won't persist */
		}
	}

	// Put the top of the new exchange at the top of the viewport and leave it
	// there, rather than chasing the bottom — a reply longer than one screen
	// would otherwise scroll itself out from under the reader as it streams.
	//
	// Driven by the store's `asked` counter rather than by the message list: a
	// question can come from the composer, the home suggestions or the panel's
	// topic menu, and the list itself changes on every token of the reply. The
	// counter moves once, when someone actually asks something.
	let seen = 0;

	/** Where each conversation was left, so reopening one returns to it. */
	const parked = new Map<string, number>();
	let reopened = 0;

	/** How far the newest exchange is short of filling the viewport, in px. */
	let tail = $state(0);

	/* Space under the last exchange only exists so the newest question can reach
	   the top of the screen. A fixed spacer overshoots the moment a reply is
	   taller than that, and the overshoot is scrollable blank page — so measure
	   it instead. Because it shrinks at exactly the rate the reply grows, the
	   scrollable height stays put while a reply streams, and so does the pin. */
	const PIN = 16; // the offset the scroll effect below leaves above the turn

	function measureTail() {
		if (!scroller) return;
		const log = scroller.querySelector<HTMLElement>('.log');
		const asked = scroller.querySelectorAll<HTMLElement>('[data-role="user"]');
		const first = asked[asked.length - 1];
		// The last element rather than the last turn: the follow-up chips sit
		// below the newest reply and are part of what has to fit on screen. The
		// spacer is a pseudo-element, so it is not in the running here.
		const last = log?.lastElementChild as HTMLElement | undefined;
		if (!log || !first || !last) {
			tail = 0;
			return;
		}

		// The spacer is a flex item, so the log's row gap sits above it and its
		// padding below — both read off the element rather than hard-coded, or
		// the exchange lands a gap's worth too high when it is pinned.
		const style = getComputedStyle(log);
		const below = (parseFloat(style.rowGap) || 0) + (parseFloat(style.paddingBottom) || 0);
		const exchange = last.getBoundingClientRect().bottom - first.getBoundingClientRect().top;
		tail = Math.max(0, scroller.clientHeight - exchange - below - PIN);
	}

	$effect(() => {
		// Re-measure whenever the transcript changes shape, streaming included.
		const last = chat.messages[chat.messages.length - 1];
		void chat.messages.length;
		void last?.content;
		void last?.reasoning;
		void last?.steps?.length;
		void last?.done;
		requestAnimationFrame(measureTail);
	});

	$effect(() => {
		const on = () => measureTail();
		window.addEventListener('resize', on);
		return () => window.removeEventListener('resize', on);
	});

	/* Remember where each conversation was left. Written on every scroll rather
	   than when one closes, because nothing tells us it is closing until the
	   next one is already open and the old offset is gone. */
	$effect(() => {
		const el = scroller;
		if (!el) return;
		const on = () => {
			if (chat.activeId) parked.set(chat.activeId, el.scrollTop);
		};
		el.addEventListener('scroll', on, { passive: true });
		return () => el.removeEventListener('scroll', on);
	});

	/* Opening an old conversation is not a new exchange, so it does not pin
	   anything to the top — it goes back to where that conversation was left,
	   or to the end of it the first time it is opened in this session. */
	$effect(() => {
		const turn = chat.opened;
		if (!scroller || turn === reopened) return;
		reopened = turn;
		// Not a question, so the pin below should not fire for this one either.
		seen = chat.asked;

		const id = chat.activeId;
		const frame = requestAnimationFrame(() => {
			if (!scroller) return;
			measureTail();
			requestAnimationFrame(() => {
				if (!scroller) return;
				const back = id ? parked.get(id) : undefined;
				scroller.scrollTo({ top: back ?? scroller.scrollHeight, behavior: 'auto' });
			});
		});

		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		const turn = chat.asked;
		if (!scroller || turn === seen) return;
		seen = turn;

		// Measure first, scroll second. The room to pull a new exchange up the
		// screen is the spacer under it, and until that has been sized the
		// scroller has nothing to scroll into — the request gets clamped to the
		// old bottom and the answer stays below the fold. One frame between the
		// two lets the new height reach layout.
		measureTail();

		const frame = requestAnimationFrame(() => {
			if (!scroller) return;
			const turns = scroller.querySelectorAll<HTMLElement>('[data-role="user"]');
			const target = turns[turns.length - 1];
			if (!target) return;

			const top =
				target.getBoundingClientRect().top -
				scroller.getBoundingClientRect().top +
				scroller.scrollTop;

			const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			scroller.scrollTo({ top: top - PIN, behavior: reduce ? 'auto' : 'smooth' });
		});

		return () => cancelAnimationFrame(frame);
	});
</script>

<svelte:head>
	<title>DzakyPT</title>
</svelte:head>

<a class="skip-link" href="#composer-input">Skip to the message box</a>

<div class="shell">
	<Sidebar open={drawer} {collapsed} onclose={() => (drawer = false)} oncollapse={toggleRail} />

	<div class="pane">
		<header class="topbar">
			<button
				type="button"
				class="icon-btn menu"
				aria-expanded={drawer}
				aria-controls="chat-rail"
				onclick={() => (drawer = true)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M4 7h16M4 12h16M4 17h16" />
				</svg>
				<span class="sr-only">Open chats menu</span>
			</button>

			{#if collapsed}
				<button
					type="button"
					class="icon-btn expand"
					aria-expanded="false"
					aria-controls="chat-rail"
					onclick={toggleRail}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
						<path d="M10 4.5v15" />
					</svg>
					<span class="sr-only">Expand sidebar</span>
				</button>
			{/if}

			<!-- The panel names the open chat and highlights it in the list, so with
			     the panel out the title here is the same words twice, two inches
			     apart. It stays in the document either way — it is the page's only
			     h1, and heading navigation needs it. -->
			<h1 class:quiet={!collapsed}>{chat.active?.title ?? 'New chat'}</h1>
		</header>

		<main class="stage" class:blank={chat.isEmpty}>
			<div class="scroll" bind:this={scroller}>
				<div class="column">
					{#if chat.isEmpty}
						<section class="welcome" aria-labelledby="welcome-heading">
							<h2 id="welcome-heading">{PROFILE.greeting}</h2>
						</section>
					{:else}
						<!--
							aria-live is off on purpose: a streaming transcript would make screen
							readers re-announce on every token. The status region below announces
							each reply once, when it is complete.
						-->
						<div
							class="log"
							role="log"
							aria-label="Conversation"
							aria-live="off"
							style="--tail: {tail}px"
						>
							{#each chat.messages as message, i (message.id)}
								<MessageItem {message} />
							{/each}

							<FollowUps />
						</div>
					{/if}
				</div>
			</div>

			<div class="dock">
				<div class="column">
					<Composer />

					<!-- Wrapped so the narrow layout can put it above the composer.
					     Svelte's scoped CSS cannot reach into a child component, and
					     `order` has to be set on the sibling that moves. -->
					{#if chat.isEmpty}
						<div class="suggest">
							<PromptList />
						</div>
					{/if}
				</div>
			</div>
		</main>
	</div>
</div>

<CaseFull />

<p class="sr-only" role="status">
	{chat.activity || chat.announcement}
</p>

<style>
	/* `position: relative` is load-bearing. Every `.sr-only` element is
	   `position: absolute`, and none of their parents are positioned — so
	   without this their containing block is the page itself, `overflow: hidden`
	   below cannot clip them, and each one deep in a long transcript stretches
	   the document to its own offset. That is a window scrollbar next to the
	   real one, scrolling the whole app off the top into blank space. */
	.shell {
		position: relative;
		display: flex;
		overflow: hidden;
		/* dvh so mobile browser chrome doesn't crop the composer */
		height: 100dvh;
	}

	.pane {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}

	.topbar {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		flex: none;
		min-height: 3.5rem;
		padding-inline: 0.75rem;
	}

	.menu {
		display: none;
	}

	/* The rail owns the collapse control while it is open; this one brings it
	   back, so it only exists on wide screens. */
	@media (max-width: 52rem) {
		.expand {
			display: none;
		}
	}

	/* Only above the drawer breakpoint: narrower than that the panel is a drawer
	   and usually shut, so the topbar is the only thing naming the chat. */
	@media (min-width: 52.0625rem) {
		h1.quiet {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			margin: -1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
			border: 0;
		}
	}

	h1 {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.stage {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
	}

	/* Empty state: greeting and composer sit together in the middle, the way
	   Claude, ChatGPT and Grok all open — but nudged above the true centre.
	   Optical centre sits higher than geometric centre, and the prompt list
	   hanging below the composer weights the group downward. */
	.stage.blank {
		justify-content: center;
		padding-bottom: 6vh;
	}

	.scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding-block: 1rem 0;
	}

	.stage.blank .scroll {
		flex: 0 1 auto;
		overflow: visible;
	}

	.column {
		width: 100%;
		max-width: var(--measure);
		margin-inline: auto;
		padding-inline: 1rem;
	}

	.log {
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
		padding-bottom: 1.5rem;
	}

	/* Lets the newest exchange scroll to the top even when the reply is short.
	   Measured in the script above and zero once the reply fills the screen on
	   its own, so there is never blank page below the last answer. */
	.log::after {
		content: '';
		display: block;
		min-height: var(--tail, 0px);
	}

	.welcome {
		padding-bottom: 1.5rem;
	}

	/* The one piece of real display type in the app, so it gets the serif.

	   Left, not centred, and large enough to wrap. Centring only paid off while
	   the line was short enough to break cleanly after "Kmart." — at this size
	   it is two lines whatever happens, and two centred ragged lines read as a
	   pull quote rather than as someone talking to you. Left-aligned, the break
	   lands wherever it lands and the paragraph still starts on the same edge as
	   the composer's text below it.

	   Tracking is left alone; Ovo is drawn with its own spacing and the -0.02em
	   that suited the old sans pinches it. `pretty` keeps the last line off an
	   orphan; `balance` was actively worse, evening the lines by breaking the
	   compound noun. */
	.welcome h2 {
		max-width: 46rem;
		margin-block: 0;
		/* Starts on the same vertical as the composer's placeholder: the field
		   insets its text by its own corner radius, so the greeting does too,
		   plus the field's 1px border. The same inset on the right — the edge is
		   ragged, so it is not a line anyone can see, but it keeps the block
		   centred inside the composer's width instead of sitting off to one
		   side, and it shortens the measure, which a 44px serif wants anyway. */
		padding-inline: calc(var(--radius-composer) + 1px);
		font-family: var(--font-display);
		font-size: clamp(1.5rem, 1rem + 1.9vw, 2.25rem);
		font-weight: 400;
		line-height: 1.2;
		text-wrap: pretty;
	}

	/* The composer needs room under it to stop reading as stuck to the bottom
	   edge — nothing follows it, so that gap is the whole margin. `max` keeps it
	   clear of the home indicator on phones, where the inset is larger. */
	.dock {
		flex: none;
		padding-block: 0.5rem 1.5rem;
		padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
	}

	@media (max-width: 52rem) {
		.menu {
			display: inline-grid;
		}

		/* On a phone the composer belongs on the floor. Optically centring the
		   group works when there is screen to spare; on a handset the thumb is
		   at the bottom edge and the keyboard comes up from there, so the
		   greeting sits directly above a docked composer instead. */
		.stage.blank {
			justify-content: flex-end;
			padding-bottom: 0;
		}

		/* flex-end inside the scroller keeps the greeting resting on the
		   composer rather than pinned to the top of the empty space, and the
		   scroller takes its overflow back in case the greeting outgrows it. */
		.stage.blank .scroll {
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			flex: 1;
			overflow-y: auto;
		}

		/* Tighter than the desktop 1.5rem — the composer should read as docked —
		   but still off the floor. The side inset stays: a pill touching both
		   edges reads as broken, not as full-bleed. */
		.dock {
			padding-bottom: max(1rem, env(safe-area-inset-bottom));
		}

		/* The suggestions move above the composer. Below it they sit between the
		   field and the bottom of the screen, which is exactly where the keyboard
		   opens — on a short screen they are either covered or they push the
		   composer up off the thumb. Above it they stay put and the composer keeps
		   the floor. */
		.dock .column {
			display: flex;
			flex-direction: column;
		}

		.suggest {
			order: -1;
		}

		/* The list's own top margin is spacing for sitting under the composer. */
		.suggest :global(.prompts) {
			margin: 0 0 0.5rem;
		}
	}
</style>
