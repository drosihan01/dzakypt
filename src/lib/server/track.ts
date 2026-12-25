/**
 * The visitor log: one row per thing someone does on the site, in the D1
 * table described in migrations/0001_events.sql. The privacy policy on the
 * home screen lists every field written here; keep the two in step.
 *
 * Never stored: the IP address (the rate limits use it, then it is gone), and
 * any email address or phone number typed into a question.
 *
 * Visitors in the EEA, the UK and Switzerland are logged only with their
 * consent: the browser asks first, and rows from there without it are
 * dropped here too. Nothing is logged from Dzaky's own browsers (owner.ts).
 * Rows are kept for twelve months, then deleted.
 */
import { env, waitUntil } from 'cloudflare:workers';
import { isOwner } from './owner.js';

export type Kind = 'ask' | 'tap' | 'view' | 'click' | 'rate';

export type Row = {
	/** The browser says the visitor agreed (or, outside the EEA, didn't object). */
	consented?: boolean;
	visitor?: string;
	kind: Kind;
	chat?: string;
	question?: string;
	answer?: string;
	topic?: string;
	outcome?: string;
	ms?: number;
	tools?: string;
	path?: string;
	target?: string;
	referrer?: string;
	screen?: string;
};

const COLUMNS = [
	'visitor',
	'kind',
	'chat',
	'question',
	'answer',
	'topic',
	'outcome',
	'ms',
	'tools',
	'path',
	'target',
	'referrer',
	'country',
	'region',
	'city',
	'timezone',
	'network',
	'language',
	'browser',
	'os',
	'device',
	'screen'
] as const;

/** The EU, plus Iceland, Liechtenstein and Norway: where consent comes first. */
const EEA = new Set([
	'AT',
	'BE',
	'BG',
	'HR',
	'CY',
	'CZ',
	'DK',
	'EE',
	'FI',
	'FR',
	'DE',
	'GR',
	'HU',
	'IE',
	'IT',
	'LV',
	'LT',
	'LU',
	'MT',
	'NL',
	'PL',
	'PT',
	'RO',
	'SK',
	'SI',
	'ES',
	'SE',
	'IS',
	'LI',
	'NO',
	// Not in the EEA, but the same rule: consent before anything is stored.
	'GB',
	'CH'
]);

/** Cloudflare's country for this request. */
function country(request: Request) {
	return (request as { cf?: { country?: string } }).cf?.country;
}

/** Whether a visitor needs to be asked before anything is logged. */
export function inEEA(request: Request) {
	const c = country(request);
	return c ? EEA.has(c) : false;
}

/** How long a row is kept: the privacy policy promises twelve months. */
const PURGE = `DELETE FROM events WHERE at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-12 months')`;

const SQL = `INSERT INTO events (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`;

/** Crawlers, link previews and headless browsers: not visitors. */
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python|node-fetch|axios/i;

/** Emails and phone numbers, out of anything a visitor wrote. */
export function redact(text: string) {
	return (
		text
			.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
			// Nine digits or more, so a year range like 2019-2024 stays.
			.replace(/\+?\d[\d\s().-]{7,}\d/g, (run) =>
				run.replace(/\D/g, '').length >= 9 ? '[phone]' : run
			)
	);
}

/** A short field from the browser: trimmed, capped, empty as null. */
export function field(value: unknown, max = 200) {
	return typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : undefined;
}

function browser(ua: string) {
	if (/Edg\//.test(ua)) return 'Edge';
	if (/OPR\/|Opera/.test(ua)) return 'Opera';
	if (/SamsungBrowser/.test(ua)) return 'Samsung Internet';
	if (/Firefox\/|FxiOS/.test(ua)) return 'Firefox';
	if (/Chrome\/|CriOS/.test(ua)) return 'Chrome';
	if (/Safari\//.test(ua)) return 'Safari';
	return 'Other';
}

function os(ua: string) {
	if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
	if (/Android/.test(ua)) return 'Android';
	if (/Windows/.test(ua)) return 'Windows';
	if (/Mac OS X|Macintosh/.test(ua)) return 'macOS';
	if (/CrOS/.test(ua)) return 'ChromeOS';
	if (/Linux/.test(ua)) return 'Linux';
	return 'Other';
}

function device(ua: string) {
	if (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) return 'tablet';
	if (/Mobi|iPhone|Android/.test(ua)) return 'mobile';
	return 'desktop';
}

/**
 * Write one row once the response has gone, so a visitor never waits on it.
 * Without the database (it is missing, or the write fails) nothing breaks.
 */
export function track(request: Request, row: Row) {
	const db = env.ANALYTICS;
	const ua = request.headers.get('user-agent') ?? '';
	if (!db || BOT.test(ua)) return;
	if (inEEA(request) && !row.consented) return;

	// Cloudflare's own guess from the connection: a city, not an address.
	const cf = ((request as { cf?: Record<string, unknown> }).cf ?? {}) as Record<
		string,
		string | undefined
	>;
	const { consented: _, ...fields } = row;
	const values: Partial<Record<(typeof COLUMNS)[number], unknown>> = {
		...fields,
		question: row.question && redact(row.question).slice(0, 2000),
		answer: row.answer?.slice(0, 8000),
		chat: row.chat && redact(row.chat),
		country: cf.country,
		region: cf.region,
		city: cf.city,
		timezone: cf.timezone,
		network: cf.asOrganization,
		language: request.headers.get('accept-language')?.split(',')[0]?.trim(),
		browser: browser(ua),
		os: os(ua),
		device: device(ua)
	};

	// The purge rides along with each write: indexed on `at`, so it costs
	// next to nothing when there's nothing old enough, and the log never
	// holds a row past its twelve months for longer than a quiet spell.
	const write = isOwner(request)
		.then((owner) =>
			owner
				? undefined
				: db
						.prepare(SQL)
						.bind(...COLUMNS.map((c) => values[c] ?? null))
						.run()
						.then(() => db.prepare(PURGE).run())
		)
		.catch((err: unknown) =>
			console.error('track failed', err instanceof Error ? err.message : err)
		);
	waitUntil(write);
}
