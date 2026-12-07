/**
 * A small Markdown subset, parsed to data rather than to HTML.
 *
 * Nothing here produces a string of markup, and `Markdown.svelte` renders the
 * result with ordinary Svelte elements — so there is no `{@html}` anywhere and
 * every piece of text is escaped by the framework. That matters more than it
 * looks: the moment a model is answering instead of `content.ts`, this is
 * untrusted input, and a renderer that builds HTML would need sanitising to be
 * safe. This one cannot inject markup even in principle.
 *
 * The subset is what a chat model actually emits: headings, bullet and
 * numbered lists, blockquotes, fenced and inline code, bold, italic, links.
 * Tables, images, footnotes and nested lists are deliberately absent — add one
 * when something needs it, not before.
 *
 * It also has to survive being handed half a sentence. Text arrives a token at
 * a time, so every unterminated construct has a defined reading: an unclosed
 * fence runs to the end, and an unmatched `**` is just two asterisks.
 */

export type Span =
	| { kind: 'text'; text: string }
	| { kind: 'strong'; text: string }
	| { kind: 'em'; text: string }
	| { kind: 'code'; text: string }
	| { kind: 'link'; text: string; href: string; external: boolean };

export type Block =
	| { kind: 'p'; spans: Span[] }
	| { kind: 'h'; level: 3 | 4; spans: Span[] }
	| { kind: 'ul'; items: Span[][] }
	| { kind: 'ol'; start: number; items: Span[][] }
	| { kind: 'quote'; spans: Span[] }
	| { kind: 'pre'; text: string };

/**
 * Inline constructs, in precedence order. Code first so backticks win over
 * everything inside them; links before emphasis so a bracketed label keeps its
 * asterisks; `**` before `*` or the opening pair would match as italic.
 */
const INLINE =
	/`([^`\n]+)`|\[([^\]\n]+)\]\(([^()\s]+)\)|\*\*([^\n]+?)\*\*|__([^\n]+?)__|\*([^*\n]+?)\*|_([^_\n]+?)_/g;

/**
 * Only schemes that cannot execute. A model writing `javascript:` or a `data:`
 * URL — because it was told to, or because it read one somewhere — gets a
 * plain-text link label instead of a working one.
 */
function safeHref(raw: string): string | null {
	const href = raw.trim();
	if (/^(https?:|mailto:)/i.test(href)) return href;
	// Relative and anchor links stay, since they can only reach this site.
	if (/^[/#]/.test(href)) return href;
	return null;
}

/**
 * A construct that has been opened and not yet closed — the state every one of
 * them passes through while it is being typed out, a character at a time.
 * Matched only against the tail the pass above left behind, so anything here is
 * unmatched by definition.
 *
 * Deliberately not `_` or `__`: a lone underscore turns up in ordinary text far
 * more often than a lone asterisk, and italicising the rest of a sentence
 * because someone wrote `snake_case` is worse than the markers it saves. For
 * the same reason an asterisk followed by a space is left alone — that is
 * multiplication or a footnote, not emphasis anyone is partway through.
 */
const OPEN = /`([^\n]*)$|\[([^\]\n]*)(?:\][^\n]*)?$|\*\*(?!\s)([^\n]*)$|\*(?![\s*])([^\n]*)$/;

/**
 * @param streaming Whether more text is still coming. While it is, an opener
 * with no closer yet is read as the construct it is about to be, so the
 * markers never flash up as literal `**` in front of the reader. Once the text
 * has landed, an unmatched `**` is just two asterisks again — by then it is
 * what the writer meant, not a half-typed word.
 */
export function parseInline(text: string, streaming = false): Span[] {
	const spans: Span[] = [];
	let at = 0;

	INLINE.lastIndex = 0;
	for (let m = INLINE.exec(text); m; m = INLINE.exec(text)) {
		if (m.index > at) spans.push({ kind: 'text', text: text.slice(at, m.index) });

		const [, code, label, href, strongA, strongB, emA, emB] = m;
		if (code !== undefined) {
			spans.push({ kind: 'code', text: code });
		} else if (label !== undefined && href !== undefined) {
			const safe = safeHref(href);
			if (safe) {
				spans.push({
					kind: 'link',
					text: label,
					href: safe,
					external: /^https?:/i.test(safe)
				});
			} else {
				// Keep the words, drop the link. Silently deleting the text would
				// lose part of the answer.
				spans.push({ kind: 'text', text: label });
			}
		} else if (strongA !== undefined || strongB !== undefined) {
			spans.push({ kind: 'strong', text: (strongA ?? strongB) as string });
		} else {
			spans.push({ kind: 'em', text: (emA ?? emB) as string });
		}

		at = m.index + m[0].length;
	}

	const rest = text.slice(at);
	if (!rest) return spans;

	const open = streaming ? OPEN.exec(rest) : null;
	if (!open) {
		spans.push({ kind: 'text', text: rest });
		return spans;
	}

	if (open.index > 0) spans.push({ kind: 'text', text: rest.slice(0, open.index) });

	const [, code, label, strong, em] = open;
	if (code !== undefined) spans.push({ kind: 'code', text: code });
	// A link being typed shows its words and no brackets. The href is not
	// there yet, so there is nothing to link to and nothing to vet.
	else if (label !== undefined) spans.push({ kind: 'text', text: label });
	else if (strong !== undefined) spans.push({ kind: 'strong', text: strong });
	else spans.push({ kind: 'em', text: em as string });

	return spans;
}

