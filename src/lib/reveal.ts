/**
 * Arms an element for an entrance (`armed`), then plays it once it's in view
 * (`in`). Without scripts, or for anyone who asked for less motion, it is
 * never armed, so whatever it holds is simply there.
 */
export function reveal(el: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	el.classList.add('armed');
	const io = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			// A frame later, so the armed state paints before it plays.
			requestAnimationFrame(() => el.classList.add('in'));
			io.disconnect();
		},
		{ threshold: 0.35 }
	);
	io.observe(el);
	return { destroy: () => io.disconnect() };
}
