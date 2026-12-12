<script lang="ts">
	import Composer from '#lib/components/Composer.svelte';
	import FollowUps from '#lib/components/FollowUps.svelte';
	import MessageItem from '#lib/components/MessageItem.svelte';
	import HeroStack from '#lib/components/HeroStack.svelte';
	import { PROFILE } from '#lib/content.js';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import { chat } from '#lib/chat.svelte.js';
	import { reading } from '#lib/reading.svelte.js';
	import { fade } from 'svelte/transition';

	const RAIL_KEY = 'dzakypt:rail';

	/* Reading mode belongs to the chat it was opened in: moving to another
	   chat, or a new one, brings the app back. */
	$effect(() => {
		void chat.activeId;
		reading.exit();
	});

	/* How far through the study the reader is, for the line across the top in
	   reading mode. Only the study is on the page then, so the scroller's own
	   progress is the study's. */
	let progress = $state(0);
	$effect(() => {
		const el = scroller;
		if (!el || !reading.on) return;
		const on = () => {
			const room = el.scrollHeight - el.clientHeight;
			progress = room > 0 ? Math.min(1, el.scrollTop / room) : 1;
		};
		on();
		el.addEventListener('scroll', on, { passive: true });
		return () => el.removeEventListener('scroll', on);
	});

	let drawer = $state(false);
	let collapsed = $state(false);
	let scroller = $state<HTMLDivElement | null>(null);
	let topbar = $state<HTMLElement | null>(null);
	let dock = $state<HTMLDivElement | null>(null);

	/* Once a conversation is going, the transcript runs the full height of the
	   pane and the top bar and composer float over it, each fading into the
	   page. Their heights pad the scroller so the first and last lines can
	   still scroll clear of them. The composer grows as you type, so both are
	   watched rather than read once. */
	let topH = $state(0);
	let dockH = $state(0);

	$effect(() => {
		if (!topbar || !dock) return;
		const t = topbar;
		const d = dock;
		const ro = new ResizeObserver(() => {
			topH = t.offsetHeight;
			dockH = d.offsetHeight;
			measureTail();
		});
		ro.observe(t);
		ro.observe(d);
		return () => ro.disconnect();
	});

	/* The jump-to-latest button. Shows once the end of the conversation is more
	   than a short scroll away, and goes when it is back in reach. Checked on
	   scroll and whenever the transcript changes shape, since a streaming reply
	   pushes the end away without anyone scrolling. */
	let away = $state(false);
	const JUMP_SHOW = 160;

	function checkBottom() {
		if (!scroller || chat.isEmpty) {
			away = false;
			return;
		}
		const left = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
		away = left > JUMP_SHOW;
	}

	$effect(() => {
		const el = scroller;
		if (!el) return;
		el.addEventListener('scroll', checkBottom, { passive: true });
		return () => el.removeEventListener('scroll', checkBottom);
	});

	function jumpToLatest() {
		if (!scroller) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		scroller.scrollTo({ top: scroller.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
	}

	/** What the bars cover right now, read live so a resize mid-frame counts. */
	function covered() {
		return {
			top: chat.isEmpty ? 0 : (topbar?.offsetHeight ?? 0),
			bottom: chat.isEmpty ? 0 : (dock?.offsetHeight ?? 0)
		};
	}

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
		// The scroller now runs under both bars, so only the part between them
		// counts as screen, and the composer's height is already padding below.
		const { top, bottom } = covered();
		tail = Math.max(0, scroller.clientHeight - top - bottom - exchange - below - PIN);
	}

	$effect(() => {
		// Re-measure whenever the transcript changes shape, streaming included.
		const last = chat.messages[chat.messages.length - 1];
		void chat.messages.length;
		void last?.content;
		void last?.reasoning;
		void last?.steps?.length;
		void last?.done;
		requestAnimationFrame(() => {
			measureTail();
			requestAnimationFrame(checkBottom);
		});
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
			// Pinned under the top bar, not under the scroller's own edge, which is
			// now hidden behind it.
			scroller.scrollTo({ top: top - covered().top - PIN, behavior: reduce ? 'auto' : 'smooth' });
		});

		return () => cancelAnimationFrame(frame);
	});
</script>

<!-- The link preview for LinkedIn, Slack, iMessage and the rest. The image is
     static/og.png, a render of the home screen; absolute URLs, since the
     scrapers that read these don't resolve relative ones. -->
<svelte:head>
	<title>DzakyPT · Dzaky Rosihan, senior product designer</title>
	<link rel="canonical" href="https://dzakypt.com/" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="DzakyPT" />
	<meta property="og:url" content="https://dzakypt.com/" />
	<meta property="og:title" content="Dzaky Rosihan, senior product designer" />
	<meta
		property="og:description"
		content="Ask DzakyPT about his AI, voice and enterprise work, his process, or how to hire him."
	/>
	<meta property="og:image" content="https://dzakypt.com/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="DzakyPT: “Dzaky is a senior product designer”, above a chat box asking about the Kmart voice assistant."
	/>
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip-link" href="#composer-input">Skip to the message box</a>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && reading.on) reading.exit();
	}}
