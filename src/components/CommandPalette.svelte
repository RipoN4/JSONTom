<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, ArrowRight, CornerDownLeft, X } from 'lucide-svelte';
  import { TOOLS, TOOL_CATEGORIES, type ToolMeta } from '@/data/tools';
  import { getToolIcon } from '@/data/tool-icons';

  let { currentSlug = '' }: { currentSlug?: string } = $props();

  let open = $state(false);
  let query = $state('');
  let selectedIndex = $state(0);
  let inputEl: HTMLInputElement | undefined = $state();

  const filteredTools = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (!t.ready) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  });

  $effect(() => {
    void query;
    selectedIndex = 0;
  });

  function openPalette() {
    open = true;
    query = '';
    selectedIndex = 0;
    requestAnimationFrame(() => inputEl?.focus());
  }

  function closePalette() {
    open = false;
  }

  function navigateTo(tool: ToolMeta) {
    closePalette();
    window.location.href = `/${tool.slug}`;
  }

  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (open) closePalette();
      else openPalette();
      return;
    }
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, filteredTools.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
    } else if (e.key === 'Enter' && filteredTools[selectedIndex]) {
      e.preventDefault();
      navigateTo(filteredTools[selectedIndex]);
    }
  }

  onMount(() => {
    const onCustomOpen = () => openPalette();
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('jsontom:open-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('jsontom:open-palette', onCustomOpen);
    };
  });

  function categoryLabel(id: string) {
    return TOOL_CATEGORIES.find((c) => c.id === id)?.shortName ?? id;
  }
</script>

<button
  type="button"
  onclick={openPalette}
  class="inline-flex h-8 items-center gap-2 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary transition-colors hover:border-accent-border hover:text-ink-primary cursor-pointer"
  aria-label="Search tools"
>
  <Search class="h-3.5 w-3.5 text-ink-muted" />
  <span class="hidden sm:inline">Search tools...</span>
  <kbd class="hidden md:inline-flex items-center rounded border border-surface-700 bg-surface-900 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
    Ctrl K
  </kbd>
</button>

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-[2px] px-3 pt-16 sm:pt-24"
    role="dialog"
    aria-modal="true"
    aria-label="Tool Command Palette"
    onclick={(e) => {
      if (e.target === e.currentTarget) closePalette();
    }}
  >
    <div class="w-full max-w-xl overflow-hidden rounded-lg border border-surface-700 bg-surface-900 shadow-2xl">
      <div class="flex items-center gap-2.5 border-b border-surface-700 px-3.5 py-2.5">
        <Search class="h-4 w-4 shrink-0 text-ink-muted" />
        <input
          bind:this={inputEl}
          bind:value={query}
          type="text"
          placeholder="Jump to any JSON tool..."
          class="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="button"
          onclick={closePalette}
          class="inline-flex h-6 w-6 items-center justify-center rounded border border-surface-700 text-ink-muted hover:text-ink-primary cursor-pointer"
          aria-label="Close"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>

      <div class="max-h-[60vh] overflow-y-auto p-1.5">
        {#if filteredTools.length === 0}
          <div class="px-4 py-8 text-center text-xs text-ink-muted">
            No matching JSON tools found for "{query}".
          </div>
        {:else}
          {#each filteredTools as tool, i (tool.slug)}
            {@const isSelected = i === selectedIndex}
            {@const icon = getToolIcon(tool.slug)}
            <button
              type="button"
              onmouseenter={() => (selectedIndex = i)}
              onclick={() => navigateTo(tool)}
              class="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer {isSelected
                ? 'bg-accent-soft border border-accent-border'
                : 'border border-transparent hover:bg-surface-800'}"
            >
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border {icon.tileClass}">
                <svg class="h-4.5 w-4.5" viewBox={icon.viewBox} xmlns="http://www.w3.org/2000/svg">
                  {@html icon.body}
                </svg>
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <span class="truncate text-xs font-medium text-ink-primary">
                    {tool.name}
                  </span>
                  <span class="shrink-0 font-mono text-[10px] text-ink-muted">
                    {categoryLabel(tool.category)}
                  </span>
                  {#if tool.slug === currentSlug}
                    <span class="h-1.5 w-1.5 rounded-full bg-accent-hover"></span>
                  {/if}
                </div>
                <p class="truncate text-[11px] text-ink-secondary">
                  {tool.tagline}
                </p>
              </div>
              <ArrowRight class="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            </button>
          {/each}
        {/if}
      </div>

      <div class="flex items-center justify-between border-t border-surface-700 bg-surface-950 px-3.5 py-2 text-[11px] text-ink-muted font-mono">
        <div class="flex items-center gap-3">
          <span class="inline-flex items-center gap-1"><CornerDownLeft class="h-3 w-3" /> Open</span>
          <span>↑↓ Navigate</span>
          <span>ESC Close</span>
        </div>
        <span>{filteredTools.length} tools</span>
      </div>
    </div>
  </div>
{/if}
