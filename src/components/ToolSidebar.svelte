<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, X, ChevronRight } from 'lucide-svelte';
  import { TOOLS, TOOL_CATEGORIES } from '@/data/tools';

  let { currentSlug = '' }: { currentSlug?: string } = $props();

  let mobileOpen = $state(false);
  let filter = $state('');
  let desktopNav: HTMLElement | undefined = $state();
  let mobileNav: HTMLElement | undefined = $state();

  function scrollActiveIntoView(container: HTMLElement | undefined) {
    if (!container) return;
    const active = container.querySelector<HTMLElement>('[data-active="true"]');
    if (!active) return;
    const targetTop = active.offsetTop - container.clientHeight / 2 + active.clientHeight / 2;
    container.scrollTop = Math.max(0, targetTop);
  }

  const grouped = $derived.by(() => {
    const q = filter.trim().toLowerCase();
    return TOOL_CATEGORIES.map((cat) => {
      const items = TOOLS.filter(
        (t) =>
          t.category === cat.id &&
          (!q ||
            t.name.toLowerCase().includes(q) ||
            t.shortName.toLowerCase().includes(q) ||
            t.keywords.some((k) => k.toLowerCase().includes(q)))
      );
      return { ...cat, items };
    }).filter((g) => g.items.length > 0);
  });

  onMount(() => {
    scrollActiveIntoView(desktopNav);
    const onToggle = () => {
      mobileOpen = !mobileOpen;
      if (mobileOpen) {
        requestAnimationFrame(() => scrollActiveIntoView(mobileNav));
      }
    };
    window.addEventListener('jsontom:toggle-sidebar', onToggle);
    return () => window.removeEventListener('jsontom:toggle-sidebar', onToggle);
  });
</script>

<!-- Desktop Left Rail (independently scrollable, pinned under header) -->
<aside
  class="hidden lg:flex sticky top-14 h-[calc(100dvh-3.5rem)] w-56 xl:w-60 shrink-0 flex-col overflow-hidden border-r border-surface-700 bg-surface-900 select-none"
  aria-label="JSON Tools Navigation"
>
  <div class="border-b border-surface-700 p-2.5">
    <div class="relative flex items-center">
      <Search class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted" />
      <input
        bind:value={filter}
        type="text"
        placeholder="Filter tools..."
        aria-label="Filter tools in sidebar"
        class="h-8 w-full rounded-md border border-surface-700 bg-surface-850 pl-8 pr-2.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
      />
    </div>
  </div>

  <nav bind:this={desktopNav} class="relative flex-1 overflow-y-auto p-2 space-y-4">
    {#each grouped as group (group.id)}
      <div>
        <div class="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {group.shortName}
        </div>
        <ul class="space-y-0.5">
          {#each group.items as tool (tool.slug)}
            {@const isActive = tool.slug === currentSlug}
            <li>
              {#if tool.ready}
                <a
                  href={`/${tool.slug}`}
                  data-active={isActive ? 'true' : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  class="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition-colors {isActive
                    ? 'bg-accent-soft text-accent-text border border-accent-border font-medium'
                    : 'text-ink-secondary hover:bg-surface-800 hover:text-ink-primary border border-transparent'}"
                >
                  <span class="truncate">{tool.shortName}</span>
                  {#if isActive}
                    <ChevronRight class="h-3 w-3 shrink-0" />
                  {/if}
                </a>
              {:else}
                <span class="flex items-center rounded-md px-2 py-1.5 text-xs text-ink-muted/50 cursor-default">
                  <span class="truncate">{tool.shortName}</span>
                </span>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </nav>
</aside>

<!-- Mobile Slide-Over Drawer -->
{#if mobileOpen}
  <div
    class="fixed inset-0 z-40 flex lg:hidden bg-black/60 backdrop-blur-[2px]"
    onclick={(e) => {
      if (e.target === e.currentTarget) mobileOpen = false;
    }}
    role="dialog"
    aria-modal="true"
    aria-label="Mobile Tools Menu"
  >
    <div class="flex h-full w-72 max-w-[85vw] flex-col border-r border-surface-700 bg-surface-900">
      <div class="flex h-14 items-center justify-between border-b border-surface-700 px-3.5">
        <span class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          JSON Tools
        </span>
        <button
          type="button"
          onclick={() => (mobileOpen = false)}
          class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-secondary hover:text-ink-primary cursor-pointer"
          aria-label="Close menu"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <div class="border-b border-surface-700 p-2.5">
        <input
          bind:value={filter}
          type="text"
          placeholder="Filter tools..."
          class="h-9 w-full rounded-md border border-surface-700 bg-surface-850 px-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
        />
      </div>

      <nav bind:this={mobileNav} class="relative flex-1 overflow-y-auto p-2.5 space-y-4">
        {#each grouped as group (group.id)}
          <div>
            <div class="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {group.name}
            </div>
            <ul class="space-y-0.5">
              {#each group.items as tool (tool.slug)}
                {@const isActive = tool.slug === currentSlug}
                <li>
                  {#if tool.ready}
                    <a
                      href={`/${tool.slug}`}
                      data-active={isActive ? 'true' : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      onclick={() => (mobileOpen = false)}
                      class="flex items-center justify-between rounded-md px-2.5 py-2 text-xs {isActive
                        ? 'bg-accent-soft text-accent-text border border-accent-border font-medium'
                        : 'text-ink-secondary hover:bg-surface-800 hover:text-ink-primary border border-transparent'}"
                    >
                      <span class="truncate">{tool.name}</span>
                      <ChevronRight class="h-3.5 w-3.5 shrink-0 opacity-60" />
                    </a>
                  {:else}
                    <span class="flex items-center rounded-md px-2.5 py-2 text-xs text-ink-muted/50">
                      <span class="truncate">{tool.name}</span>
                    </span>
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      </nav>
    </div>
  </div>
{/if}
