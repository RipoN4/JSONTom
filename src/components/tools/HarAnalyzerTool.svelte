<script lang="ts">
  import { Upload, Search, ChevronDown } from 'lucide-svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { analyzeHarJson, type HarEntrySummary } from '@/lib/engines/phase6-inspectors';
  import { formatBytes } from '@/lib/workspace-sync';

  const SAMPLE_HAR = JSON.stringify({
    log: {
      version: '1.2',
      entries: [
        {
          time: 42,
          request: { method: 'GET', url: 'https://api.jsontom.com/v1/tools', headers: [{ name: 'Accept', value: 'application/json' }] },
          response: { status: 200, headers: [{ name: 'Content-Type', value: 'application/json' }], content: { size: 1240, mimeType: 'application/json', text: '{"count":70,"edge":true}' } },
        },
        {
          time: 185,
          request: { method: 'POST', url: 'https://api.jsontom.com/v1/validate', headers: [{ name: 'Content-Type', value: 'application/json' }] },
          response: { status: 200, headers: [{ name: 'Content-Type', value: 'application/json' }], content: { size: 320, mimeType: 'application/json', text: '{"valid":true,"durationMs":3}' } },
        },
        {
          time: 310,
          request: { method: 'GET', url: 'https://api.jsontom.com/v1/legacy-endpoint', headers: [] },
          response: { status: 404, headers: [], content: { size: 88, mimeType: 'application/json', text: '{"error":"Not found"}' } },
        },
      ],
    },
  });

  let rawHar = $state(SAMPLE_HAR);
  let search = $state('');
  let onlyErrors = $state(false);
  let selected = $state<HarEntrySummary | null>(null);
  let fileInputEl: HTMLInputElement | undefined = $state();

  const analysis = $derived(analyzeHarJson(rawHar));

  const filtered = $derived.by(() => {
    const entries = analysis.report?.entries ?? [];
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (onlyErrors && e.status < 400) return false;
      if (!q) return true;
      return e.url.toLowerCase().includes(q) || e.method.toLowerCase().includes(q) || String(e.status).includes(q);
    });
  });

  const activeEntry = $derived(selected ?? filtered[0] ?? null);

  function handleFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        rawHar = reader.result;
        selected = null;
      }
    };
    reader.readAsText(file);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" onclick={() => fileInputEl?.click()} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer">
        <Upload class="h-3.5 w-3.5" />
        <span>Upload .har File</span>
      </button>
      <input bind:this={fileInputEl} type="file" accept=".har,.json" onchange={handleFile} class="hidden" />

      <div class="relative flex items-center">
        <Search class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted" />
        <input bind:value={search} type="text" placeholder="Filter URL, method, status..." class="h-8 w-52 rounded-md border border-surface-700 bg-surface-850 pl-8 pr-2.5 text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
      </div>

      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={onlyErrors} class="accent-blue-600" />
        <span>4xx / 5xx only</span>
      </label>
    </div>

    {#if analysis.report}
      <div class="font-mono text-xs text-ink-muted">
        {analysis.report.entries.length} reqs · {formatBytes(analysis.report.totalBytes)} · {analysis.report.errorCount} errors
      </div>
    {/if}
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[1.15fr_1fr] lg:divide-x divide-surface-700">
    <!-- Left: Network Waterfall Table -->
    <div class="flex-1 min-h-0 overflow-auto bg-surface-900">
      {#if analysis.error}
        <div class="p-4"><div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{analysis.error}</div></div>
      {:else}
        <table class="w-full text-left font-mono text-xs">
          <thead class="sticky top-0 border-b border-surface-700 bg-surface-850 text-[10px] uppercase text-ink-muted">
            <tr>
              <th class="px-3 py-2">Method</th>
              <th class="px-3 py-2">Status</th>
              <th class="px-3 py-2">Path</th>
              <th class="px-3 py-2 text-right">Time</th>
              <th class="px-3 py-2 w-24">Waterfall</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-700/70">
            {#each filtered as entry (entry.id)}
              {@const pct = Math.max(4, Math.round((entry.timeMs / (analysis.report?.maxTimeMs || 1)) * 100))}
              <tr
                onclick={() => (selected = entry)}
                class="cursor-pointer hover:bg-surface-800/70 {activeEntry?.id === entry.id ? 'bg-accent-soft' : ''}"
              >
                <td class="px-3 py-2 font-semibold text-accent-text">{entry.method}</td>
                <td class="px-3 py-2">
                  <span class="rounded px-1.5 py-0.5 text-[10px] {entry.status >= 400 ? 'pill-err' : entry.status >= 300 ? 'pill-warn' : 'pill-ok'}">{entry.status}</span>
                </td>
                <td class="px-3 py-2 max-w-[240px] truncate text-ink-primary" title={entry.url}>{entry.path}</td>
                <td class="px-3 py-2 text-right text-ink-secondary whitespace-nowrap">{entry.timeMs} ms</td>
                <td class="px-3 py-2">
                  <div class="h-2 w-full rounded bg-surface-850 overflow-hidden">
                    <div class="h-full rounded {entry.status >= 400 ? 'bg-red-500' : 'bg-blue-500'}" style={`width: ${pct}%`}></div>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>

    <!-- Right: Selected Request Details -->
    <div class="flex flex-col min-h-0 overflow-auto bg-surface-950 p-4 space-y-4 border-t lg:border-t-0 border-surface-700">
      {#if activeEntry}
        <div class="space-y-1">
          <div class="font-mono text-xs font-semibold text-ink-primary break-all">{activeEntry.method} {activeEntry.url}</div>
          <div class="font-mono text-[11px] text-ink-muted">{activeEntry.mimeType} · {formatBytes(activeEntry.sizeBytes)} · {activeEntry.timeMs} ms</div>
        </div>

        <div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
          <div class="border-b border-surface-700 px-3 py-2 font-mono text-[10px] uppercase text-ink-muted">Response Body</div>
          <pre class="max-h-72 overflow-auto bg-surface-850 p-3 font-mono text-xs text-ink-primary select-text">{activeEntry.responseBody || '// Empty response body'}</pre>
        </div>

        {#if activeEntry.responseHeaders.length > 0}
          <div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
            <div class="border-b border-surface-700 px-3 py-2 font-mono text-[10px] uppercase text-ink-muted">Response Headers ({activeEntry.responseHeaders.length})</div>
            <div class="divide-y divide-surface-700/60 p-2 font-mono text-[11px]">
              {#each activeEntry.responseHeaders.slice(0, 20) as h}
                <div class="flex gap-2 py-1"><span class="font-semibold text-ink-secondary shrink-0">{h.name}:</span><span class="text-ink-primary break-all">{h.value}</span></div>
              {/each}
            </div>
          </div>
        {/if}
      {:else}
        <p class="text-xs text-ink-muted">Upload a Chrome DevTools .har export to inspect network timing and JSON responses.</p>
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="har-json-viewer" getPayload={() => activeEntry?.responseBody || rawHar} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>HAR 1.2 Local Inspector · Zero Server Uploads</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
