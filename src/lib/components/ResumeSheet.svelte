<script lang="ts">
	import { RESUME } from '#lib/content.js';
	import Signet from './Signet.svelte';
	import { resumeMarkdown } from '#lib/resume-md.js';
	import { goto } from '$app/navigation';
	import { chat } from '#lib/chat.svelte.js';
	import { returnSpot } from '#lib/return-spot.js';

	/** On its own page (/resume) at true A4, with a print button, rather
	    than as a card in the chat. */
	let { standalone = false }: { standalone?: boolean } = $props();

	/** A bullet led by its project's name ("Manager Assistant: …"), split so the
	    name can head the bullets it leads. Anything else comes back whole. */
	function lead(point: string): [string, string] | [null, string] {
		const m = /^([^:]{2,40}): (.+)$/s.exec(point);
		return m ? [m[1], m[2]] : [null, point];
	}

	/** Runs of bullets that share a project, so the name is set once above
	    them instead of in front of each. */
	function groups(points: string[]) {
		const out: { project: string | null; points: string[] }[] = [];
		for (const point of points) {
			const [project, text] = lead(point);
			const last = out.at(-1);
			if (last && last.project === project) last.points.push(text);
			else out.push({ project, points: [text] });
		}
		return out;
	}

	/** How many jobs fit on the first sheet; the rest, with skills and
	    education, go on the second. Check both sheets after adding a role. */
	const FIRST_SHEET_JOBS = 2;
	const firstJobs = RESUME.experience.slice(0, FIRST_SHEET_JOBS);
	const laterJobs = RESUME.experience.slice(FIRST_SHEET_JOBS);

	/** The portfolio heads the middle column; everything else stacks on the
	    right, one detail a line. */
	const site = RESUME.links[0];
	const contact: { text: string; href?: string }[] = [
		{ text: RESUME.email, href: `mailto:${RESUME.email}` },
		...RESUME.links.slice(1).map((l) => ({ text: l.label, href: l.href })),
		{ text: RESUME.location },
		...(RESUME.workRights ? [{ text: RESUME.workRights }] : [])
	];

	/** Skill rows as lists, one item a line, split where the copy has commas. */
	const skills = RESUME.skills.map((g) => ({
		label: g.label,
		items: g.items.split(/,\s*/).map((i) => i[0].toUpperCase() + i.slice(1))
	}));

	let frame: HTMLDivElement | undefined = $state();

	/* Opening full screen, the way a case study does: note where the chat
	   was, so closing puts it back there. */
	function remember(e: MouseEvent) {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		returnSpot.chat = chat.activeId;
		returnSpot.top = frame?.closest('.scroll')?.scrollTop ?? 0;
	}

	/* Back to the chat it was opened from; from a shared link, home. */
	function close(e: Event) {
		e.preventDefault();
		if (returnSpot.chat !== undefined) history.back();
		else goto('/');
	}

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		try {
			await navigator.clipboard.writeText(resumeMarkdown());
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2000);
		} catch {
			/* clipboard denied — the text stays selectable on the page */
		}
	}
</script>

<!--
	Two sheets of A4, set like a minimal printed resume: the name, role and
	contact across the top, then every section on the same grid, its label in
	mono in the rail and its content beside it, each opening on a hairline.
	The paper stays white in dark mode, since it is a document, not interface.

	Everything inside is sized in em off one base set from the sheet's own
	width, so the chat's preview is the printed page scaled down, not a
	different layout. Too narrow for that to be readable, it reflows.
