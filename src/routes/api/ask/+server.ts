/**
 * POST /api/ask — the live answer for anything the scripted topics miss.
 *
 * Streams newline-delimited JSON, one event per line, so the transcript can
 * show real tool calls on its trail as they happen and type the answer in as
 * it arrives:
 *
 *   {"type":"step","id":"…","label":"Reading the resume","icon":"read","tool":{…}}
 *   {"type":"step_done","id":"…"}
 *   {"type":"text","text":"…"}
 *   {"type":"done"}
 *   {"type":"error","code":"rate_limited" | "unavailable" | "failed"}
 *
 * Guarded three ways, since every call spends from Dzaky's Gemini quota:
 * a per-visitor rate limit, hard caps on what a request may carry, and a cap
 * on how many model calls one answer may make.
 */
import { GEMINI_API_KEY, GEMINI_MODEL } from '$app/env/private';
import {
	createRunner,
	DEFAULT_MODEL,
	StreamingMode,
	TOOL_STEPS,
	type Source
} from '#lib/server/agent.js';
import type { RequestHandler } from './$types';

/** Per visitor: a burst a real conversation never hits, and a daily ceiling. */
const PER_MINUTE = 8;
const PER_DAY = 60;
/** What one request may carry. A question is a sentence, not an essay. */
const MAX_QUESTION = 600;
const MAX_TURN = 1500;
const MAX_HISTORY = 8;

// Fallback limiter, for `vite dev` and as a second line behind the Cloudflare
// binding. Per isolate, so it is a floor, not a guarantee; the binding is the
// real limit in production.
const hits = new Map<string, number[]>();

function allowLocally(key: string) {
	const now = Date.now();
	const recent = (hits.get(key) ?? []).filter((t) => now - t < 86_400_000);
	const lastMinute = recent.filter((t) => now - t < 60_000).length;
	if (lastMinute >= PER_MINUTE || recent.length >= PER_DAY) {
		hits.set(key, recent);
		return false;
	}
	recent.push(now);
	hits.set(key, recent);
	if (hits.size > 5000) hits.delete(hits.keys().next().value!);
	return true;
}

type Turn = { role: 'user' | 'assistant'; content: string };

function parse(body: unknown): { question: string; history: Turn[] } | null {
	if (!body || typeof body !== 'object') return null;
	const { question, history } = body as { question?: unknown; history?: unknown };
	if (typeof question !== 'string') return null;
	const q = question.trim();
	if (!q || q.length > MAX_QUESTION) return null;
	const turns = Array.isArray(history) ? history : [];
	const clean = turns
		.filter(
			(t): t is Turn =>
				!!t &&
				(t.role === 'user' || t.role === 'assistant') &&
				typeof t.content === 'string' &&
				t.content.trim() !== ''
		)
		.slice(-MAX_HISTORY)
		.map((t) => ({ role: t.role, content: t.content.slice(0, MAX_TURN) }));
	return { question: q, history: clean };
}

/** Earlier turns ride along as context in the one new message: the runner is
 *  ephemeral, so nothing is stored between requests. */
function compose({ question, history }: { question: string; history: Turn[] }) {
	if (!history.length) return question;
	const transcript = history
		.map((t) => `${t.role === 'user' ? 'Visitor' : 'You'}: ${t.content}`)
		.join('\n\n');
	return `Conversation so far:\n${transcript}\n\nVisitor's new question: ${question}`;
}

export const POST: RequestHandler = async ({ request, platform, getClientAddress }) => {
	const json = (status: number, code: string) =>
		new Response(JSON.stringify({ type: 'error', code }) + '\n', {
			status,
			headers: { 'content-type': 'application/x-ndjson' }
		});

	const apiKey = platform?.env?.GEMINI_API_KEY ?? GEMINI_API_KEY;
	if (!apiKey) return json(503, 'unavailable');

	const ip = request.headers.get('cf-connecting-ip') ?? getClientAddress();
	const limiter = platform?.env?.ASK_LIMIT;
	if (limiter) {
		const { success } = await limiter.limit({ key: ip });
		if (!success) return json(429, 'rate_limited');
	}
	if (!allowLocally(ip)) return json(429, 'rate_limited');

	const input = parse(await request.json().catch(() => null));
	if (!input) return json(400, 'failed');

	// Sources from the company lookup arrive mid-run, from inside the sub-agent;
	// they are attached to its step when that step completes.
	let sources: Source[] = [];
	const runner = createRunner(
		apiKey,
		platform?.env?.GEMINI_MODEL ?? GEMINI_MODEL ?? DEFAULT_MODEL,
		(found) => (sources = found)
	);
	const encoder = new TextEncoder();

	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			const send = (event: object) => controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
			// Partial events carry the text as it streams; the final event repeats
			// all of it. Track what was sent so the final one never doubles it.
			let streamedThisTurn = false;
			const open = new Map<string, string>();

			try {
				const events = runner.runEphemeral({
					userId: ip,
					newMessage: { role: 'user', parts: [{ text: compose(input) }] },
					runConfig: { streamingMode: StreamingMode.SSE, maxLlmCalls: 6 }
				});

				for await (const event of events) {
					if (request.signal.aborted) break;
					const parts = event.content?.parts ?? [];

					for (const part of parts) {
						if (part.functionCall) {
							const name = part.functionCall.name ?? '';
							const args = (part.functionCall.args ?? {}) as Record<string, unknown>;
							const step = TOOL_STEPS[name];
							const id = part.functionCall.id ?? `${name}-${open.size}`;
							open.set(name, id);
							send({
								type: 'step',
								id,
								label: step ? step.label(args) : 'Looking something up',
								icon: step?.icon ?? 'search',
								tool: { name, input: args }
							});
						} else if (part.functionResponse) {
							const id = open.get(part.functionResponse.name ?? '');
							if (id) {
								send(
									sources.length && part.functionResponse.name === 'company_lookup'
										? { type: 'step_done', id, sources }
										: { type: 'step_done', id }
								);
								sources = [];
							}
						}
					}

					const text = parts
						.filter((p: { text?: string; thought?: boolean }) => typeof p.text === 'string' && !p.thought)
						.map((p: { text?: string }) => p.text)
						.join('');
					if (!text) continue;

					if (event.partial) {
						streamedThisTurn = true;
						send({ type: 'text', text });
					} else if (!streamedThisTurn) {
						send({ type: 'text', text });
					} else {
						// The final copy of a turn that already streamed: skip it, and
						// reset for any later turn after another tool call.
						streamedThisTurn = false;
					}
				}
				send({ type: 'done' });
			} catch (err) {
				const status = (err as { status?: number })?.status;
				console.error('ask failed', status, err instanceof Error ? err.message : err);
				send({ type: 'error', code: status === 429 ? 'rate_limited' : 'failed' });
			} finally {
				controller.close();
			}
		}
	});

	return new Response(stream, {
		headers: {
			'content-type': 'application/x-ndjson',
			'cache-control': 'no-store'
		}
	});
};
