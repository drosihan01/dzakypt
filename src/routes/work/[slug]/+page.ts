import { error } from '@sveltejs/kit';
import { CASE_STUDIES } from '#lib/content.js';
import type { EntryGenerator, PageLoad } from './$types';

/*
	Each case study's own page, built at deploy time: a link that can be sent
	to someone, opened in a new tab, or unfurled in Slack and LinkedIn. Only
	the studies the site shows; a hidden one (CASE_STUDIES filters them out)
	is a 404 like any other unknown slug.
*/
export const prerender = true;

export const entries: EntryGenerator = () => CASE_STUDIES.map((study) => ({ slug: study.slug }));

export const load: PageLoad = ({ params }) => {
	const study = CASE_STUDIES.find((s) => s.slug === params.slug);
	if (!study) error(404, 'No case study here');
	return { slug: study.slug };
};
