# DzakyPT

The portfolio of **Dzaky Rosihan**, product designer — as a chat. Visitors ask about
his background, case studies, toolkit or resume and get an answer.

SvelteKit 3 + Svelte 5 runes on Cloudflare Workers. **Front end only:** answers are
matched from a content file in the browser, with no model behind them yet.

## Running it

```sh
npm install
npm run dev          # vite dev server
npm run check        # svelte-check + tsc
npm run build        # production build via adapter-cloudflare
npm run preview:cf   # build, then serve it through wrangler
npm run deploy       # build, then wrangler deploy
```

## Editing the content

**`src/lib/content.ts` is the whole portfolio.** Everything DzakyPT says lives
there — bio, skills, resume, process, contact, and the case studies. Anything in
`[square brackets]` is a placeholder: replace it before publishing.

Case studies are data, not prose. Each entry in `CASE_STUDIES` gets three things for
free: a line in the overview answer, a short hand-off reply when someone asks for it
by name, and a full document card under that reply. Add or rename one and the matcher
follows — it keys off `name` and `keywords`, so a visitor typing a client name reaches
the right deep dive.

**Images.** Put files in `static/work/` and point at them:

```ts
cover: { src: '/work/aquinox-cover.png', alt: 'what the screen shows' },
shots: [{ src: '/work/aquinox-01.png', alt: '…', caption: 'optional' }]
```

Alt text is required, and it should describe what the screen shows — not say "image
of". While there is no cover, the card shows a dev-only reminder that never ships.

**Suggested questions.** `PROMPT_BATCHES` holds three batches of four. One is up
at a time and they cascade in and rotate every four seconds, which only works if
every batch is a complete menu on its own and all of them are the same length —
a batch of three shuffles the list up the screen mid-read. Narrow screens show the
first **three** of each batch and move the list above the composer, so order past
the third matters: whatever sits fourth is what a phone never sees, and it should
be the line another batch already covers. The rotation pauses
while a pointer or the keyboard is on the list and is off entirely under
`prefers-reduced-motion` (WCAG 2.2.2). Each line has to reach a topic, so check a
new one against `matchTopic()` before adding it.

`matchTopic()` scores a question against every topic's keywords and answers with the
highest. A case-study name counts triple, so "Aquinox case study" reaches the deep dive
rather than the generic projects list. No match falls back to a menu of what it covers.

Keywords are plain substrings, so keep them long enough not to fire by accident — a bare
`ember` matches "remember" and "November", and a bare `motion` steals every question
about motion design.

**The panel menu.** `PANEL_LINKS` is four standing entries — Case studies, Resume,
Contact, About — and they are quick prompts, not navigation: clicking one sends its
question into the current conversation, which then scrolls the new exchange to the top
of the transcript the same way a typed question does. The topbar's copy of the chat
title is hidden while the panel is out — the panel already names the open chat and
highlights it — but stays in the document, since it is the page's only `h1`. Keep the list short; it sits
above the recent chats and competes with them for the eye.

**Follow-ups.** Each topic carries up to two in `followUps`, offered under the reply
as plain rows in the same unassuming style as the home screen's. The store caps the
count and only ever reads them off the newest reply once it has landed — a row of
suggestions under a half-written answer invites interrupting it. Never point one back
at the topic it sits under, and run a new line through `matchTopic()` first: all 32 of
the current links resolve to a real topic, none of them to the fallback.

## Artefacts

Some answers are not prose. A case study is a document; a resume is a document with
its own shape, and paraphrasing either into a chat reply loses the thing people came
to scan. So a topic can carry an `artifact` instead, and the reply above it shrinks to
one line of hand-off.

```ts
export type Artifact =
	{ kind: 'about' } | { kind: 'case'; slug: string } | { kind: 'cases' } | { kind: 'resume' };
```

`Artifact.svelte` is the only place that maps a kind to a component. Adding one is a
component, a branch there, and a `kind` in `types.ts` — the store and the transcript
never learn about it. The artefact carries only enough to find its data, never the
data itself, so a conversation restored from storage shows whatever `content.ts` says
today rather than what it said when the question was asked.

**The index** (`cases`) answers "show me the case studies" with a card each — cover,
one-liner, dates — instead of a numbered list. Clicking one _asks its question_ rather
than opening a panel, so picking from the index and typing a study's name reach the
same place: a turn carrying that study's `case` artefact. The conversation stays the
record of what was looked at, and the card it produces can still be expanded full
screen from its own header. A study with no `cover` yet shows its initial, so the rows
keep their rhythm while the images are still being made.