/>

<div class="shell" class:reading={reading.on}>
	<Sidebar open={drawer} {collapsed} onclose={() => (drawer = false)} oncollapse={toggleRail} />

	<div
		class="pane"
		class:overlay={!chat.isEmpty}
		style="--top: {topH}px; --dock: {dockH}px"
	>
		<header class="topbar" bind:this={topbar}>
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
							<!-- The visible headline is on the card: "Dzaky has…". -->
							<h2 id="welcome-heading" class="sr-only">{PROFILE.greeting}</h2>
							<HeroStack />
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

			{#if reading.on}
				<div class="progress" style="--progress: {progress}" aria-hidden="true"></div>

				<!-- Always in reach while the bars are away, wherever the reader
				     has scrolled to. -->
				<button
					type="button"
					class="icon-btn leave"
					onclick={() => reading.exit()}
					transition:fade={{ duration: 150 }}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path d="m6 6 12 12M18 6 6 18" />
					</svg>
					<span class="sr-only">Exit full screen</span>
				</button>
			{/if}

			<div class="dock" bind:this={dock}>
				<div class="column">
					{#if away}
						<!-- Floats above the composer, centred on the column. -->
						<button
							type="button"
							class="jump"
							onclick={jumpToLatest}
							transition:fade={{ duration: 150 }}
						>
							<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
								<path d="M12 5v14m0 0-6-6m6 6 6-6" />
							</svg>
							<span class="sr-only">Jump to latest message</span>
						</button>
					{/if}

					<Composer />

					<!-- Once there are answers to doubt. -->
					{#if !chat.isEmpty}
						<p class="caveat">AI can make mistakes. Check anything important with Dzaky.</p>
					{/if}
				</div>
			</div>
		</main>
	</div>
</div>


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
		position: relative;
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}

	/* Reading mode (CaseArticle's expand button): the sidebar, top bar and
	   composer go, and the transcript has the screen. Display none, so the
	   bars measure zero and the scroller's padding for them goes too. */
	.shell.reading :global(#chat-rail),
	.shell.reading .topbar,
	.shell.reading .dock {
		display: none;
	}

	/* And only the study being read: every other turn goes, and so does the
	   rest of its own reply (the text before it, the actions after). */
	.shell.reading .log > :global(:not(:has([data-full]))),
	.shell.reading .log :global(.body > :not([data-full])) {
		display: none;
	}

	/* The room the chat keeps for pulling a new question up the screen has
	   nothing to do here; the study ends with its own space. */
	.shell.reading .log {
		padding-bottom: 0;
	}

	.shell.reading .log::after {
		display: none;
	}

	/* A hairline across the top that fills as the study is read. */
	.progress {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 3;
		height: 2px;
		background: var(--text);
		transform: scaleX(var(--progress));
		transform-origin: 0 50%;
		pointer-events: none;
	}

	.leave {
		position: absolute;
		top: 0.75rem;
		right: 0.75rem;
		z-index: 3;
		background: var(--bg);
		border-color: var(--border);
		color: var(--text);
	}

	/* Full height with a fade. In a conversation the top bar and the composer
	   leave the flow and float over the transcript, each with a gradient into
	   the page colour, so text scrolls away under them rather than being cut
	   off at a hard edge. Only the controls take clicks: the faded margins let
	   them through to the text and the scrollbar underneath. */
	.pane.overlay .topbar,
	.pane.overlay .dock {
		position: absolute;
		left: 0;
		right: 0;
		z-index: 2;
		pointer-events: none;
	}

	.pane.overlay .topbar {
		top: 0;
		padding-bottom: 1.25rem;
		background: linear-gradient(to bottom, var(--bg) calc(100% - 1.25rem), transparent);
	}

	.pane.overlay .dock {
		bottom: 0;
		padding-top: 3rem;
		background: linear-gradient(to bottom, transparent, var(--bg) 2.75rem);
	}

	.pane.overlay .topbar > *,
	.pane.overlay .dock .column {
		pointer-events: auto;
	}

	/* Sits just above the composer and outside the flow, so showing it never
	   moves the field. 36px drawn, with the hit area padded out to 44px. */
	.dock .column {
		position: relative;
	}

	/* The caveat takes over most of the space under the composer, rather than
	   pushing it further up the screen. */
	.dock:has(.caveat) {
		padding-bottom: max(0.625rem, env(safe-area-inset-bottom));
	}

	.caveat {
		margin: 0.5rem 0 0;
		font-size: 0.75rem;
		line-height: 1rem;
		text-align: center;
		color: var(--text-muted);
	}

	.jump {
		position: absolute;
		bottom: calc(100% + 0.75rem);
		left: 50%;
		translate: -50% 0;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: 50%;
		box-shadow: var(--shadow);
		color: var(--text);
		cursor: pointer;
		transition: background-color 120ms ease;
	}

	.jump::before {
		content: '';
		position: absolute;
		inset: -0.25rem;
	}

	.jump:hover {
		background: var(--surface);
	}

	.jump svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The bars' own heights, so the first line starts below the top bar and the
	   last can scroll up clear of the composer. scroll-padding does the same
	   for anything the browser scrolls into view, like a focused link. */
	.pane.overlay .scroll {
		padding-block: var(--top) var(--dock);
		scroll-padding-block: var(--top) var(--dock);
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

	/* Empty state: heading, hand of cards and composer sit together in the
	   middle, the way Claude, ChatGPT and Grok all open — but nudged above the
	   true centre, where the eye puts it. */
	.stage.blank {
		justify-content: safe center;
		padding-bottom: 6vh;
		/* Heading, hand of cards and composer can outgrow a short
		   laptop screen: then the whole group scrolls rather than squashing
		   the hand down onto the composer. `safe` keeps the top reachable. */
		overflow-y: auto;
	}

	/* A size container, so cards in an answer can measure the whole pane and
	   run wider than the text column (see .wide in MessageItem). */
	.scroll {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding-block: 1rem 0;
		container-type: inline-size;
	}

	.stage.blank .scroll {
		flex: none;
		overflow: visible;
	}

	.column {
		--gutter: 1rem;
		width: 100%;
		max-width: var(--measure);
		margin-inline: auto;
		padding-inline: var(--gutter);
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

	/* The card stack sits close over the composer: one group, not two. */
	.welcome {
		padding-bottom: 0.25rem;
	}

	/* The one piece of real display type in the app, so it gets the serif.

	   Centred over the composer. Short enough now to sit on one line, so it
	   can afford to be big.

	   Tracking is left alone; Ovo is drawn with its own spacing and the -0.02em
	   that suited the old sans pinches it. `pretty` keeps the last line off an
	   orphan; `balance` was actively worse, evening the lines by breaking the
	   compound noun. */
	.welcome :global(h2) {
		max-width: 46rem;
		margin: 0 auto;
		text-align: center;
		/* Starts on the same vertical as the composer's placeholder: the field
		   insets its text by its own corner radius, so the greeting does too,
		   plus the field's 1px border. The same inset on the right — the edge is
		   ragged, so it is not a line anyone can see, but it keeps the block
		   centred inside the composer's width instead of sitting off to one
		   side, and it shortens the measure, which a 44px serif wants anyway. */
		padding-inline: calc(var(--radius-composer) + 1px);
		font-family: var(--font-display);
		/* The whole line is a name and a title now, so it runs smaller than
		   the old two-word invitation to stay on one line on a laptop. */
		font-size: clamp(1.625rem, 1rem + 1.1vw, 2rem);
		font-weight: 400;
		line-height: 1.15;
		/* On a phone it takes two lines; balanced, they come out even. */
		text-wrap: balance;
	}

	/* The composer needs room under it to stop reading as stuck to the bottom
	   edge — nothing follows it, so that gap is the whole margin. `max` keeps it
	   clear of the home indicator on phones, where the inset is larger. */
	/* Above the page, so a card's shadow falls behind the composer rather than
	   across it. */
	.dock {
		position: relative;
		z-index: 1;
		flex: none;
		padding-block: 0.5rem 1.5rem;
		padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
	}

	@media (max-width: 52rem) {
		.menu {
			display: inline-grid;
		}

		/* On a phone the composer belongs on the floor, where the thumb is and
		   the keyboard comes up from. The greeting and its suggestions sit in the
		   middle of the space above it. */
		.stage.blank {
			justify-content: flex-end;
			padding-bottom: 0;
		}

		/* The scroller takes its overflow back in case the greeting outgrows it.
		   `safe` falls back to the top rather than clipping the first line. */
		.stage.blank .scroll {
			display: flex;
			flex-direction: column;
			justify-content: safe center;
			flex: 1;
			overflow-y: auto;
		}

		/* The menu icon lands 16px from the edge, the platform's own inset. */
		.topbar {
			padding-inline: 0.25rem;
		}

		/* 20px reading margin for the greeting and the transcript. */
		.column {
			--gutter: 1.25rem;
		}

		.welcome {
			padding-bottom: 0;
		}

		/* Full width of the column rather than the composer's inset: on a
		   phone this is the whole screen's headline. */
		.welcome :global(h2) {
			padding-inline: 0;
			font-size: 1.75rem;
		}


		/* Docked: a 12px gutter each side and 8px off the floor, or the home
		   indicator's inset where there is one. The composer's pill is slimmer
		   here, so its radius is recomputed to stay a true semicircle:
		   half of the 44px button plus 4px padding each side, plus the border. */
		.dock {
			--radius-composer: calc(1.625rem + 1px);
			padding-block: 0.5rem;
			padding-bottom: max(0.5rem, env(safe-area-inset-bottom));
		}

		.dock .column {
			padding-inline: 0.75rem;
		}
	}
</style>
