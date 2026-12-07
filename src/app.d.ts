// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		interface Platform {
			env?: {
				/** Set with `wrangler secret put GEMINI_API_KEY`; `.dev.vars` locally. */
				GEMINI_API_KEY?: string;
				/** Optional override of the pinned model. */
				GEMINI_MODEL?: string;
				/** Cloudflare's rate-limit binding, declared in wrangler.jsonc. */
				ASK_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
			};
		}
	}
}

export {};
