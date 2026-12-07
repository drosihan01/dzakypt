import type { Action } from 'svelte/action';

interface Options {
	/** Pass the bound value so the box re-measures when it changes programmatically. */
	value: string;
	/** Max height in pixels before the textarea starts scrolling. */
	max?: number;
	/** Called with true once the content needs more than one line. */
	onresize?: (grown: boolean) => void;
}

/** Grows a textarea to fit its content, up to `max` pixels, then lets it scroll. */
export const autoresize: Action<HTMLTextAreaElement, Options> = (node, options) => {
	let limit = options.max ?? 200;
	let report = options.onresize;

	const resize = () => {
		node.style.height = 'auto';
		node.style.height = `${Math.min(node.scrollHeight, limit)}px`;
		node.style.overflowY = node.scrollHeight > limit ? 'auto' : 'hidden';

		// One line measures exactly line-height + padding, so anything taller has
		// wrapped. Read from the computed style rather than hard-coding it here,
		// so the caller's CSS stays the single source of the box's rhythm.
		const style = getComputedStyle(node);
		const single =
			parseFloat(style.lineHeight) + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
		report?.(node.scrollHeight > Math.ceil(single) + 1);
	};

	node.addEventListener('input', resize);
	resize();

	return {
		update(next) {
			limit = next.max ?? 200;
			report = next.onresize;
			resize();
		},
		destroy() {
			node.removeEventListener('input', resize);
		}
	};
};