const HEADING = /^(#{1,6})\s+(.*)$/;
const BULLET = /^[-*+]\s+(.*)$/;
const NUMBER = /^(\d{1,9})[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const FENCE = /^\s*```/;

/**
 * A list marker typed but not yet followed by its text. Only ever tested
 * against the last line of a source still streaming in: a lone `-` in finished
 * prose is a dash and stays one, but a lone `-` at the point the text runs out
 * is a bullet one character from existing. Without this the line misses
 * `BULLET` — which wants whitespace after the marker — falls through to a
 * paragraph, and the reader watches a stray dash drop out of the list and snap
 * back into it a frame later.
 */
const OPEN_ITEM = /^([-*+]|\d{1,9}[.)])[ \t]*$/;

export function parseMarkdown(source: string, streaming = false): Block[] {
	const inline = (text: string) => parseInline(text, streaming);
	const lines = source.split('\n');
	const blocks: Block[] = [];
	/** Lines of the paragraph being accumulated, if any. */
	let para: string[] = [];

	const flush = () => {
		if (para.length === 0) return;
		// Joined with newlines, not spaces: single line breaks are meaningful in
		// a chat reply — a résumé entry is a title and a line under it, not one
		// run-on sentence — and the paragraph keeps `pre-wrap` to show them.
		blocks.push({ kind: 'p', spans: inline(para.join('\n')) });
		para = [];
	};

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];

		if (FENCE.test(line)) {
			flush();
			const body: string[] = [];
			i++;
			// An unterminated fence runs to the end, which is the state every
			// fenced block passes through while it is still streaming in.
			while (i < lines.length && !FENCE.test(lines[i])) body.push(lines[i++]);
			blocks.push({ kind: 'pre', text: body.join('\n') });
			continue;
		}

		if (line.trim() === '') {
			flush();
			continue;
		}

		// Dropped rather than rendered: the next character to arrive turns it
		// into a real item, and showing nothing for that one frame is quieter
		// than showing a dash that is about to stop being one. The caret stays
		// on the item above until the new one has something to carry it.
		if (streaming && i === lines.length - 1 && OPEN_ITEM.test(line)) {
			flush();
			continue;
		}

		const heading = HEADING.exec(line);
		if (heading) {
			flush();
			// Capped at two levels. The transcript already has an h2 per turn, so
			// anything deeper than h4 would skip levels in the document outline.
			blocks.push({
				kind: 'h',
				level: heading[1].length <= 2 ? 3 : 4,
				spans: inline(heading[2])
			});
			continue;
		}

		const quote = QUOTE.exec(line);
		if (quote) {
			flush();
			const body = [quote[1]];
			while (i + 1 < lines.length) {
				const next = QUOTE.exec(lines[i + 1]);
				if (!next) break;
				body.push(next[1]);
				i++;
			}
			blocks.push({ kind: 'quote', spans: inline(body.join('\n')) });
			continue;
		}

		const bullet = BULLET.exec(line);
		if (bullet) {
			flush();
			const items = [bullet[1]];
			while (i + 1 < lines.length) {
				const next = BULLET.exec(lines[i + 1]);
				if (!next) break;
				items.push(next[1]);
				i++;
			}
			blocks.push({ kind: 'ul', items: items.map(inline) });
			continue;
		}

		const numbered = NUMBER.exec(line);
		if (numbered) {
			flush();
			const items = [numbered[2]];
			while (i + 1 < lines.length) {
				const next = NUMBER.exec(lines[i + 1]);
				if (!next) break;
				items.push(next[2]);
				i++;
			}
			// Honour the first number so a list that starts at 3 renders as 3.
			blocks.push({
				kind: 'ol',
				start: Number(numbered[1]),
				items: items.map(inline)
			});
			continue;
		}

		para.push(line);
	}

	flush();
	return blocks;
}
