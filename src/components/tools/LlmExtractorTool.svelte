<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, Download, ClipboardPaste, FileCode2, Trash2, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { extractLlmJsonBlocks } from '@/lib/engines/phase4-ai-codegen';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `Sure! Here is the structured user summary you requested:

\`\`\`json
{
  "user": "Aarav Patel",
  "plan": "enterprise",
  "seats": 12,
  "features": ["sso", "audit_logs",]
}
\`\`\`

And here is a secondary billing object returned inline: {"currency": "USD", "mrr": 599, "autoRenew": true}

Let me know if you need anything else!`;

  let input = $state('');
  let autoRepair = $state(true);
  let selectedIdx = $state<number | 'all'>(0);
  let copied = $state(false);

  onMount(() => {
    const synced = readWorkspacePayload('llm-json-extractor');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const extracted = $derived(extractLlmJsonBlocks(input, autoRepair));

  const activeOutput = $derived.by(() => {
    const list = extracted.blocks;
    if (list.length === 0) return '';
    if (selectedIdx === 'all') {
      return JSON.stringify(list.map((b) => JSON.parse(b.compact)), null, 2);
    }
    const clamped = Math.min(selectedIdx, list.length - 1);
    return list[clamped]?.formatted ?? '';
  });

  async function copyOut() {
    if (!activeOutput) return;
    await navigator.clipboard.writeText(activeOutput);
    copied = true;
    setTimeout(() => (copied = false), 1400);
  }

  function downloadOut() {
    if (!activeOutput) return;
    const blob = new Blob([activeOutput], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted.json';
    a.click();
    URL.revokeObjectURL(url);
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
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      <span class="rounded px-2 py-0.5 font-mono text-[11px] {extracted.blocks.length > 0 ? 'pill-ok' : 'pill-warn'}">
        {extracted.blocks.length} JSON {extracted.blocks.length === 1 ? 'block' : 'blocks'} found
      </span>

      {#if extracted.blocks.length > 1}
        <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
          {#each extracted.blocks as blk, i}
            <button
              type="button"
              onclick={() => (selectedIdx = i)}
              class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {selectedIdx === i
                ? 'bg-accent-soft text-accent-text border border-accent-border'
                : 'text-ink-secondary border border-transparent'}"
            >
              #{blk.index}{blk.repaired ? ' (fixed)' : ''}
            </button>
          {/each}
          <button
            type="button"
            onclick={() => (selectedIdx = 'all')}
            class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {selectedIdx === 'all'
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            All ({extracted.blocks.length})
          </button>
        </div>
      {/if}

      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={autoRepair} class="accent-blue-600" />
        <span>Auto-repair broken LLM JSON</span>
      </label>
    </div>

    <div class="flex items-center gap-1.5">
      <button type="button" onclick={copyOut} disabled={!activeOutput} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer">
        {#if copied}<Check class="h-3.5 w-3.5" /><span>Copied</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy</span>{/if}
      </button>
      <button type="button" onclick={downloadOut} disabled={!activeOutput} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary disabled:opacity-40 cursor-pointer">
        <Download class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Download</span>
      </button>
    </div>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 select-none">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Raw LLM / Markdown Response</span>
        <div class="flex items-center gap-1">
          <button type="button" onclick={pasteInput} class="inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] text-ink-secondary hover:bg-surface-800 hover:text-ink-primary cursor-pointer"><ClipboardPaste class="h-3 w-3" /> Paste</button>
          <button type="button" onclick={() => (input = SAMPLE)} class="inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] text-ink-secondary hover:bg-surface-800 hover:text-ink-primary cursor-pointer"><FileCode2 class="h-3 w-3" /> Sample</button>
          <button type="button" onclick={() => (input = '')} class="inline-flex h-6 w-6 items-center justify-center rounded text-ink-muted hover:text-red-400 cursor-pointer" aria-label="Clear"><Trash2 class="h-3 w-3" /></button>
        </div>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={input} lang="text" placeholder="Paste any ChatGPT, Claude, or Gemini response containing JSON..." ariaLabel="Raw LLM Response" />
      </div>
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden border-t md:border-t-0 border-surface-700">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 select-none">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Extracted Clean JSON</span>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor value={activeOutput} lang="json" readonly={true} placeholder="Clean extracted JSON will appear here..." ariaLabel="Extracted JSON" />
      </div>
    </div>
  </div>

  <CrossToolSyncBar currentSlug="llm-json-extractor" getPayload={() => activeOutput} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Extracts fenced ```json blocks & inline JSON objects automatically</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
