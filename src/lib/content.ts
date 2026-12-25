/* ---------------------------------------------------------------------------
   EDIT THIS FILE — it is the whole portfolio.
   Everything DzakyPT says lives here. Anything still in [square brackets] is a
   question only Dzaky can answer: replace it before publishing.

   Roles, dates, clients and numbers are taken from the resume and are real.
   The case-study narratives are written from those facts and left thin where
   invention would be dishonest — a made-up research session attributed to a
   real client is the fastest way to be caught out in an interview.

   The matcher keys off `name` and `keywords`, so a visitor typing a client
   name ("Asahi", "Kmart") reaches the right deep dive.
   --------------------------------------------------------------------------- */

import type { Artifact, StepIcon, ToolCall } from './types.js';

export const PROFILE = {
	name: 'Dzaky Rosihan',
	role: 'Senior Product Designer',
	/** The empty state's heading: who this is. */
	greeting: 'Dzaky is a senior product designer'
};

/**
 * Booking a call: a Google Calendar appointment schedule, which handles the
 * availability, the visitor's time zone, the Meet link and both invites.
 *
 * Paste the schedule's share link into `url` (Calendar → the schedule →
 * Share → booking page link). Until it is set, everything about booking stays
 * hidden: no card, no topic, no sidebar link, and the agent never offers it.
 */
export const BOOKING = {
	url: 'https://calendar.app.google/dvsDxZZh672LHEVV9',
	/** How long a call runs, as set on the schedule. Shown on the card. */
	duration: '30 min'
};

/** Listed under the composer on the empty state. Four or five read well. */
/**
 * The suggestions under the composer on the home screen. One batch is up at a
 * time and they rotate every few seconds, so each one should stand on its own
 * as a complete menu rather than continue the last — each of these offers a
 * piece of work, a question about the person, one about how he works, and a way
 * to reach him. Keep them all four long: the list is directly under the
 * composer, and a batch of three would shuffle it down the screen mid-read.
 *
 * Every line here has to reach a topic. Check a new one against `matchTopic()`
 * before adding it — a suggestion the site answers with "I don't cover that" is
 * worse than no suggestion.
 *
 * Order matters past the fourth: narrow screens show only the first three, so
 * whatever sits in fourth place is what a phone never sees. Put the line
 * another batch already covers there. The first batch keeps contact in fourth
 * on purpose — the two batches after it both offer a way to get in touch inside
 * their first three.
 */
/**
 * The panel's table of contents, under the header. Not links — there are no
 * pages here — so each one asks its question and the answer arrives in the
 * conversation like any other. The label is the subject; the prompt is how you
 * would have had to phrase it. Between them these reach every topic except the
 * pitch, which the suggestions under the composer cover.
 */
export const PANEL_LINKS: { label: string; prompt: string }[] = [
	{ label: 'Case studies', prompt: 'Show me the case studies' },
	{ label: 'Resume', prompt: 'Show me his resume' },
	// Contact carries the calendar too, so booking needs no link of its own.
	{ label: 'Contact', prompt: 'How can I contact him?' },
	{ label: 'About', prompt: 'Who is Dzaky?' }
];

export const PROMPT_BATCHES: string[][] = [
	[
		'Show me an interesting case study',
		'Show me his resume',
		'Why should I hire him?',
		'How can I contact him?'
	],
	[
		'Tell me about the retail AI work',
		'Can he work in the US?',
		"What's in his toolkit?",
		'Is he available right now?'
	],
	[
		'What did he do at Frog?',
		'Who is Dzaky?',
		'Can I book a call with him?',
		"What's his design process?"
	]
];

/* ---------------------------------------------------------------------------
   THE RESUME
   Structured rather than written out as prose, because it is rendered as a
   document — `ResumeSheet.svelte` lays this out the way a resume is laid out,
   with the dates in their own column and the roles in reverse order. Add a
   role here and it appears; nothing else needs touching.

   Every bullet below is drawn from facts already in this file, and written
   results first: what changed, how much, and how. No placeholders here: a
   number that is not recorded yet is left out rather than bracketed, since
   this page is what recruiters read.
   --------------------------------------------------------------------------- */

export interface ResumeEntry {
	title: string;
	org: string;
	/** Shown in the dates column. Optional: an entry without one leaves it blank. */
	period?: string;
	/** One line under the title, before the bullets. Optional. */
	summary?: string;
	points?: string[];
}

export interface Resume {
	name: string;
	headline: string;
	location: string;
	/** Work rights for overseas roles, shown beside the location. Optional. */
	workRights?: string;
	email: string;
	links: { label: string; href: string }[];
	/** The opening paragraph. Two sentences at most — nobody reads a third. */
	summary: string;
	experience: ResumeEntry[];
	education: ResumeEntry[];
	skills: { label: string; items: string }[];
	/** Drop the file in `static/` and point at it, e.g. `/dzaky-rosihan.pdf`. */
	pdf?: string;
}

export const RESUME: Resume = {
	name: PROFILE.name,
	headline: PROFILE.role,
	location: 'Melbourne, Australia',
	// US recruiters screen for sponsorship first; many have not heard of the
	// E-3, and an unexplained overseas address reads as "needs an H-1B".
	workRights: 'E-3 visa eligible, open to US relocation',
	email: 'dzakyayrosihan@gmail.com',
	// Portfolio first: design recruiters open it before they read the page.
	links: [
		{ label: 'dzakypt.com', href: 'https://dzakypt.com' },
		{ label: 'linkedin.com/in/dzakyarosihan', href: 'https://www.linkedin.com/in/dzakyarosihan' }
	],
	summary: `Senior product designer with 5+ years taking complex, ambiguous systems from field research to shipped product and proven value, across AI, enterprise, consumer and connected hardware. At Kmart Group, started and built Manager Assistant, an AI operating layer for store managers valued at ~$4M a year, and led design of Team Assistant, a voice-first assistant live in 300+ stores. Prototypes in code and partners with engineering through launch.`,
	experience: [
		{
			title: 'Senior Product Designer',
			// The resume names the employer; the case studies and chat don't.
			org: 'Kmart Group (Kmart and Target)',
			period: 'Mar 2025 – Present',
			// One run of bullets per project, each led by the project's name as
			// the portfolio uses it ("Name: …"); the resume sets the name in
			// bold. Figures only as the case studies state them.
			points: [
				'Manager Assistant: Started and led ethnography, design, system architecture and the build of an AI operating layer for store managers that pulls a dozen systems into one morning view and drafts the next move for the manager to approve. Valued with Finance at ~$4M a year in direct value and ~$24M in value it unlocks.',
				'Manager Assistant: Piloted with 12 managers across three stores: 98.1% of answers grounded in real data and 82% of judgement calls answered with a clear recommendation. Now rolling out to every store, with new store tools delivered through it.',
				'Team Assistant: Led design of a 0-to-1 voice-first AI assistant now live across 300+ stores and ~30,000 team members, against a $40M projected ROI.',
				'Team Assistant: Raised intent-recognition accuracy 18%, cut new-staff ramp-up time 35% and lifted task completion 25% through 50+ hours of on-floor research and testing with 45+ team members.',
				'Team Assistant: Owned the interaction model, conversation design and front end alongside a backend engineer and a PM, and built the knowledge base by parsing 120+ legacy PDFs and decks into retrievable content.',
				"EVM Studio: Led product, design and the build of a tool that rebuilds head office's in-store display plans every morning around each store's live stock. In the pilot, stand-ins drove 85% of display revenue and units sold 39% faster than planned; modelled at ~$4M a year across 368 stores."
			]
		},
		{
			title: 'Product Designer',
			org: 'Ember AI (contract)',
			period: 'Jun 2026 – Present',
			summary: 'AI-assisted legal workflow for Gibson Dunn.',
			points: [
				'Own the design end to end, unifying document classification, multi-level objection review and drafting into one guided flow.',
				'Ship functional prototypes in code as the specification, compressing client review cycles and removing the design-to-build handoff.',
				'Replaced slide decks with async walkthroughs for nuanced design decisions with the client.'
			]
		},
		{
			title: 'Product Designer',
			org: 'Frog',
			period: 'Mar 2023 – Mar 2025',
			summary: 'Clients: Asahi, Maruti Suzuki, Australia Post, Star Casino, Western Power, Stockland.',
			points: [
				"Led the end-to-end experience for Aquinox, an in-home drinks system and companion app for Asahi: a drink tailored to the person at the tap in 3.2 seconds and two taps, and people said they'd pay twice the expected price.",
				"Owned FASTag tolling, parking, service booking and the dealer locator in the app for Maruti Suzuki, India's largest carmaker (1M+ downloads, 4.7★ from 68.9K reviews), plus NEXA's entire car configurator line.",
				"Set the visual direction for Australia Post's Next Gen Design System: the foundations and early components unifying the app, the website and acquired businesses like StarTrack. In use today.",
				'Designed consumer and utility platforms at scale: a self-serve sign-up platform for Star Casino built for 50,000+ guests a year, and Western Power outage reporting (2.6M residents).',
				// Stockland figures from stockland.com.au/retail: 20 shopping centres,
				// 90.9M visits a year (moving annual total at 30 June 2026).
				"Designed the websites for Stockland's 20 shopping centres, which draw 90.9M visits a year."
			]
		},
		{
			title: 'Web Designer',
			org: 'Madrasah Westall',
			period: 'Mar 2021 – Mar 2023',
			points: [
				"Designed and built the school's website and enquiry platform, which drove 10% of total enrolments."
			]
		}
	],
	education: [
		{
			title: 'Bachelor of Design (User Experience Design)',
			org: 'University of Melbourne'
		}
	],
	// Three rows, each term once. Anything the bullets above already prove
	// (0-to-1, workflows, stakeholder work) is not repeated here.
	skills: [
		{
			label: 'Design',
			items:
				'Product strategy, ethnography, valuation trials, A/B testing, interaction design, design systems, usability testing, prototyping, accessibility (WCAG 2.1)'
		},
		{
			label: 'AI',
			items:
				'Evals, agent orchestration, harness tuning, observability and telemetry, prompt and context engineering, MCP agents and connectors, conversational and voice UX'
		},
		{
			label: 'Tools',
			items: 'Figma, React, Next.js, JavaScript, HTML/CSS, SQL, Supabase, Git'
		}
	],
	// Printed from /resume by `npm run resume:pdf`; run it again after any
	// change to the resume, so the download matches the page.
	pdf: '/dzaky-rosihan-resume.pdf'
};

