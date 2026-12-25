/**
 * The visitor log, from the browser's side: whether this visit may be
 * logged, the pseudonym it is logged under, and the events sent.
 *
 * Whether a visit is logged:
 * - Never, when the browser sends Global Privacy Control or Do Not Track.
 * - In the EEA, the UK and Switzerland, only after the visitor accepts (their
 *   law asks for consent before anything is stored on a device for analytics).
 * - Elsewhere, unless the visitor switches it off in the privacy policy.
 *
 * - Never in Dzaky's own browsers: unlocking telemetry marks one, here and,
 *   through a cookie for the whole domain, from telemetry.dzakypt.com.
 *
 * The pseudonym ("Amazing Otter") is made up on first use and kept in this
 * browser, and only once logging is allowed. Switching logging off removes it.
 * The server applies the consent rule again on its side (src/lib/server/track.ts).
 */
const NAME_KEY = 'dzakypt:visitor';
const CHOICE_KEY = 'dzakypt:tracking';
/** Set once the telemetry PIN is entered here: the owner's own browser. */
const OWNER_KEY = 'dzakypt:owner';
/** The earlier opt-out, from before there was a choice to record. */
const LEGACY_OFF_KEY = 'dzakypt:untracked';

const ADJECTIVES = [
	'Amazing',
	'Brave',
	'Bright',
	'Bubbly',
	'Calm',
	'Cheerful',
	'Clever',
	'Cosmic',
	'Cozy',
	'Curious',
	'Daring',
	'Dapper',
	'Dreamy',
	'Eager',
	'Electric',
	'Fancy',
	'Fearless',
	'Fizzy',
	'Fluffy',
	'Friendly',
	'Funky',
	'Gentle',
	'Giddy',
	'Glowing',
	'Golden',
	'Groovy',
	'Happy',
	'Hasty',
	'Hearty',
	'Humble',
	'Jazzy',
	'Jolly',
	'Jumpy',
	'Kind',
	'Lively',
	'Lucky',
	'Lunar',
	'Magic',
	'Mellow',
	'Merry',
	'Mighty',
	'Misty',
	'Modest',
	'Nifty',
	'Nimble',
	'Noble',
	'Peppy',
	'Perky',
	'Plucky',
	'Polite',
	'Proud',
	'Quick',
	'Quiet',
	'Quirky',
	'Radiant',
	'Rapid',
	'Rosy',
	'Rowdy',
	'Salty',
	'Sassy',
	'Shiny',
	'Silly',
	'Sleepy',
	'Smooth',
	'Snappy',
	'Snazzy',
	'Sneaky',
	'Solar',
	'Sparkly',
	'Speedy',
	'Spicy',
	'Spry',
	'Starry',
	'Steady',
	'Stellar',
	'Sunny',
	'Super',
	'Swift',
	'Tidy',
	'Tiny',
	'Toasty',
	'Trusty',
	'Turbo',
	'Velvet',
	'Vivid',
	'Wacky',
	'Warm',
	'Whimsical',
	'Wild',
	'Wise',
	'Witty',
	'Wobbly',
	'Zany',
	'Zesty',
	'Zippy'
];

const ANIMALS = [
	'Albatross',
	'Alpaca',
	'Armadillo',
	'Axolotl',
	'Badger',
	'Beaver',
	'Bilby',
	'Bison',
	'Bunny',
	'Capybara',
	'Cassowary',
	'Chameleon',
	'Cheetah',
	'Chinchilla',
	'Cockatoo',
	'Corgi',
	'Crane',
	'Dingo',
	'Dolphin',
	'Dugong',
	'Echidna',
	'Emu',
	'Falcon',
	'Ferret',
	'Flamingo',
	'Fox',
	'Frog',
	'Gecko',
	'Gibbon',
	'Giraffe',
	'Goose',
	'Hedgehog',
	'Heron',
	'Hippo',
	'Hummingbird',
	'Ibis',
	'Iguana',
	'Jackal',
	'Jaguar',
	'Kangaroo',
	'Kiwi',
	'Koala',
	'Kookaburra',
	'Lemur',
	'Leopard',
	'Llama',
	'Lobster',
	'Lynx',
	'Magpie',
	'Manatee',
	'Meerkat',
	'Mongoose',
	'Moose',
	'Narwhal',
	'Numbat',
	'Ocelot',
	'Octopus',
	'Orca',
	'Ostrich',
	'Otter',
	'Owl',
	'Panda',
	'Pangolin',
	'Parrot',
	'Pelican',
	'Penguin',
	'Platypus',
	'Possum',
	'Puffin',
	'Quail',
	'Quokka',
	'Quoll',
	'Raccoon',
	'Raven',
	'Reindeer',
	'Robin',
	'Salamander',
	'Seahorse',
	'Seal',
	'Sloth',
	'Squid',
	'Squirrel',
	'Starling',
	'Stingray',
	'Swan',
	'Tapir',
	'Tiger',
	'Toucan',
	'Turtle',
	'Walrus',
	'Wallaby',
	'Wombat',
	'Yak',
	'Zebra'
];

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

