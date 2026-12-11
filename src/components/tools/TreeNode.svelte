<script lang="ts">
  import { ChevronRight, ChevronDown, Copy, Check } from 'lucide-svelte';
  import TreeNode from './TreeNode.svelte';

  let {
    keyName,
    value,
    path,
    depth = 0,
    expandAllSignal = 0,
    collapseAllSignal = 0,
    searchQuery = '',
    onCopyPath,
  }: {
    keyName?: string;
    value: unknown;
    path: string;
    depth?: number;
    expandAllSignal?: number;
    collapseAllSignal?: number;
    searchQuery?: string;
    onCopyPath: (path: string) => void;
  } = $props();

  let expanded = $state(depth < 2);
  let copiedHere = $state(false);

  $effect(() => {
    if (expandAllSignal > 0) expanded = true;
  });

  $effect(() => {
    if (collapseAllSignal > 0 && depth > 0) expanded = false;
  });

  const isArray = $derived(Array.isArray(value));
  const isObject = $derived(value !== null && typeof value === 'object' && !isArray);
  const isContainer = $derived(isArray || isObject);

  const entries = $derived.by(() => {
    if (isArray) {
      return (value as unknown[]).map((v, i) => ({
        k: String(i),
        v,
        childPath: `${path}[${i}]`,
      }));
    }
    if (isObject) {
      return Object.entries(value as Record<string, unknown>).map(([k, v]) => ({
        k,
        v,
        childPath: /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k)
          ? `${path}.${k}`
          : `${path}[${JSON.stringify(k)}]`,
      }));
    }
    return [];
  });

  const matchesSearch = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return false;
    if (keyName && keyName.toLowerCase().includes(q)) return true;
    if (!isContainer && String(value).toLowerCase().includes(q)) return true;
    return false;
  });

  function copyPath() {
    onCopyPath(path);
    copiedHere = true;
    setTimeout(() => (copiedHere = false), 1200);
  }
</script>

<div class="font-mono text-xs leading-6">
  <div
    class="group flex items-center gap-1.5 rounded px-1.5 py-0.5 hover:bg-surface-800/80 {matchesSearch
      ? 'bg-accent-soft ring-1 ring-inset ring-accent-border'
      : ''}"
  >
    {#if isContainer}
      <button
        type="button"
        onclick={() => (expanded = !expanded)}
        class="inline-flex h-4 w-4 shrink-0 items-center justify-center text-ink-muted hover:text-ink-primary cursor-pointer"
        aria-label={expanded ? 'Collapse node' : 'Expand node'}
      >
        {#if expanded}
          <ChevronDown class="h-3.5 w-3.5" />
        {:else}
          <ChevronRight class="h-3.5 w-3.5" />
        {/if}
      </button>
    {:else}
      <span class="inline-block w-4 shrink-0"></span>
    {/if}

    {#if keyName !== undefined}
      <span style="color: var(--syn-key)">"{keyName}"</span>
      <span class="text-ink-muted">:</span>
    {/if}

    {#if isArray}
      <span class="text-ink-muted">[</span>
      <span class="rounded border border-surface-700 bg-surface-900 px-1.5 text-[10px] text-ink-muted">
        {entries.length} {entries.length === 1 ? 'item' : 'items'}
      </span>
      {#if !expanded}
        <span class="text-ink-muted">]</span>
      {/if}
    {:else if isObject}
      <span class="text-ink-muted">{'{'}</span>
      <span class="rounded border border-surface-700 bg-surface-900 px-1.5 text-[10px] text-ink-muted">
        {entries.length} {entries.length === 1 ? 'key' : 'keys'}
      </span>
      {#if !expanded}
        <span class="text-ink-muted">{'}'}</span>
      {/if}
    {:else if typeof value === 'string'}
      <span class="break-all" style="color: var(--syn-string)">{JSON.stringify(value)}</span>
    {:else if typeof value === 'number'}
      <span style="color: var(--syn-number)">{value}</span>
    {:else if typeof value === 'boolean'}
      <span style="color: var(--syn-bool)">{String(value)}</span>
    {:else if value === null}
      <span style="color: var(--syn-null)">null</span>
    {/if}

    <button
      type="button"
      onclick={copyPath}
      title={`Copy JSONPath: ${path}`}
      class="ml-auto opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 rounded border border-surface-700 bg-surface-900 px-1.5 py-0.5 text-[10px] text-ink-muted hover:text-ink-primary transition-opacity cursor-pointer"
    >
      {#if copiedHere}
        <Check class="h-2.5 w-2.5 text-emerald-400" />
        <span class="text-emerald-400">Copied</span>
      {:else}
        <Copy class="h-2.5 w-2.5" />
        <span class="hidden sm:inline max-w-[140px] truncate">{path}</span>
      {/if}
    </button>
  </div>

  {#if isContainer && expanded}
    <div class="ml-3.5 border-l border-surface-700 pl-2.5">
      {#each entries as entry (entry.childPath)}
        <TreeNode
          keyName={isObject ? entry.k : undefined}
          value={entry.v}
          path={entry.childPath}
          depth={depth + 1}
          {expandAllSignal}
          {collapseAllSignal}
          {searchQuery}
          {onCopyPath}
        />
      {/each}
    </div>
    <div class="pl-5 text-ink-muted">{isArray ? ']' : '}'}</div>
  {/if}
</div>
