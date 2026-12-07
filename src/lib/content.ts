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
	/** The empty state's opening line — a one-sentence bio, not a page title. */
	greeting: "Hey, I'm Dzaky, a senior product designer at Kmart. Ask me anything."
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
		'Tell me about the Kmart work',
		'Is he available right now?',
		"What's in his toolkit?",
		'Where has he worked?'
	],
	[
		'What happened at Frog?',
		'Who is Dzaky?',
		'How do I get in touch?',
		"What's his design process?"
	]
];

/* ---------------------------------------------------------------------------
   THE RESUME
   Structured rather than written out as prose, because it is rendered as a
   document — `ResumeSheet.svelte` lays this out the way a resume is laid out,
   with the dates in their own column and the roles in reverse order. Add a
   role here and it appears; nothing else needs touching.

   Every bullet below is drawn from facts already in this file. Where a real
   resume would carry a number that is not recorded anywhere yet, there is a
   [bracket] rather than an invention.
   --------------------------------------------------------------------------- */

export interface ResumeEntry {
	title: string;
	org: string;
	/** Shown in the dates column, right-aligned against the role. */
	period: string;
	/** One line under the title, before the bullets. Optional. */
	summary?: string;
	points?: string[];
}

export interface Resume {
	name: string;
	headline: string;
	location: string;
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
	email: 'dzakyayrosihan@gmail.com',
	links: [
		{ label: 'linkedin.com/in/dzakyarosihan', href: 'https://www.linkedin.com/in/dzakyarosihan' },
		{ label: 'dzakyr.framer.media', href: 'https://dzakyr.framer.media' }
	],
	summary: `Five-plus years turning technically complex, ambiguous systems into something people can actually use — AI, enterprise platforms, consumer products and connected hardware. End to end: discovery and product strategy at the front, interaction and interface design through the middle, then working code prototypes and close work with engineering until it ships.`,
	experience: [
		{
			title: 'Senior Product Designer',
			org: 'Kmart Australia',
			period: 'Mar 2025 — present',
			summary: 'Voice-first AI assistant for store teams, 0 to 1.',
			points: [
				'Live across 300+ stores and around 30,000 team members, against a $40M projected ROI.',
				'Owned the interaction model, conversation design, the knowledge base behind it and the front end, with a backend engineer and a PM.',
				'Designed and tested on the shop floor: 50+ hours live with staff, 45+ team members across the build.',
				'Built the knowledge base from scratch — 120+ legacy PDFs and decks through a purpose-written parser into atomic, retrievable pieces.',
				'Intent-recognition accuracy up 18%, ramp-up time for new staff down 35%, task completion up 25%.'
			]
		},
		{
			title: 'Product Designer',
			org: 'Ember AI',
			period: 'Jun 2026 — present',
			summary: 'AI-assisted legal workflow for a global law firm.',
			points: [
				'End-to-end design of a legal application, shipped as working prototypes in code rather than handed over as screens.',
				'Turned an unstructured drafting process into one guided workflow.',
				'[The number the firm measures — time on a matter, objections cleared, whatever they actually track.]'
			]
		},
		{
			title: 'Product Designer',
			org: 'Frog',
			period: 'Mar 2023 — Mar 2025',
			summary: 'Asahi, Suzuki, Star Casino, Western Power, Stockland.',
			points: [
				'Connected hardware, mobility and consumer platforms at 1M to 10M scale.',
				'Suzuki: a mobility platform with 1M+ downloads.',
				'Star Casino: onboarding for 10M+ users.',
				'Western Power: outage reporting for 2.6M residents.',
				'Aquinox: a connected hardware product — [the mechanism behind the 45% and the 20%].'
			]
		},
		{
			title: 'Web Designer',
			org: 'Madrasah Westall',
			period: 'Mar 2021 — Mar 2023',
			points: [
				"Built the school's website and enquiry platform.",
				'10% of total enrolments came through it.'
			]
		}
	],
	education: [
		{
			title: 'Bachelor of Design (User Experience Design)',
			org: 'University of Melbourne',
			period: '[years]'
		}
	],
	skills: [
		{
			label: 'Product',
			items:
				'Product strategy, discovery-to-launch ownership, customer research, usability testing, KPI definition, executive storytelling'
		},
		{
			label: 'Design',
			items:
				'Complex systems and workflow design, interaction and visual design, design systems, high-fidelity prototyping, motion, accessibility to WCAG 2.1. Figma day to day'
		},
		{
			label: 'Code',
			items: 'JavaScript, React, Next.js, HTML and CSS, Git, SQL, Supabase, REST APIs'
		},
		{
			label: 'AI',
			items:
				'Prompt and context engineering, agent orchestration over MCP, conversational and voice UX, custom MCP connectors'
		}
	]
	// pdf: '/dzaky-rosihan.pdf'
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
	links: [
		{
			label: 'summit.party',
			href: 'https://summit.party',
			note: 'Daily games, built for the fun of it.'
		}
	]
};

