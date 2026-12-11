<script lang="ts">
  import { ArrowRight, Upload, ClipboardPaste, FileJson, X } from 'lucide-svelte';
  import { saveWorkspacePayload } from '@/lib/workspace-sync';

  let snippet = $state('');
  let loadedFileName = $state('');
  let loadedFileSize = $state(0);
  let isDragging = $state(false);
  let fileError = $state('');
  let fileInputEl: HTMLInputElement | undefined = $state();

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  const detection = $derived.by(() => {
    const raw = snippet.trim();
    if (!raw) return null;

    // 1. Strict JSON?
    try {
      const parsed = JSON.parse(raw);
      const isLarge = raw.length > 200_000;
      const isHar =
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        'log' in parsed &&
        parsed.log &&
        typeof parsed.log === 'object' &&
        'entries' in parsed.log;
      const isGeoJson =
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        ['FeatureCollection', 'Feature', 'Point', 'Polygon', 'LineString'].includes(parsed.type);
      const isArrayOfObjects =
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        typeof parsed[0] === 'object' &&
        parsed[0] !== null;

      if (isHar) {
        return {
          label: 'HAR Network Archive Detected',
          tone: 'ok' as const,
          suggestions: [
            { slug: 'har-json-viewer', name: 'Open HAR Analyzer' },
            { slug: 'json-formatter', name: 'Format JSON' },
            { slug: 'json-tree-viewer', name: 'Tree Viewer' },
          ],
        };
      }

      if (isGeoJson) {
        return {
          label: 'GeoJSON Detected',
          tone: 'ok' as const,
          suggestions: [
            { slug: 'geojson-viewer', name: 'Open GeoJSON Viewer' },
            { slug: 'json-formatter', name: 'Format JSON' },
            { slug: 'json-tree-viewer', name: 'Tree Viewer' },
          ],
        };
      }

      if (isLarge) {
        return {
          label: `Large JSON (${formatBytes(raw.length)})`,
          tone: 'ok' as const,
          suggestions: [
            { slug: 'large-json-viewer', name: 'Large JSON Viewer' },
            { slug: 'json-formatter', name: 'Format JSON' },
            { slug: 'json-minify', name: 'Minify' },
            { slug: 'json-analyzer', name: 'Size Analyzer' },
          ],
        };
      }

      return {
        label: isArrayOfObjects ? 'Valid JSON Array (Tabular)' : 'Valid JSON Detected',
        tone: 'ok' as const,
        suggestions: isArrayOfObjects
          ? [
              { slug: 'json-formatter', name: 'Format JSON' },
              { slug: 'json-to-csv', name: 'Convert to CSV' },
              { slug: 'json-table-viewer', name: 'Table Viewer' },
              { slug: 'json-to-typescript', name: 'To TypeScript' },
            ]
          : [
              { slug: 'json-formatter', name: 'Format JSON' },
              { slug: 'json-tree-viewer', name: 'Tree Viewer' },
              { slug: 'json-minify', name: 'Minify' },
              { slug: 'json-to-typescript', name: 'To TypeScript' },
              { slug: 'json-to-yaml', name: 'To YAML' },
            ],
      };
    } catch {
      // JWT token?
      if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(raw)) {
        return {
          label: 'JWT Token Detected',
          tone: 'info' as const,
          suggestions: [{ slug: 'jwt-decoder', name: 'Decode JWT' }],
        };
      }
      // Broken JSON?
      if (raw.startsWith('{') || raw.startsWith('[')) {
        return {
          label: 'Broken JSON Detected',
          tone: 'warn' as const,
          suggestions: [
            { slug: 'json-fixer', name: 'Auto-Fix JSON' },
            { slug: 'json-validator', name: 'Inspect Syntax Error' },
          ],
        };
      }
      // CSV?
      if (raw.includes(',') && raw.includes('\n') && !raw.includes(': ')) {
        return {
          label: 'CSV Data Detected',
          tone: 'info' as const,
          suggestions: [{ slug: 'json-to-csv', name: 'Convert CSV → JSON' }],
        };
      }
      // YAML?
      if (raw.includes(': ') && raw.includes('\n')) {
        return {
          label: 'YAML Detected',
          tone: 'info' as const,
          suggestions: [{ slug: 'json-to-yaml', name: 'Convert YAML → JSON' }],
        };
      }
      return {
        label: 'Raw Text / Escaped String',
        tone: 'info' as const,
        suggestions: [
          { slug: 'json-escape', name: 'Escape / Unescape' },
          { slug: 'json-fixer', name: 'Try Auto-Fix' },
        ],
      };
    }
  });

  function launch(slug: string) {
    if (snippet.trim()) {
      saveWorkspacePayload(snippet, 'home', loadedFileName || 'Quick Paste');
    }
    window.location.href = `/${slug}`;
  }

  async function pasteFromClipboard() {
    fileError = '';
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        snippet = text;
        loadedFileName = '';
        loadedFileSize = 0;
      }
    } catch {
      // clipboard permission declined
    }
  }

  function loadFile(file: File | null | undefined) {
    fileError = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      fileError = 'File exceeds 15 MB quick-launch limit. Open the Large JSON Viewer directly for huge files.';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      snippet = typeof reader.result === 'string' ? reader.result : '';
      loadedFileName = file.name;
      loadedFileSize = file.size;
    };
    reader.onerror = () => {
      fileError = 'Could not read the selected file.';
    };
    reader.readAsText(file);
  }

  function onFileInputChange(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    loadFile(input.files?.[0]);
    input.value = '';
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    isDragging = true;
  }

  function onDragLeave(e: DragEvent) {
    e.preventDefault();
    isDragging = false;
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    isDragging = false;
    loadFile(e.dataTransfer?.files?.[0]);
  }

  function clearInput() {
    snippet = '';
    loadedFileName = '';
    loadedFileSize = 0;
    fileError = '';
  }
