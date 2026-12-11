<script lang="ts">
  import { onMount } from 'svelte';
  import * as XLSX from 'xlsx';
  import { Upload, Download, Copy, Check, FileSpreadsheet, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `[
  { "sku": "PRO-01", "product": "Mechanical Keyboard", "stock": 42, "price": 129.99 },
  { "sku": "PRO-02", "product": "USB-C Dock", "stock": 18, "price": 79.00 },
  { "sku": "PRO-03", "product": "Monitor Light Bar", "stock": 64, "price": 54.50 }
]`;

  let jsonText = $state('');
  let sheetName = $state('Sheet1');
  let errorMsg = $state('');
  let statusMsg = $state('');
  let copied = $state(false);
  let fileInputEl: HTMLInputElement | undefined = $state();

  const parsedRows = $derived.by(() => {
    if (!jsonText.trim()) return { ok: false, rows: [] as Record<string, unknown>[], headers: [] as string[], error: '' };
    try {
      const parsed = JSON.parse(jsonText);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const rows = arr.map((item) =>
        item !== null && typeof item === 'object' && !Array.isArray(item)
          ? (item as Record<string, unknown>)
          : { value: item }
      );
      const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
      return { ok: true, rows, headers, error: '' };
    } catch (err) {
      return {
        ok: false,
        rows: [],
        headers: [],
        error: err instanceof Error ? err.message : 'Invalid JSON',
      };
    }
  });

  onMount(() => {
    const synced = readWorkspacePayload('json-to-excel');
    jsonText = synced?.content.trim() ? synced.content : SAMPLE;
  });

  function exportXlsx() {
    if (!parsedRows.ok || parsedRows.rows.length === 0) return;
    const flatRows = parsedRows.rows.map((row) =>
      Object.fromEntries(
        Object.entries(row).map(([k, v]) => [k, v !== null && typeof v === 'object' ? JSON.stringify(v) : v])
      )
    );
    const worksheet = XLSX.utils.json_to_sheet(flatRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Sheet1');
    XLSX.writeFile(workbook, 'jsontom-export.xlsx');
    statusMsg = `Downloaded ${flatRows.length} rows to jsontom-export.xlsx`;
  }

  async function handleExcelUpload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    errorMsg = '';
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      sheetName = firstSheet || 'Sheet1';
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: null });
      jsonText = JSON.stringify(rows, null, 2);
      statusMsg = `Imported ${rows.length} rows from ${file.name}`;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to parse Excel file';
    }
  }

  async function copyJson() {
    if (!jsonText) return;
    await navigator.clipboard.writeText(jsonText);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onclick={() => fileInputEl?.click()}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-3 text-xs font-medium text-ink-primary hover:border-accent-border cursor-pointer"
      >
        <Upload class="h-3.5 w-3.5" />
        <span>Upload .xlsx / .xls</span>
      </button>
      <input
        bind:this={fileInputEl}
        type="file"
        accept=".xlsx,.xls,.csv"
        onchange={handleExcelUpload}
        class="hidden"
      />

      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Sheet</span>
        <input bind:value={sheetName} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    </div>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        onclick={copyJson}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer"
      >
        {#if copied}<Check class="h-3.5 w-3.5 text-emerald-400" /><span>Copied</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy JSON</span>{/if}
      </button>
      <button
        type="button"
        onclick={exportXlsx}
        disabled={!parsedRows.ok || parsedRows.rows.length === 0}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer"
      >
        <Download class="h-3.5 w-3.5" />
        <span>Download .xlsx</span>
      </button>
    </div>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        <span>JSON Data</span>
        <span class="font-mono">{parsedRows.rows.length} rows</span>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={jsonText} lang="json" ariaLabel="JSON for Excel" />
      </div>
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden bg-surface-850 border-t md:border-t-0 border-surface-700">
      <div class="flex h-9 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        <span class="inline-flex items-center gap-1.5"><FileSpreadsheet class="h-3.5 w-3.5" /> Spreadsheet Preview</span>
        <span class="font-mono">{parsedRows.headers.length} columns</span>
      </div>

      <div class="flex-1 overflow-auto p-3">
        {#if errorMsg || parsedRows.error}
          <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">
            {errorMsg || parsedRows.error}
          </div>
        {:else if parsedRows.rows.length > 0}
          <div class="overflow-x-auto rounded-md border border-surface-700 bg-surface-900">
            <table class="w-full text-left font-mono text-xs">
              <thead class="border-b border-surface-700 bg-surface-850 text-[11px] text-ink-muted">
                <tr>
                  {#each parsedRows.headers as h}
                    <th class="px-3 py-2 whitespace-nowrap">{h}</th>
                  {/each}
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-700">
                {#each parsedRows.rows.slice(0, 100) as row}
                  <tr class="hover:bg-surface-800/50">
                    {#each parsedRows.headers as h}
                      <td class="px-3 py-1.5 whitespace-nowrap text-ink-primary">
                        {row[h] === null || row[h] === undefined
                          ? ''
                          : typeof row[h] === 'object'
                            ? JSON.stringify(row[h])
                            : String(row[h])}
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
  </div>

  <CrossToolSyncBar currentSlug="json-to-excel" getPayload={() => jsonText} />

  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>{statusMsg || 'Upload an .xlsx workbook or edit JSON to download Excel'}</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary">
      <span>Guide</span>
      <ChevronDown class="h-3 w-3" />
    </a>
  </div>
</div>
