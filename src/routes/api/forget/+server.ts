/**
 * POST /api/forget — deletes what was logged under a pseudonym before its
 * browser was marked as Dzaky's. Only for a browser carrying the owner
 * cookie (signed with the telemetry PIN), so nobody else can delete rows.
 *
 * Needed because telemetry lives on its own subdomain: unlocking there marks
 * the browser for the whole domain, but can't see the pseudonym dzakypt.com
 * stored, so the main site sends it here the next time it loads.
 */
import { env } from 'cloudflare:workers';
import { field } from '#lib/server/track.js';
import { isOwner } from '#lib/server/owner.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	const done = new Response(null, { status: 204 });
	if (!(await isOwner(request))) return new Response(null, { status: 403 });
	const body = (await request.json().catch(() => null)) as { visitor?: unknown } | null;
	const visitor = field(body?.visitor, 60);
	if (!visitor || !env.ANALYTICS) return done;
	await env.ANALYTICS.prepare('DELETE FROM events WHERE visitor = ?').bind(visitor).run();
	return done;
};
