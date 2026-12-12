/**
 * Who's visiting, as far as the visitor log knows: a made-up name like
 * "Amazing Otter", picked on the first visit and kept in this browser. It
 * tells one visitor's questions apart from another's without knowing who
 * anyone is. Clearing the site's data picks a new one.
 *
 * Nothing is sent when the visitor has switched logging off in the privacy
 * policy, or their browser sends Global Privacy Control.
 */
const NAME_KEY = 'dzakypt:visitor';
const OFF_KEY = 'dzakypt:untracked';

const ADJECTIVES = [
	'Amazing', 'Brave', 'Bright', 'Bubbly', 'Calm', 'Cheerful', 'Clever', 'Cosmic', 'Cozy', 'Curious',
	'Daring', 'Dapper', 'Dreamy', 'Eager', 'Electric', 'Fancy', 'Fearless', 'Fizzy', 'Fluffy', 'Friendly',
	'Funky', 'Gentle', 'Giddy', 'Glowing', 'Golden', 'Groovy', 'Happy', 'Hasty', 'Hearty', 'Humble',
	'Jazzy', 'Jolly', 'Jumpy', 'Kind', 'Lively', 'Lucky', 'Lunar', 'Magic', 'Mellow', 'Merry',
	'Mighty', 'Misty', 'Modest', 'Nifty', 'Nimble', 'Noble', 'Peppy', 'Perky', 'Plucky', 'Polite',
	'Proud', 'Quick', 'Quiet', 'Quirky', 'Radiant', 'Rapid', 'Rosy', 'Rowdy', 'Salty', 'Sassy',
	'Shiny', 'Silly', 'Sleepy', 'Smooth', 'Snappy', 'Snazzy', 'Sneaky', 'Solar', 'Sparkly', 'Speedy',
	'Spicy', 'Spry', 'Starry', 'Steady', 'Stellar', 'Sunny', 'Super', 'Swift', 'Tidy', 'Tiny',
	'Toasty', 'Trusty', 'Turbo', 'Velvet', 'Vivid', 'Wacky', 'Warm', 'Whimsical', 'Wild', 'Wise',
	'Witty', 'Wobbly', 'Zany', 'Zesty', 'Zippy'
];

const ANIMALS = [
	'Albatross', 'Alpaca', 'Armadillo', 'Axolotl', 'Badger', 'Beaver', 'Bilby', 'Bison', 'Bunny', 'Capybara',
	'Cassowary', 'Chameleon', 'Cheetah', 'Chinchilla', 'Cockatoo', 'Corgi', 'Crane', 'Dingo', 'Dolphin', 'Dugong',
	'Echidna', 'Emu', 'Falcon', 'Ferret', 'Flamingo', 'Fox', 'Frog', 'Gecko', 'Gibbon', 'Giraffe',
	'Goose', 'Hedgehog', 'Heron', 'Hippo', 'Hummingbird', 'Ibis', 'Iguana', 'Jackal', 'Jaguar', 'Kangaroo',
	'Kiwi', 'Koala', 'Kookaburra', 'Lemur', 'Leopard', 'Llama', 'Lobster', 'Lynx', 'Magpie', 'Manatee',
	'Meerkat', 'Mongoose', 'Moose', 'Narwhal', 'Numbat', 'Ocelot', 'Octopus', 'Orca', 'Ostrich', 'Otter',
	'Owl', 'Panda', 'Pangolin', 'Parrot', 'Pelican', 'Penguin', 'Platypus', 'Possum', 'Puffin', 'Quail',
	'Quokka', 'Quoll', 'Raccoon', 'Raven', 'Reindeer', 'Robin', 'Salamander', 'Seahorse', 'Seal', 'Sloth',
	'Squid', 'Squirrel', 'Starling', 'Stingray', 'Swan', 'Tapir', 'Tiger', 'Toucan', 'Turtle', 'Walrus',
	'Wallaby', 'Wombat', 'Yak', 'Zebra'
];

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

/** This browser's made-up name, picked on first use. */
export function visitorName(): string {
	try {
		const saved = localStorage.getItem(NAME_KEY);
		if (saved) return saved;
		const name = `${pick(ADJECTIVES)} ${pick(ANIMALS)}`;
		localStorage.setItem(NAME_KEY, name);
		return name;
	} catch {
		// Storage blocked: a name for this page load only.
		return `${pick(ADJECTIVES)} ${pick(ANIMALS)}`;
	}
}

/** The browser asks sites not to track it. */
function globalPrivacyControl() {
	return typeof navigator !== 'undefined' && (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** Whether this visit is logged at all. */
export function tracking(): boolean {
	if (typeof window === 'undefined' || globalPrivacyControl()) return false;
	try {
		return localStorage.getItem(OFF_KEY) !== '1';
	} catch {
		return true;
	}
}

/** Global Privacy Control is on, so the switch in the policy has no say. */
export const blockedByBrowser = () => globalPrivacyControl();

/** The switch in the privacy policy. */
export function setTracking(on: boolean) {
	try {
		if (on) localStorage.removeItem(OFF_KEY);
		else localStorage.setItem(OFF_KEY, '1');
	} catch {
		/* storage blocked: nothing to remember it in */
	}
}

/**
 * One event for the visitor log: a page viewed, a prepared answer tapped, a
 * link followed, a reply rated. Fire and forget; sendBeacon still delivers
 * when the click that sent it is leaving the page.
 */
export function beacon(event: Record<string, unknown>) {
	if (!tracking()) return;
	const body = JSON.stringify({ visitor: visitorName(), ...event });
	try {
		if (navigator.sendBeacon?.('/api/track', body)) return;
	} catch {
		/* fall through */
	}
	fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {});
}
