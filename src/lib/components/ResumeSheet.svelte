<script lang="ts">
	import { RESUME } from '#lib/content.js';
	import Signet from './Signet.svelte';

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
	const FIRST_SHEET_JOBS = 1;
	const firstJobs = RESUME.experience.slice(0, FIRST_SHEET_JOBS);
	const laterJobs = RESUME.experience.slice(FIRST_SHEET_JOBS);

	/** The letterhead's contact stack, one detail a line. */
	const contact: { text: string; href?: string }[] = [
		{ text: RESUME.location },
		...(RESUME.workRights ? [{ text: RESUME.workRights }] : []),
		{ text: RESUME.email, href: `mailto:${RESUME.email}` },
		...RESUME.links.map((l) => ({ text: l.label, href: l.href }))
	];

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	/* Plain text in the order the sheet reads, so it pastes cleanly into an
	   email, an application form or a doc. Links go in as full URLs, since the
	   labels lose their targets once they are text. */
	function asText(): string {
		const r = RESUME;
		const lines: string[] = [
			r.name,
			r.headline,
			[r.location, r.workRights, r.email, ...r.links.map((l) => l.href)]
				.filter(Boolean)
				.join(' · '),
			'',
			r.summary,
			'',
			'EXPERIENCE'
		];
		for (const job of r.experience) {
			lines.push('', `${job.title} · ${job.org}`);
			if (job.period) lines.push(job.period);
			if (job.summary) lines.push(job.summary);
			for (const point of job.points ?? []) lines.push(`- ${point}`);
		}
		lines.push('', 'EDUCATION');
		for (const course of r.education) {
			lines.push('', `${course.title} · ${course.org}`);
			if (course.period) lines.push(course.period);
		}
		lines.push('', 'SKILLS');
		for (const group of r.skills) lines.push(`${group.label}: ${group.items}`);
		return lines.join('\n');
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(asText());
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2000);
		} catch {
			/* clipboard denied — the text stays selectable on the page */
		}
	}
</script>

<!--
	A sheet of A4, set like a printed piece: the name large in Ovo, the contact
	details as a letterhead strip, and every section on the same two-column
	grid, its label in the narrow rail and its content in the wide column. The
	paper stays white in dark mode, since it is a document, not interface.

	Everything inside is sized in em off one base set from the sheet's own
	width, so the chat's preview is the printed page scaled down, not a
	different layout. Too narrow for that to be readable, it reflows.
