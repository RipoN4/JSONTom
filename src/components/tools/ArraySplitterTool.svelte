<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, Download, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { splitJsonArray } from '@/lib/engines/phase5-data-binary';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = JSON.stringify(
    Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `Record ${i + 1}`, batchReady: true })),
    null,
    2
  );

  let input = $state('');
  let mode = $state<'bySize' | 'byCount'>('bySize');
  let value = $state(3);
  let activeChunk = $state(0);
  let copied = $state(false);

  onMount(() => {
    const synced = readWorkspacePayload('json-splitter');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const split = $derived(splitJsonArray(input, { mode, value }));
  const currentChunkText = $derived(
    split.chunks[Math.min(activeChunk, Math.max(0, split.chunks.length - 1))] ?? ''
  );

  async function copyChunk() {
    if (!currentChunkText) return;
    await navigator.clipboard.writeText(currentChunkText);
    copied = true;
    setTimeout(() => (copied = false), 1400);
  }

  function downloadChunk(idx: number) {
    const text = split.chunks[idx];
    if (!text) return;
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chunk-${idx + 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (mode = 'bySize')} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {mode === 'bySize' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Items / Chunk</button>
        <button type="button" onclick={() => (mode = 'byCount')} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {mode === 'byCount' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Total Chunks</button>
      </div>
      <input bind:value type="number" min="1" max="50000" class="h-8 w-20 rounded-md border border-surface-700 bg-surface-850 px-2 font-mono text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
      <span class="font-mono text-xs text-ink-muted">{split.chunks.length} chunks · {split.totalItems} items</span>
    </div>

    <div class="flex items-center gap-1.5">
      <button type="button" onclick={copyChunk} disabled={!currentChunkText} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer">
        {#if copied}<Check class="h-3.5 w-3.5" /><span>Copied</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy Chunk</span>{/if}
      </button>
      <button type="button" onclick={() => downloadChunk(Math.min(activeChunk, split.chunks.length - 1))} disabled={!currentChunkText} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary disabled:opacity-40 cursor-pointer">
        <Download class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Download Chunk</span>
      </button>
    </div>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        Source JSON Array
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={input} lang="json" ariaLabel="Source JSON Array" />
      </div>
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden border-t md:border-t-0 border-surface-700">
      <div class="flex h-9 shrink-0 items-center gap-1 overflow-x-auto border-b border-surface-700 bg-surface-900/70 px-2 select-none">
        {#each split.chunks.slice(0, 50) as _, i}
          <button
            type="button"
            onclick={() => (activeChunk = i)}
            class="h-6 shrink-0 rounded px-2 font-mono text-[11px] cursor-pointer {Math.min(activeChunk, split.chunks.length - 1) === i
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary hover:bg-surface-800 border border-transparent'}"
          >
            Chunk {i + 1}
          </button>
        {/each}
      </div>

      {#if split.error}
        <div class="p-3"><div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{split.error}</div></div>
      {:else}
        <div class="flex-1 min-h-0 overflow-hidden">
          <CodeEditor value={currentChunkText} lang="json" readonly={true} ariaLabel="Chunk Preview" />
        </div>
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-splitter" getPayload={() => currentChunkText || input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Split large arrays into API-safe batch chunks</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
