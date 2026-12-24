<script lang="ts">
	import { BOOKING, PROFILE } from '#lib/content.js';

	const ZONE = 'Australia/Melbourne';

	// Null until mounted: the server has no idea where the visitor is.
	let now = $state<Date | null>(null);

	$effect(() => {
		now = new Date();
		const tick = setInterval(() => (now = new Date()), 15_000);
		return () => clearInterval(tick);
	});

	const time = $derived(
		now &&
			now
				.toLocaleTimeString('en-AU', { timeZone: ZONE, hour: 'numeric', minute: '2-digit' })
				.replace(/\s/g, ' ')
	);

	// Melbourne's wall clock minus the visitor's, in hours.
	const gap = $derived.by(() => {
		if (!now) return '';
		const part = (type: string) =>
			Number(
				new Intl.DateTimeFormat('en-US', {
					timeZone: ZONE,
					hourCycle: 'h23',
					year: 'numeric',
					month: 'numeric',
					day: 'numeric',
					hour: 'numeric',
					minute: 'numeric'
				})
					.formatToParts(now!)
					.find((p) => p.type === type)!.value
			);
		const there = Date.UTC(
			part('year'),
			part('month') - 1,
			part('day'),
			part('hour'),
			part('minute')
		);
		const here = Date.UTC(
			now.getFullYear(),
			now.getMonth(),
			now.getDate(),
			now.getHours(),
			now.getMinutes()
		);
		const hours = Math.round((there - here) / 1_800_000) / 2;
		if (!hours) return '';
		const n = Math.abs(hours);
		return `${n} ${n === 1 ? 'hour' : 'hours'} ${hours > 0 ? 'ahead of' : 'behind'} you`;
	});
</script>

<!--
	One action, so one button. The calendar itself is Google's booking page,
	opened in a new tab: it already does time zones, availability, the Meet
	link and both invites, and a copy of it squeezed into a chat column would
	only do those worse.
-->
{#if BOOKING.url}
	<section class="booking" aria-labelledby="booking-title">
		<span class="icon" aria-hidden="true">
			<svg viewBox="0 0 24 24" focusable="false">
				<rect x="3.5" y="5" width="17" height="15.5" rx="3" />
				<path d="M3.5 10h17M8 3v4M16 3v4" />
			</svg>
		</span>

		<div class="text">
			<h4 id="booking-title">Book a call with {PROFILE.name.split(' ')[0]}</h4>
			<p>{BOOKING.duration} on Google Meet · times in your time zone</p>
			{#if time}
				<p class="now">
					<span class="dot" aria-hidden="true"></span>It's {time} in Melbourne{gap
						? ` · ${gap}`
						: ''}
				</p>
			{/if}
		</div>

		<a class="pick" href={BOOKING.url} target="_blank" rel="noopener noreferrer">
			Pick a time
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M7 17 17 7M9 7h8v8" />
			</svg>
			<span class="sr-only">(opens Google Calendar in a new tab)</span>
		</a>
	</section>
{/if}

<style>
	.booking {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 1rem;
		margin-top: 0.875rem;
		padding: 1rem 1rem 1rem 1.25rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--bg);
	}

	.icon {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: var(--radius);
		background: var(--surface);
	}

	.icon svg {
		width: 1.375rem;
		height: 1.375rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.text {
		min-width: 0;
	}

	h4 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.125rem;
		font-weight: 400;
		line-height: 1.25;
	}

	p {
		margin: 0.125rem 0 0;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.now {
		display: flex;
		align-items: center;
		gap: 0.4375rem;
		margin-top: 0.25rem;
	}

	.dot {
		flex: none;
		width: 0.4375rem;
		height: 0.4375rem;
		border-radius: 50%;
		background: #22a861;
	}

	/* The site's one filled button style, so it reads as the thing to press. */
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: var(--tap);
		padding: 0 1.125rem;
		border-radius: 999px;
		background: var(--accent);
		color: var(--accent-text);
		font-size: 0.9375rem;
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
		transition: background 120ms ease;
	}

	.pick:hover {
		background: var(--accent-hover);
	}

	.pick:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	.pick svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* On a phone the button takes its own full-width row under the text, where
	   a thumb finds it. */
	@media (max-width: 30rem) {
		.booking {
			grid-template-columns: auto 1fr;
			padding: 1rem;
		}

		.pick {
			grid-column: 1 / -1;
			justify-content: center;
		}
	}
</style>
