import type { BrandLogo } from './content.js';
import kmart from './assets/logos/kmart.svg';
import target from './assets/logos/target.svg';
import suzuki from './assets/logos/suzuki.svg';
import asahi from './assets/logos/asahi.svg';
import auspost from './assets/logos/auspost.svg';

/**
 * Each client logo's file, its width over its height (from its viewBox) and
 * how tall it sits on a card. Heights are set by eye so the marks look the
 * same size: a square bullseye needs more height than a long wordmark.
 */
export const LOGOS: Record<BrandLogo, { src: string; ratio: number; h: string }> = {
	kmart: { src: kmart, ratio: 593.9 / 180.5, h: '0.9375rem' },
	target: { src: target, ratio: 55.8 / 55.5, h: '1.25rem' },
	suzuki: { src: suzuki, ratio: 144 / 28, h: '0.9375rem' },
	asahi: { src: asahi, ratio: 251.354 / 97.977, h: '1.375rem' },
	auspost: { src: auspost, ratio: 135 / 29, h: '1.125rem' }
};

/**
 * A logo's size, scaled by `scale`, and for the masked ones its file. The
 * URL is quoted: small SVGs are inlined as data URLs, which break bare
 * inside url().
 */
export function logoStyle(key: BrandLogo, mask: boolean, scale = 1) {
	const { src, ratio, h } = LOGOS[key];
	const height = `calc(${h} * ${scale})`;
	const size = `height: ${height}; width: calc(${height} * ${ratio});`;
	return mask ? `${size} --logo: url("${src}");` : size;
}
