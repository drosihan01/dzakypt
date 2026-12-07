<script lang="ts">
	type Theme = 'light' | 'dark';

	const KEY = 'dzakypt:theme';
	let theme = $state<Theme | null>(null);

	$effect(() => {
		// Read the real initial state: the inline script in app.html may have set it.
		const attr = document.documentElement.dataset.theme;
		theme =
			attr === 'light' || attr === 'dark'
				? attr
				: window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light';
	});

	function toggle() {
		const next: Theme = theme === 'dark' ? 'light' : 'dark';
		theme = next;
		document.documentElement.dataset.theme = next;
		try {
			localStorage.setItem(KEY, next);
		} catch {
			/* storage blocked — the choice just won't persist */
		}
	}
</script>

<button type="button" class="icon-btn" onclick={toggle} aria-pressed={theme === 'dark'}>
	{#if theme === 'dark'}
		<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<circle cx="12" cy="12" r="4.5" />
			<path
				d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"
			/>
		</svg>
	{:else}
		<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
		</svg>
	{/if}
	<span class="sr-only">Dark theme</span>
</button>
