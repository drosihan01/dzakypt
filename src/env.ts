import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Both optional: without a key the site still works, and anything the
 * scripted topics miss gets the scripted "here's what I can cover" reply.
 *
 * Locally they come from `.env` (git-ignored). On Cloudflare, set the key with
 * `npx wrangler secret put GEMINI_API_KEY`.
 */
export const variables = defineEnvVars({
	GEMINI_API_KEY: {
		description: 'Google AI Studio key for the live answers on /api/ask. Server only.',
		schema: (value) => value || undefined
	},
	GEMINI_MODEL: {
		description: 'Overrides the pinned Gemini model, e.g. gemini-3.8-flash.',
		schema: (value) => value || undefined
	},
	TELEMETRY_PIN: {
		description: 'Unlocks the telemetry card in the About panel. Server only.',
		schema: (value) => value || undefined
	}
});