export interface Image {
	/** Put files in `static/work/` and reference them as `/work/aquinox-01.png`. */
	src: string;
	/** Describe what the image shows, not that it is an image. Never leave empty. */
	alt: string;
	caption?: string;
}

export interface CaseStudy {
	slug: string;
	/** Shown in lists and matched against what the visitor types. */
	name: string;
	/** Extra ways someone might refer to it: client, domain, nickname. */
	keywords: string[];
	/** One line, used in the overview list. */
	summary: string;
	role: string;
	period: string;
	problem: string;
	approach: string;
	outcome: string;
	/** Sits at the top of the panel. */
	cover?: Image;
	/** Shown after "What I did". */
	shots?: Image[];
}

export const CASE_STUDIES: CaseStudy[] = [
	// ---------------------------------------------------------------------
	// Every number, date, role and client here is real. The frontline-agents
	// study is written out in full from Dzaky's own case study; the other two
	// are built from resume bullets and stay deliberately thin where only he
	// can fill them in — each [bracket] is a question, not filler.
	// ---------------------------------------------------------------------
	{
		slug: 'frontline-agents',
		name: 'Agents for Retail Frontliners',
		keywords: [
			// Not a description of the work — it is how the first quick prompt
			// reaches this study. Strong keywords count triple, so "show me an
			// interesting case study" opens this one rather than scoring 1 on the
			// projects index for "case study".
			'interesting',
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
		summary:
			'A voice-first AI assistant for store teams, built on the floor with staff and now live across 300+ stores and 30,000 team members.',
		role: 'Design engineer — product strategy, UX research, interaction design and front-end, with a backend engineer and a PM',
		period: 'Jul – Dec 2025',
		problem: `A half-century-old company with no retrievable knowledge base. New hires and veterans alike were expected to simply know the answer — a policy detail, a one-off edge case, what to do when something went wrong. When someone didn't know, there was nowhere built for them to go, so they asked around, guessed, or told the customer the wrong thing.

That cost showed up in five places at once. Compliance: inconsistent answers become inconsistent standards. Safety: an incorrect crisis response leads to incidents. Revenue: poor resolution, lost trust, churn. Productivity: time spent hunting for an answer instead of serving a customer. And psychological safety — staff expected to simply know, with nowhere to turn.

Across 200+ stores this had been quietly breaking down for years, unnoticed because nobody was measuring it.

The position we took: knowledge shouldn't depend on tenure or memory. It should be instantly retrievable, whether you're a ten-year veteran or on your first shift.`,
		approach: `Voice first. Staff are usually mid-task when they need an answer — hands on a box cutter, decanting stock, standing at a register with a customer in front of them. Stopping to type isn't just slow; in a lot of those moments it isn't safe or compliant either. Voice was the only interface that let someone get an answer without putting down what they were holding.

Getting it into their hands was a hardware problem as much as a software one. We built a custom two-channel VoIP setup and upgraded the team's headsets so the assistant could run alongside normal radio comms, without anyone switching devices or channels mid-task. And for staff who couldn't or would rather not speak a query aloud — a loud floor, a hearing difference, or simple preference — text input went in as an alternative. Voice is the fast path, not the only path.

Built on the floor, not behind a desk: fifty-plus hours designing, testing and refining live with staff, and 45+ team members tested with across the build.

The knowledge base was built from scratch, because there was no source of truth to plug into. We talked to as many people as we could and pulled together everything that existed — policy, protocols, training modules, product, signage, laws, manuals, contracts, personnel, even organisational history. 120+ documents in the end, most of them long legacy PDFs and PowerPoints never built to be searched, so we wrote a parser to break them into atomic, retrievable pieces. Then a testing suite, to train the model on how it should respond rather than only on what it should know — the answer that comes back has to match what a real person asking a real question actually needs.

Three moments in testing set the standard for the rest of it.

Speed gives. Help only counts if it arrives as fast as the moment does. Slowness alone was enough to kill trust, even when the answer underneath was correct. We brought on a dedicated engineer solely to solve for latency, because no amount of accuracy matters if it lands too late to use.

Accuracy saves. Calibration also means knowing what to do when the system doesn't know. Someone facing a safety incident should not be negotiating with an AI that can't help them, so we designed the unknown case to fall back to an internet search and tell them to call triple zero. Not the ideal answer — the right call was the Decant Manager — but under genuine uncertainty, the safest one. That became the rule: when unsure, default to safety.

Reach returns. High-cognition roles carry the heaviest mental load, and that load shows up in performance. Service Desk, one of the most demanding roles in the building, became one of the heaviest users, mostly on return policy. Offloading recall freed capacity for the actual job — and if experienced staff in the hardest role still reached for it constantly, the premise held: knowledge genuinely can't depend on tenure.`,
		outcome: `Live across 300+ stores and around 30,000 team members, against a $40M projected ROI.

Intent-recognition accuracy up 18%. Ramp-up time for new staff down 35%. Task completion up 25%.

The result I care about more is who used it. Service Desk — the role with the least slack and some of the longest tenure in the building — became one of the heaviest users. That was the proof the premise was right.

"No retailer has ever done this before, this is innovation." — Managing Director

"It's honestly the best thing you guys've put out." — Team member

"Honestly the impact and what it unlocks is the gold." — COO

This is a high-level overview. The engagement is commercially sensitive, so not all of it can be public — happy to walk through the detail directly.`,
		cover: {
			src: '/work/frontline-cover.svg',
			alt: 'The assistant mid-query: a live waveform beside the spoken question, an answer returned in under a second with its policy source cited, and the knowledge categories it drew on underneath.',
			caption: 'A question asked hands-free, answered with its source attached.'
		},
		shots: [
			{
				src: '/work/frontline-01.svg',
				alt: 'Store radio on channel one and the assistant on channel two, both feeding a single headset, with a typed-input fallback beside it.',
				caption:
					'Two channels into one headset, so nobody switches hardware mid-task — and a typed path for anyone who cannot or would rather not speak.'
			},
			{
				src: '/work/frontline-02.svg',
				alt: 'A four-stage pipeline: 120-plus legacy PDFs and decks, into a parser that splits, tags and embeds them, into a grid of atomic chunks, into ranked retrieval.',
				caption: 'Legacy documents nobody could search, broken into pieces that could be.'
			},
			{
				src: '/work/frontline-03.svg',
				alt: 'A safety query passing through a confidence gate that falls below threshold, routing to an internet search and an instruction to call triple zero.',
				caption: 'The unknown-answer path. When unsure, default to safety.'
			}
		]
	},
	{
		slug: 'motion-to-dismiss',
		name: 'Motion to Dismiss',
		// No bare 'ember' (it is inside "remember", "November") and no bare 'motion'
		// ("motion design" is a skills question). `name` already contributes
		// 'motion to dismiss' as a strong keyword.
		keywords: ['ember ai', 'legal', 'law firm', 'litigation', 'dismiss', 'documents'],
		summary:
			'Document classification, multi-level objection review and drafting, folded into one guided workflow for a global law firm.',
		role: 'Product designer — end to end, prototyping in code',
		period: '2026 — ongoing',
		problem: `A Motion to Dismiss is assembled rather than written. You classify what is in the document set, work objections at several levels, and draft against whatever survives. Each of those is a different kind of attention, and when they live in separate tools the state of a matter ends up held in someone's head and in a folder structure.

[What that actually cost the firm — the specific failure that made this worth building.]`,
		approach: `I own the design of this end to end.

The core move was to stop treating classification, objection review and drafting as three products and design them as one guided workflow, each stage handing the next enough context that nobody has to re-establish where they are.

It is a content-heavy application, so most of the real design problem is density and hierarchy under actual documents rather than layout in the abstract. That is why I ship functional prototypes directly in code: a four-hundred-page matter behaves nothing like a Figma frame, and the interaction decisions that matter here only surface at real volume.

Nuanced decisions go to the client as async walkthroughs instead of decks. [What that changed about the conversation.]`,
		outcome: `Client review cycles compressed, and far less lost between design and build — the prototype is the specification, so there is no second translation step.

[Numbers once the firm has them: time on a matter, objections cleared per hour, whatever they actually measure.]`
	},
	{
		slug: 'aquinox',
		name: 'Aquinox',
		keywords: ['aquinox', 'asahi', 'connected', 'hardware', 'device'],
		summary:
			'A connected hardware and software experience for Asahi — 45% faster selection, 20% less product waste, double the perceived value in concept testing.',
		role: 'Product designer at Frog — led the experience end to end, hardware and software',
		period: '2023–2025',
		problem: `Aquinox is a connected product: hardware on one side, software on the other, and a decision in the middle that only makes sense when you consider both. Designing either half on its own produces something that works in a demo and fails on a bench.

[What was going wrong for the person using it — the reason the project existed at all.]`,
		approach: `I led the experience across both halves, which meant the interface could not be fitted around the hardware's constraints after the fact. The selection flow and the physical product had to be settled together, and the arguments about where a decision belonged — in the device or in the app — were the real work.

Selection was the centre of it: getting someone to the right choice quickly, with enough information to be confident and not so much that they stall. [The mechanism behind the 45% and the 20% — what you actually changed.]`,
		outcome: `Selection speed up 45%. Product waste down 20%, and the two are the same finding: most of the waste came from the wrong choice rather than from overuse. Perceived value doubled in concept testing.

[What you would do differently.]`
	}
];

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
		reasoning: `They asked about ${study.name} specifically. The card below carries the whole thing, so this line just hands over to it — summarising it here as well would be the same text twice.`,
		steps: [
			{
				label: `Opening the ${study.name} case study`,
				icon: 'read',
				tool: { name: 'read_case_study', input: { slug: study.slug } },
				ms: 850
			},
			{ label: 'Laying it out', icon: 'write', ms: 450 }
		],
		reply: `Here's ${study.name} — the problem, what I did, and what changed.`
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
		reasoning: `A question about the person, not the portfolio. Lead with the human half and let the work be something they can ask for.`,
		steps: [
			{
				label: 'Reading the bio',
				icon: 'read',
				tool: { name: 'read_profile', input: { field: 'bio' } },
				ms: 700
			}
		],
		artifact: { kind: 'about' },
		reply: `I'm Dzaky Rosihan.

- Based in **Melbourne, Australia**.
- Amateur musician — it goes out under the name **LUGIALAZERR**.
- Training casually for an **Ironman**, which is mostly an exercise in finding out how early I can get up.
- Building daily games at [summit.party](https://summit.party), for no better reason than that they're fun to make.
- Product designer by day: five-plus years turning technically complex, ambiguous systems into something people can actually use.

Ask about the work and I'll go into it.`
	},
	{
		id: 'projects',
		followUps: ['Tell me about the Kmart work', 'Why should I hire him?'],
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
		strongKeywords: ['suzuki', 'star casino', 'western power', 'stockland', 'frog'],
		reasoning: `An overview question. Hand over the cards and let them pick — dumping three full case studies here would not get read.`,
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
		reply: `Three worth a look — pick one and I'll walk you through it.

Also at Frog: Suzuki, a mobility platform with 1M+ downloads; Star Casino, onboarding for 10M+ users; Western Power, outage reporting for 2.6M residents; and Stockland's shopping-centre sites. Ask about any of those by name.`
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
			'use'
		],
		reasoning: `Tools question. Worth splitting craft from the things that are really just file formats, and being honest about the code side.`,
		steps: [
			{
				label: 'Checking the toolkit',
				icon: 'search',
				tool: { name: 'read_profile', input: { field: 'skills' } },
				ms: 650
			}
		],
		reply: `- **Product** — product strategy, discovery-to-launch ownership, customer research, usability testing, KPI definition, executive storytelling.
- **Design** — complex systems and workflow design, interaction and visual design, design systems, high-fidelity prototyping, motion, accessibility to WCAG 2.1. Figma day to day.
- **Code** — JavaScript, React, Next.js, HTML and CSS, Git, SQL, Supabase, REST APIs. Enough to prototype in the real thing and to be precise with engineers.
- **AI** — prompt and context engineering, agent orchestration over MCP, conversational and voice UX. I've built internal agents and custom MCP connectors for Miro, Basecamp and workforce systems.

This site is SvelteKit on Cloudflare, and I wrote it.`
	},
	{
		id: 'resume',
		followUps: ['Why should I hire him?', 'How can I contact him?'],
		keywords: ['resume', 'cv', 'experience', 'career', 'history', 'years', 'worked', 'where'],
		reasoning: `They want the track record. Hand over the document itself rather than paraphrasing it — a resume is a thing you scan, not a thing you read out.`,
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
			{ label: 'Summarising the last few roles', icon: 'write', ms: 550 }
		],
		artifact: { kind: 'resume' },
		// Deliberately one line. The sheet below is the answer — restating the
		// roles here would be the same resume twice, once badly.
		reply: `Here it is in full.`
	},
	{
		id: 'process',
		followUps: ['Show me an interesting case study', 'Why should I hire him?'],
		keywords: ['process', 'approach', 'method', 'workflow', 'how do you', 'how does'],
		// Without these, "how do you work" ties with the projects topic on the
		// word "work" and loses on declaration order.
		strongKeywords: ['design process', 'how do you work', 'ways of working', 'your approach'],
		reasoning: `Process questions go wrong when they turn into a diagram. Describe what he actually does instead.`,
		steps: [{ label: 'Writing it out', icon: 'write', ms: 700 }],
		reply: `Understand the problem properly, build the smallest real thing that tests it, then stay with engineering until it ships. Nothing unusual in the stages — the parts worth describing are the habits.

I go to where the work happens before I design for it. The Kmart assistant started with 50+ hours on the shop floor, and most of what shipped came out of that rather than out of the brief.

I prototype in code rather than in prototyping tools. A content-heavy screen behaves nothing like a Figma frame at real volume, and the decisions that matter only show up once the data is real. It also removes a translation step: engineering gets the thing, not a description of it.

I'd rather argue early than hand over cleanly. [The disagreement you're proudest of having had — the one where being right mattered more than being easy to work with.]`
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
		reasoning: `A pitch question. Argue it from the work rather than from adjectives — anyone can claim to be collaborative.`,
		steps: [
			{ label: 'Pulling the track record', icon: 'search', ms: 700 },
			{
				label: 'Checking it against the case studies',
				icon: 'graph',
				tool: { name: 'list_case_studies', input: { field: 'outcome' } },
				ms: 650
			}
		],
		reply: `Three answers, and they are the same answer: I close the gap between the idea and the thing that ships.

I work end to end. Discovery and product strategy at the front, interaction and interface design through the middle, then working code prototypes and close work with engineering until it is live. You are not hiring a hand-off.

I prototype in code, not in Figma. A content-heavy screen behaves nothing like a frame at real volume, and the decisions that matter only surface once the data is real. Engineering gets the thing, not a description of it.

And I have done it on problems that resist it. A voice AI assistant live across 300+ Kmart stores. An AI-assisted legal workflow for a global law firm at Ember AI. Two years at Frog on Asahi, Suzuki, Star and Western Power — 1M+ downloads, 10M+ users, outage reporting for 2.6M residents.

Ask about any of those and I will walk you through what was actually hard about it.`
	},
	{
		id: 'contact',
		followUps: ['Show me an interesting case study', 'Show me his resume'],
		keywords: ['contact', 'email', 'reach', 'hire', 'hiring', 'available', 'freelance', 'touch'],
		// "available for work" would otherwise tie with the projects topic on
		// "work" and lose on declaration order.
		strongKeywords: ['contact', 'available', 'hiring', 'freelance', 'get in touch'],
		reasoning: `Make this one short. Every extra sentence is a reason not to send the email.`,
		steps: [{ label: 'Fetching contact details', icon: 'read', ms: 500 }],
		reply: `- **Email** — [dzakyayrosihan@gmail.com](mailto:dzakyayrosihan@gmail.com)
- **LinkedIn** — [linkedin.com/in/dzakyarosihan](https://www.linkedin.com/in/dzakyarosihan)
- **Portfolio** — [dzakyr.framer.media](https://dzakyr.framer.media)

Melbourne, Australia. Currently [open to work / booked until month].`
	},
	...CASE_STUDIES.map(caseStudyTopic)
];

export const FALLBACK: Topic = {
	id: 'fallback',
	keywords: [],
	followUps: ['Who is Dzaky?', 'Show me an interesting case study'],
	reasoning: `Nothing in that maps to a topic I hold. Say what I can cover rather than guessing at an answer.`,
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
	reply: `I can cover:

- Who Dzaky is and how he works
- The case studies — ${CASE_STUDIES.map((s) => s.name).join(', ')}
- What's in his toolkit
- His resume
- How to reach him

Which of those would be useful?`
};

/** Highest-scoring topic answers; a named case study outweighs a generic ask. */
export function matchTopic(text: string): Topic {
	const haystack = text.toLowerCase();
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
