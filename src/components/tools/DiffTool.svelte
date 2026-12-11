<script lang="ts">
  import { onMount } from 'svelte';
  import { ArrowLeftRight, FileCode2, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { diffJsonValues, previewValue, type DiffKind } from '@/lib/engines/json-diff';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE_LEFT = `{
  "service": "billing-api",
  "version": "2.1.0",
  "retries": 3,
  "features": {
    "webhooks": true,
    "legacyExport": true
  },
  "regions": ["us-east", "eu-west"]
}`;

  const SAMPLE_RIGHT = `{
  "service": "billing-api",
  "version": "2.2.0",
  "retries": 5,
  "features": {
    "webhooks": true,
    "instantPayouts": true
  },
  "regions": ["us-east", "eu-west", "ap-south"]
}`;

  let leftInput = $state('');
  let rightInput = $state('');
  let filterKind = $state<'all' | DiffKind>('all');

  const diffState = $derived.by(() => {
    if (!leftInput.trim() || !rightInput.trim()) {
      return { ready: false, error: '', summary: null };
    }
    try {
      const l = JSON.parse(leftInput);
      try {
        const r = JSON.parse(rightInput);
        return { ready: true, error: '', summary: diffJsonValues(l, r) };
      } catch (err) {
        return {
          ready: false,
          error: `Right JSON error: ${err instanceof Error ? err.message : 'Invalid JSON'}`,
          summary: null,
        };
      }
    } catch (err) {
      return {
        ready: false,
        error: `Left JSON error: ${err instanceof Error ? err.message : 'Invalid JSON'}`,
        summary: null,
      };
    }
  });

  const visibleEntries = $derived.by(() => {
    const entries = diffState.summary?.entries ?? [];
    if (filterKind === 'all') return entries;
    return entries.filter((e) => e.kind === filterKind);
  });

  onMount(() => {
    const synced = readWorkspacePayload('json-diff');
    if (synced?.content.trim()) {
      leftInput = synced.content;
      rightInput = synced.content;
    } else {
      leftInput = SAMPLE_LEFT;
      rightInput = SAMPLE_RIGHT;
    }
  });

  function swapSides() {
    const tmp = leftInput;
    leftInput = rightInput;
    rightInput = tmp;
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <!-- Top Controls -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
      {#if diffState.summary}
        {#if diffState.summary.identical}
          <span class="rounded px-2.5 py-1 pill-ok">Semantically Identical (0 diffs)</span>
        {:else}
          <button
            type="button"
            onclick={() => (filterKind = 'all')}
            class="rounded px-2 py-1 border cursor-pointer {filterKind === 'all'
              ? 'border-accent-border bg-accent-soft text-accent-text'
              : 'border-surface-700 bg-surface-850 text-ink-secondary'}"
          >
            All ({diffState.summary.entries.length})
          </button>
          <button
            type="button"
            onclick={() => (filterKind = 'added')}
            class="rounded px-2 py-1 pill-ok cursor-pointer {filterKind === 'added' ? 'ring-1 ring-emerald-400' : ''}"
          >
            +{diffState.summary.added} Added
          </button>
          <button
            type="button"
            onclick={() => (filterKind = 'removed')}
            class="rounded px-2 py-1 pill-err cursor-pointer {filterKind === 'removed' ? 'ring-1 ring-red-400' : ''}"
          >
            -{diffState.summary.removed} Removed
          </button>
          <button
            type="button"
            onclick={() => (filterKind = 'modified')}
            class="rounded px-2 py-1 pill-warn cursor-pointer {filterKind === 'modified' ? 'ring-1 ring-amber-400' : ''}"
          >
            ~{diffState.summary.modified + diffState.summary.typeChanged} Changed
          </button>
        {/if}
      {/if}
    </div>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        onclick={swapSides}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        <ArrowLeftRight class="h-3.5 w-3.5" />
        <span>Swap</span>
      </button>
      <button
        type="button"
        onclick={() => {
          leftInput = SAMPLE_LEFT;
          rightInput = SAMPLE_RIGHT;
        }}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        <FileCode2 class="h-3.5 w-3.5" />
        <span>Sample</span>
      </button>
    </div>
  </div>

  <!-- Dual JSON Editors -->
  <div class="grid h-[48%] min-h-[180px] shrink-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700 border-b border-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-8 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        Original JSON (Left)
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={leftInput} lang="json" ariaLabel="Original JSON" />
      </div>
    </div>
    <div class="flex flex-col min-h-0 overflow-hidden border-t md:border-t-0 border-surface-700">
      <div class="flex h-8 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        Modified JSON (Right)
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={rightInput} lang="json" ariaLabel="Modified JSON" />
      </div>
    </div>
  </div>

  <!-- Semantic Diff Table -->
  <div class="flex-1 min-h-0 overflow-auto bg-surface-950 p-3">
    {#if diffState.error}
      <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">
        {diffState.error}
      </div>
    {:else if diffState.summary?.identical}
      <div class="rounded-lg border border-surface-700 bg-surface-900 p-6 text-center text-xs text-ink-secondary">
        Both JSON payloads are semantically identical (ignoring key order and whitespace).
      </div>
    {:else if visibleEntries.length > 0}
      <div class="overflow-x-auto rounded-lg border border-surface-700 bg-surface-900">
        <table class="w-full text-left font-mono text-xs">
          <thead class="border-b border-surface-700 bg-surface-850 text-[10px] uppercase tracking-wider text-ink-muted">
            <tr>
              <th class="px-3 py-2">Change</th>
              <th class="px-3 py-2">JSONPath</th>
              <th class="px-3 py-2">Original (Left)</th>
              <th class="px-3 py-2">Modified (Right)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-700">
            {#each visibleEntries as entry (entry.path + entry.kind)}
              <tr class="hover:bg-surface-800/50">
                <td class="px-3 py-2 whitespace-nowrap">
                  <span
                    class="rounded px-1.5 py-0.5 text-[10px] uppercase {entry.kind === 'added'
                      ? 'pill-ok'
                      : entry.kind === 'removed'
                        ? 'pill-err'
                        : entry.kind === 'type-changed'
                          ? 'pill-info'
                          : 'pill-warn'}"
                  >
                    {entry.kind}
                  </span>
                </td>
                <td class="px-3 py-2 text-ink-primary whitespace-nowrap">{entry.path}</td>
                <td class="px-3 py-2 text-ink-secondary break-all">{previewValue(entry.left)}</td>
                <td class="px-3 py-2 text-ink-primary break-all">{previewValue(entry.right)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>

  <CrossToolSyncBar currentSlug="json-diff" getPayload={() => rightInput || leftInput} />

  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Semantic Comparison · Ignores Whitespace & Key Order</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary">
      <span>Guide & Examples</span>
      <ChevronDown class="h-3 w-3" />
    </a>
  </div>
</div>
