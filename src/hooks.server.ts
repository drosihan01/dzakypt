import type { Handle } from '@sveltejs/kit/hooks';

const SITE = 'https://dzakypt.com';
const TELEMETRY = 'https://telemetry.dzakypt.com';

/** Temporary, so browsers don't hold on to it if the addresses change. */
const go = (location: string) => new Response(null, { status: 302, headers: { location } });

/**
 * Telemetry has its own address. The old path on the main site goes there,
 * and the subdomain serves nothing but telemetry: any other page on it goes
 * back to the main site. The API and the app's files work on both.
 */
export const handle: Handle = ({ event, resolve }) => {
	const { hostname, pathname } = event.url;
	const main = hostname === 'dzakypt.com' || hostname === 'www.dzakypt.com';
	const sub = hostname === 'telemetry.dzakypt.com';
	if (main && pathname === '/telemetry') return go(`${TELEMETRY}/`);
	if (sub && pathname !== '/' && !pathname.startsWith('/api/') && !pathname.startsWith('/_app/'))
		return go(
			pathname === '/telemetry' ? `${TELEMETRY}/` : `${SITE}${pathname}${event.url.search}`
		);
	return resolve(event);
};