-->
<div class="frame" class:standalone>
	<div class="tools">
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
			<span aria-live="polite">{copied ? 'Copied' : 'Copy as text'}</span>
		</button>
		{#if standalone}
			<button type="button" class="tool solid" onclick={() => print()}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
					><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" /></svg
				>
				Save as PDF
			</button>
		{:else}
			<a class="tool solid" href="/resume" target="_blank" rel="noopener">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
					><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" /></svg
				>
				A4 PDF<span class="sr-only"> (opens in a new tab)</span>
			</a>
		{/if}
	</div>

	{#snippet jobEntry(job: (typeof RESUME.experience)[number])}
		<div class="job">
			<p class="when"><span class="org">{job.org}</span><span class="period">{job.period}</span></p>
			<p class="title">{job.title}</p>
			{#if job.summary}<p class="note">{job.summary}</p>{/if}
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
			<div class="name">
				<h3 id="resume-name">{RESUME.name}</h3>
				<p class="headline">{RESUME.headline}</p>
			</div>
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
		</header>

		<section class="row" aria-labelledby="resume-profile">
			<h4 id="resume-profile"><span>01</span>Profile</h4>
			<p class="lede">{RESUME.summary}</p>
		</section>

		<section class="row" aria-labelledby="resume-experience">
			<h4 id="resume-experience"><span>02</span>Experience</h4>
			<div class="jobs">
				{#each firstJobs as job (job.org + job.title)}{@render jobEntry(job)}{/each}
			</div>
		</section>

		<footer>
			<Signet class="mark" />
			<span>dzakypt.com</span>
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

		{#if laterJobs.length}
			<section class="row" aria-labelledby="resume-experience-more">
				<h4 id="resume-experience-more"><span>02</span>Experience, continued</h4>
				<div class="jobs">
					{#each laterJobs as job (job.org + job.title)}{@render jobEntry(job)}{/each}
				</div>
			</section>
		{/if}

		<section class="row" aria-labelledby="resume-skills">
			<h4 id="resume-skills"><span>03</span>Skills</h4>
			<dl class="skills">
				{#each RESUME.skills as group (group.label)}
					<div>
						<dt>{group.label}</dt>
						<dd>{group.items}</dd>
					</div>
				{/each}
			</dl>
		</section>

		<section class="row" aria-labelledby="resume-education">
			<h4 id="resume-education"><span>04</span>Education</h4>
			<div>
				{#each RESUME.education as course (course.title)}
					<p class="org">{course.org}</p>
					<p class="title">{course.title}</p>
					{#if course.period}<p class="note">{course.period}</p>{/if}
				{/each}
			</div>
		</section>

		<footer>
			<Signet class="mark" />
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
		--muted: #5c6270;
		--hair: #dcdde2;
		/* 8.5pt on a 210mm sheet: 3mm, as a share of the sheet's width. */
		font-size: calc(100cqw * 3 / 210);
		min-height: calc(100cqw * 297 / 210);
		display: flex;
		flex-direction: column;
		padding: 6.5em 7em 4em;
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
	.page ul,
	.page dl,
	.page dd {
		margin: 0;
	}

	.page a {
		color: inherit;
		text-decoration: none;
	}

	.masthead {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 3em;
		padding-bottom: 2.2em;
		border-bottom: 1px solid var(--ink);
	}

	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 5.2em;
		font-weight: 400;
		line-height: 0.95;
		letter-spacing: -0.015em;
	}

	.headline {
		margin-top: 0.55em !important;
		font-size: 1.45em;
		color: var(--muted);
	}

	/* One detail a line, set right and quiet, so the name carries the top. */
	.contact {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.15em;
		max-width: 22em;
		font-style: normal;
		font-size: 0.95em;
		text-align: right;
		color: var(--muted);
	}

	dt,
	h4 {
		font-size: 0.78em;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--muted);
	}

	/* Every section on the same grid: label in the rail, content beside it. */
	.row {
		display: grid;
		grid-template-columns: 11em 1fr;
		gap: 0 2em;
		padding-top: 3.4em;
	}

	h4 {
		margin: 0.25em 0 0;
	}

	h4 span {
		display: block;
		margin-bottom: 0.3em;
		font-family: var(--font-display);
		font-size: 1.9em;
		font-weight: 400;
		letter-spacing: 0;
		line-height: 1;
		color: var(--ink);
	}

	.lede {
		font-family: var(--font-display);
		font-size: 1.32em;
		line-height: 1.38;
		text-wrap: pretty;
	}

	.jobs {
		display: grid;
		gap: 2.6em;
	}

	/* The company and its dates share a line, so the bullets get the full
	   width of the column. */
	.job {
		padding-top: 0.2em;
	}

	.when {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1em;
	}

	.period {
		flex: none;
		font-size: 0.9em;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}

	.org {
		font-family: var(--font-display);
		font-size: 1.5em;
		line-height: 1.2;
	}

	.title {
		margin-top: 0.1em !important;
		font-weight: 600;
	}

	.note {
		margin-top: 0.15em !important;
		color: var(--muted);
	}

	.group {
		margin-top: 1.1em;
	}

	.project {
		font-size: 0.78em;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		margin-bottom: 0.2em !important;
	}

	ul {
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		padding-left: 1.1em;
		text-wrap: pretty;
	}

	li + li {
		margin-top: 0.45em;
	}

	li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.68em;
		width: 0.55em;
		height: 1px;
		background: var(--ink);
	}

	.skills {
		display: grid;
		gap: 0.8em;
	}

	.skills div {
		display: grid;
		grid-template-columns: 4.5em 1fr;
		gap: 1.2em;
	}

	.skills dt {
		padding-top: 0.2em;
		font-size: 0.78em;
		color: var(--ink);
	}

	footer {
		display: flex;
		align-items: center;
		gap: 0.7em;
		margin-top: auto;
		padding-top: 2em;
		font-size: 0.85em;
		color: var(--muted);
	}

	.folio {
		margin-left: auto;
		font-variant-numeric: tabular-nums;
	}

	.running {
		display: flex;
		justify-content: space-between;
		padding-bottom: 1.2em;
		border-bottom: 1px solid var(--ink);
		font-size: 0.85em;
		color: var(--muted);
	}

	.running span:first-child {
		font-family: var(--font-display);
		font-size: 1.35em;
		color: var(--ink);
	}

	/* Two sheets, with a gap of desk between them. */
	.page + .page {
		margin-top: 1rem;
	}

	footer :global(.mark) {
		width: 1.3em;
		height: 1.3em;
		color: var(--ink);
	}

	/* ---- Too narrow to read as a scaled page: reflow at a real size ---- */

	@container sheet (max-width: 36rem) {
		.page {
			font-size: 0.8125rem;
			min-height: 0;
			padding: 1.5rem 1.25rem;
		}

		h3 {
			font-size: 2.75em;
		}

		.row,
		.skills div {
			grid-template-columns: 1fr;
		}

		.masthead {
			flex-direction: column;
			align-items: flex-start;
			gap: 1em;
		}

		.contact {
			align-items: flex-start;
			text-align: left;
		}

		.when {
			flex-wrap: wrap;
		}

		.skills div {
			gap: 0.1em;
		}

		h4 {
			margin-bottom: 0.75em;
		}

		h4 span {
			display: inline;
			margin-right: 0.4em;
			font-size: 1.3em;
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
		}

		.page + .page {
			margin-top: 0;
		}
	}
</style>