**The resume** lives in `RESUME` as structured data, not as a paragraph, because
`ResumeSheet.svelte` lays it out the way a resume is laid out: dates in their own
column, roles in reverse order, sections ruled off. Add a role to the array and it
appears. Set `pdf` to a file in `static/` and a download button appears with it. Below
38rem the dates column is dropped rather than squeezed — an aligned edge nobody is
scanning is not worth three lines of wrapped role title.

**About** (`about`) hangs the things that are links rather than sentences off the
personal answer: `AboutPanels.svelte` renders a Spotify player and a tile per entry in
`PERSONAL.links`. The player is the one piece of third-party code on a site that
otherwise ships none — it is here because the point of the panel is that you can hear
the thing, and a play button that only loads a play button is a worse trade than it
sounds. It is `loading="lazy"`, so it stays off the wire until it is near the viewport,
and the plain link out sits beneath it for anyone who would rather open Spotify.

## Markdown

Replies go through `markdown.ts`, which parses a small subset — headings, bullet and
numbered lists, blockquotes, fenced and inline code, bold, italic, links — and returns
**data, not HTML**. `Markdown.svelte` renders that with ordinary Svelte elements, so
there is no `{@html}` anywhere and nothing to sanitise: once a model is writing the
answers instead of `content.ts`, markup injection is impossible rather than merely
filtered. Link hrefs are checked separately, since an `href` is not text — only
`http(s):`, `mailto:`, `/` and `#` survive, and anything else keeps its words and
loses its link.

It also has to read half a sentence, because that is what streaming hands it. An
unclosed fence runs to the end of the text. A construct that has been opened and not
yet closed is read as the thing it is about to be, so `**Senior Produc` renders bold
instead of flashing its asterisks at the reader one character at a time — but only
while text is still arriving. Once the reply has landed, an unmatched `**` is two
asterisks again, because by then it is what the writer meant rather than a half-typed
word. The caret is rendered inside the last block rather than after the list, or it
would drop to a line of its own under the sentence it belongs to.

Paragraph lines are joined with newlines rather than spaces and kept under `pre-wrap`,
so a single line break inside a paragraph still shows — the resume answer is a job
title with a line under it, not one run-on sentence.

## Layout

```
src/
  app.css                      design tokens, focus styles, the .phasing shimmer
  app.html                     pre-paint theme script (no flash on load)
  lib/
    content.ts                 ← all portfolio copy, case studies and the resume
    markdown.ts                a Markdown subset, parsed to data rather than HTML
    chat.svelte.ts             conversation store + the scripted agent run
    types.ts                   Message, Step, Phase, Conversation
    autoresize.ts              textarea grow-to-fit action
    trapfocus.ts               Tab containment for the mobile drawer
    docs.svelte.ts             which case study is expanded full screen
    components/
      CaseBody.svelte          the case-study document itself
      CaseCard.svelte          it, inline in the transcript
      Artifact.svelte          picks the panel for a reply that carries one
      CaseIndex.svelte         all of them as cards, each one a question
      ResumeSheet.svelte       the resume, laid out as a resume
      AboutPanels.svelte       the music player and the personal links
      CaseFull.svelte          it, full screen
      Sidebar.svelte           floating panel: new chat, the topic menu, recent chats
      Composer.svelte          single-row textarea, send / stop, dictation
      MessageItem.svelte       one turn, plus copy and a thumb up or down
      Markdown.svelte          renders the parsed blocks as real elements
      PromptList.svelte        the home screen's suggestions: three batches, rotating
      FollowUps.svelte         two questions to ask next, under the newest reply
      AgentTrail.svelte        the stepper: thinking plus each step, on one rail
      ThemeToggle.svelte       light / dark, persisted
  routes/+page.svelte          the shell
```

## Connecting a real model

Everything funnels through one method. In `src/lib/chat.svelte.ts`, `#run()` plays the
matched topic as a timeline, moving one message through four phases:

```
thinking  → streams into message.reasoning
working   → pushes Steps, each running → done
writing   → streams into message.content
done      → message.done = true
```

Replace `#run()` with a `fetch('/api/chat')` that reads a stream, and map the server's
events onto those same phases. Nothing in the components needs to change — and
`content.ts` becomes the context you feed the model instead of the script it replays.