-->
<div class="frame" class:standalone bind:this={frame}>
	<div class="tools">
		{#if standalone}
			<a class="tool back" href="/" onclick={close}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
					><path d="M6 6l12 12M18 6 6 18" /></svg
				>
				Close
			</a>
		{:else}
			<a class="tool" href="/resume" onclick={remember}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
					><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></svg
				>
				Full screen
			</a>
		{/if}
		<button type="button" class="tool" onclick={copy}>
			{#if copied}
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
					><path d="m5 13 4 4 10-10" /></svg
				>
			{:else}
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<rect x="9" y="9" width="11" height="11" rx="2" />
					<path d="M5 15V5h10" />
				</svg>
			{/if}
			<span aria-live="polite">{copied ? 'Copied' : 'Copy as Markdown'}</span>
		</button>
		{#if RESUME.pdf}
			<a class="tool solid" href={RESUME.pdf} download="{RESUME.name} Resume.pdf">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
					><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" /></svg
				>
				Download PDF
			</a>
		{/if}
	</div>

	{#snippet jobEntry(job: (typeof RESUME.experience)[number])}
		<div class="job">
			<p class="org">{job.org}, <span>{job.title}</span></p>
			{#if job.period}<p class="meta">{job.period}</p>{/if}
			{#if job.summary}<p class="meta">{job.summary}</p>{/if}
			{#each groups(job.points ?? []) as group, i (i)}
				<div class="group">
					{#if group.project}<p class="project">{group.project}</p>{/if}
					<ul>
						{#each group.points as point (point)}<li>{point}</li>{/each}
					</ul>
				</div>
			{/each}
		</div>
	{/snippet}

	<article class="page" aria-labelledby="resume-name">
		<header class="masthead">
			<h3 id="resume-name">{RESUME.name}</h3>
			<div class="role">
				<a class="site" href={site.href} target="_blank" rel="noreferrer noopener"
					>Site: {site.label}</a
				>
				<p>{RESUME.headline}</p>
			</div>
			<div class="side">
				<address class="contact">
					{#each contact as item (item.text)}
						{#if item.href}
							<a
								href={item.href}
								target={item.href.startsWith('mailto:') ? undefined : '_blank'}
								rel="noreferrer noopener">{item.text}</a
							>
						{:else}
							<span>{item.text}</span>
						{/if}
					{/each}
				</address>
			</div>
		</header>

		<!-- The case studies' section break: a hairline with the signet in it. -->
		<div class="divider" role="separator"><Signet class="mark" /></div>

		<section class="row" aria-labelledby="resume-profile">
			<h4 id="resume-profile">Profile</h4>
			<p class="lede">{RESUME.summary}</p>
		</section>

		<section class="row" aria-labelledby="resume-experience">
			<h4 id="resume-experience">Experience</h4>
			<div class="jobs">
				{#each firstJobs as job (job.org + job.title)}{@render jobEntry(job)}{/each}
			</div>
		</section>

		<footer>
			<span>{RESUME.name}</span>
			<span class="folio">1 / 2</span>
		</footer>
	</article>

	<!-- The second sheet carries a slim running head, the way a printed
	     document's continuation pages do. -->
	<article class="page" aria-label="{RESUME.name}, resume continued">
		<header class="running" aria-hidden="true">
			<span>{RESUME.name}</span>
			<span>{RESUME.headline}</span>
		</header>

		<div class="divider" role="separator"><Signet class="mark" /></div>

		{#if laterJobs.length}
			<section class="row" aria-labelledby="resume-experience-more">
				<h4 id="resume-experience-more">Experience, cont.</h4>
				<div class="jobs">
					{#each laterJobs as job (job.org + job.title)}{@render jobEntry(job)}{/each}
				</div>
			</section>
		{/if}

		<section class="row" aria-labelledby="resume-education">
			<h4 id="resume-education">Education</h4>
			<div>
				{#each RESUME.education as course (course.title)}
					<p class="org">{course.org}</p>
					{#if course.period}<p class="meta">{course.period}</p>{/if}
					<p>{course.title}</p>
				{/each}
			</div>
		</section>

		<section class="row" aria-labelledby="resume-skills">
			<h4 id="resume-skills">Skills</h4>
			<div class="skills">
				{#each skills as group (group.label)}
					<div>
						<p class="skill">{group.label}</p>
						<ul>
							{#each group.items as item (item)}<li>{item}</li>{/each}
						</ul>
					</div>
				{/each}
			</div>
		</section>

		<footer>
			<span>Portfolio and case studies at dzakypt.com</span>
			<span class="folio">2 / 2</span>
		</footer>
	</article>
</div>

<style>
	/* ---- The frame: the toolbar and the paper on the chat's surface ---- */

	.frame {
		container: sheet / inline-size;
		margin-top: 0.875rem;
	}

	.tools {
		display: flex;
		justify-content: flex-end;
		gap: 0.375rem;
		margin-bottom: 0.5rem;
	}

	.tool {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: var(--tap);
		padding: 0 0.875rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--bg);
		color: var(--text);
		font: inherit;
		font-size: 0.875rem;
		text-decoration: none;
		cursor: pointer;
		transition: background-color 120ms ease;
	}

	/* Closing sits apart from the rest, on the left. */
	.back {
		margin-right: auto;
	}

	.tool:hover {
		background: var(--surface);
	}

	.tool.solid {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--accent-text);
	}

	.tool.solid:hover {
		background: var(--accent-hover);
	}

	.tool svg {
		width: 1.0625rem;
		height: 1.0625rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* ---- The paper: A4, 210 x 297, everything in em off one base ---- */

	.page {
		--ink: #16181d;
		--muted: #73777f;
		--hair: #d9dadf;
		/* 8.5pt on a 210mm sheet: 3mm, as a share of the sheet's width. */
		font-size: calc(100cqw * 3 / 210);
		min-height: calc(100cqw * 297 / 210);
		display: flex;
		flex-direction: column;
		padding: 6em 6.5em 3.5em;
		background: #ffffff;
		color: var(--ink);
		border-radius: 3px;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.06),
			0 12px 32px rgb(0 0 0 / 0.1);
		line-height: 1.45;
		color-scheme: light;
		print-color-adjust: exact;
		-webkit-print-color-adjust: exact;
	}

	.page p,
	.page ul {
		margin: 0;
	}

	.page a {
		color: inherit;
		text-decoration: none;
	}

	/* Name, role and contact on the same columns as everything below: the
	   name over the label rail, the role over the content column. */
	.masthead,
	.row {
		display: grid;
		grid-template-columns: 15em 1fr;
		gap: 0 2em;
	}

	.masthead {
		grid-template-columns: 15em 1fr auto;
		align-items: start;
		padding-bottom: 3.2em;
	}

	/* Ovo for the names, the person's and the companies': a serif voice
	   against the sans body and the mono labels. Ovo has one weight, 400. */
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 2.15em;
		font-weight: 400;
		line-height: 1.05;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.role {
		padding-top: 0.35em;
		font-size: 1.15em;
	}

	.site {
		font-weight: 600;
		text-decoration: underline !important;
		text-underline-offset: 0.2em;
	}

	.role p {
		color: var(--muted);
	}

	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 1.6em;
		padding-top: 0.35em;
	}

	.contact {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		max-width: 19em;
		font-style: normal;
		text-align: right;
	}

	.divider {
		display: flex;
		align-items: center;
		gap: 1.2em;
		margin-bottom: 1.4em;
		color: var(--ink);
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--hair);
	}

	.divider :global(.mark) {
		flex: none;
		width: 1.2em;
		height: 1.2em;
	}

	/* The divider already draws the line the first section would open on. */
	.divider + .row {
		border-top: 0;
		padding-top: 0;
	}

	/* Each section opens on a hairline, its label in mono in the rail. */
	.row {
		padding: 1.4em 0 2em;
		border-top: 1px solid var(--hair);
	}

	h4 {
		margin: 0.15em 0 0;
		font-family: var(--font-mono);
		font-size: 0.85em;
		font-weight: 400;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.lede {
		text-wrap: pretty;
	}

	.jobs {
		display: grid;
		gap: 2em;
	}

	.org {
		font-family: var(--font-display);
		font-size: 1.35em;
		line-height: 1.25;
	}

	.meta {
		margin-top: 0.15em !important;
		color: var(--muted);
	}

	.group {
		margin-top: 0.9em;
	}

	.project {
		margin-bottom: 0.15em !important;
		font-weight: 600;
	}

	.job ul {
		padding: 0;
		list-style: none;
	}

	.job li {
		position: relative;
		padding-left: 1em;
		text-wrap: pretty;
	}

	.job li + li {
		margin-top: 0.35em;
	}

	.job li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.7em;
		width: 0.45em;
		height: 1px;
		background: var(--muted);
	}

	/* Skills in columns, one item a line, the way a spec sheet lists them. */
	.skills {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0 2em;
	}

	.skill {
		margin-bottom: 0.4em !important;
		font-weight: 600;
	}

	.skills ul {
		padding: 0;
		list-style: none;
		color: var(--muted);
	}

	footer {
		display: flex;
		align-items: center;
		margin-top: auto;
		padding-top: 1.5em;
		font-family: var(--font-mono);
		font-size: 0.8em;
		letter-spacing: 0.04em;
		color: var(--muted);
	}

	.folio {
		margin-left: auto;
	}

	.running {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding-bottom: 3em;
		color: var(--muted);
	}

	.running span:first-child {
		font-family: var(--font-display);
		font-size: 1.5em;
		color: var(--ink);
	}

	/* Two sheets, with a gap of desk between them. */
	.page + .page {
		margin-top: 1rem;
	}

	/* ---- Too narrow to read as a scaled page: reflow at a real size ---- */

	@container sheet (max-width: 36rem) {
		.page {
			font-size: 0.8125rem;
			min-height: 0;
			padding: 1.75rem 1.25rem;
		}

		.masthead,
		.row,
		.skills {
			grid-template-columns: 1fr;
		}

		.masthead {
			gap: 0.75em;
			padding-bottom: 2em;
		}

		.side,
		.contact {
			align-items: flex-start;
			text-align: left;
		}

		h4 {
			margin-bottom: 0.9em;
		}

		.skills {
			gap: 1em;
		}
	}

	/* ---- On its own page: true A4 on a grey desk, and print as is ---- */

	.standalone {
		width: min(210mm, 100% - 2rem);
		margin: 0 auto;
		padding: 1.5rem 0 3rem;
	}

	@media print {
		.standalone {
			width: 210mm;
			padding: 0;
		}

		.tools {
			display: none;
		}

		.page {
			border-radius: 0;
			box-shadow: none;
			break-after: page;
			/* A hair under A4, so rounding never spills a blank page. */
			min-height: 296mm;
		}

		.page + .page {
			margin-top: 0;
			break-after: auto;
		}
	}
</style>
