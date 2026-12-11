<script lang="ts">
  import { onMount } from 'svelte';
  import {
    Search,
    ChevronsUpDown,
    ChevronsDownUp,
    ClipboardPaste,
    FileCode2,
    ChevronDown,
  } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import TreeNode from '@/components/tools/TreeNode.svelte';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "store": {
    "name": "JSON TOM Books",
    "open": true,
    "books": [
      { "isbn": "978-0134685991", "title": "Effective Java", "price": 45.00, "inStock": true },
      { "isbn": "978-1491950357", "title": "Designing Data-Intensive Applications", "price": 52.99, "inStock": true },
      { "isbn": "978-0132350884", "title": "Clean Code", "price": 39.50, "inStock": false }
    ]
  }
}`;

  let input = $state('');
  let searchQuery = $state('');
  let mobileTab = $state<'tree' | 'editor'>('tree');
  let expandAllSignal = $state(0);
  let collapseAllSignal = $state(0);
  let lastCopiedPath = $state('');

  const parsedResult = $derived.by(() => {
    if (!input.trim()) return { ok: false, data: null as unknown, error: '' };
    try {
      return { ok: true, data: JSON.parse(input), error: '' };
    } catch (err) {
      return {
        ok: false,
        data: null,
        error: err instanceof Error ? err.message : 'Invalid JSON',
      };
    }
  });

  onMount(() => {
    const synced = readWorkspacePayload('json-tree-viewer');
    input = synced?.content.trim() ? synced.content : SAMPLE;

    const onLoad = (e: Event) => {
      const detail = (e as CustomEvent<{ content: string }>).detail;
      if (detail?.content) input = detail.content;
    };
    window.addEventListener('jsontom:load-example', onLoad);
    return () => window.removeEventListener('jsontom:load-example', onLoad);
  });

  async function handleCopyPath(path: string) {
    lastCopiedPath = path;
    try {
      await navigator.clipboard.writeText(path);
    } catch {
      // ignore
    }
  }

  async function pasteInput() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) input = text;
    } catch {
      // ignore
    }
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <!-- Top Controls -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      <div class="relative flex items-center">
        <Search class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted" />
        <input
          bind:value={searchQuery}
          type="text"
          placeholder="Highlight keys or values..."
          class="h-8 w-48 sm:w-64 rounded-md border border-surface-700 bg-surface-850 pl-8 pr-2.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-border focus:outline-none"
        />
      </div>

      <button
        type="button"
        onclick={() => (expandAllSignal += 1)}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        <ChevronsUpDown class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Expand All</span>
      </button>
      <button
        type="button"
        onclick={() => (collapseAllSignal += 1)}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        <ChevronsDownUp class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Collapse</span>
      </button>
    </div>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        onclick={pasteInput}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        <ClipboardPaste class="h-3.5 w-3.5" />
        <span>Paste</span>
      </button>
      <button
        type="button"
        onclick={() => (input = SAMPLE)}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        <FileCode2 class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Sample</span>
      </button>
    </div>
  </div>

  <!-- Mobile Tabs -->
  <div class="border-b border-surface-700 bg-surface-900 px-3 py-1.5 md:hidden">
    <div class="grid grid-cols-2 rounded-md border border-surface-700 bg-surface-850 p-0.5">
      <button
        type="button"
        onclick={() => (mobileTab = 'tree')}
        class="h-8 rounded text-xs font-medium cursor-pointer {mobileTab === 'tree'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        Interactive Tree
      </button>
      <button
        type="button"
        onclick={() => (mobileTab = 'editor')}
        class="h-8 rounded text-xs font-medium cursor-pointer {mobileTab === 'editor'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        Raw JSON
      </button>
    </div>
  </div>

  <!-- Split View -->
  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <!-- Left: Raw JSON -->
    <div class="flex flex-col min-h-0 overflow-hidden {mobileTab === 'editor' ? 'flex' : 'hidden md:flex'}">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted select-none">
        <span>Raw JSON Input</span>
      </div>
      <div class="flex-1 min-h-0">
        <CodeEditor bind:value={input} lang="json" ariaLabel="Raw JSON Input" />
      </div>
    </div>

    <!-- Right: Interactive Tree -->
    <div class="flex flex-col min-h-0 overflow-hidden bg-surface-850 {mobileTab === 'tree' ? 'flex' : 'hidden md:flex'}">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 select-none">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Interactive Tree (Hover any node to copy JSONPath)
        </span>
      </div>

      <div class="flex-1 overflow-auto p-3">
        {#if parsedResult.error}
          <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">
            {parsedResult.error}
          </div>
        {:else if parsedResult.ok}
          <TreeNode
            value={parsedResult.data}
            path="$"
            {expandAllSignal}
            {collapseAllSignal}
            {searchQuery}
            onCopyPath={handleCopyPath}
          />
        {:else}
          <p class="text-xs text-ink-muted">Paste valid JSON to inspect its tree structure.</p>
        {/if}
      </div>
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-tree-viewer" getPayload={() => input} />

  <div class="flex flex-wrap items-center justify-between gap-2 border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <div class="flex items-center gap-2 min-w-0">
      {#if lastCopiedPath}
        <span class="rounded px-2 py-0.5 pill-ok truncate">
          Copied Path: {lastCopiedPath}
        </span>
      {:else}
        <span>Hover any node to copy its exact JSONPath ($)</span>
      {/if}
    </div>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary">
      <span>Guide & Examples</span>
      <ChevronDown class="h-3 w-3" />
    </a>
  </div>
</div>
