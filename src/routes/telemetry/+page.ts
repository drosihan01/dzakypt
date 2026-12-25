/* Rendered per request, not built ahead: telemetry.dzakypt.com serves this
   page at its root (src/hooks.ts), and the old /telemetry path on the main
   site redirects there (src/hooks.server.ts). A prebuilt file would be
   served before either got a say. Everything on it comes from
   /api/telemetry once the PIN is in. */
export const prerender = false;
