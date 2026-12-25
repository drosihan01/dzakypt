/**
 * POST /api/telemetry — the PIN-locked dashboard at /telemetry.
 *
 * Totals, plus a live feed of what visitors do. Never a question, an answer
 * or anything finer than a country: the feed says who (the pseudonym) did
 * what kind of thing (opened a page, tapped a topic, asked the AI, followed
 * a link), so a guessed PIN gives away nothing anyone typed.
 *
 * `{ pin, after }` asks for the feed alone, only what's newer than event
 * `after`: the page polls with it.
 *
 * Entering the PIN also marks that browser as Dzaky's: it sends its
 * pseudonym, whose rows are deleted here, and logs nothing from then on.
 *
 * Bots that pass for browsers (they run the page, so they log like one)
 * are labelled here, not dropped: data-centre networks, no language, the
 * window sizes headless browsers open at. The feed greys them out and the
 * totals leave them out, old rows included.
 *
 * The PIN is a secret (`wrangler secret put TELEMETRY_PIN`; `.env`
 * locally), never in the code. A few tries a minute per address keeps four
 * digits from being guessed by script.
 */
import { env } from 'cloudflare:workers';
import { TELEMETRY_PIN } from '$app/env/private';
import { ownerCookie } from '#lib/server/owner.js';
import type { RequestHandler } from './$types';

const RANGES = new Set([7, 30, 90]);
const PER_MINUTE = 10;
const hits = new Map<string, number[]>();

/** Per isolate, behind Cloudflare's own limiter. */
function allow(key: string) {
	const now = Date.now();
	const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
	recent.push(now);
	hits.set(key, recent);
	if (hits.size > 5000) hits.delete(hits.keys().next().value!);
	return recent.length <= PER_MINUTE;
}

const reply = (status: number, body: object, cookie?: string | null) =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			'content-type': 'application/json',
			'cache-control': 'no-store',
			...(cookie ? { 'set-cookie': cookie } : {})
		}
	});

/** Days are counted on Melbourne's clock (AEDT; close enough in winter). */
const DAY = `date(at, '+11 hours')`;

/** Networks that are data centres, scanners and proxies, not people at home or on a phone. */
const DATA_CENTRES = [
	'Google LLC',
	'Amazon',
	'Microsoft',
	'DigitalOcean',
	'Linode',
	'Akamai',
	'OVH',
	'Hetzner',
	'Hurricane Electric',
	'LogicWeb',
	'Fortinet',
	'Palo Alto Networks',
	'Oracle',
	'Alibaba',
	'Tencent',
	'Choopa',
	'Vultr',
	'Contabo',
	'M247',
	'Datacamp',
	'Leaseweb',
	'Scaleway',
	'Censys',
	'Cloudflare',
	'UAB code200',
	'truview'
];

/** True (1) for a row that looks like a bot. Never null, so NOT works on it. */
const BOT = `(
	coalesce(language, '') = ''
	OR coalesce(screen, '') IN ('800x600', '1024x1024')
	OR ${DATA_CENTRES.map((n) => `coalesce(network, '') LIKE '${n}%'`).join(' OR ')}
)`;

/** Where an outbound click or copy went, in words. */
function destination(target: string) {
	const copied = target.startsWith('copy:');
	const url = copied ? target.slice(5) : target;
	if (url.startsWith('mailto:')) return copied ? 'Email copied' : 'Email opened';
	if (url.includes('linkedin.com')) return copied ? 'LinkedIn copied' : 'LinkedIn opened';
	if (url.includes('calendar.app.google') || url.includes('calendar.google'))
		return 'Calendar opened';
	if (url.includes('summit.party')) return 'summit.party';
	if (/spotify|distrokid/.test(url)) return 'Music';
	if (/apps\.apple|play\.google/.test(url)) return 'App stores';
	return 'Other links';
}

type FeedRow = {
	id: number;
	at: string;
	visitor: string | null;
	kind: string;
	topic: string | null;
	outcome: string | null;
	ms: number | null;
	tools: string | null;
	path: string | null;
	target: string | null;
	referrer: string | null;
	country: string | null;
	device: string | null;
	bot: number;
};

