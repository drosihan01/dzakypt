/**
 * GET /api/region — whether this visitor is in the EEA, where the visitor log
 * asks for consent before anything is stored. From Cloudflare's country for
 * the connection; nothing about the visitor is kept.
 *
 * `?region=eea` forces the EEA answer in development, to test the prompt.
 */
import { dev } from '$app/env';
import { inEEA } from '#lib/server/track.js';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ request, url }) =>
	json(
		{ eea: inEEA(request) || (dev && url.searchParams.get('region') === 'eea') },
		{ headers: { 'cache-control': 'private, no-store' } }
	);
