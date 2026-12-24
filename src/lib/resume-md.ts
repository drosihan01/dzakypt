import { RESUME } from './content.js';

/**
 * The resume as Markdown, in the order the sheet reads: what the "Copy as
 * Markdown" button and the chat's "click this" link put on the clipboard.
 * Links keep their targets, since Markdown can carry them.
 */
export function resumeMarkdown(): string {
	const r = RESUME;
	const contact = [
		r.location,
		r.workRights,
		`[${r.email}](mailto:${r.email})`,
		...r.links.map((l) => `[${l.label}](${l.href})`)
	].filter(Boolean);

	const lines: string[] = [
		`# ${r.name}`,
		'',
		`**${r.headline}**`,
		'',
		contact.join(' · '),
		'',
		r.summary,
		'',
		'## Experience'
	];
	for (const job of r.experience) {
		lines.push('', `### ${job.title} · ${job.org}`);
		const meta = [job.period, job.summary].filter(Boolean).join(' · ');
		if (meta) lines.push(`*${meta}*`);
		if (job.points?.length) lines.push('');
		for (const point of job.points ?? []) {
			const m = /^([^:]{2,40}): (.+)$/s.exec(point);
			lines.push(m ? `- **${m[1]}:** ${m[2]}` : `- ${point}`);
		}
	}
	lines.push('', '## Education');
	for (const course of r.education) {
		lines.push('', `### ${course.title} · ${course.org}`);
		if (course.period) lines.push(`*${course.period}*`);
	}
	lines.push('', '## Skills', '');
	for (const group of r.skills) lines.push(`- **${group.label}:** ${group.items}`);
	return lines.join('\n') + '\n';
}
