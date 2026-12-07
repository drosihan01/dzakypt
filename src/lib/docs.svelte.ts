import { CASE_STUDIES, type CaseStudy } from './content.js';

/**
 * Case studies live inline in the transcript. This tracks only the one that
 * has been expanded to full screen for a closer read.
 */
class Docs {
	expanded = $state<CaseStudy | null>(null);

	get isExpanded() {
		return this.expanded !== null;
	}

	expand(slug: string) {
		this.expanded = CASE_STUDIES.find((s) => s.slug === slug) ?? null;
	}

	collapse() {
		this.expanded = null;
	}
}

export const docs = new Docs();
