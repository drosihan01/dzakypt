/**
 * Reading mode: a case study read on its own, with the app around it (the
 * sidebar, the top bar, the composer) put away. The study stays where it is
 * in the transcript; only the chrome goes, so its pictures get the whole
 * screen and leaving puts everything back exactly as it was.
 */
class Reading {
	/** The study being read, by slug; null when the app is showing as usual. */
	slug = $state<string | null>(null);

	get on() {
		return this.slug !== null;
	}

	enter(slug: string) {
		this.slug = slug;
	}

	exit() {
		this.slug = null;
	}
}

export const reading = new Reading();
