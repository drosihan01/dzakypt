import type { Reroute } from '@sveltejs/kit/hooks';

/** telemetry.dzakypt.com is the telemetry page, at its root. */
export const reroute: Reroute = ({ url }) => {
	if (url.hostname.startsWith('telemetry.') && url.pathname === '/') return '/telemetry';
};