/**
 * The off-the-clock half of the About answer. Kept as data rather than written
 * into the reply because `AboutPanels.svelte` turns each one into something you
 * can act on — a player, a link worth clicking — not a sentence about it.
 */
export const PERSONAL = {
	/** The name the music goes out under. */
	moniker: 'LUGIALAZERR',
	/** The id out of the artist URL, not the whole URL. */
	spotifyArtistId: '1qGmW0UG2nnnGo5JFrfUGW',
	spotifyUrl: 'https://open.spotify.com/artist/1qGmW0UG2nnnGo5JFrfUGW',
	/**
	 * The single being pushed right now. Before `out` it is a pre-save; from
	 * then on the same link lists the streaming services, and everything that
	 * mentions it switches to "listen" by itself. Set to null once it's old news.
	 */
	newRelease: {
		title: 'ALL THE TIME',
		href: 'https://distrokid.com/hyperfollow/lugialazerr/all-the-time-3',
		/** Midnight in Melbourne on release day. */
		out: '2026-12-19T00:00:00+11:00'
	} as { title: string; href: string; out: string } | null,
	links: [
		{
			label: 'summit.party',
			href: 'https://summit.party',
			/** The tile's one line. */
			note: 'A daily trivia climb. Name the answer, dodge the duds.',
			/** What the agent knows about it, so it can explain the game. */
			about:
				'a daily trivia game he runs. Each day is a new expedition up five camps; each camp asks a "Name a…" question, like "Name a season", and some correct answers are secretly duds (there, Summer and Winter): name one and you slip. Beat the clock with safe answers all the way to the summit, then share how high you got'
		},
		{
			label: 'r/SummitParty',
			href: 'https://www.reddit.com/r/SummitParty/',
			note: 'Play Summit on Reddit too.',
			about: 'the same game, also playable on Reddit'
		}
	] as { label: string; href: string; note: string; about?: string }[]
};

/** Whether the new single is out yet. Checked when asked, not at load. */
export function releaseIsOut(now = Date.now()): boolean {
	return PERSONAL.newRelease !== null && now >= Date.parse(PERSONAL.newRelease.out);
}

/** Release day as it reads in a sentence: "19 December". */
export function releaseDay(): string {
	if (!PERSONAL.newRelease) return '';
	return new Date(PERSONAL.newRelease.out).toLocaleDateString('en-AU', {
		day: 'numeric',
		month: 'long',
		timeZone: 'Australia/Melbourne'
	});
}

/** The bio's line about the single: a pre-save until release day, then a listen. */
function releaseLine(): string {
	const release = PERSONAL.newRelease;
	if (!release) return '';
	return releaseIsOut()
		? ` New single **${release.title}** is out now: [listen](${release.href}).`
		: ` New single **${release.title}** is out ${releaseDay()}: [pre-save it](${release.href}).`;
}

export interface Image {
	/** Put files in `static/work/` and reference them as `/work/aquinox-01.png`.
	    Left out, the page shows an empty frame in its place, with the alt
	    text saying what goes there: a placeholder until the picture exists. */
	src?: string;
	/** A short screen recording, such as `/work/frontline-build-1.mp4`: plays
	    muted, on a loop, while it's on screen. `src` is then its still frame,
	    shown before it loads and to anyone who asked for less motion. */
	video?: string;
	/** Its tile in the gallery's bento grid: `big` (two by two), `wide` (two
	    across), `tall` (two down) or, left out, one square. */
	bento?: 'big' | 'wide' | 'tall';
	/** A dark tile instead of the light one, for a light screen to sit on. */
	tone?: 'dark';
	/** A photo that fills its tile edge to edge, rather than sitting on it. */
	fill?: boolean;
	/** Describe what the image shows, not that it is an image. Never leave empty. */
	alt: string;
	/** A tall shape, as CSS aspect-ratio (`9 / 16` for a phone). Set, the
	    picture keeps to a phone's width and sits in a grid in the gallery;
	    a placeholder takes the shape, a real image keeps its own. */
	ratio?: string;
	caption?: string;
}

/** A headline figure: the number, and what it measures. */
export type Stat = { value: string; label: string };

/** Bars on one money scale, for modelled value. A bar with `from` is a
    range. Only real figures: these are the numbers the prose quotes. */
export type ValueChart = {
	kind: 'value';
	title: string;
	note?: string;
	/** Where the scale ends, and the step between its marks. */
	max: number;
	step: number;
	unit: string;
	bars: { label: string; from?: number; to: number; display: string; accent?: boolean }[];
};

/** Trial stores against control stores, each measure indexed so control is
    100. `change` is the measured difference, as a fraction. */
export type CompareChart = {
	kind: 'compare';
	title: string;
	note?: string;
	control: string;
	trial: string;
	rows: { label: string; change: number; better: 'higher' | 'lower' }[];
};


export interface CaseStudy {
	slug: string;
	/** Shown in lists and matched against what the visitor types. */
	name: string;
	/** Extra ways someone might refer to it: client, domain, nickname. */
	keywords: string[];
	/** The TL;DR: what it is and what it did, in one line. Leads the page and
	    the overview list, since a reviewer may read nothing else. */
	summary: string;
	/** The company the work was for or at, as a recruiter would scan for it.
	    Short: it leads the card in the index. */
	org: string;
	/** One line under the title on the index card: what it is, no numbers
	    (the card shows those as figures beside it). */
	tagline: string;
	/** Job title on the project. Short: the byline carries it too. */
	role: string;
	/** What the role covered, as dot points under it. */
	scope?: string[];
	/** Who else was on it, when that says something about scope. A list
	    reads as dot points. */
	team?: string | string[];
	/** The company, or the client and who it was for. */
	client?: string;
	/** Optional while a study is a draft and the dates aren't confirmed. */
	period?: string;
	/** Leaves the period out of the Role / Team / Client facts; it still shows
	    in the header and the index. */
	factsWithoutTimeline?: boolean;
	/** Headline results, shown as tiles under the summary. Two to four. Left
	    out entirely when there are no measured numbers yet. */
	impact?: { value: string; label: string }[];
	/** Why it mattered, to the people using it and to the business. Markdown. */
	problem: string;
	/** How the research was done, in plain words, before what it found.
	    Markdown. */
	research?: string;
	/** A picture of the research, such as a diagram, between the method
	    and the findings. */
	researchShot?: Image;
	/** An animated figure under the problem, by name. */
	problemFigure?: 'desk-puzzle' | 'staff-thread';
	/** Animated figures by name, one under each finding, in place of the picture. */
	researchFigure?: 'manager-morning' | 'shop-floor';
	/** What research turned up, numbered so the work after it can answer
	    each one in turn. Markdown bodies. Left out, so is the section. */
	findings?: { title: string; body: string }[];
	/** Headings to use in place of "What I found", "Key decisions" and
	    "Testing", when those aren't what the sections are. */
	labels?: { findings?: string; decisions?: string; testing?: string };
	/** What Dzaky personally owned, as distinct from the team. An empty list
	    leaves the section out, for a draft that hasn't got there yet. */
	owned: string[];
	/** The few calls that shaped the work, each with what it cost. Markdown.
	    Empty leaves the section out. */
	decisions: { title: string; body: string; shot?: Image; answers?: number }[];
	/** How it was tested, what testing changed, and for a valuation trial
	    what it was worth. Markdown, or parts in order: markdown strings and
	    rows of big figures, set like the results at the top. */
	testing?: string | (string | Stat[] | ValueChart | CompareChart)[];
	/** What changed. Markdown. Left out until there is something to say. */
	outcome?: string;
	/** Said by stakeholders and users, with their role. */
	quotes?: { text: string; by: string }[];
	/** Where to try the real thing, such as app store links, under a line
	    like "Download the app yourself". */
	tryIt?: { title: string; links: { label: string; href: string }[]; note?: string };
	/** A closing line, such as what can't be shown publicly. */
	note?: string;
	/** Sits at the top of the panel. */
	cover?: Image;
	/** The gallery, after the outcome. */
	shots?: Image[];
	/**
	 * Still being written up. The card gets an "In progress" chip, the study
	 * opens with a note saying so, and the agent offers a call for the full
	 * story. Delete the line once the write-up is done.
	 */
	draft?: boolean;
	/**
	 * Kept here but off the site entirely: not listed, not matched, and not
	 * something the live agent can read. For a study waiting on its screens.
	 */
	hidden?: boolean;
	/**
	 * Finishes "Dzaky is a product designer that has …" on the case study's
	 * card on the home screen. Keep it short, and to facts the case study
	 * states.
	 */
	headline?: string;
	/**
	 * The card on the home screen: a solid brand colour standing in for a
	 * thumbnail. `label` is the brand's name (what a screen reader hears when
	 * logos stand in for it), and `fg` must read on `bg` at 4.5:1.
	 */
	brand?: {
		label: string;
		bg: string;
		fg: string;
		/** Logos shown in place of the label, drawn in `fg` unless `logoColour`. */
		logos?: BrandLogo[];
		/** Keep the logos' own colours: only on pale cards, where they read. */
		logoColour?: boolean;
	};
}

export type BrandLogo = 'kmart' | 'target' | 'suzuki' | 'asahi' | 'auspost';

