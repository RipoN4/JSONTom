<script lang="ts">
  import { onMount } from 'svelte';
  import { Moon, Sun } from 'lucide-svelte';
  import {
    applyThemePreference,
    getThemePreference,
    resolveTheme,
    subscribeSystemTheme,
    type ResolvedTheme,
  } from '@/lib/theme';

  let current = $state<ResolvedTheme>('dark');

  onMount(() => {
    current = resolveTheme(getThemePreference());
    const unsub = subscribeSystemTheme((resolved) => {
      current = resolved;
    });
    return unsub;
  });

  function toggleTheme() {
    const next: ResolvedTheme = current === 'dark' ? 'light' : 'dark';
    current = applyThemePreference(next);
  }
</script>

<button
  type="button"
  onclick={toggleTheme}
  title={current === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
  aria-label={current === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
  class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-secondary transition-colors hover:border-accent-border hover:text-ink-primary cursor-pointer"
>
  {#if current === 'dark'}
    <Sun class="h-4 w-4" />
  {:else}
    <Moon class="h-4 w-4" />
  {/if}
</button>
