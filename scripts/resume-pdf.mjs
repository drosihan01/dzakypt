/*
	Prints /resume to static/dzaky-rosihan-resume.pdf: the file the resume's
	"Download PDF" buttons hand over. Run it after changing the resume, before
	deploying: `npm run resume:pdf`.

	It builds the site, serves the prerendered page and its assets from the
	build output, and prints it with headless Chrome (or Edge) using the
	page's own A4 print styles. The production build, not the dev server,
	because dev injects the styles after load and the print can beat them.
*/
import { execFile, execSync } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const OUT = resolve('static/dzaky-rosihan-resume.pdf');
const ROOTS = ['.svelte-kit/output/prerendered/pages', '.svelte-kit/output/client'].map((p) =>
	resolve(p)
);
const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2'
};

const browser = [
	process.env.CHROME_PATH,
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium'
]
	.filter(Boolean)
	.find((p) => existsSync(p));
if (!browser) throw new Error('No Chrome or Edge found; set CHROME_PATH.');

execSync('npx vite build', { stdio: 'ignore' });

const server = createServer((req, res) => {
	let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
	if (!extname(path)) path += '.html';
	for (const root of ROOTS) {
		const file = join(root, path);
		if (file.startsWith(root) && existsSync(file)) {
			res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
			return res.end(readFileSync(file));
		}
	}
	res.writeHead(404).end();
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}/resume`;

const profile = mkdtempSync(join(tmpdir(), 'resume-pdf-'));
try {
	// Async, so this process keeps serving the page while Chrome loads it.
	await promisify(execFile)(
		browser,
		[
			'--headless=new',
			'--disable-gpu',
			'--no-pdf-header-footer',
			'--virtual-time-budget=5000',
			`--user-data-dir=${profile}`,
			`--print-to-pdf=${OUT}`,
			url
		],
		{ timeout: 60000 }
	);
	console.log(`Wrote ${OUT}`);
} finally {
	server.close();
	rmSync(profile, { recursive: true, force: true });
}
