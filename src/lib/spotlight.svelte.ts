import { CASE_STUDIES } from './content.js';

/** The case studies with a home-screen headline, in the hand's order. */
export const FEATURED = CASE_STUDIES.filter((study) => study.headline);

/**
 * Which case study the home screen is showing off: the heading says what
 * Dzaky has done on it, and its card rises out of the hand below. The
 * heading moves this along on its own; pointing at a card takes it over
 * until the pointer leaves.
 */
class Spotlight {
	index = $state(0);
	held = $state(false);
	/** Every card has been shown once, so the heading stops cycling. */
	done = $state(false);
	/** The visitor took over the row of cards (on a phone), so it stops too. */
	stopped = $state(false);

	get slug() {
		return FEATURED[this.index]?.slug;
	}

	next() {
		if (this.held) return;
		const next = (this.index + 1) % FEATURED.length;
		// One time round, landing back on the flagship, then it rests: a
		// heading that never stops changing is hard to read and harder to
		// ignore.
		if (next === 0) this.done = true;
		this.index = next;
	}

	hold(slug: string) {
		const i = FEATURED.findIndex((study) => study.slug === slug);
		if (i < 0) return;
		this.index = i;
		this.held = true;
	}

	release() {
		this.held = false;
	}

	stop() {
		this.stopped = true;
	}
}

export const spotlight = new Spotlight();