Two things to keep if you rewrite that file:

- **Read objects back out of `$state` arrays after pushing them.** `$state` proxies what
  goes _into_ an array, so the object literal you pushed is not the reactive one.
  Mutating it silently never reaches the UI.
- **Announce once, on completion.** `announcement` is set only when a reply finishes.
  Streaming into an `aria-live` region makes screen readers re-announce every token.

A `+server.ts` route works out of the box — the adapter already builds a Worker, and
`wrangler.jsonc` has `nodejs_compat` on.

## Agent steps

While a reply is being produced the transcript shows a **stepper**: one vertical
rail, a glyph per node, steps streaming in as they happen. The thinking is the
first node on the same rail rather than a separate block above it. The presentation
follows Atlassian Rovo's:

- **The summary line is always visible; the payload is not.** A step with a `tool`
  renders as a disclosure. The label carries the progress, and the tool call sits
  behind a chevron.
- **Never open by default.** Rovo's agent-connector docs go as far as refusing
  `<details open>` outright. The collapsed state is the resting state.
- **The payload is the real call**, printed as `tool_name` and `input` — Rovo's own
  convention — rather than prose describing it.
- **A one-line teaser of what the node is doing** sits under the label while it runs,
  and goes once the node finishes — a done step keeps only its summary line.
- **The whole trail rolls up when the reply lands**, to a single
  "Thought for 2 seconds · 3 steps" that expands back to the full stepper.
- **The glyph says what kind of work it is** — searching, reading, writing, walking a
  graph — set per step with `icon`, not derived from state.
- **Labels are present participles**: "Pulling up the case studies", matching the
  "Searching for information" form Rovo's docs show.
- **Streaming the steps rather than showing a spinner.** Atlassian measured a 37%
  drop in _perceived_ latency from exactly this change.

Add a payload to any step in `content.ts`:

```ts
{ label: 'Opening the resume', tool: { name: 'read_document', input: { name: 'resume' } }, ms: 800 }
```

Steps without a `tool` stay plain rows with no chevron, so there is nothing to
expand into an empty box.

Two things Rovo does **not** document, which are my own calls: whether the thinking
text expands while it streams (here it does, then collapses — the phasing effect is
the point of it), and whether finished steps stay on screen (here they do).

## Case studies

Asking about one by name renders it as a document card in the transcript — full
column width, so images get **736px** rather than the 504px a side panel could spare
next to a readable chat column. The conversation stays the main thing; the card is
part of the record of what you asked.

The expand button in the card header opens the same document full screen at 64rem,
where prose stays pinned to a 44rem measure and only the figures take the extra
width. That one is a modal: Tab stays inside, Escape leaves, focus returns to the
card. `CaseBody.svelte` is the shared document; `CaseCard` and `CaseFull` are the two
frames around it.

**Agents for Retail Frontliners is written out in full**, from Dzaky's own case study —
the gap, the voice-first argument, the knowledge base built from scratch, and the three
testing moments that set the standard. Its four diagrams in `static/work/frontline-*.svg`
are schematic revisualisations, not screenshots: the engagement is commercially
sensitive, which the study says in its closing line.

**Motion to Dismiss and Aquinox are not finished.** Roles, dates, clients and every
number come from the resume, and the narrative around them stops where invention would
be dishonest — so each still carries a few `[bracketed]` questions: what was going
wrong, the hard call, what you'd do differently. Those are the paragraphs a reader
remembers, and the ones only Dzaky can write. Neither has images yet; the card shows a
dev-only reminder until a `cover` is set.

**Scrolling.** Sending a message puts the top of that exchange at the top of the
viewport and leaves it there, rather than chasing the bottom — a case study longer
than one screen would otherwise scroll itself out from under you as it streams.

That needs room under the last answer, and `+page.svelte` measures it rather than
reserving a fixed slab: the spacer is exactly how far the newest exchange falls short
of a screen, and zero once the reply fills one on its own. A fixed `30vh` overshoots
every long reply, and the overshoot is scrollable blank page. Because it shrinks at the
same rate the reply grows, the scrollable height holds steady while text streams in, so
the pinned top does not drift. The measurement has to happen _before_ the scroll: until
the spacer has been sized there is nothing below to scroll into, and the request gets
clamped to the old bottom with the new answer still under the fold.

Only a new question moves the view. Opening an old conversation returns it to wherever
it was left, or to the end of it the first time it is opened — both are driven by
counters on the store (`asked`, `opened`) rather than by the message list, which
changes on every token of a reply and would otherwise fire the pin mid-stream.

