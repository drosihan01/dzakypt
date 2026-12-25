/**
 * GET /api/region — whether this visitor is somewhere the visitor log asks
 * for consent before anything is stored (the EEA, the UK, Switzerland), from
 * Cloudflare's country for the connection; and whether this is one of
 * Dzaky's own browsers, which are never logged. Nothing about the visitor is
 * kept.
 *
 * `?region=eea` forces the consent answer in development, to test the prompt.
 */
import { dev } from '$app/env';
import { isOwner } from '#lib/server/owner.js';
import { inEEA } from '#lib/server/track.js';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request, url }) =>
	json(
		{
			eea: inEEA(request) || (dev && url.searchParams.get('region') === 'eea'),
			owner: await isOwner(request)
		},
		{ headers: { 'cache-control': 'private, no-store' } }
	);
