<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, ArrowUpDown, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `[
  { "id": 1, "name": "Aarav", "team": "Core", "latencyMs": 11, "active": true },
  { "id": 2, "name": "Elena", "team": "Design", "latencyMs": 19, "active": true },
  { "id": 3, "name": "Marcus", "team": "Edge", "latencyMs": 8, "active": false },
  { "id": 4, "name": "Priya", "team": "Data", "latencyMs": 24, "active": true }
]`;

  let input = $state('');
  let query = $state('');
  let sortCol = $state('');
  let sortAsc = $state(true);

  onMount(() => {
    const synced = readWorkspacePayload('json-table-viewer');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const table = $derived.by(() => {
    if (!input.trim()) return { cols: [] as string[], rows: [] as Record<string, unknown>[], error: '' };
    try {
      const parsed = JSON.parse(input);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const rows = arr.map((item) =>
        item && typeof item === 'object' && !Array.isArray(item)
          ? (item as Record<string, unknown>)
          : { value: item }
      );
      const cols = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
      return { cols, rows, error: '' };
    } catch (err) {
      return { cols: [], rows: [], error: err instanceof Error ? err.message : 'Invalid JSON' };
    }
  });

  const filteredRows = $derived.by(() => {
    const q = query.trim().toLowerCase();
    let list = table.rows;
    if (q) {
      list = list.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
    }
    if (sortCol) {
      list = [...list].sort((a, b) => {
        const av = a[sortCol];
        const bv = b[sortCol];
        const cmp =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av ?? '').localeCompare(String(bv ?? ''));
        return sortAsc ? cmp : -cmp;
      });
    }
    return list;
  });

  function toggleSort(col: string) {
    if (sortCol === col) sortAsc = !sortAsc;
    else {
      sortCol = col;
      sortAsc = true;
    }
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="relative flex items-center">
      <Search class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted" />
      <input bind:value={query} type="text" placeholder="Filter table rows..." class="h-8 w-56 rounded-md border border-surface-700 bg-surface-850 pl-8 pr-2.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-border focus:outline-none" />
    </div>
    <span class="font-mono text-xs text-ink-muted">
      {filteredRows.length} / {table.rows.length} rows · {table.cols.length} cols
    </span>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[360px_1fr] lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="JSON Table Source" />
    </div>

    <div class="flex-1 min-h-0 overflow-auto bg-surface-950 p-3 border-t lg:border-t-0 border-surface-700">
      {#if table.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{table.error}</div>
      {:else if table.cols.length > 0}
        <div class="overflow-x-auto rounded-lg border border-surface-700 bg-surface-900">
          <table class="w-full text-left font-mono text-xs">
            <thead class="border-b border-surface-700 bg-surface-850 text-[11px] text-ink-secondary">
              <tr>
                {#each table.cols as col}
                  <th class="px-3 py-2 whitespace-nowrap">
                    <button type="button" onclick={() => toggleSort(col)} class="inline-flex items-center gap-1 hover:text-ink-primary cursor-pointer">
                      <span>{col}</span>
                      <ArrowUpDown class="h-3 w-3 opacity-60" />
                    </button>
                  </th>
                {/each}
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-700">
              {#each filteredRows.slice(0, 500) as row}
                <tr class="hover:bg-surface-800/50">
                  {#each table.cols as col}
                    <td class="px-3 py-1.5 whitespace-nowrap text-ink-primary">
                      {row[col] === null || row[col] === undefined ? '' : typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col])}
                    </td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-table-viewer" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Click any column header to sort</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
