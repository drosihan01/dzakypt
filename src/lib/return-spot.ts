/**
 * Where the reader was in the chat when they opened a case study's own page,
 * so closing that page goes back to exactly there rather than to the top of
 * the conversation. Set by the chat's expand link, read once by the chat when
 * it comes back. In memory only: a fresh visit has nowhere to return to.
 *
 * `chat` is the conversation's id (null for an unsaved one), or undefined
 * when the page wasn't opened from the chat in this tab.
 */
export const returnSpot = { chat: undefined as string | null | undefined, top: 0 };
