import { SvelteSet } from 'svelte/reactivity';

/** One lap of the ring around the home screen's composer. */
export const LAP_MS = 5000;

/**
 * One clock for the home screen. The ring drawn around the composer is the
 * timer: each time it closes, `lap` goes up, and the heading and the
 * suggestions both move on to their next line. Anything a visitor is reading
 * or using (the heading, the suggestions, the composer) holds it still, and
 * the ring pauses with it, so the two can never disagree.
 *
 * With reduced motion the ring doesn't run, so nothing rotates.
 */
class Rotation {
	lap = $state(0);
	#holds = new SvelteSet<string>();

	get held() {
		return this.#holds.size > 0;
	}

	hold(who: string, on: boolean) {
		if (on) this.#holds.add(who);
		else this.#holds.delete(who);
	}
}

export const rotation = new Rotation();