function percentile(sorted: number[], p: number) {
	if (!sorted.length) return null;
	return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

export const POST: RequestHandler = async ({ request, url, getClientAddress }) => {
	const ip = request.headers.get('cf-connecting-ip') ?? getClientAddress();
	const limiter = env.TELEMETRY_LIMIT;
	const limited = limiter ? !(await limiter.limit({ key: ip })).success : false;
	if (limited || !allow(ip)) return reply(429, { error: 'slow_down' });

	const body = (await request.json().catch(() => null)) as {
		pin?: unknown;
		days?: unknown;
		forget?: unknown;
		after?: unknown;
	} | null;
	const pin = env.TELEMETRY_PIN ?? TELEMETRY_PIN;
	if (!pin) return reply(503, { error: 'unavailable' });
	if (typeof body?.pin !== 'string' || body.pin !== pin) return reply(401, { error: 'wrong_pin' });

	const db = env.ANALYTICS;
	if (!db) return reply(503, { error: 'unavailable' });

	// The PIN was entered in this browser, so it is Dzaky's own: what it
	// logged before it was marked comes out, so his visits don't count.
	if (typeof body.forget === 'string' && body.forget.trim())
		await db
			.prepare('DELETE FROM events WHERE visitor = ?')
			.bind(body.forget.trim().slice(0, 60))
			.run();

	// The feed: the newest events, each as who did what, nothing typed.
	const after = Number.isInteger(body.after) ? (body.after as number) : 0;
	const feed = await db
		.prepare(
			`SELECT id, at, visitor, kind, topic, outcome, ms, tools, path, target, referrer, country, device,
				${BOT} AS bot
			FROM events WHERE id > ? ORDER BY id DESC LIMIT 60`
		)
		.bind(after)
		.all<FeedRow>()
		.then((r) =>
			(r.results ?? []).map((e) => ({
				...e,
				target: e.target ? destination(e.target) : null,
				bot: Boolean(e.bot)
			}))
		);
	if (body.after !== undefined) return reply(200, { feed });

	const days = RANGES.has(Number(body.days)) ? Number(body.days) : 30;
	const since = new Date(Date.now() - days * 86_400_000).toISOString();
	// Every total counts people only: `humans` is the log without the bots.
	const q = <T>(sql: string) =>
		db
			.prepare(`WITH humans AS (SELECT * FROM events WHERE NOT ${BOT}) ${sql}`)
			.bind(since)
			.all<T>()
			.then((r) => r.results ?? []);

	const [totals, daily, topics, clicks, timings, countries, devices, tools, bots] =
		await Promise.all([
			q<Record<string, number | string | null>>(`
			SELECT
				count(DISTINCT visitor) AS visitors,
				count(DISTINCT CASE WHEN chat IS NOT NULL THEN visitor || '|' || chat END) AS conversations,
				sum(kind = 'view') AS views,
				sum(kind IN ('ask', 'tap')) AS questions,
				sum(kind = 'ask') AS asks,
				sum(kind = 'ask' AND outcome = 'answered') AS answered,
				sum(kind = 'ask' AND outcome = 'error') AS errors,
				sum(kind = 'ask' AND outcome = 'rate_limited') AS limited,
				sum(kind = 'rate' AND outcome = 'up') AS up,
				sum(kind = 'rate' AND outcome = 'down') AS down,
				max(at) AS last
			FROM humans WHERE at >= ?`),
			q<{ day: string; visitors: number; questions: number }>(`
			SELECT ${DAY} AS day, count(DISTINCT visitor) AS visitors, sum(kind IN ('ask', 'tap')) AS questions
			FROM humans WHERE at >= ? GROUP BY day ORDER BY day`),
			q<{ topic: string; n: number }>(`
			SELECT topic, count(*) AS n FROM humans
			WHERE at >= ? AND kind IN ('ask', 'tap') AND topic IS NOT NULL
			GROUP BY topic ORDER BY n DESC LIMIT 6`),
			q<{ target: string; n: number }>(`
			SELECT target, count(*) AS n FROM humans
			WHERE at >= ? AND kind = 'click' AND target IS NOT NULL GROUP BY target`),
			q<{ ms: number }>(`
			SELECT ms FROM humans
			WHERE at >= ? AND kind = 'ask' AND outcome = 'answered' AND ms IS NOT NULL
			ORDER BY ms LIMIT 5000`),
			q<{ label: string; n: number }>(`
			SELECT country AS label, count(DISTINCT visitor) AS n FROM humans
			WHERE at >= ? AND country IS NOT NULL GROUP BY country ORDER BY n DESC LIMIT 5`),
			q<{ label: string; n: number }>(`
			SELECT device AS label, count(DISTINCT visitor) AS n FROM humans
			WHERE at >= ? AND device IS NOT NULL GROUP BY device ORDER BY n DESC`),
			q<{ tools: string }>(`
			SELECT tools FROM humans WHERE at >= ? AND kind = 'ask' AND tools IS NOT NULL AND tools != ''`),
			q<{ n: number }>(`SELECT count(DISTINCT visitor) AS n FROM events WHERE at >= ? AND ${BOT}`)
		]);

	// Every day in the range, quiet ones as zero, so the chart has no gaps.
	const byDay = new Map(daily.map((d) => [d.day, d]));
	const series = Array.from({ length: days }, (_, i) => {
		const day = new Date(Date.now() + 11 * 3_600_000 - (days - 1 - i) * 86_400_000)
			.toISOString()
			.slice(0, 10);
		const hit = byDay.get(day);
		return { day, visitors: hit?.visitors ?? 0, questions: hit?.questions ?? 0 };
	});

	const outbound = new Map<string, number>();
	for (const c of clicks) {
		const where = destination(c.target);
		outbound.set(where, (outbound.get(where) ?? 0) + c.n);
	}

	const toolCounts = new Map<string, number>();
	for (const row of tools)
		for (const name of row.tools
			.split(',')
			.map((t) => t.trim())
			.filter(Boolean))
			toolCounts.set(name, (toolCounts.get(name) ?? 0) + 1);

	const ms = timings.map((t) => t.ms);
	const top = (m: Map<string, number>, n = 6) =>
		[...m]
			.sort((a, b) => b[1] - a[1])
			.slice(0, n)
			.map(([label, n]) => ({ label, n }));

	return reply(
		200,
		{
			days,
			totals: totals[0] ?? {},
			latency: { p50: percentile(ms, 50), p95: percentile(ms, 95), n: ms.length },
			series,
			topics,
			outbound: top(outbound),
			countries,
			devices,
			tools: top(toolCounts, 5),
			bots: bots[0]?.n ?? 0,
			feed
		},
		// The PIN was right: this browser is Dzaky's, on every dzakypt.com
		// address, so the main site stops logging it too.
		await ownerCookie(url)
	);
};
