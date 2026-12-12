/**
 * The Worker's bindings. This adapter passes no `platform` to routes: they
 * come from `cloudflare:workers` instead, in dev too (a local copy of each).
 */
declare module 'cloudflare:workers' {
	interface D1Statement {
		bind(...values: unknown[]): D1Statement;
		run(): Promise<unknown>;
	}
	export const env: {
		/** Set with `wrangler secret put GEMINI_API_KEY`; `.dev.vars` locally. */
		GEMINI_API_KEY?: string;
		/** Optional override of the pinned model. */
		GEMINI_MODEL?: string;
		/** Cloudflare's rate-limit binding, declared in wrangler.jsonc. */
		ASK_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
		/** The visitor log, declared in wrangler.jsonc. */
		ANALYTICS?: { prepare(sql: string): D1Statement };
	};
	/** Keeps the Worker alive for work that finishes after the response. */
	export function waitUntil(promise: Promise<unknown>): void;
}
