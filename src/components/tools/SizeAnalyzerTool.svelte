<script lang="ts">
  import { onMount } from 'svelte';
  import { ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { analyzePayloadStructure } from '@/lib/engines/phase3-query';
  import { formatBytes, readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "meta": { "requestId": "req_8921", "region": "us-east-1" },
  "users": [
    { "id": 1, "status": "active_verified", "bio": "Staff software engineer working on edge runtimes" },
    { "id": 2, "status": "active_verified", "bio": "Product designer building developer tools" },
    { "id": 3, "status": "active_verified", "bio": "Infrastructure engineer focused on Cloudflare" }
  ],
  "permissions": ["read:all", "write:self", "export:csv", "export:json"]
}`;

  let input = $state('');

  onMount(() => {
    const synced = readWorkspacePayload('json-analyzer');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const analysis = $derived(analyzePayloadStructure(input));
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-2 lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        Input JSON Payload
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={input} lang="json" ariaLabel="JSON Payload to Analyze" />
      </div>
    </div>

    <div class="flex-1 min-h-0 overflow-auto bg-surface-950 p-4 space-y-5 border-t lg:border-t-0 border-surface-700">
      {#if analysis.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{analysis.error}</div>
      {:else if analysis.report}
        {@const r = analysis.report}
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono">
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3">
            <div class="text-[10px] uppercase text-ink-muted">Raw Size</div>
            <div class="mt-1 text-sm font-semibold text-ink-primary">{formatBytes(r.rawBytes)}</div>
          </div>
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3">
            <div class="text-[10px] uppercase text-ink-muted">Minified</div>
            <div class="mt-1 text-sm font-semibold text-ink-primary">{formatBytes(r.minifiedBytes)}</div>
          </div>
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3">
            <div class="text-[10px] uppercase text-ink-muted">Est. Gzip</div>
            <div class="mt-1 text-sm font-semibold text-emerald-400">~{formatBytes(r.estGzipBytes)}</div>
          </div>
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3">
            <div class="text-[10px] uppercase text-ink-muted">Total Keys</div>
            <div class="mt-1 text-sm font-semibold text-ink-primary">{r.totalKeys}</div>
          </div>
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3">
            <div class="text-[10px] uppercase text-ink-muted">Total Nodes</div>
            <div class="mt-1 text-sm font-semibold text-ink-primary">{r.totalNodes}</div>
          </div>
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3">
            <div class="text-[10px] uppercase text-ink-muted">Max Depth</div>
            <div class="mt-1 text-sm font-semibold text-ink-primary">{r.maxDepth}</div>
          </div>
        </div>

        {#if r.branches.length > 0}
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-4 space-y-3">
            <h2 class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Weight Breakdown by Top-Level Key</h2>
            <div class="space-y-2.5">
              {#each r.branches as b}
                <div class="space-y-1 font-mono text-xs">
                  <div class="flex items-center justify-between gap-2">
                    <span class="truncate text-ink-primary">{b.key} <span class="text-ink-muted">({b.type})</span></span>
                    <span class="shrink-0 text-ink-secondary">{formatBytes(b.bytes)} ({b.percent}%)</span>
                  </div>
                  <div class="h-1.5 w-full overflow-hidden rounded-full bg-surface-850">
                    <div class="h-full rounded-full bg-accent" style={`width: ${Math.min(100, b.percent)}%`}></div>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/if}

        {#if r.duplicateStrings.length > 0}
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-4 space-y-2">
            <h2 class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Repeated Strings (Compression Candidates)</h2>
            <div class="divide-y divide-surface-700 font-mono text-xs">
              {#each r.duplicateStrings as d}
                <div class="flex items-center justify-between gap-3 py-1.5">
                  <span class="truncate text-ink-primary">"{d.value}"</span>
                  <span class="shrink-0 text-ink-muted">{d.count}x · ~{formatBytes(d.wastedBytes)}</span>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-analyzer" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Payload Size, Depth & Duplicate String Analyzer</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
