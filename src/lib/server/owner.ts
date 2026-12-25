/**
 * Dzaky's own browsers: the ones that have unlocked telemetry. They carry a
 * cookie for the whole domain (so telemetry.dzakypt.com can mark the browser
 * for dzakypt.com too), and nothing from them is logged.
 *
 * The cookie's value is signed with the telemetry PIN, so it can't be made
 * up: only someone who has entered the PIN gets one. Change the PIN and
 * every old cookie stops counting.
 */
import { env } from 'cloudflare:workers';
import { TELEMETRY_PIN } from '$app/env/private';

const NAME = 'dz_owner';
/** Two years: long enough to forget about. */
const MAX_AGE = 2 * 365 * 24 * 60 * 60;

let token: Promise<string | null> | undefined;

/** The value an owner's cookie holds: an HMAC of a fixed label with the PIN. */
function ownerToken() {
	token ??= (async () => {
		const pin = env.TELEMETRY_PIN ?? TELEMETRY_PIN;
		if (!pin) return null;
		const key = await crypto.subtle.importKey(
			'raw',
			new TextEncoder().encode(pin),
			{ name: 'HMAC', hash: 'SHA-256' },
			false,
			['sign']
		);
		const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('dzakypt owner'));
		return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
	})();
	return token;
}

/** This request comes from one of Dzaky's browsers. */
export async function isOwner(request: Request) {
	const sent = request.headers.get('cookie')?.match(/(?:^|;\s*)dz_owner=([0-9a-f]{64})/)?.[1];
	if (!sent) return false;
	return sent === (await ownerToken());
}

/** The Set-Cookie header that marks this browser as Dzaky's, on every
    dzakypt.com address at once (host-only anywhere else, such as dev). */
export async function ownerCookie(url: URL) {
	const value = await ownerToken();
	if (!value) return null;
	const domain = url.hostname === 'dzakypt.com' || url.hostname.endsWith('.dzakypt.com');
	return [
		`${NAME}=${value}`,
		'Path=/',
		`Max-Age=${MAX_AGE}`,
		'HttpOnly',
		'SameSite=Lax',
		...(domain ? ['Domain=dzakypt.com'] : []),
		...(url.protocol === 'https:' ? ['Secure'] : [])
	].join('; ');
}