function read(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function write(key: string, value: string | null) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch {
		/* storage blocked: the choice lasts for this page load */
	}
}

class Consent {
	/** Where the visitor is, as far as consent goes. Unknown until asked. */
	region = $state<'unknown' | 'eea' | 'other'>('unknown');
	/** What the visitor chose, if they have. */
	choice = $state<'on' | 'off' | null>(null);
	/** The browser sends Global Privacy Control or Do Not Track. */
	signal = $state(false);
	/** Dzaky's own browser, which never logs. */
	owner = $state(false);

	#ready: Promise<void> | null = null;

	/** Logging is allowed for this visit. */
	get allowed() {
		if (this.signal || this.owner) return false;
		if (this.choice) return this.choice === 'on';
		return this.region === 'other';
	}

	/** An EEA visitor who hasn't answered yet: the prompt shows. */
	get asking() {
		return !this.signal && !this.owner && this.choice === null && this.region === 'eea';
	}

	/** Reads the stored choice and asks the server for the region. Once. */
	ready(): Promise<void> {
		if (typeof window === 'undefined') return Promise.resolve();
		this.#ready ??= (async () => {
			const nav = navigator as { globalPrivacyControl?: boolean; doNotTrack?: string | null };
			this.signal = nav.globalPrivacyControl === true || nav.doNotTrack === '1';
			this.owner = read(OWNER_KEY) === '1';
			const saved = read(CHOICE_KEY);
			this.choice =
				saved === 'on' || saved === 'off' ? saved : read(LEGACY_OFF_KEY) === '1' ? 'off' : null;
			try {
				const res = await fetch(
					`/api/region${location.search.includes('region=eea') ? '?region=eea' : ''}`
				);
				const { eea, owner } = (await res.json()) as { eea?: boolean; owner?: boolean };
				this.region = eea ? 'eea' : 'other';
				// Unlocked on telemetry.dzakypt.com: the cookie says this browser
				// is Dzaky's. It's marked, and what it logged here before goes.
				// The name is only dropped once that delete has gone through, so
				// a failed one is tried again on the next visit.
				if (owner) {
					this.owner = true;
					write(OWNER_KEY, '1');
					const name = read(NAME_KEY);
					if (name) {
						const gone = await fetch('/api/forget', {
							method: 'POST',
							headers: { 'content-type': 'application/json' },
							body: JSON.stringify({ visitor: name })
						})
							.then((r) => r.ok)
							.catch(() => false);
						if (gone) write(NAME_KEY, null);
					}
				}
			} catch {
				// Unknown: treat it as the stricter case, and ask.
				this.region = 'eea';
			}
		})();
		return this.#ready;
	}

	/** The visitor's answer, from the prompt or the switch in the policy. */
	set(on: boolean) {
		this.choice = on ? 'on' : 'off';
		write(CHOICE_KEY, this.choice);
		write(LEGACY_OFF_KEY, null);
		// Off means off: the pseudonym goes too. Back on, a new one is made.
		if (!on) write(NAME_KEY, null);
	}
}

export const consent = new Consent();

/** This browser's pseudonym as stored, without making one. */
export function savedVisitorName(): string | null {
	return read(NAME_KEY);
}

/**
 * Marks this browser as Dzaky's own: nothing from it is logged again, and
 * its pseudonym goes (the server has just deleted what it logged).
 */
export function claimOwner() {
	consent.owner = true;
	write(OWNER_KEY, '1');
	write(NAME_KEY, null);
}

/** This browser's pseudonym, made on first use, and only while logging is
 *  allowed. Empty otherwise. */
export function visitorName(): string {
	const saved = read(NAME_KEY);
	if (saved) return saved;
	if (!consent.allowed) return '';
	const name = `${pick(ADJECTIVES)} ${pick(ANIMALS)}`;
	write(NAME_KEY, name);
	return name;
}

/**
 * One event for the visitor log: a page viewed, a prepared answer tapped, a
 * link followed, a reply rated. Waits until it's known whether this visit may
 * be logged, then sends or drops it. sendBeacon still delivers when the click
 * that sent it is leaving the page.
 */
export async function beacon(event: Record<string, unknown>) {
	await consent.ready();
	if (!consent.allowed) return;
	const body = JSON.stringify({ visitor: visitorName(), track: true, ...event });
	try {
		if (navigator.sendBeacon?.('/api/track', body)) return;
	} catch {
		/* fall through */
	}
	fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {});
}
