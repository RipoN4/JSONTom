<script lang="ts">
  import { Upload, Search, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { formatBytes } from '@/lib/workspace-sync';

  let fileName = $state('');
  let fileSize = $state(0);
  let error = $state('');
  let items = $state<{ key: string; preview: string; raw: string }[]>([]);
  let search = $state('');
  let page = $state(1);
  let selectedRaw = $state('');
  let fileInputEl: HTMLInputElement | undefined = $state();
  const PAGE_SIZE = 50;

  function loadJsonString(text: string, name: string) {
    error = '';
    fileName = name;
    fileSize = new TextEncoder().encode(text).length;
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        items = parsed.map((v, i) => {
          const raw = JSON.stringify(v, null, 2);
          return { key: `[${i}]`, preview: JSON.stringify(v).slice(0, 120), raw };
        });
      } else if (parsed && typeof parsed === 'object') {
        items = Object.entries(parsed as Record<string, unknown>).map(([k, v]) => {
          const raw = JSON.stringify(v, null, 2);
          return { key: k, preview: JSON.stringify(v).slice(0, 120), raw };
        });
      } else {
        items = [{ key: 'root', preview: String(parsed), raw: JSON.stringify(parsed) }];
      }
      page = 1;
      selectedRaw = items[0]?.raw ?? '';
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to parse JSON file';
      items = [];
    }
  }

  function handleFile(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') loadJsonString(reader.result, file.name);
    };
    reader.readAsText(file);
  }

  function loadDemoDataset() {
    const demo = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      event: i % 2 === 0 ? 'page_view' : 'api_call',
      latencyMs: 8 + ((i * 13) % 90),
      region: ['us-east', 'eu-west', 'ap-south'][i % 3],
    }));
    loadJsonString(JSON.stringify(demo), 'demo-1000-events.json');
  }

  const filtered = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) => it.key.toLowerCase().includes(q) || it.preview.toLowerCase().includes(q));
  });

  const totalPages = $derived(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const pageItems = $derived(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" onclick={() => fileInputEl?.click()} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer">
        <Upload class="h-3.5 w-3.5" />
        <span>Open Large .json File</span>
      </button>
      <input bind:this={fileInputEl} type="file" accept=".json,.ndjson,.txt" onchange={handleFile} class="hidden" />
      <button type="button" onclick={loadDemoDataset} class="inline-flex h-8 items-center rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer">
        Load 1,000-Row Demo
      </button>
    </div>

    <div class="relative flex items-center">
      <Search class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted" />
      <input bind:value={search} oninput={() => (page = 1)} type="text" placeholder="Filter records..." class="h-8 w-48 rounded-md border border-surface-700 bg-surface-850 pl-8 pr-2.5 text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
    </div>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden bg-surface-900">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 px-3 font-mono text-[11px] text-ink-muted">
        <span>{fileName ? `${fileName} (${formatBytes(fileSize)})` : 'No file loaded'}</span>
        <span>{filtered.length} entries</span>
      </div>

      <div class="flex-1 overflow-y-auto divide-y divide-surface-700/60">
        {#if error}
          <div class="p-3"><div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{error}</div></div>
        {:else if pageItems.length === 0}
          <div class="p-8 text-center text-xs text-ink-muted">
            Open a large local JSON file (10MB–50MB+) or load the 1,000-row demo to inspect paginated chunks smoothly.
          </div>
        {:else}
          {#each pageItems as it}
            <button
              type="button"
              onclick={() => (selectedRaw = it.raw)}
              class="flex w-full items-baseline gap-2.5 px-3 py-2 text-left font-mono text-xs hover:bg-surface-800 cursor-pointer {selectedRaw === it.raw ? 'bg-accent-soft' : ''}"
            >
              <span class="shrink-0 font-semibold text-accent-text">{it.key}</span>
              <span class="truncate text-ink-secondary">{it.preview}</span>
            </button>
          {/each}
        {/if}
      </div>

      {#if totalPages > 1}
        <div class="flex items-center justify-between border-t border-surface-700 bg-surface-950 px-3 py-1.5 font-mono text-xs">
          <button type="button" disabled={page <= 1} onclick={() => (page -= 1)} class="inline-flex h-7 items-center gap-1 rounded border border-surface-700 px-2 disabled:opacity-40 cursor-pointer"><ChevronLeft class="h-3.5 w-3.5" /> Prev</button>
          <span class="text-ink-muted">Page {page} / {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onclick={() => (page += 1)} class="inline-flex h-7 items-center gap-1 rounded border border-surface-700 px-2 disabled:opacity-40 cursor-pointer">Next <ChevronRight class="h-3.5 w-3.5" /></button>
        </div>
      {/if}
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden bg-surface-850 border-t md:border-t-0 border-surface-700">
      <div class="flex h-9 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        Selected Node Inspector
      </div>
      <pre class="flex-1 overflow-auto p-3.5 font-mono text-xs leading-relaxed text-ink-primary select-text">{selectedRaw || '// Click any record on the left to inspect its full JSON'}</pre>
    </div>
  </div>

  <CrossToolSyncBar currentSlug="large-json-viewer" getPayload={() => selectedRaw} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Chunked Virtual Pagination · 50 Records Per Page</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
