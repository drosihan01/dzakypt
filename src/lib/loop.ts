/**
 * The clock behind the case-study animations: calls `set` every frame with
 * seconds into a loop of `dur`, only while `el` is on screen. With reduced
 * motion it sets the finished state once and never runs. Returns the cleanup,
 * so it can be returned straight from onMount.
 */
export function loop(el: Element, dur: number, set: (t: number) => void) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		set(dur - 0.01);
		return;
	}
	let t = 0;
	let visible = false;
	let last = 0;
	let frame = 0;
	const tick = (now: number) => {
		if (last) t = (t + Math.min(0.1, (now - last) / 1000)) % dur;
		last = now;
		set(t);
		frame = requestAnimationFrame(tick);
	};
	const io = new IntersectionObserver(([entry]) => {
		if (entry.isIntersecting === visible) return;
		visible = entry.isIntersecting;
		if (visible) frame = requestAnimationFrame(tick);
		else {
			cancelAnimationFrame(frame);
			last = 0;
		}
	});
	io.observe(el);
	return () => {
		io.disconnect();
		cancelAnimationFrame(frame);
	};
}
