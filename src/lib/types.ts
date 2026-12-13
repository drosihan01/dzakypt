export type Role = 'user' | 'assistant';

/** Lifecycle of one agent step. `stopped` means the user interrupted it. */
export type StepState = 'running' | 'done' | 'stopped';

/**
 * A tool call behind a step. Shape follows Rovo's documented convention for
 * what goes inside a collapsed section — a tool name and the input it was
 * given — so the payload reads like the real thing rather than prose.
 */
export interface ToolCall {
	name: string;
	input: Record<string, string | number | boolean>;
}

/** Which glyph sits on the trail for this step. 'stopped' is used internally. */
export type StepIcon = 'think' | 'search' | 'read' | 'graph' | 'write' | 'stopped';

export interface Step {
	id: string;
	label: string;
	/** Defaults to 'graph'. */
	icon?: StepIcon;
	/** Optional second line, e.g. what a search actually returned. */
	detail?: string;
	/** When set, the step becomes a disclosure with the payload inside. */
	tool?: ToolCall;
	state: StepState;
}

/**
 * A specialised piece of UI attached to a reply, rendered instead of leaving
 * the content to prose. A case study is one; the resume is another. Each kind
 * carries only what its component needs to find its data — the data itself
 * lives in `content.ts`, never on the message, so a conversation restored from
 * storage picks up whatever the copy says today.
 *
 * Add a kind here, add a branch in `Artifact.svelte`, and set it on a topic.
 */
export type Artifact =
	| { kind: 'about' }
	| { kind: 'booking' }
	| { kind: 'case'; slug: string }
	| { kind: 'cases' }
	/** Email and LinkedIn with copy buttons, then the booking card. */
	| { kind: 'contact' }
	/** The joke paywall, after a visitor's free general questions run out. */
	| { kind: 'paywall' }
	| { kind: 'resume' };

/**
 * What the assistant is doing right now. `thinking` and `working` both render
 * progress UI; `writing` streams the answer; `done` is the settled state.
 */
export type Phase = 'thinking' | 'working' | 'writing' | 'done';

/** A web page a live answer drew on, shown as a badge under the reply. */
export interface Source {
	/** The site's domain, as the search grounding reports it. */
	title: string;
	uri: string;
}

export interface Message {
	id: string;
	role: Role;
	/** Rendered through `markdown.ts` — a small Markdown subset, parsed to data. */
	content: string;
	/** False while an assistant message is still streaming in. */
	done: boolean;

	// Assistant-only agent state.
	phase?: Phase;
	reasoning?: string;
	steps?: Step[];
	/** How long the thinking phase took, in milliseconds. */
	thinkingMs?: number;
	/** Set when this reply carries a specialised panel rather than only text. */
	artifact?: Artifact;
	/**
	 * Thumbs up or down on a reply. Nothing receives it — there is no backend —
	 * so it is kept with the conversation purely so a visitor's click sticks
	 * rather than springing back the moment they look away.
	 */
	rating?: 'up' | 'down';
	/** What to offer asking next. Copied off the topic when the reply starts. */
	followUps?: string[];
	/** Web pages a live answer looked at, from the company lookup. */
	sources?: Source[];
}

export interface Conversation {
	id: string;
	title: string;
	messages: Message[];
	updatedAt: number;
}
