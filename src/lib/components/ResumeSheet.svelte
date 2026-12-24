<script lang="ts">
	import { RESUME } from '#lib/content.js';

	/** A bullet led by its project's name ("Manager Assistant: …"), split so the
	    name can be set in bold. Anything else comes back whole. */
	function lead(point: string): [string, string] | [null, string] {
		const m = /^([^:]{2,40}): (.+)$/s.exec(point);
		return m ? [m[1], m[2]] : [null, point];
	}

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
			[r.location, r.workRights, r.email, ...r.links.map((l) => l.href)].filter(Boolean).join(' · '),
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
	Laid out as a resume rather than as a chat reply: a name block at the top, a
	contact line under it, then dated sections with the period in its own column.
	It is the shape the information already has, and the shape whoever asked for
	it is expecting to scan.
-->
<article class="sheet" aria-labelledby="resume-name">
	<header class="masthead">
		<div class="title">
			<div>
				<h3 id="resume-name">{RESUME.name}</h3>
				<p class="headline">{RESUME.headline}</p>
			</div>

			<button type="button" class="copy" onclick={copy}>
				{#if copied}
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path d="m5 13 4 4 10-10" />
					</svg>
				{:else}
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<rect x="9" y="9" width="11" height="11" rx="2" />
						<path d="M5 15V5h10" />
					</svg>
				{/if}
				<span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
				<span class="sr-only"> resume as text</span>
			</button>
		</div>
		<p class="contact">
			<span>{RESUME.location}</span>
			{#if RESUME.workRights}<span>{RESUME.workRights}</span>{/if}
			<a href="mailto:{RESUME.email}">{RESUME.email}</a>
			{#each RESUME.links as link (link.href)}
				<a href={link.href} target="_blank" rel="noreferrer noopener"
					>{link.label}<span class="sr-only"> (opens in a new tab)</span></a
				>
			{/each}
		</p>
	</header>

	<p class="summary">{RESUME.summary}</p>

	<section aria-labelledby="resume-experience">
		<h4 id="resume-experience">Experience</h4>
		{#each RESUME.experience as job (job.org + job.title)}
			<div class="entry">
				<!-- The period leads in the markup so it reads first to a screen
				     reader working down the list, and sits in its own column on
				     screen where the eye scans for it. -->
				<p class="period">{job.period}</p>
				<div class="detail">
					<p class="role"><strong>{job.title}</strong> · {job.org}</p>
					{#if job.summary}<p class="note">{job.summary}</p>{/if}
					{#if job.points?.length}
						<ul>
							{#each job.points as point (point)}
								{@const [project, text] = lead(point)}
								<li>
									{#if project}<strong class="project">{project}:</strong>{/if}
									{text}
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			</div>
		{/each}
	</section>

	<section aria-labelledby="resume-education">
		<h4 id="resume-education">Education</h4>
		{#each RESUME.education as course (course.title)}
			<!-- The school takes the left column here, where the dates sit for
			     jobs, and the degree reads on the right. -->
			<div class="entry">
				<p class="period">{course.org}</p>
				<div class="detail">
					<p class="role"><strong>{course.title}</strong></p>
					{#if course.period}<p class="note">{course.period}</p>{/if}
				</div>
			</div>
		{/each}
	</section>

	<section aria-labelledby="resume-skills">
		<h4 id="resume-skills">Skills</h4>
		<dl>
			{#each RESUME.skills as group (group.label)}
				<div class="skill">
					<dt>{group.label}</dt>
					<dd>{group.items}</dd>
				</div>
			{/each}
		</dl>
	</section>

	{#if RESUME.pdf}
		<footer>
			<a class="download" href={RESUME.pdf} download>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" />
				</svg>
				Download as PDF
			</a>
		</footer>
	{/if}
</article>

<style>
	/* Paper proportions rather than card proportions: a wide margin, a single
	   column, and enough air between sections that the eye can jump between
	   them without reading. */
	.sheet {
		margin-top: 0.875rem;
		padding: 1.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--bg);
		box-shadow: var(--shadow);
		font-size: 0.9375rem;
		line-height: 1.55;
	}

	.masthead {
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--border);
	}

	/* Name on the left, the copy action on the right, top-aligned so the
	   button stays level with the name when the headline wraps. */
	.title {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}

	/* Quiet, like the reply actions under a message: it is a utility, not the
	   point of the sheet. The negative margin pulls the 44px hit area up and
	   right into the padding so the label sits on the name's cap height. */
	.copy {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		flex: none;
		min-height: var(--tap);
		margin: -0.5rem -0.75rem 0 0;
		padding: 0 0.75rem;
		background: none;
		border: 0;
		border-radius: var(--radius);
		color: var(--text-muted);
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
		transition:
			background-color 120ms ease,
			color 120ms ease;
	}

	.copy:hover {
		background: var(--surface);
		color: var(--text);
	}

	.copy svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.625rem;
		font-weight: 400;
		line-height: 1.15;
	}

	.headline {
		margin: 0.125rem 0 0;
		color: var(--text-muted);
	}

	/* Wraps to as many lines as it needs on a narrow screen; the separators are
	   drawn between items rather than typed into the copy, so nothing is left
	   dangling at the end of a line. */
	.contact {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.625rem 0 0;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	/* The separator hangs off the end of the item before it, not the start of
	   the one after — on a narrow screen the line wraps between them, and a
	   leading dot on the new line looks like a bullet nobody asked for. */
	.contact > *:not(:last-child)::after {
		content: '·';
		margin-left: 0.75rem;
	}

	.contact a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.summary {
		margin: 1.25rem 0 0;
		text-wrap: pretty;
	}

	section {
		margin-top: 1.75rem;
	}

	/* The section rule is what makes it read as a document. Small caps and a
	   hairline, not a heading competing with the name above. */
	h4 {
		margin: 0 0 0.875rem;
		padding-bottom: 0.375rem;
		border-bottom: 1px solid var(--border);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	/* Dates in their own column, because that is the column people scan. The
	   first is fixed so every period lines up, however long the role beside it
	   runs. */
	.entry {
		display: grid;
		grid-template-columns: 9rem 1fr;
		gap: 0.25rem 1.5rem;
	}

	.entry + .entry {
		margin-top: 1.25rem;
	}

	.period {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}

	.role {
		margin: 0;
	}

	.note {
		margin: 0.125rem 0 0;
		color: var(--text-muted);
	}

	ul {
		margin: 0.5rem 0 0;
		padding-left: 1.1rem;
	}

	li {
		margin-top: 0.25rem;
	}

	.project {
		font-weight: 600;
	}

	dl {
		margin: 0;
	}

	.skill {
		display: grid;
		grid-template-columns: 9rem 1fr;
		gap: 0.25rem 1.5rem;
	}

	.skill + .skill {
		margin-top: 0.625rem;
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: 0;
		color: var(--text-muted);
	}

	footer {
		margin-top: 1.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--border);
	}

	.download {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: var(--tap);
		padding: 0 1rem;
		border-radius: var(--radius);
		background: var(--accent);
		color: var(--accent-text);
		font-size: 0.9375rem;
		text-decoration: none;
	}

	.download:hover {
		background: var(--accent-hover);
	}

	.download svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Below this the dates column costs more than it earns — the role wraps to
	   three lines to buy an aligned edge nobody is scanning. Stack instead. */
	@media (max-width: 38rem) {
		.sheet {
			padding: 1rem;
		}

		.entry,
		.skill {
			grid-template-columns: 1fr;
			gap: 0;
		}

		.entry .period {
			order: 2;
		}

		.entry .detail {
			order: 1;
		}

		.skill dt {
			margin-bottom: 0.125rem;
		}
	}
</style>