</script>

<div
  role="region"
  aria-label="Paste or upload a JSON file"
  ondragover={onDragOver}
  ondragleave={onDragLeave}
  ondrop={onDrop}
  class="relative rounded-lg border bg-surface-900 overflow-hidden transition-colors {isDragging
    ? 'border-accent-hover ring-2 ring-accent-soft'
    : 'border-surface-700'}"
>
  <input
    bind:this={fileInputEl}
    type="file"
    accept=".json,.jsonl,.ndjson,.geojson,.har,.yaml,.yml,.csv,.xml,.txt,application/json,text/plain"
    onchange={onFileInputChange}
    class="hidden"
    aria-label="Upload JSON file"
  />

  <!-- Top Bar -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 px-3.5 py-2">
    <div class="flex min-w-0 items-center gap-2 text-xs font-medium text-ink-secondary">
      <FileJson class="h-4 w-4 shrink-0 text-accent-hover" />
      <span class="text-ink-primary">Paste or Upload JSON</span>
      {#if loadedFileName}
        <span class="truncate font-mono text-xs text-accent-text">
          ({loadedFileName} · {formatBytes(loadedFileSize)})
        </span>
      {:else}
        <span class="hidden sm:inline font-mono text-xs text-ink-muted">
          - drop a .json, .har, .csv, or .yaml file here
        </span>
      {/if}
    </div>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        onclick={() => fileInputEl?.click()}
        class="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-text hover:bg-accent hover:text-white transition-colors cursor-pointer"
      >
        <Upload class="h-3.5 w-3.5" />
        <span>Upload File</span>
      </button>
      <button
        type="button"
        onclick={pasteFromClipboard}
        class="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-accent-border hover:text-ink-primary transition-colors cursor-pointer"
      >
        <ClipboardPaste class="h-3.5 w-3.5" />
        <span>Paste</span>
      </button>
      {#if snippet}
        <button
          type="button"
          onclick={clearInput}
          aria-label="Clear input"
          class="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-muted hover:border-accent-border hover:text-ink-primary transition-colors cursor-pointer"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      {/if}
    </div>
  </div>

  <!-- Textarea + Drag Overlay -->
  <div class="relative">
    <textarea
      bind:value={snippet}
      rows="3"
      placeholder={'Paste JSON here or drag & drop a .json file, e.g. {"user":"tom","role":"admin","active":true}'}
      class="block w-full resize-none bg-surface-850 px-3.5 py-2.5 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none"
    ></textarea>

    {#if isDragging}
      <div class="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface-900/90 text-xs font-semibold text-accent-text">
        Drop your .json, .har, .geojson, .csv, or .yaml file to open locally
      </div>
    {/if}
  </div>

  {#if fileError}
    <div class="border-t border-surface-700 bg-surface-900 px-3.5 py-2 text-xs text-red-400">
      {fileError}
    </div>
  {/if}

  {#if detection}
    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-surface-700 bg-surface-900 px-3.5 py-2">
      <span
        class="inline-flex items-center rounded px-2 py-0.5 font-mono text-xs {detection.tone === 'ok'
          ? 'pill-ok'
          : detection.tone === 'warn'
            ? 'pill-warn'
            : 'pill-info'}"
      >
        {detection.label}
      </span>
      <div class="flex flex-wrap items-center gap-1.5">
        {#each detection.suggestions as s (s.slug)}
          <button
            type="button"
            onclick={() => launch(s.slug)}
            class="inline-flex min-h-8 items-center gap-1 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-text hover:bg-accent hover:text-white transition-colors cursor-pointer"
          >
            <span>{s.name}</span>
            <ArrowRight class="h-3 w-3" />
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>