## Typography

Two families, both from Google Fonts in one request in `app.html`, with `display=swap`
so text paints in the fallback rather than waiting.

- **`--font` — Google Sans.** Everything the interface says: messages, case-study
  prose, labels, the composer. Google's own brand face, open source under the OFL
  since November 2025. Variable, so the whole 400–700 range is a single file.
- **`--font-display` — Ovo.** The greeting, the `DzakyPT` wordmark and the
  case-study titles. Nothing else.

**Ovo ships one 400 upright and no bold**, so every rule using `--font-display` sets
`font-weight: 400` explicitly — ask for 600 and the browser smears a synthetic bold
over the real drawing. Size carries the hierarchy instead. It is also latin-only and
served as TTF rather than woff2, so non-latin headings fall back to Georgia.

The small labels — the chat titles, `The problem` / `What I did` / `Outcome` —
stay in the sans on purpose. A serif at 13px is decoration, not hierarchy.

The greeting is left-aligned and set to wrap — it was centred and capped at 30px
while it still fit on one line, but at this size it is two lines whatever happens,
and two centred ragged lines read as a pull quote rather than as someone talking to
you. Its left inset is the composer's corner radius plus the field's border, so the
first letter sits on the same vertical as the placeholder's `M`. Both font tokens
live in `app.css`.

Self-host into `static/` if you would rather not depend on Google, or care about the
round trip on first paint.

## Accessibility

Targets WCAG 2.2 AA. What's deliberate:

- **Contrast.** One neutral ramp, a focus blue, and a red spent on nothing but the stop
  button. Every pair is measured and noted in `app.css`: text ≥ 4.5:1, control borders,
  filled buttons and the focus ring ≥ 3:1, in both themes.
- **Live regions.** The transcript is `role="log"` with `aria-live="off"`. A separate
  `role="status"` region announces the current phase, each step as it starts, and the
  finished reply — so progress is audible without per-token chatter.
- **State is never colour or shape alone.** Each step carries a visually hidden
  "— done" / "— in progress" / "— stopped".
- **Keyboard.** Enter sends, Shift+Enter newlines, Escape stops a run. The shortcut is
  not printed on screen, so it is carried by a visually hidden `aria-describedby`
  target — a convention that is never stated is not discoverable (WCAG 3.3.2). Hover-only controls — copy, the two thumbs, delete — are
  reachable by Tab and revealed on focus, and always visible where `hover: none`.
- **Toggles say so.** The thumbs and the mic carry `aria-pressed`; the chosen thumb is
  also filled, and the mic's label changes to "Stop dictating", so none of it rests on
  colour (1.4.1).
- **The mobile drawer and the full-screen case study** are real dialogs: `aria-modal`,
  Tab trapped, Escape closes, focus restored on close, `inert` when off-canvas. The
  inline card is not a dialog — it is ordinary content, reachable by Tab like anything
  else.
- **Reduced motion** skips the simulated latency entirely and renders the settled
  result, rather than animating slowly.
- **Reflow** to 320px with no horizontal scroll; `dvh` so mobile browser chrome never
  crops the composer.

## Dictation

The mic beside the send button runs the browser's own `SpeechRecognition`, which is why
it is **absent in Firefox** rather than dead there — the button is only rendered once
the API is found, after mount. Dictation appends to whatever is already typed rather
than replacing it, and interim results stream in as the words are said.

Worth knowing before this ships: Chrome's implementation is not on-device. It sends the
audio to Google's servers for transcription. Nothing about that is visible to a visitor
beyond the browser's own microphone prompt, so if that trade is not one you want to make
on your behalf, drop the button.

## Known gaps

- Answers are keyword-matched from `content.ts`; there is no model and no API route.
  Ask something off-topic and it says so rather than improvising.
- The Markdown subset is deliberately small: no tables, images, footnotes or nested
  lists. Write one and it comes out as the literal characters.
- Conversations persist to `localStorage` only, capped at 50.
- Thumbs up and down are stored with the conversation and go nowhere else — there is no
  backend to send them to. They are kept so a click sticks, not because anyone sees them.
- The `[bracketed]` prompts in `content.ts` are not answered yet (Motion to Dismiss,
  Aquinox, and three inside `RESUME`), and there is no PDF behind the resume — set
  `RESUME.pdf` once there is one.
