/**
 * POST /api/track — what happens in the browser, for the visitor log: pages
 * viewed, prepared answers tapped, links followed, replies rated. Typed
 * questions are logged by /api/ask itself, with the answer.
 *
 * Sent with navigator.sendBeacon, so the body arrives as text. Always 204:
 * nothing on the page waits on it or cares if it fails.
 */
import { field, track, type Kind } from '#lib/server/track.js';
import type { RequestHandler } from './$types';

const KINDS = new Set<Kind>(['tap', 'view', 'click', 'rate']);
const PER_MINUTE = 60;
const hits = new Map<string, number[]>();

/** Per isolate, enough to stop a script filling the table. */
function allow(key: string) {
	const now = Date.now();
	const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
	recent.push(now);
	hits.set(key, recent);
	if (hits.size > 5000) hits.delete(hits.keys().next().value!);
	return recent.length <= PER_MINUTE;
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const done = new Response(null, { status: 204 });
	if (!allow(request.headers.get('cf-connecting-ip') ?? getClientAddress())) return done;

	let body: Record<string, unknown>;
	try {
		body = JSON.parse(await request.text());
	} catch {
		return done;
	}
	const kind = body?.kind as Kind;
	if (!KINDS.has(kind)) return done;

	track(request, {
		consented: body.track === true,
		kind,
		visitor: field(body.visitor, 60),
		chat: field(body.chat, 80),
		question: field(body.question, 600),
		topic: field(body.topic, 80),
		outcome: field(body.outcome, 40),
		path: field(body.path, 300),
		target: field(body.target, 500),
		referrer: field(body.referrer, 200),
		screen: field(body.screen, 20)
	});
	return done;
};
