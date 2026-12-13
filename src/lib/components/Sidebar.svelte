<script lang="ts">
	import Signet from './Signet.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import { chat } from '#lib/chat.svelte.js';
	import { CASE_STUDIES, PANEL_LINKS, caseStudyPrompt } from '#lib/content.js';
	import { trapfocus } from '#lib/trapfocus.js';

	/** An outline icon for each topic, drawn on a 24px grid like the header's. */
	const ICONS: Record<string, string[]> = {
		'Case studies': ['M12 3.5 3.5 8l8.5 4.5L20.5 8z', 'm3.5 12 8.5 4.5 8.5-4.5', 'm3.5 16 8.5 4.5 8.5-4.5'],
		Resume: [
			'M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z',
			'M14 3.5V8h4.5',
			'M9 12.5h6M9 16h4'
		],
		Contact: [
			'M5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z',
			'm4 7.5 8 5.5 8-5.5'
		],
		'Book a call': [
			'M5.5 5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
			'M3.5 10h17M8 3v4M16 3v4'
		],
		About: ['M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5']
	};

	let {
		open = false,
		collapsed = false,
		onclose,
		oncollapse
	}: {
		/** Drawer open — narrow screens only. */
		open?: boolean;
		/** Pushed off-canvas on wide screens. */
		collapsed?: boolean;
		onclose: () => void;
		oncollapse: () => void;
	} = $props();

	// The rail is a modal drawer only on narrow screens; on desktop it is just
	// a column, so the focus trap must not engage there.
	let narrow = $state(false);

	$effect(() => {
		const mq = window.matchMedia('(max-width: 52rem)');
		const sync = () => (narrow = mq.matches);
		sync();
		mq.addEventListener('change', sync);
		return () => mq.removeEventListener('change', sync);
	});

	const modal = $derived(narrow && open);

	/** The studies under Case studies. Open on every visit; folding them is
	 *  for this visit only. */
	let studiesOpen = $state(true);

	function pick(id: string) {
		chat.open(id);
		if (narrow) onclose();
	}

	function start() {
		chat.newChat();
		if (narrow) onclose();
	}

	/* A topic lands in the conversation you are already in rather than starting
	   a fresh one — it is a question, and asking it mid-thread is the point. */
	function ask(prompt: string) {
		chat.send(prompt);
		if (narrow) onclose();
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && modal) onclose();
	}}
/>

