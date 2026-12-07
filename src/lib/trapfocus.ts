import type { Action } from 'svelte/action';

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps Tab inside the node while `active`, moves focus in on open and
 * restores it on close — the behaviour WCAG 2.4.3 and 2.1.2 expect of a
 * modal drawer.
 */
export const trapfocus: Action<HTMLElement, boolean> = (node, active = false) => {
	let previous: HTMLElement | null = null;

	const onkeydown = (event: KeyboardEvent) => {
		if (event.key !== 'Tab') return;

		const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
			(el) => el.offsetParent !== null
		);
		if (items.length === 0) return;

		const first = items[0];
		const last = items[items.length - 1];

		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	};

	const enable = () => {
		previous = document.activeElement as HTMLElement | null;
		node.addEventListener('keydown', onkeydown);
		node.querySelector<HTMLElement>(FOCUSABLE)?.focus();
	};

	/**
	 * Hand focus back where it came from. Skipped if that element has since
	 * left the document — focusing a detached node silently lands on <body>.
	 */
	const restore = () => {
		if (previous?.isConnected) previous.focus();
		previous = null;
	};

	const disable = () => {
		node.removeEventListener('keydown', onkeydown);
		restore();
	};

	if (active) enable();

	return {
		update(next) {
			if (next === active) return;
			active = next;
			if (active) enable();
			else disable();
		},
		destroy() {
			// A trapped node can leave by being unmounted rather than deactivated
			// (anything rendered inside an `{#if}`), in which case `update` never
			// runs. Restore here too, or focus is dropped on <body>.
			node.removeEventListener('keydown', onkeydown);
			if (active) restore();
		}
	};
};