const ALL_CASE_STUDIES: CaseStudy[] = [
	// ---------------------------------------------------------------------
	// Every number, date, role and client here is real, drawn from Dzaky's own
	// case study and resume. Structured the way design hiring managers at big
	// tech skim: the result first, then what he owned, the few decisions that
	// mattered and their tradeoffs, then the outcome. Where a fact isn't known
	// it is left out, not bracketed — this is what recruiters read.
	// ---------------------------------------------------------------------
	{
		// His flagship, so it leads the list and answers "show me an interesting
		// case study". From his project write-up, kept public-safe: no internal
		// links, store numbers, repo names or staff names; percentages and
		// rounded estimates only (cleared by him). Cycle 16 was all him; in
		// cycle 17 Victor (backend engineer) extended the data aggregation on
		// his architecture and data mapping. A draft until there are screens of the Control
		// Centre, the drawer and the trigger cards.
		slug: 'manager-assist',
		headline: 'built AI worth ~$4M a year',
		brand: { label: 'Large retail corporation', bg: '#A0102A', fg: '#FFFFFF', logos: ['target', 'kmart'] },
		draft: true,
		name: 'Manager Assistant',
		keywords: [
			// Not a description of the work — it is how the first quick prompt
			// reaches this study. Strong keywords count triple, so "show me an
			// interesting case study" opens this one rather than scoring 1 on the
			// projects index for "case study".
			'interesting',
			'manager assist',
			'mai',
			'store manager',
			'store managers',
			'control centre',
			'operating layer',
			'decant',
			'rostering',
			'roster',
			'workflows',
			'watchlist'
		],
		// Written for the general public, not retail insiders: plain words for
		// the store's jobs (no "decant", "dock", "rostered", "manifest"), and no
		// internal tool or team names. Facts and numbers as he gave them, plus
		// his Cycle 17 keynote (overview layout, workflows, devices, origin).
		summary:
			'An AI assistant for store managers at a large retail corporation: one screen instead of a dozen systems, showing what needs attention and drafting the fix. 98% of pilot answers were backed by real store data; now rolling out to every store.',
		org: 'Large retail corporation',
		client: 'A large retail corporation',
		tagline: "A store manager's morning on one screen, with the next step worked out.",
		role: 'Senior Product Designer',
		scope: ['Started the project', 'Ethnography', 'Design and architecture', 'The build', 'Evals, orchestration and harness tuning', 'Observability and telemetry', 'Valuation trial'],
		team: ['Solo at first', 'A backend engineer joined for phase two, extending data access on my architecture'],
		impact: [
			{ value: '98.1%', label: 'Answers backed by real store data' },
			{ value: '82%', label: 'Judgement calls that got a clear recommendation' },
			{ value: '~$4M', label: 'Value a year, as calculated with the finance team' }
		],
		problem: `A large retail corporation runs hundreds of discount stores across Australia. Each store manager owns all of it: staff, shifts, deliveries, shelves and sales.

Their day began in the back office, piecing the picture together one system at a time.

**The question:** could a manager walk in and know what needs attention, and what to do, without that hour at the desk? A rough ChatGPT prototype proved they wanted the help.`,
		research: `No project there starts without ethnography. If it touches refilling clothing racks, unpacking deliveries or packing online orders for pickup, you do that job yourself until you understand it.

I shadowed managers, worked alongside them and did the jobs myself. I asked, listened and let them talk, then went back through hours of recordings and notes. I stayed embedded at every stage.

Three things stood out, and each one shaped a part of the build.`,
		// The problem as a jigsaw pieced together at the desk (PuzzleFigure).
		problemFigure: 'desk-puzzle',
		// A manager's morning in three acts, one per finding (MorningFigure).
		researchFigure: 'manager-morning',
		findings: [
			{
				title: 'A dozen systems before the day starts',
				body: `45 to 60 minutes across about a dozen systems: five sets of reports, plus schedules, tasks, training, email and deliveries.`
			},
			{
				title: 'Every report looks backwards',
				body: `Reports show yesterday. Why, and what to do next, was left to the manager.`
			},
			{
				title: 'Nothing joins up',
				body: `The systems don't talk, and update at different speeds: sales live, tasks hourly, wages daily. Checking tonight's delivery against tonight's shifts meant doing it by hand.`
			}
		],
		owned: [],
		labels: { findings: 'Ethnography', decisions: 'Design and build', testing: 'Valuation trial' },
		decisions: [
			{
				title: 'Straight to the answer',
				answers: 1,
				body: `Every question used to mean walking back to the office, logging in, setting filters, opening the next system, writing notes and piecing it together. Now managers ask wherever they are, on the store computer, a tablet, a phone or a handheld scanner, and get one answer.

Quick, and extremely accurate. Code pulls from every system and does the maths; the AI only explains, because an AI doing maths will sometimes make numbers up. Missing data shows as "Unavailable", never a zero that looks real. Figures match how head office calculates them.`,
				shot: {
					src: '/work/manager-build-1.webp',
					video: '/work/manager-build-1.mp4',
					alt: 'On a phone, a manager asks "Who\'s on unpack tonight?" and "Who\'s overdue on training?", and gets each answer pulled from the roster and training systems.',
					caption: 'Ask, and get one answer from every system. Demo data.'
				}
			},
			{
				title: 'Systems Diagnosis',
				answers: 2,
				body: `The assistant diagnoses the store and puts the numbers a manager should see in front of them, based on whatever is going wrong today. A panel links each number to the work behind it and picks the top three. Below, actions sorted worst first, each with its cause, source, freshness and a one-tap next step.

It doesn't take away what they're used to: a personal watchlist of the numbers they always check, curated by the managers themselves. Tap anything and the chat beside it explains.`,
				shot: {
					src: '/work/manager-build-2.webp',
					video: '/work/manager-build-2.mp4',
					alt: "Systems Diagnosis: the numbers to see today, the day's summary, actions worst first, the chat explaining a number, and the manager adding metrics to their own watchlist.",
					caption: "Today's numbers, what to do about them, and the manager's own watchlist. Demo data."
				}
			},
			{
				title: 'Workflows: expertise for everyone',
				answers: 3,
				body: `Workflows, built with store managers, package operational expertise so any manager can use it. One cross-checks who hasn't been trained yet against today's roster, giving a list of people you can train today. Another builds a customer satisfaction (NPS) graph for reporting. Others suggest display changes that lift sales, or staff the day's delivery down to time per pallet.

Managers build their own and share them with every store, so a better way of working doesn't stay in one. Anything that changes the store, like a shift change, comes back as a draft to approve.`,
				shot: {
					src: '/work/manager-build-3.webp',
					video: '/work/manager-build-3.mp4',
					alt: 'A manager opens Workflows, edits "Chase the online orders about to breach", and runs it: the orders about to miss their promise, oldest first, and who is rostered to pick them.',
					caption: 'A workflow, edited and run. Demo data.'
				}
			}
		],
		testing: [
			`There, a project without a valuation trial and a modelled value counts as a failure. Manager Assistant ran in **three stores with 12 managers**, and I tested it with them in person.

**Performance.** 271 questions took 1,625 lookups, about six systems each: the stitching-together managers used to do by hand.`,
			[
				{ value: '98.1%', label: 'Answers backed by real data; none of the five misses got a number wrong' },
				{ value: '82%', label: 'Judgement calls that got a clear recommendation' },
				{ value: '~40%', label: 'Chats with a follow-up, almost always after a good answer' },
				{ value: '45/46', label: 'Workflow runs finished' }
			],
			`**Value.** Modelled by the company's data and finance teams. Saved time counted as evidence, not money; only changed paid hours counted.`,
			{
				kind: 'value',
				title: 'Modelled value, from control stores against Manager Assistant stores',
				note: 'Modelled by the data and finance teams from the trial. Only changed paid hours count as money.',
				max: 25,
				step: 5,
				unit: '$M',
				bars: [
					{
						label: 'Better scheduling alone, a year across 269 stores',
						from: 0.9,
						to: 1.9,
						display: '$0.9–1.9M'
					},
					{
						label: 'Direct value a year, from optimised paid hours',
						to: 4,
						display: '~$4M',
						accent: true
					},
					{
						label: 'Value unlocked by getting existing planning tools used',
						to: 24,
						display: '~$24M'
					}
				]
			},
			`**What changed.**

- **Ahead, not back.** Managers asked about tomorrow's delivery, not yesterday's sales. The overview became a planner for the next day or two.
- **Nobody pressed the workflow buttons.** None of 46 runs started from one; managers pasted our ready-made instructions instead, including a 28,000-character delivery plan used 11 times. Workflows became cards that appear when the data arrives.
- **Two jobs, two screens.** Store managers plan at a desk; shift managers spend 90% of the shift on the floor. It split into a desktop hub and a phone card deck.`
		],
		outcome: `**Rolling out to every store.** After the trial, the business is taking Manager Assistant to all its stores, and wants new store tools delivered through it rather than as more separate systems. The pilot became the platform.

**Next:** track which suggestions managers accept, change or reject; replace pasted instructions with cards that appear on their own; keep staff records out of chats; move from drafting changes to making them.`,
		cover: {
			src: '/work/manager-hero.webp',
			video: '/work/manager-hero.mp4',
			alt: "Manager Assistant on the store computer: a manager asks who is overdue on training, opens the overview of the day's numbers, and asks the assistant what to do about them.",
			caption: 'The chat, the overview, and the assistant beside it. Demo data.'
		},
		shots: [
			{
				src: '/work/manager-composer.webp',
				bento: 'big',
				alt: 'Composer in dark mode: asked for the top and bottom 5 departments, it ranks them against last year and says to walk Garden and Bedding first.',
				caption: 'Composer, in dark mode.'
			},
			{
				src: '/work/manager-phone-overview.webp',
				bento: 'tall',
				alt: "The overview on a phone: today's numbers, the day's summary and the most urgent actions.",
				caption: 'The overview, on a phone.',
				ratio: '374 / 814'
			},
			{
				src: '/work/manager-phone-ask.webp',
				bento: 'tall',
				tone: 'dark',
				alt: 'Ask Mai on a phone: why plan in store is going the wrong way, and what to do about it.',
				caption: 'Asking about a number.',
				ratio: '371 / 814'
			},
			{
				src: '/work/manager-workflow-edit.webp',
				bento: 'wide',
				tone: 'dark',
				alt: 'Editing a workflow: its name, and the plain instruction it runs.',
				caption: 'A workflow is a plain instruction anyone can edit.'
			},
			{
				src: '/work/manager-composer-answer.webp',
				bento: 'wide',
				alt: 'A workflow running: it checks the Online Desk and Roster Hub, then lists the late orders oldest first, with the bay each is in.',
				caption: 'It shows each system it checked.'
			}
		]
	},
	{
		slug: 'frontline-agents',
		headline: 'gave 30,000 store staff an AI they can talk to',
		brand: { label: 'Large retail corporation', bg: '#141414', fg: '#FFFFFF', logos: ['target', 'kmart'] },
		draft: true,
		name: 'Team Assistant',
		keywords: [
			// Its earlier title, so anyone who saw it on the resume still lands here.
			'agents for retail frontliners',
			'kmart',
			'voice',
			'voice ai',
			'voice first',
			'assistant',
			'agents',
			'frontline',
			'frontliner',
			'knowledge base',
			'retail',
			'stores',
			'conversational'
		],
		// Written for the general public: plain words for the shop floor and the
		// tech (no "intent recognition", "atomic chunks", "VoIP", "Decant
		// Manager"). Laid out like Manager Assistant: ethnography's three
		// findings, each answered by the build. Facts and numbers unchanged.
		// Whether it ran a valuation trial is still to come, so the section
		// is "Testing", not "Valuation trial".
		summary:
			'An AI assistant that store staff can simply talk to while they work, and get a quick answer showing where it came from. Live across 300+ stores and 30,000 team members.',
		org: 'Large retail corporation',
		tagline: 'Store staff ask out loud, mid-task, and get an answer they can trust.',
		role: 'Senior Product Designer, design lead',
		scope: [
			'The product plan, and the call to make it voice-first',
			'Ethnography: 50+ hours on the shop floor',
			'Interaction and conversation design',
			'The knowledge base: 120+ documents',
			'The front end'
		],
		team: ['A backend engineer', 'A PM'],
		client: 'A large retail corporation',
		period: 'Jul – Dec 2025',
		factsWithoutTimeline: true,
		impact: [
			{ value: '300+', label: 'Stores live' },
			{ value: '$40M', label: 'Projected return on investment' },
			{ value: '−35%', label: 'Time for new staff to get up to speed' },
			{ value: '+25%', label: 'Task completion' }
		],
		problem: `Store staff run the floor in hundreds of stores. A customer wants a refund, someone asks where the yellow sweaters are, a delivery needs unpacking safely. Staff were expected to just know the answer.

When they didn't, things went wrong quietly for years, because nobody was measuring it.

**The question:** could anyone on the floor get the right answer, out loud and mid-task, however long they'd worked there?`,
		research: `No project there starts without ethnography. I spent 50+ hours on the shop floor alongside staff: doing the jobs, asking and listening.

Three things stood out, and each one shaped a part of the build.`,
		// The problem as a staff forum thread: real public quotes, made-up
		// usernames and votes, and it says so (ThreadFigure).
		problemFigure: 'staff-thread',
		// The shop floor in three acts, one per finding (FloorFigure). It
		// replaces the Reddit quotes graphic (static/work/frontline-ethnography.svg),
		// whose third column was the old "A wrong answer costs".
		researchFigure: 'shop-floor',
		findings: [
			{
				title: 'Their hands are full',
				body: `Questions come mid-task: holding a box cutter, unpacking stock, serving at the register. Stopping to type is slow, and often unsafe or not allowed.`
			},
			{
				title: 'The answers are buried',
				body: `Half a century of know-how sat in long documents nobody could search. Staff asked around, guessed, or told the customer the wrong thing.`
			},
			{
				title: 'Some answers have to be seen',
				body: `Customers describe things, not names: "Do you have a fuzzy ball?" The most staff get back over the store radio is "It's in toys".`
			}
		],
		owned: [],
		labels: { findings: 'Ethnography', decisions: 'Design and build' },
		decisions: [
			{
				title: 'Talk first, type if you need to',
				answers: 1,
				body: `Staff ask out loud, without putting down what they're holding. Upgraded headsets carry two channels, the store radio on one and the assistant on the other, so nobody swaps devices mid-task.

Typing stays for loud areas, hearing differences or preference. Talking is the fast way, not the only way.`,
				shot: {
					src: '/work/frontline-build-1.webp',
					video: '/work/frontline-build-1.mp4',
					alt: 'On a phone, a team member asks out loud for the return policy on underwear and gets the hygiene returns rules. Then they type "Do we sell any blue balls?"',
					caption: 'Asked out loud, then typed. Demo data.'
				}
			},
			{
				title: 'Teach it how to answer, not just what to know',
				answers: 2,
				body: `There was nothing to plug it into, so we built it: policies, procedures, training, products, signs, laws, manuals and contracts. A tool written for the job broke 120+ old PDFs and slide decks into small, self-contained pieces, so the assistant finds exactly the right one and shows where it came from.

A set of tests then shaped how it replies, so the answer is what a real person asking a real question needs.`,
				shot: {
					src: '/work/frontline-build-2.webp',
					video: '/work/frontline-build-2.mp4',
					alt: 'Asked "Do we take Afterpay?" and then told "A customer has slipped", the assistant gives the steps for each and links the policy they came from.',
					caption: 'The steps, and the policy they came from. Demo data.'
				}
			},
			{
				title: "Show it, don't just say it",
				answers: 3,
				body: `When the answer is a thing or a place, the assistant shows it. Ask for a fuzzy ball and it brings up the matching products from the catalogue. Ask where something is and it shows it on a map.`,
				shot: {
					src: '/work/frontline-build-3.webp',
					video: '/work/frontline-build-3.mp4',
					alt: 'Asked for blue balls, the assistant shows matching products with stock and shelf, then pins the spot on a map of the store.',
					caption: 'The products to pick from, then the spot on the map. Demo data.'
				}
			}
		],
		testing: [
			`I tested it on the floor with **45+ team members**.`,
			{
				kind: 'compare',
				title: 'Control stores against Team Assistant stores',
				note: 'Each measure indexed so control stores are 100.',
				control: 'Control stores',
				trial: 'Team Assistant stores',
				rows: [
					{ label: 'Understanding what people asked', change: 0.18, better: 'higher' },
					{ label: 'Task completion', change: 0.25, better: 'higher' },
					{ label: 'Time for new staff to get up to speed', change: -0.35, better: 'lower' }
				]
			},
			[{ value: '$40M', label: 'Projected return on investment' }],
			`**What changed.**

- **Fast, or it doesn't count.** A slow answer lost people's trust, even when it was right. We brought on an engineer just to make it faster.`
		],
		outcome: `**Live across 300+ stores** and around 30,000 team members.

The result that mattered most was who used it. The service desk, where customers bring returns, has the least spare time and some of the longest-serving staff. It became one of the heaviest users, mostly for the returns policy. If experienced staff in the hardest job still reached for it, the idea worked.`,
		quotes: [
			{
				text: 'No retailer has ever done this before, this is innovation.',
				by: 'Managing Director'
			},
			{ text: 'Honestly the impact and what it unlocks is the gold.', by: 'COO' },
			{ text: "It's honestly the best thing you guys've put out.", by: 'Team member' }
		],
		note: 'The engagement is commercially sensitive, so this is a high-level overview. Happy to walk through the detail directly.',
		cover: {
			src: '/work/frontline-hero.webp',
			video: '/work/frontline-hero.mp4',
			alt: 'The assistant on a phone: a team member logs in, asks out loud for the return policy on underwear, then asks for blue balls and gets matching products and a map of where they are.',
			caption: 'Asked out loud on the floor, answered with where to find it. Demo data.'
		},
		shots: [
			{
				src: '/work/frontline-card.webp',
				bento: 'big',
				alt: 'A product card: photo, name, department, shelf, stock count, price and item number.',
				caption: 'A product card.'
			},
			{
				src: '/work/frontline-voice.webp',
				bento: 'wide',
				video: '/work/frontline-voice.mp4',
				alt: 'The input bar through a spoken question: listening, looking it up, answering, then ready for the next.',
				caption: 'The voice bar, from listening to answering.'
			},
			{
				src: '/work/frontline-answers.webp',
				bento: 'wide',
				tone: 'dark',
				video: '/work/frontline-answers.mp4',
				alt: 'Answers to three floor questions: a sold-out catalogue special, where a blue spikey ball is, and whether the store price matches.',
				caption: 'Short answers to the questions customers ask.'
			},
		]
	},
	{
		// The FASTag story (context, problems, the question, what he designed,
		// result) is from his own write-up. Launch numbers still to come.
		// From Dzaky: part of a larger Frog squad; he owned FASTag, parking,
		// service booking with the dealer locator in the app, and NEXA's whole
		// configurator line. Ratings, downloads, chart position, reviews and
		// screens from the App Store (India) and Google Play (India) listings,
		// read 13 Dec 2026; reviews quoted verbatim, reviewers not named. The
		// app has moved on since his time, so the reviews are of the app as
		// it is now. Dates, what was hard and NEXA screens still to come.
		slug: 'maruti-suzuki',
		headline: 'designed for a 4.7★ car app with 1M+ downloads',
		brand: { label: 'Maruti Suzuki', bg: '#1C3F94', fg: '#FFFFFF', logos: ['suzuki'] },
		draft: true,
		name: 'Suzuki Super App',
		keywords: [
			'super app',
			'maruti',
			'maruti suzuki',
			'suzuki',
			'nexa',
			'fastag',
			'india',
			'configurator',
			'car',
			'parking',
			'dealer',
			'service booking'
		],
		summary:
			"Features for the Maruti Suzuki app, the companion app for India's largest carmaker: 1M+ downloads and rated 4.7★ from 68.9K reviews. Plus the whole car configurator line for NEXA, its premium range.",
		org: 'Frog, for Maruti Suzuki',
		client: 'Maruti Suzuki',
		tagline:
			"India's largest carmaker: tolls, parking, service booking and dealers in the app, and NEXA's car configurator.",
		role: 'Product designer',
		scope: [
			'FASTag tolling',
			'Parking',
			'Service booking and the dealership locator',
			"NEXA's entire car configurator line"
		],
		team: 'Part of a larger Frog squad',
		impact: [
			{ value: '4.7★', label: 'Google Play rating, from 68.9K reviews' },
			{ value: '4.6★', label: 'App Store rating, from 14K ratings' },
			{ value: '1M+', label: 'Android downloads' },
			{ value: '#3', label: 'Top free in Auto & Vehicles on Google Play' }
		],
		tryIt: {
			title: 'Download the app yourself',
			links: [
				{ label: 'App Store', href: 'https://apps.apple.com/in/app/maruti-suzuki/id6692616543' },
				{ label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.maruti.icp' }
			],
			note: 'Available in India.'
		},
		problem: `Two pieces of work for India's largest carmaker: features in the Maruti Suzuki app, and NEXA's entire car configurator line. This is the story of one of them, **FASTag**.

FASTag is India's mandatory toll tag: a tag on the windscreen pays tolls automatically, so every Maruti Suzuki owner already has one. Managing it, though, is spread across banks, toll booths, payment apps and text alerts.

**The question:** could FASTag feel like part of owning the car, set up, topped up and tracked from one trusted place?`,
		findings: [
			{
				title: 'Getting a tag is a chore',
				body: `Drivers buy one from a bank or toll booth, hand over ID documents and type in vehicle details the manufacturer already has.`
			},
			{
				title: 'Recharging is scattered',
				body: `Every issuer has its own portal or app, so topping up means remembering where your tag came from.`
			},
			{
				title: 'Nobody owns the experience',
				body: `The car, the tag and the payments sit with different companies, so nowhere shows the full picture.`
			},
			{
				title: 'You find out too late',
				body: `Drivers learn about a low balance or a charge from a text after the fact, sometimes stuck at the barrier or paying a penalty.`
			}
		],
		owned: [],
		labels: { findings: 'What made it hard', decisions: 'What I designed' },
		decisions: [
			{
				title: 'Setup tied to the car',
				answers: 1,
				body: `The app already knows the owner, the car and its registration, so FASTag links straight to them. Nothing to re-enter.`,
				shot: {
					src: '/work/suzuki-fastag-setup.svg',
					alt: "Wireframe of FASTag setup: the car, its registration, owner and chassis number already filled in from the owner's profile, the tag found and matched, and one button to link it.",
					caption: 'Wireframe: everything filled in from the car, one tap to link.',
					ratio: '720 / 1561'
				}
			},
			{
				title: 'Recharge on the spot',
				answers: 2,
				body: `Top up in a few taps, whenever it's needed, even right before or during a trip.`,
				shot: {
					src: '/work/suzuki-fastag-recharge.svg',
					alt: 'Wireframe of FASTag recharge: the balance flagged as low, amounts to pick in one tap, UPI or card, and a pay button.',
					caption: 'Wireframe: see the balance, pick an amount, pay.',
					ratio: '720 / 1561'
				}
			},
			{
				title: 'One place for everything',
				answers: 3,
				body: `Balance, recharges and toll activity sit beside the rest of the owner's car services. A step toward everything about owning a Suzuki living in one app.`,
				shot: {
					src: '/work/suzuki-my-car.webp',
					alt: 'My Car: the owner’s car with quick actions for Challan, FASTag with its balance, and Policy.',
					caption: 'My Car, with the FASTag balance in its quick actions.',
					ratio: '720 / 1561'
				}
			}
		],
		outcome: `FASTag is live in the Maruti Suzuki app: owners set it up, recharge it and keep track of it in one place.

**For the business,** it gives people a reason to open the app regularly, not just at service time, which strengthens the case for the super app.

Owners rate the app **4.7★ on Google Play** from 68.9K reviews and **4.6★ on the App Store** from 14K ratings.`,
		quotes: [
			{
				text: "The app's design is really clean and modern. Everything is easy to find, and it runs smoothly without any lag. Checking car details and booking a service has become so much easier now.",
				by: '5★ review on Google Play, December 2026'
			},
			{
				text: 'This app is really convenient, it has a dashboard to keep track of the essentials (PUC, Fastag, Insurance, Warranty, etc.) for your car. The UI is also really clean, visually very appealing.',
				by: '4★ review on Google Play, September 2026'
			},
			{
				text: 'A very useful app with most of the details pertaining to my Car including the Fastag balance and recharge.',
				by: '5★ review on Google Play, September 2026'
			}
		],
		note: 'Ratings, reviews and screens from the app’s store listings, December 2026. The app has kept evolving since my time on it.',
		cover: {
			src: '/work/suzuki-home.webp',
			alt: 'The Maruti Suzuki app home screen: top offerings including Book Service, Buy Accessories, Recharge FASTag, Check for Challan and Service Hub.',
			caption: 'Home, with FASTag recharge one tap away.',
			ratio: '720 / 1561'
		},
		shots: [
			{
				src: '/work/suzuki-app-store.webp',
				bento: 'big',
				alt: 'The Maruti Suzuki app on the App Store: 4.6 stars, No. 12 in Business, and its screenshots.',
				caption: 'The app on the App Store.'
			},
			{
				src: '/work/suzuki-service.webp',
				bento: 'tall',
				tone: 'dark',
				alt: 'Book a Service: pick a car, see due periodic services, then a booking card with the date, a Rush day tag and the service centre with its address.',
				caption: 'Service booking and the dealership locator, which I designed.',
				ratio: '720 / 1561'
			},
			{
				src: '/work/suzuki-compare.webp',
				bento: 'tall',
				alt: 'Car Comparison: one car added, a slot to add another, and NEXA and Arena suggestions.',
				caption: 'Comparing cars.',
				ratio: '720 / 1561'
			},
			{
				src: '/work/suzuki-accessories.webp',
				bento: 'tall',
				tone: 'dark',
				alt: 'Buy Accessories: categories such as body graphics, bumper protectors and mud flaps, for the owner’s car.',
				caption: 'Genuine accessories.',
				ratio: '720 / 1561'
			},
			{
				src: '/work/suzuki-rewards.webp',
				bento: 'tall',
				alt: 'Rewards: lifetime and redeemable loyalty points, progress to the next tier, and benefits.',
				caption: 'Rewards.',
				ratio: '720 / 1561'
			},
			{
				src: '/work/suzuki-vitara.webp',
				bento: 'wide',
				alt: 'The NEXA configurator loading a 3D e Vitara, front on.',
				caption: 'The NEXA configurator, loading a 3D car.'
			},
			{
				src: '/work/suzuki-configurator.webp',
				bento: 'wide',
				tone: 'dark',
				alt: 'Customising an e Vitara: the 3D car beside a list of accessories with prices.',
				caption: 'Adding accessories to the car.'
			}
		]
	},
	{
		// From Dzaky: made at Frog; the goal was one system to unify every
		// Australia Post experience, from the app and website to acquired
		// businesses like StarTrack; it's in use now. His part: the visual
		// direction, the foundations and the early components. Still to come:
		// the team, dates and adoption numbers.
		// Figures: 9.3M app users, 11.9M MyPost customers and ~2 billion items
		// (FY26 annual report); 1.005 billion digital visits and 299,471
		// MyPost Business customers (auspost.com.au fast facts, FY26); StarTrack fully bought out in 2012 (ACCC review, Post &
		// Parcel).
		slug: 'australia-post',
		headline: "set the visual direction for Australia Post's design system",
		brand: { label: 'Australia Post', bg: '#DC1928', fg: '#FFFFFF', logos: ['auspost'] },
		draft: true,
		name: 'Next Gen Design System',
		keywords: [
			'australia post',
			'auspost',
			'aus post',
			'startrack',
			'star track',
			'next gen',
			'design system'
		],
		summary:
			"Australia Post's Next Gen Design System, made at Frog. I set its visual direction: the foundations and early components that unify every experience, from the app and website to acquired businesses like StarTrack. It's in use today.",
		org: 'Frog, for Australia Post',
		client: 'Australia Post',
		tagline: 'One design system for every Australia Post experience: the app, the website and StarTrack.',
		impact: [
			{ value: '9.3M', label: 'AusPost app users' },
			{ value: '1B+', label: 'Digital visits a year' },
			{ value: '11.9M', label: 'MyPost customers' },
			{ value: '299K', label: 'Businesses on MyPost Business' }
		],
		role: 'Product designer',
		scope: [
			'Set the visual direction: how every experience should look',
			'Built the foundations: the brand in colour, type and spacing',
			'Designed the early components'
		],
		problem: `Australia Post is the country's national postal service, owned by the government. It delivers about 2 billion items a year and owns StarTrack, a freight and parcel business it fully bought in 2012.

Customers meet it through many experiences: the app, the website, StarTrack and more.

**The goal:** one design system to unify all of them.`,
		owned: [],
		decisions: [],
		outcome: `The Next Gen Design System is in use today.`,
		cover: {
			src: '/work/auspost-home.webp',
			alt: 'The auspost.com.au home page: a red hero, a card to track a delivery or search the site, and quick links.',
			caption: 'auspost.com.au, built on the Next Gen Design System.'
		},
		// Screens from the live site (December 2026) and the app's App Store
		// listing.
		shots: [
			{
				src: '/work/auspost-startrack.webp',
				alt: 'The StarTrack business page, in StarTrack blue.',
				caption: 'StarTrack: the same system in its own colours.'
			},
			{
				src: '/work/auspost-business.webp',
				alt: 'The MyPost Business landing page, with a sign-up button and tabs.'
			},
			{
				src: '/work/auspost-business-features.webp',
				alt: 'MyPost Business feature cards in a carousel.'
			},
			{
				src: '/work/auspost-locations.webp',
				alt: 'A search card to find a location or service, with a type menu and filters.'
			},
			{
				src: '/work/auspost-app-track.webp',
				alt: 'The app: tracking one parcel, with a safe-place option.',
				ratio: '720 / 1558'
			},
			{
				src: '/work/auspost-app-dark.webp',
				alt: 'The app in dark mode: a list of tracked parcels.',
				ratio: '720 / 1558'
			},
			{
				src: '/work/auspost-app-notify.webp',
				alt: 'The app: a delivery notification.',
				ratio: '720 / 1558'
			},
			{
				src: '/work/auspost-app-collect.webp',
				alt: 'The app: a QR code to collect a parcel at a Post Office.',
				ratio: '720 / 1558'
			},
			{
				src: '/work/auspost-app-safe-place.webp',
				alt: 'The app: a photo showing where a parcel was left.',
				ratio: '720 / 1558'
			},
			{
				src: '/work/auspost-app-collect-for-me.webp',
				alt: 'The app: a form to let someone else collect a parcel.',
				ratio: '720 / 1558'
			}
		]
	},
	{
		// His own product. Facts from him (the control tower) and from the live game and its privacy policy. How players
		// find it and next-day return rates still to come, plus screens.
		slug: 'summit',
		// Off the site until there are control tower screens to show. To bring
		// it back, drop `hidden`. Don't quote a player count.
		hidden: true,
		brand: { label: 'Summit', bg: '#141F38', fg: '#F5ECD9' },
		draft: true,
		name: 'Summit',
		keywords: ['summit', 'summit.party', 'trivia', 'daily game', 'game', 'reddit', 'control tower'],
		summary:
			'A daily trivia climb I designed, built and run on my own, on the web and Reddit. Some right answers are secretly duds, and a control tower I built shows me every player, question and piece of feedback.',
		org: 'Personal project',
		tagline: 'A daily trivia climb. Name the answer, dodge the duds.',
		role: 'Everything: game design, the build and running it day to day',
		team: 'Solo',
		period: '2026 – ongoing',
		impact: [
			{ value: '2', label: 'Places to play: the web and Reddit' }
		],
		problem: `A daily game lives or dies on one thing: whether people come back tomorrow. That takes a puzzle that's quick to start, fair but not easy, and fresh every day.

Running it alone adds a second problem. Someone has to write the questions, judge how hard they are, read every complaint and keep the whole thing healthy, and that someone is one person with a day job.`,
		owned: [
			'The game design: five camps, "Name a…" questions, duds and the clock',
			'The build, on the web and on Reddit',
			'The control tower: an observability dashboard for players, upcoming question banks, feedback and every metric',
			'A question bank that groups itself by difficulty'
		],
		decisions: [
			{
				title: 'Some right answers are traps',
				body: `Each camp asks a "Name a…" question, like "Name a season", where lots of answers are correct. But some correct answers are duds: for seasons, Summer and Winter make you slip. Name a safe one to climb, and race the clock all the way to the summit.

**Payoff:** easy to start, since everyone can name a season, but never obvious. Every answer is a small bet.`
			},
			{
				title: 'Feedback in one tap',
				body: `After a climb, players can say what went wrong in a tap: the question was confusing, the duds felt unfair, my answer should have counted, it was too hard. All of it lands in the control tower.

**Payoff:** I hear about a bad question the day it goes out, from the people who just played it.`
			},
			{
				title: 'A control tower for a team of one',
				body: `An observability dashboard for the whole game: who's playing, the question banks coming up, every piece of feedback and every metric behind it. Underneath, the question bank groups itself by difficulty, so upcoming days are lined up without hand-sorting.

**Payoff:** one person can see the game's health at a glance and keep it fresh and fair without a team.`
			},
			{
				title: 'Built to be shared',
				body: `Every climb ends in a result worth posting, with "Can you reach the summit?" as the invite. And the game runs on Reddit as well as the web, where the community already is.

**Payoff:** players bring the next players.`
			},
			{
				title: 'Keep as little as possible',
				body: `The game needs very little to run, so it keeps very little: the answers given, how far a climb got and whether the clock ended it. Hashed IP addresses are deleted after 48 hours.

**Payoff:** nothing worth leaking, and nothing to explain away.`
			}
		],
		outcome: `**It's live every day** on the web and Reddit, and the control tower lets one person watch the players, the questions and the feedback without a team.`
	},
	{
		// From Dzaky's project write-up. Kept public-safe on purpose: no internal
		// links, warehouse table names, store numbers or exact sales figures.
		// Percentages and rounded estimates are cleared by him. The ~$4M uses
		// only the labour and markdown drivers of his model, whose arithmetic
		// checks out; the recovered-sales driver doesn't, so it is left out.
		// He led and built it all, except the geofencing aggregation, which
		// Victor (backend engineer) built. Still a draft until
		// there are screens of the wall builder and the task cards.
		slug: 'evm-studio',
		// Off the site for now, at his call. Drop `hidden` to bring it back.
		hidden: true,
		headline: 'made store displays sell 39% faster than planned',
		brand: {
			label: 'Large retail corporation',
			bg: '#F3EEE6',
			fg: '#1A1A1A',
			logos: ['target', 'kmart'],
			logoColour: true
		},
		draft: true,
		name: 'EVM Studio',
		keywords: [
			'evm',
			'easy visual merchandising',
			'visual merchandising',
			'merchandising',
			'planogram',
			'spaceman',
			'apparel',
			'clothing',
			'garment',
			'window',
			'substitution',
			'store layout',
			'miro'
		],
		// Written for the general public: plain words for retail (no "focal
		// walls", "size depth", "settable", "Spaceman"). Facts and numbers
		// unchanged.
		summary:
			"Head office designs how every store's displays should look, but every store has different stock. EVM Studio rebuilds the plan each morning around what that store actually has. In the pilot, stand-in items drove 85% of the display's sales, and it sold 39% faster than the original plan was forecast to.",
		org: 'Large retail corporation',
		client: 'A large retail corporation',
		tagline: "Head office's display plans, rebuilt every morning around what each store actually has.",
		role: 'Senior Product Designer',
		scope: ['Ethnography', 'Product and design', 'The build'],
		team: ['Solo', 'A backend engineer on the location-based data'],
		impact: [
			{ value: '85%', label: 'Display sales from stand-in items' },
			{ value: '+39%', label: 'Faster sales than the original plan' },
			{ value: '~$4M', label: 'Savings a year, modelled across 368 stores' }
		],
		problem: `Walk into the clothing section of a big discount store and the first things you see are the displays: the big feature walls and tables where clothes are styled together into outfits. These spots sell the most. Each season, head office designs how they should look and sends every store the plan as a 40+ page PDF, drawn as if every store had every item in every size.

They don't. At the pilot store, only **18 of 32** planned womenswear styles had enough sizes to put out as designed. So staff hunted the stockroom with handheld scanners, guessed at substitutes, or waited for the mid-week delivery, leaving the best spots in the store half-empty through the busiest days of a new range.

Underneath that, four teams plan each range in four different places: the team planning shelf space in a store-layout tool, the designers in their own clothing software, the display team in design and publishing software, and supply chain outside all of it. The store only gets the PDF at the end.`,
		owned: [
			'Where the product went, from defining the problem to the store pilot',
			"Turning an expert's eye for displays into rules a computer can check",
			'What store staff see: task cards with photos, sent to the app they already use',
			"Building it: a web app running on Cloudflare with Google's Gemini AI model, fed by each store's live stock and sales"
		],
		decisions: [
			{
				title: 'Rules decide what fits, AI decides what looks good',
				body: `Strict checks come first. Anything out of stock, short on sizes or too big for the display is ruled out before the AI sees it. Only then does the AI judge colour, shape and how the outfits work together.

**Payoff:** the AI can't put an item on the wall that isn't in the store. It only ever picks between things that are.`
			},
			{
				title: 'Stand-ins, not gaps',
				body: `An item only counts as ready to display with at least two of it in each size group, and a display only passes when 70% of it is ready. Below that, stand-ins fill the gaps in a set order: the same style in another colour first, then a similar cut, a piece that goes with the outfit, a proven best seller, and finally whatever looks closest.

**Payoff:** the display goes up on Monday instead of waiting for stock. The best seller on the pilot wall was a stand-in, making 18% of the display's sales.`
			},
			{
				title: 'Swap back when the stock arrives',
				body: `The system keeps track of what's actually on display. When a delivery brings back enough sizes of the planned item, the store gets a task to put the original back up.

**Payoff:** stores sell from day one and still end up with the designer's plan, instead of choosing one or the other.`
			},
			{
				title: 'Send tasks where staff already work',
				body: `Store teams won't log into a separate AI tool halfway through changing a display. So the instructions go out as task cards with photos, in the store task app they already use.

**Payoff:** what head office intended is finally what ends up on the wall.`
			}
		],
		outcome: `Tested on one womenswear display wall at one store. Stand-ins drove **85%** of the display's sales and **87%** of the items sold. The display sold items **39% faster** than the original plan was forecast to. Spots that would normally have sat empty sold stock on both the day the stand-ins went up and the day the originals went back.

Modelled across all 368 clothing stores, that's about **52,000 staff hours a year** back on the shop floor (roughly $2M) and around **$2M a year** less lost to markdowns, the discounts needed to clear unsold stock: about **$4M a year** before counting a single extra sale.

But it's one display over two days, so the next step is a fair comparison across a group of about 20 similar stores before it goes to every store.`
	},
	{
		// From his Frog case study deck (Jun – Sep 2024); cleared by him to use.
		// The resume quotes the same figures.
		slug: 'aquinox',
		// The one playful line among serious ones: each beat tops the last.
		headline: 'designed a tap… that has a touchscreen?… and facial recognition?!',
		brand: { label: 'Asahi', bg: '#CFE3D6', fg: '#0B2A5B', logos: ['asahi'], logoColour: true },
		name: 'Aquinox',
		keywords: [
			'aquinox',
			'asahi',
			'connected',
			'hardware',
			'device',
			'dispenser',
			'beverage',
			'drinks',
			'companion app',
			'facial recognition'
		],
		summary:
			"An in-home drinks system for Asahi, designed at Frog: a dispenser over the kitchen sink that recognises who's standing at it and pours anything from water to premium drinks the way that person likes them, with a companion app. A fully tailored drink takes 3.2 seconds and two taps, and people said they'd pay twice the expected price.",
		org: 'Frog, for Asahi',
		tagline: 'Your drink, the way you like it, two taps from the kitchen sink.',
		role: 'Lead product designer for the over-sink unit, with a supporting hand on the companion app: concepts, research, interaction design, the design system and rapid prototyping',
		team: "A Frog team of two lead product designers (one per stream), a product manager, a creative technologist, two junior designers and a UX researcher, working alongside the client's industrial and brand design teams",
		client: 'Asahi, at Frog',
		period: 'Jun – Sep 2024',
		impact: [
			{ value: '3.2s', label: 'To pour a drink tailored to your profile' },
			{ value: '2 taps', label: 'To your usual drink, any time of day' },
			{ value: '2×', label: "What people said they'd pay vs the expected price" }
		],
		problem: `Australia's cost of living was squeezing household budgets, and families were cutting back on nights out. The client's drinks sales were falling with them. The way forward was to bring the drinks home, into the moments people entertain there.

But a home drinks dispenser is a non-essential purchase. Handy access to the right drinks wasn't enough on its own: it needed a personal experience that set it apart and justified the price.`,
		owned: [
			'The interface built into the over-sink unit, from concept to tested design',
			'A supporting hand on the companion app: profiles, favourite drinks and tracking',
			'Components for the shared design system, used across both interfaces',
			'Research and workshops with client stakeholders, and rapid prototypes to test with'
		],
		decisions: [
			{
				title: 'One tap to your drink, the way you like it',
				body: `The unit recognises who's at the sink by their face and brings up their profile: their usual drinks, already set to their size, carbonation and temperature. One tap pours it, and it can still be changed mid-way if they change their mind.

**Tradeoff:** every setting is a chance to add friction. So customisation lives in the profile, set once, and the pour itself stays simple: personalisation as a reward, not a chore.

**Payoff:** a fully tailored drink in 3.2 seconds and two taps.`
			},
			{
				title: 'Every drink on one screen',
				body: `Instead of rows of buttons and settings menus, one layout holds every drink, so moving between them is almost instant. That matters most when you're pouring for guests with different tastes and don't want to stop the conversation to do it.`
			},
			{
				title: 'Water first, the right drink at the right moment',
				body: `Most of what a household pours is water, but the business needed the product to sell its drinks. Water is always one step away. Because the unit knows who's in front of it, the client's drinks are put in front of the right person in the house at the right time, rather than pushed at everyone.

**Payoff:** something people use all day, that still earns its keep commercially.`
			},
			{
				title: 'Design for the build',
				body: `The screen lived on a physical product still being engineered, with industrial, digital and brand design all running in parallel towards a pilot. Weekly reviews with the client and the industrial design team, and three rounds of in-home testing, meant designs were checked against real material and technical limits, and the findings fed back into the industrial and brand design too.`
			}
		],
		outcome: `The unit's interface, the companion app and a launch website came together as one experience, ready for a pilot at the end of 2024. In the client's results, a drink fully tailored to someone's profile took **3.2 seconds** and **two taps**, and when asked what they'd pay, people named **twice the expected price** of the unit.`,
		cover: {
			src: '/work/aquinox-tap.webp',
			video: '/work/aquinox-tap.mp4',
			alt: "The over-sink unit's screen: it wakes from the clock, then a drink is picked, unlocked and poured.",
			caption: "The unit's screen, prototyped."
		},
		shots: [
			{
				src: '/work/aquinox-app.webp',
				bento: 'big',
				fill: true,
				alt: "The companion app on a phone: Consumption Insights, with a person's water goal and a week of drinks.",
				caption: 'The companion app.'
			},
			{
				src: '/work/aquinox-site.webp',
				bento: 'big',
				tone: 'dark',
				alt: 'The launch website on a laptop: "Every Pour, Tracked."',
				caption: 'The launch website.'
			}
		]
	}
];

/** The case studies on the site: everything but the hidden ones. */
export const CASE_STUDIES = ALL_CASE_STUDIES.filter((study) => !study.hidden);

export interface Topic {
	id: string;
	/** A specialised panel under the reply — a case study, the resume. */
	artifact?: Artifact;
	/** Lowercase substrings. The topic with the highest score answers. */
	keywords: string[];
	/** Hits on these count triple, so a project name beats a generic question. */
	strongKeywords?: string[];
	/**
	 * Offered under the reply. Two at most — the store caps it — and each one a
	 * question this answer makes someone more likely to have, not a menu of
	 * everything. Never point one back at the topic it is under. Same rule as
	 * the home screen's: check a new line against `matchTopic()` before adding
	 * it.
	 */
	followUps?: string[];
	/** The "Thinking…" text. Keep it short — it streams at ~30ms a word. */
	reasoning: string;
	steps: {
		label: string;
		icon?: StepIcon;
		detail?: string;
		tool?: ToolCall;
		ms: number;
	}[];
	reply: string;
}

/** One deep-dive topic per case study, built from the data above. */
function caseStudyTopic(study: CaseStudy): Topic {
	return {
		id: `case-${study.slug}`,
		artifact: { kind: 'case', slug: study.slug },
		keywords: [],
		strongKeywords: [study.name.toLowerCase(), ...study.keywords.map((k) => k.toLowerCase())],
		followUps: ['What else has he shipped?', 'How can I contact him?'],
		reasoning: `They asked about ${study.name}. The card has the whole story, so hand over to it instead of telling it twice.`,
		steps: [
			{
				label: `Opening the ${study.name} case study`,
				icon: 'read',
				tool: { name: 'read_case_study', input: { slug: study.slug } },
				ms: 850
			},
			{ label: 'Laying it out', icon: 'write', ms: 450 }
		],
		reply: `Here's ${study.name}.${study.decisions.length ? '' : ' Still early: the problem and my role are up, the rest is on its way.'} I recommend [expanding it](/work/${study.slug}) for a better reading experience.`
	};
}

/** "Four", not "4", at the start of a sentence. */
function countWord(n: number) {
	return (
		['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] ?? String(n)
	);
}

/** Asking to talk goes straight to the calendar rather than the contact list. */
function bookingTopic(): Topic {
	return {
		id: 'booking',
		artifact: { kind: 'booking' },
		followUps: ['Show me an interesting case study', 'Show me his resume'],
		keywords: ['call', 'meeting', 'chat with', 'talk to', 'interview', 'calendar', 'schedule'],
		// Phrases, not bare words. "book" keeps its leading space (the matcher pads
		// the text) because it sits inside "Facebook" and "notebook"; bare "meet"
		// would catch "meeting the brief".
		strongKeywords: [
			' book a',
			' booking',
			'set up a call',
			'schedule a call',
			'google meet',
			'a quick call',
			'jump on a call',
			'hop on a call',
			'catch up'
		],
		reasoning: `They want to talk. A calendar beats an email thread.`,
		steps: [{ label: 'Opening my calendar', icon: 'read', ms: 500 }],
		reply: `Love that. Grab whatever time suits: it's ${BOOKING.duration} on Google Meet, and the calendar shows times in your time zone.`
	};
}

export const TOPICS: Topic[] = [
	{
		id: 'bio',
		followUps: ['What else has he shipped?', 'Show me his resume'],
		// Deliberately not a bare 'about' or 'tell me': "tell me about Aquinox"
		// is a case-study question, and those two would outscore it.
		keywords: [
			'who is',
			'who are',
			'about you',
			'about dzaky',
			'about yourself',
			'bio',
			'yourself',
			'dzaky',
			'background',
			'introduce',
			'lugialazerr'
		],
		reasoning: `They want the person, not the portfolio. Keep it human and let them ask for the work.`,
		steps: [
			{
				label: 'Reading the bio',
				icon: 'read',
				tool: { name: 'read_profile', input: { field: 'bio' } },
				ms: 700
			}
		],
		artifact: { kind: 'about' },
		// A getter, so the single's line flips on release day without a deploy.
		get reply() {
			return `Hey, I'm Dzaky 👋

- Senior product designer by day: 5+ years making complex, messy systems easy to use.
- Based in **Melbourne, Australia**.
- I make music as **LUGIALAZERR**.${releaseLine()}
- Training casually for an **Ironman**, which mostly means finding out how early I can get up.
- I made [summit.party](https://summit.party), a daily trivia climb: five "Name a…" questions, where some right answers are secretly duds that send you sliding back down. Play it there or on [r/SummitParty](https://www.reddit.com/r/SummitParty/). Built purely for fun.

Ask me about the work and I'll go deep.`;
		}
	},
	{
		id: 'projects',
		followUps: ['Tell me about the retail AI work', 'Why should I hire him?'],
		keywords: [
			'project',
			'projects',
			'work',
			'case study',
			'case studies',
			'portfolio',
			'built',
			'shipped',
			'made',
			'recent'
		],
		// The Frog clients that did not get their own card still need somewhere
		// to land, and 'frog' itself means the agency, not one project.
		strongKeywords: ['star casino', 'western power', 'stockland', 'frog'],
		reasoning: `Big-picture question. Show the cards and let them pick; every case study in full would never get read.`,
		steps: [
			{
				label: 'Pulling up the case studies',
				icon: 'search',
				detail: `${CASE_STUDIES.length} projects`,
				tool: {
					name: 'list_case_studies',
					input: { limit: 10, order: 'recent' }
				},
				ms: 900
			},
			{ label: 'Sorting by recency', icon: 'graph', ms: 500 }
		],
		artifact: { kind: 'cases' },
		// The cards carry the names, the one-liners and the dates, so this is the
		// part they cannot: the work that never got a card of its own.
		reply: `${countWord(CASE_STUDIES.length)} worth a look. Pick one and I'll walk you through it.

Also from my time at Frog: self-serve sign-up for Star Casino (50,000+ guests a year), outage reporting for Western Power (2.6M residents) and the websites for Stockland's 20 shopping centres (90.9M visits a year).`
	},
	{
		id: 'skills',
		followUps: ["What's his design process?", 'Show me an interesting case study'],
		keywords: [
			'skill',
			'skills',
			'tool',
			'tools',
			'toolkit',
			'stack',
			'software',
			'figma',
			'motion',
			'prototyping',
			'design system',
			'accessibility',
			'react',
			'typescript',
			'capabilities',
			'evals',
			'orchestration',
			'harness',
			'observability',
			'telemetry',
			'a/b',
			'ab testing',
			'experiment',
			'use'
		],
		reasoning: `Toolkit question. Group it by craft, and be straight about how far the code goes.`,
		steps: [
			{
				label: 'Checking the toolkit',
				icon: 'search',
				tool: { name: 'read_profile', input: { field: 'skills' } },
				ms: 650
			}
		],
		reply: `Figma day to day, code whenever the real thing beats a mock-up.

- **Product:** strategy, starting my own bets and owning them to launch, ethnography, usability testing, defining KPIs, valuation trials, A/B testing, and selling the story to execs.
- **Design:** complex systems and workflows, interaction and visual design, design systems, high-fidelity prototyping, motion, accessibility to WCAG 2.1.
- **Code:** JavaScript, React, Next.js, HTML and CSS, Git, SQL, Supabase, REST APIs. Enough to prototype for real and talk precisely with engineers.
- **AI:** evals, agent orchestration, harness tuning, observability and telemetry, prompt and context engineering, agents over MCP, conversational and voice UX. On Manager Assistant I ran the evals, orchestration and harness tuning myself, and I build observability and telemetry into every project. I've also built internal agents and custom MCP connectors for Miro, Basecamp and workforce systems.

This site's mine too: SvelteKit on Cloudflare.`
	},
	{
		id: 'resume',
		followUps: ['Why should I hire him?', 'How can I contact him?'],
		keywords: ['resume', 'cv', 'experience', 'career', 'history', 'years', 'worked', 'where'],
		reasoning: `They want the track record. Show the actual resume instead of reading it out.`,
		steps: [
			{
				label: 'Opening the resume',
				icon: 'read',
				tool: {
					name: 'read_document',
					input: { name: 'resume', format: 'pdf' }
				},
				ms: 800
			},
			{ label: 'Laying it out', icon: 'write', ms: 550 }
		],
		artifact: { kind: 'resume' },
		// Deliberately one line. The sheet below is the answer — restating the
		// roles here would be the same resume twice, once badly. "#copy-resume"
		// is caught by MessageItem and copies the resume as Markdown.
		reply: `You can [download](/dzaky-rosihan-resume.pdf) my resume as well, and click [this](#copy-resume) to copy it as an .md.`
	},
	{
		id: 'process',
		followUps: ['Show me an interesting case study', 'Why should I hire him?'],
		keywords: ['process', 'approach', 'method', 'workflow', 'how do you', 'how does'],
		// Without these, "how do you work" ties with the projects topic on the
		// word "work" and loses on declaration order.
		strongKeywords: ['design process', 'how do you work', 'ways of working', 'your approach'],
		reasoning: `Process question. Skip the double-diamond diagram and say what actually happens.`,
		steps: [{ label: 'Writing it out', icon: 'write', ms: 700 }],
		// The third habit wants a real story under it: the disagreement he's
		// proudest of. To come with the behavioural prompts.
		reply: `Short version: understand the problem properly, build the smallest real thing that tests it, then stick with engineering until it ships. The stages are standard. The habits are where it gets interesting:

- **I go where the work happens.** Team Assistant started with 50+ hours on the shop floor, and most of what shipped came from there, not the brief.
- **I prototype in code.** A content-heavy screen behaves nothing like a Figma frame once the data's real, and engineering gets the actual thing, not a description of it.
- **I'd rather argue early than hand over cleanly.** A disagreement is cheapest before anything's built.`
	},
	{
		id: 'pitch',
		followUps: ['Show me an interesting case study', 'How can I contact him?'],
		keywords: ['strengths', 'good at', 'stand out'],
		// Bare 'hire' belongs to contact, which answers with an address. This one
		// has to outscore it, so every phrasing of the question is strong.
		strongKeywords: [
			'why should i hire',
			'should i hire',
			'why hire',
			'why him',
			'why you',
			'what makes him',
			'what makes you'
		],
		reasoning: `The big one. Argue it from the work, not adjectives; anyone can say they're collaborative.`,
		steps: [
			{ label: 'Pulling the track record', icon: 'search', ms: 700 },
			{
				label: 'Checking it against the case studies',
				icon: 'graph',
				tool: { name: 'list_case_studies', input: { field: 'outcome' } },
				ms: 650
			}
		],
		reply: `Because I close the gap between the idea and the thing that ships.

- **End to end.** Strategy and research up front, interaction and UI through the middle, then working prototypes and close work with engineering until it's live. You're not hiring a hand-off.
- **Prototypes in code.** Decisions get made on real data, and engineering gets the thing, not a description of it.
- **Proven where it's hard.** An AI operating layer for a large retail corporation's store managers, valued at about $4M a year. A voice AI assistant live in 300+ stores. Two years at Frog on Asahi, Maruti Suzuki, Star Casino and Western Power.

Ask about Manager Assistant, Team Assistant or Aquinox and I'll tell you what was actually hard about it.`
	},
	{
		id: 'contact',
		followUps: ['Show me an interesting case study', 'Show me his resume'],
		keywords: ['contact', 'email', 'reach', 'hire', 'hiring', 'available', 'freelance', 'touch'],
		// "available for work" would otherwise tie with the projects topic on
		// "work" and lose on declaration order.
		strongKeywords: ['contact', 'available', 'hiring', 'freelance', 'get in touch'],
		reasoning: `They want to get in touch. Keep it short: every extra line is a reason not to hit send.`,
		steps: [{ label: 'Grabbing my details', icon: 'read', ms: 500 }],
		// The card carries email, LinkedIn (each with a copy button) and the call.
		artifact: { kind: 'contact' },
		reply: `I'm in Melbourne and open to the right role, here or in the US. Email, LinkedIn${BOOKING.url ? ' or a call' : ''}: all below.`
	},
	...(BOOKING.url ? [bookingTopic()] : []),
	{
		id: 'visa',
		followUps: ['Show me his resume', 'How can I contact him?'],
		keywords: ['sponsor', 'usa', 'america', 'abroad', 'overseas', 'move'],
		// Phrases rather than a bare "us", which is inside "use", "usual" and
		// every "tell us". Two of these land on a plain "work in the US?", enough
		// to beat the contact topic's "available".
		strongKeywords: [
			'visa',
			'e-3',
			'e3',
			'h-1b',
			'h1b',
			'relocat',
			'work rights',
			'green card',
			'in the us',
			'to the us',
			'work in the us',
			'united states'
		],
		// Checked December 2026. The $100k H-1B payment was vacated in court on
		// 8 June 2026 and isn't being collected, but it's under appeal and the
		// proclamation was extended, hence "tied up in court". The $250 visa
		// integrity fee is law but not yet collected, so it's left out. The LCA
		// has no government filing fee. Re-check these before relying on them.
		reasoning: `US hiring question. Lead with yes, then show how cheap and quick the E-3 is for the employer next to an H-1B, because that's the real question.`,
		steps: [{ label: 'Checking work rights', icon: 'read', ms: 500 }],
		reply: `Yep. I'm Australian, so I qualify for the **E-3**: a US work visa only Australians can get. I have a Bachelor of Design, which covers the degree requirement, and I'm open to relocating.

The short version for an employer: it's **mad cheap**, and quick.

- **About $0 in government fees for you.** Hiring me from Australia, there's no USCIS petition. You file a Labor Condition Application with the Department of Labor, which is free, and then I apply at the US consulate and pay the $315 visa fee myself. Your only real cost is the immigration lawyer, if you use one.
- **No lottery.** The E-3 has its own cap, 10,500 a year for Australians only, and it hasn't come close to filling. An H-1B means a $215 registration, a draw you might lose, and an October start at the earliest.
- **No $100,000 payment.** The $100k charge on new H-1B hires from abroad is tied up in court right now, but it's still on the table. It has never applied to the E-3.
- **Weeks, not months.** The labour application usually clears in about a week, then it's a consulate interview.
- **Two years at a time,** renewable with no limit.

What you do commit to: paying at least the prevailing wage for the role, which you'd be doing anyway.

Happy to walk your recruiting or immigration team through it: [dzakyayrosihan@gmail.com](mailto:dzakyayrosihan@gmail.com).`
	},
	...CASE_STUDIES.map(caseStudyTopic)
];

export const FALLBACK: Topic = {
	id: 'fallback',
	keywords: [],
	followUps: ['Who is Dzaky?', 'Show me an interesting case study'],
	reasoning: `Nothing I've got matches that. Better to say what I can cover than guess.`,
	steps: [
		{
			label: 'Looking for a match',
			icon: 'search',
			detail: 'nothing close',
			tool: {
				name: 'search_topics',
				input: { query: '<what they typed>', matches: 0 }
			},
			ms: 600
		}
	],
	reply: `Hmm, I couldn't get to that one. Here's what I can definitely help with:

- Who I am and how I work
- My case studies: ${CASE_STUDIES.map((s) => s.name).join(', ')}
- What's in my toolkit
- My resume
- How to reach me

Which one?`
};

/**
 * Routing. Anything typed goes to the live agent, which can open the same
 * panels the prepared answers do. The prepared answers stay for the ways in
 * that were written for them, the prompt chips, sidebar links and suggested
 * follow-ups: those are tapped, not typed, and answering them from the script
 * is instant, exact and free. They are also the fallback whenever the live
 * agent can't answer.
 */
const PREPARED = new Set(
	[
		...PROMPT_BATCHES.flat(),
		...PANEL_LINKS.map((link) => link.prompt),
		...TOPICS.flatMap((topic) => topic.followUps ?? []),
		...(FALLBACK.followUps ?? []),
		// What a card in the case-study index sends when it's clicked.
		...CASE_STUDIES.map((study) => caseStudyPrompt(study))
	].map((prompt) => bare(prompt))
);

/**
 * A study's result as a standalone line: the home card's headline, which
 * finishes "Dzaky has…", given its capital. The name when it has none.
 */
export function studyHeadline(study: CaseStudy) {
	const line = study.headline ?? study.name;
	return line.charAt(0).toUpperCase() + line.slice(1);
}

/** The question a case-study card asks when it is clicked. */
export function caseStudyPrompt(study: CaseStudy) {
	return `Tell me about ${study.name}`;
}

/** A prompt as it would be typed: no case, quotes or closing punctuation. */
function bare(text: string) {
	return plain(text)
		.replace(/[\s?.!]+$/, '')
		.trim();
}

export function wantsLive(text: string): boolean {
	return !PREPARED.has(bare(text));
}

/**
 * Lowercased, with typographic quotes made straight. Phones and pasted text
 * type "I’m" with a curly apostrophe, and the prompts and keywords are
 * written with a straight one.
 */
function plain(text: string) {
	return text.toLowerCase().replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"');
}

/** Highest-scoring topic answers; a named case study outweighs a generic ask. */
export function matchTopic(text: string): Topic {
	// Padded, so a keyword with a leading space matches only at a word start.
	const haystack = ` ${plain(text)} `;
	let best: Topic = FALLBACK;
	let bestScore = 0;

	for (const topic of TOPICS) {
		const weak = topic.keywords.reduce((n, k) => (haystack.includes(k) ? n + 1 : n), 0);
		const strong = (topic.strongKeywords ?? []).reduce(
			(n, k) => (haystack.includes(k) ? n + 3 : n),
			0
		);
		if (weak + strong > bestScore) {
			best = topic;
			bestScore = weak + strong;
		}
	}

	return best;
}
