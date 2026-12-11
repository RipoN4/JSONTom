<script lang="ts">
  import { onMount } from 'svelte';
  import {
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Wrench,
    ClipboardPaste,
    Trash2,
    FileCode2,
    ChevronDown,
  } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { validateJsonDetailed } from '@/lib/engines/json-core';
  import {
    analyzeJsonText,
    formatBytes,
    readWorkspacePayload,
    saveWorkspacePayload,
  } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "orderId": "ORD-8821",
  "customer": {
    "name": "Maya Lin",
    "verified": true
  },
  "items": [
    { "sku": "KB-65", "qty": 1, "price": 129.00 }
  ],
}`;

  let input = $state('');
  let syncedFrom = $state<string | null>(null);

  const report = $derived(validateJsonDetailed(input));
  const stats = $derived(analyzeJsonText(input));

  onMount(() => {
    const synced = readWorkspacePayload('json-validator');
    if (synced?.content.trim()) {
      input = synced.content;
      if (synced.sourceSlug !== 'json-validator') syncedFrom = synced.sourceName;
    } else {
      input = SAMPLE;
    }

    const onLoad = (e: Event) => {
      const detail = (e as CustomEvent<{ content: string }>).detail;
      if (detail?.content) input = detail.content;
    };
    window.addEventListener('jsontom:load-example', onLoad);
    return () => window.removeEventListener('jsontom:load-example', onLoad);
  });

  function sendToFixer() {
    saveWorkspacePayload(input, 'json-validator', 'Validator');
    window.location.href = '/json-fixer';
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
  <!-- Top Bar -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex items-center gap-2">
      {#if !input.trim()}
        <span class="rounded px-2 py-0.5 font-mono text-[11px] pill-info">Waiting for JSON</span>
      {:else if report.valid && report.issues.length === 0}
        <span class="inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] pill-ok">
          <CheckCircle2 class="h-3.5 w-3.5" />
          Valid RFC 8259 JSON
        </span>
      {:else if report.valid}
        <span class="inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] pill-warn">
          <AlertTriangle class="h-3.5 w-3.5" />
          Valid with {report.issues.length} warning{report.issues.length > 1 ? 's' : ''}
        </span>
      {:else}
        <span class="inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] pill-err">
          <XCircle class="h-3.5 w-3.5" />
          Invalid JSON
        </span>
      {/if}

      {#if syncedFrom}
        <span class="rounded px-2 py-0.5 font-mono text-[11px] pill-info">Synced from {syncedFrom}</span>
      {/if}
    </div>

    <div class="flex items-center gap-1.5">
      {#if !report.valid && input.trim()}
        <button
          type="button"
          onclick={sendToFixer}
          class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover transition-colors cursor-pointer"
        >
          <Wrench class="h-3.5 w-3.5" />
          <span>Auto-Fix This JSON →</span>
        </button>
      {/if}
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
      <button
        type="button"
        onclick={() => (input = '')}
        class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-muted hover:text-red-400 cursor-pointer"
        aria-label="Clear"
      >
        <Trash2 class="h-3.5 w-3.5" />
      </button>
    </div>
  </div>

  <!-- Split Editor + Live Diagnostics Inspector -->
  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[1fr_340px] lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="JSON Validator Editor" />
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden border-t lg:border-t-0 border-surface-700 bg-surface-900">
      <div class="flex h-9 items-center justify-between border-b border-surface-700 px-3 select-none">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Validation Diagnostics
        </span>
        <span class="font-mono text-[11px] text-ink-muted">
          {report.issues.length} issue{report.issues.length === 1 ? '' : 's'}
        </span>
      </div>

      <div class="flex-1 overflow-y-auto p-3 space-y-3">
        {#if !input.trim()}
          <p class="text-xs text-ink-muted">
            Paste JSON into the editor to run strict RFC 8259 syntax checks and duplicate-key linting.
          </p>
        {:else if report.valid && report.issues.length === 0}
          <div class="rounded-lg border p-3.5 pill-ok space-y-1.5">
            <div class="flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 class="h-4 w-4" />
              <span>All checks passed</span>
            </div>
            <p class="text-xs opacity-90">
              Your JSON is strictly compliant with RFC 8259 with zero syntax errors or duplicate keys.
            </p>
          </div>
        {:else}
          {#each report.issues as issue}
            <div
              class="rounded-lg p-3 space-y-1.5 {issue.severity === 'error'
                ? 'pill-err'
                : 'pill-warn'}"
            >
              <div class="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span class="font-semibold uppercase">{issue.severity}</span>
                <span>Line {issue.line}, Col {issue.column}</span>
              </div>
              <p class="font-mono text-xs break-words">{issue.message}</p>
              <p class="text-xs opacity-90 pt-1 border-t border-current/20">
                {issue.hint}
              </p>
            </div>
          {/each}
        {/if}

        {#if stats.valid && input.trim()}
          <div class="rounded-lg border border-surface-700 bg-surface-850 p-3 space-y-2">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Payload Metrics
            </div>
            <div class="grid grid-cols-2 gap-2 font-mono text-xs">
              <div>
                <div class="text-[10px] text-ink-muted">Size</div>
                <div class="text-ink-primary">{formatBytes(stats.bytes)}</div>
              </div>
              <div>
                <div class="text-[10px] text-ink-muted">Lines</div>
                <div class="text-ink-primary">{stats.lines}</div>
              </div>
              <div>
                <div class="text-[10px] text-ink-muted">Object Keys</div>
                <div class="text-ink-primary">{stats.keys}</div>
              </div>
              <div>
                <div class="text-[10px] text-ink-muted">Max Depth</div>
                <div class="text-ink-primary">{stats.depth}</div>
              </div>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-validator" getPayload={() => input} />

  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>RFC 8259 Strict Parser · Duplicate Key Detector</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary">
      <span>Guide & Examples</span>
      <ChevronDown class="h-3 w-3" />
    </a>
  </div>
</div>