{#if modal}
	<!-- Click-away layer. Keyboard users close with Escape or the Close button. -->
	<div class="scrim" onclick={onclose} role="presentation" aria-hidden="true" data-testid="scrim"
	></div>
{/if}

<nav
	id="chat-rail"
	class="rail"
	class:open
	class:collapsed
	class:modal
	aria-label="Chats"
	aria-modal={modal ? 'true' : undefined}
	role={modal ? 'dialog' : undefined}
	use:trapfocus={modal}
	inert={narrow ? !open : collapsed}
>
	<div class="head">
		<!-- The wordmark is the primary way to start over, so it is a real button
		     and says so: a logo that silently resets your place is a trap. -->
		<button type="button" class="brand" onclick={start}>
			<Signet class="signet" />DzakyPT<span class="sr-only"> — start a new chat</span>
		</button>

		<div class="actions">
			<button type="button" class="icon-btn" onclick={start}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path
						d="M19 13.5V18a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18V7a1.5 1.5 0 0 1 1.5-1.5H11"
					/>
					<path d="M17.1 4.4a1.9 1.9 0 0 1 2.7 2.7l-7 7-3.4.7.7-3.4z" />
				</svg>
				<span class="sr-only">New chat</span>
			</button>

			{#if narrow}
				<button type="button" class="icon-btn" onclick={onclose}>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path d="m6 6 12 12M18 6 6 18" />
					</svg>
					<span class="sr-only">Close chats menu</span>
				</button>
			{:else}
				<button
					type="button"
					class="icon-btn"
					aria-expanded={!collapsed}
					aria-controls="chat-rail"
					onclick={oncollapse}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
						<path d="M10 4.5v15" />
					</svg>
					<span class="sr-only">Collapse sidebar</span>
				</button>
			{/if}
		</div>
	</div>

	<hr class="rule" />

	<!-- Styled as the chat rows below are, because they behave the same way: a
	     row you click to put something in the transcript. -->
	<ul class="topics" aria-label="Topics">
		{#each PANEL_LINKS as link (link.label)}
			{@const group = link.label === 'Case studies'}
			<li class:group>
				<div class="row">
					<button type="button" class="item" onclick={() => ask(link.prompt)}>
						{#if ICONS[link.label]}
							<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
								{#each ICONS[link.label] as d (d)}<path {d} />{/each}
							</svg>
						{/if}
						{link.label}
					</button>
					{#if group}
						<!-- Folds the list below; the label beside it still asks. -->
						<button
							type="button"
							class="fold"
							aria-expanded={studiesOpen}
							aria-controls="studies"
							onclick={() => (studiesOpen = !studiesOpen)}
						>
							<svg class:shut={!studiesOpen} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
								<path d="m7 10 5 5 5-5" />
							</svg>
							<span class="sr-only">{studiesOpen ? 'Hide' : 'Show'} each case study</span>
						</button>
					{/if}
				</div>
				{#if group && studiesOpen}
					<!-- Each study by name, one tap from anywhere. Sends what a row in
					     the case-study index sends, so it opens the same answer. -->
					<ul class="children" id="studies" aria-label="Case studies">
						{#each CASE_STUDIES as study, i (study.slug)}
							<li>
								<button type="button" class="item child" onclick={() => ask(caseStudyPrompt(study))}>
									<!-- Numbered in the order of the case-study index. -->
									<span class="nth" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
									<span class="name">{study.name}</span>
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>

	<hr class="rule" />

	<!-- Outside the scrolling list, so it stays put as the chats scroll. -->
	<h2 class="label" id="recent-chats">Recent chats</h2>

	<div class="list">
		{#if chat.conversations.length > 0}
			<ul aria-labelledby="recent-chats">
				{#each chat.conversations as conversation (conversation.id)}
					{@const current = conversation.id === chat.activeId}
					<li class:current>
						<button
							type="button"
							class="item"
							aria-current={current ? 'true' : undefined}
							onclick={() => pick(conversation.id)}
						>
							{conversation.title}
						</button>
						<button type="button" class="del" onclick={() => chat.remove(conversation.id)}>
							<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
								<path d="M5 7h14M10 7V5h4v2M8 7l.8 12h6.4L16 7" />
							</svg>
							<span class="sr-only">Delete {conversation.title}</span>
						</button>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="blank">Your chats will appear here.</p>
		{/if}
	</div>

	<!-- Bottom right of the panel, which puts it on screen exactly when the
	     panel is: collapsed or closed, there is nothing left to find. -->
	<div class="foot">
		<small class="copy">© {new Date().getFullYear()} Dzaky Rosihan</small>
		<ThemeToggle />
	</div>
</nav>

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: rgb(0 0 0 / 0.45);
	}

	/* A floating panel rather than a wall: inset on every side, with its own
	   border and shadow, so the page reads as continuing underneath it. The
	   flex row stretches it vertically, which is why there is no height here —
	   `height: 100%` would ignore the margins and overflow by their total. */
	.rail {
		display: flex;
		flex-direction: column;
		flex: none;
		width: var(--rail-w);
		margin: var(--rail-gap) 0 var(--rail-gap) var(--rail-gap);
		background: var(--rail);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
	}

	/* 1rem on the left is where the chat titles start — the list's 0.5rem plus
	   each item's 0.5rem — so the wordmark and the names below it share an edge
	   rather than missing it by a few pixels. The right inset is smaller because
	   the icon buttons carry their own. */
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.875rem 0.5rem 0.875rem 1rem;
		min-height: 4rem;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 0.125rem;
	}

	/* Full bleed: the panel's own rounded edge is the frame, and insetting the
	   rule as well would draw a second, narrower one inside it. */
	.rule {
		margin: 0 0 0.5rem;
		border: 0;
		border-top: 1px solid var(--border);
	}

	/* A wordmark rather than a label, so it takes the display serif too. */
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		padding: 0.25rem 0;
		background: none;
		border: 0;
		border-radius: var(--radius);
		color: inherit;
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 400;
		line-height: 1.4;
		cursor: pointer;
		transition: opacity 120ms ease;
	}

	.brand :global(.signet) {
		flex: none;
		width: 0.875rem;
		height: 0.875rem;
	}

	.brand:hover {
		opacity: 0.65;
	}

	/* Fixed height, unlike the chat list below it: the topics are a short,
	   known set and should never be the thing that scrolls. Everything the
	   panel has to give away goes to the history. */
	.topics {
		flex: none;
		padding: 0 0.5rem 0.5rem;
	}

	.topics .item {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		width: 100%;
	}

	/* Indented to the parent's label, on a hairline dropped from its icon's
	   centre: the list's inset plus the row's, plus half the 1.125rem icon. */
	/* The parent row holds its children below it, so the highlight moves to
	   the row's own button; otherwise hovering a study would light up all six. */
	li.group {
		display: block;
	}

	li.group:hover,
	li.group:focus-within {
		background: none;
	}

	.row {
		display: flex;
		align-items: center;
		width: 100%;
		border-radius: var(--radius);
	}

	li.group .row:hover,
	li.group .row:focus-within {
		background: var(--surface);
	}

	.fold {
		display: grid;
		place-items: center;
		flex: none;
		width: 2rem;
		height: 2.25rem;
		margin-right: 0.125rem;
		padding: 0;
		background: none;
		border: 0;
		border-radius: var(--radius);
		color: var(--text-muted);
		cursor: pointer;
	}

	.fold:hover {
		color: var(--text);
		background: var(--surface-2);
	}

	.fold svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform 160ms ease;
	}

	/* Folded, the arrow points at the label rather than down at a list. */
	.fold svg.shut {
		transform: rotate(-90deg);
	}

	@media (prefers-reduced-motion: reduce) {
		.fold svg {
			transition: none;
		}
	}

	.children {
		position: relative;
		margin: 0 0 0.25rem;
	}

	/* Inset past the hairline, so a study's highlight starts after it. */
	.children li {
		margin-left: 1.75rem;
	}

	.children::before {
		content: '';
		position: absolute;
		inset: 0.25rem auto 0.25rem calc(0.5rem + 0.5625rem);
		border-left: 1px solid var(--border);
	}

	/* A step down from the rows above, so they read as their children. */
	.topics .child {
		display: block;
		min-height: 1.75rem;
		color: var(--text-muted);
		font-size: 0.8125rem;
	}

	/* No bubble on these: the name underlines instead, lighter than the rows
	   above, as a link in a list would. */
	.children li:hover,
	.children li:focus-within {
		background: none;
	}

	.topics .child:hover,
	.topics .child:focus-visible {
		color: var(--text);
	}

	.topics .child:hover .name,
	.topics .child:focus-visible .name {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
		text-underline-offset: 0.2em;
	}

	/* In the code font: every digit the same width, so the names line up. */
	.nth {
		margin-right: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		opacity: 0.7;
	}

	.glyph {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
		color: var(--text-muted);
	}

	/* Lines up with the chat titles: the list's inset plus the row's. */
	.label {
		flex: none;
		margin: 0;
		padding: 0.25rem 1rem 0.375rem;
		color: var(--text-muted);
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1rem;
	}

	.list {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		/* Bottom padding keeps the last chat off the panel's rounded corner. */
		padding: 0 0.5rem 0.5rem;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		border-radius: var(--radius);
	}

	li:hover,
	li:focus-within {
		background: var(--surface);
	}

	li.current {
		background: var(--surface-2);
	}

	.item {
		flex: 1;
		min-width: 0;
		min-height: 2.25rem;
		padding: 0 0.5rem;
		background: none;
		border: 0;
		border-radius: var(--radius);
		font-size: 0.875rem;
		text-align: left;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		cursor: pointer;
	}

	.del {
		display: grid;
		place-items: center;
		flex: none;
		width: 2rem;
		height: 2.25rem;
		margin-right: 0.125rem;
		background: none;
		border: 0;
		border-radius: var(--radius);
		color: var(--text-muted);
		cursor: pointer;
		opacity: 0;
	}

	/* Never hidden from the keyboard, and always shown where hover doesn't exist. */
	li:hover .del,
	.del:focus-visible {
		opacity: 1;
	}

	@media (hover: none) {
		.del {
			opacity: 1;
		}
	}

	.del:hover {
		color: var(--text);
		background: var(--surface-2);
	}

	.del svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.blank {
		margin: 0.5rem;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	/* No rule above it: the panel already has an edge of its own, and a second
	   line inside it for one icon is more chrome than the icon is worth. */
	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex: none;
		padding: 0.25rem 0.5rem 0.5rem;
		padding-bottom: max(0.5rem, env(safe-area-inset-bottom));
	}

	/* Lined up with the chat titles above it. */
	.copy {
		padding-left: 0.5rem;
		font-size: 0.75rem;
		color: var(--text-muted);
		white-space: nowrap;
	}

	/* Slide the whole column out of the flex row, so its contents keep their
	   width instead of squashing while it animates. */
	@media (min-width: 52.0625rem) {
		.rail {
			transition:
				margin-left 180ms ease,
				box-shadow 180ms ease;
		}

		/* Exactly its own width. This margin replaces the gap rather than adding
		   to it, so the panel's outer width in the flex row comes to zero: its
		   right edge lands on x=0 and the pane still starts there. Pull any
		   further and the whole pane is dragged off-screen with it. The shadow
		   has to go instead — 24px of blur would smear back into view on its
		   own, with nothing visible casting it. */
		.rail.collapsed {
			margin-left: calc(-1 * var(--rail-w));
			box-shadow: none;
		}
	}

	/* Off-canvas drawer on narrow screens. */
	@media (max-width: 52rem) {
		.rail {
			position: fixed;
			inset: var(--rail-gap) auto var(--rail-gap) 0;
			z-index: 50;
			width: min(18rem, 86vw);
			margin: 0 0 0 var(--rail-gap);
			/* 110%, not 100%: the extra clears the gap and the shadow's blur. */
			transform: translateX(-110%);
			transition:
				transform 180ms ease,
				box-shadow 180ms ease;
			box-shadow: none;
		}

		/* The shadow only exists while the drawer is on screen. Left on the base
		   rule it still blurs 24px past the panel's right edge, which is inside
		   the viewport even when the panel itself is translated out of it — a
		   dark smear down the left of the page with nothing casting it. */
		.rail.open {
			transform: translateX(0);
			box-shadow: var(--shadow);
		}
	}
</style>
