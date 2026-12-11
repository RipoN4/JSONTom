<script lang="ts">
  import { ArrowRight, Sparkles, ClipboardPaste } from 'lucide-svelte';
  import { saveWorkspacePayload } from '@/lib/workspace-sync';

  let snippet = $state('');

  const detection = $derived.by(() => {
    const raw = snippet.trim();
    if (!raw) return null;

    // 1. Strict JSON?
    try {
      const parsed = JSON.parse(raw);
      const isArrayOfObjects =
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        typeof parsed[0] === 'object' &&
        parsed[0] !== null;

      return {
        label: isArrayOfObjects ? 'Valid JSON Array (Tabular)' : 'Valid JSON Detected',
        tone: 'ok' as const,
        suggestions: isArrayOfObjects
          ? [
              { slug: 'json-formatter', name: 'Format JSON' },
              { slug: 'json-to-csv', name: 'Convert to CSV' },
              { slug: 'json-tree-viewer', name: 'Tree Viewer' },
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
      // Check if it looks like broken JSON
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
      // Check if it looks like CSV
      if (raw.includes(',') && raw.includes('\n') && !raw.includes(': ')) {
        return {
          label: 'CSV Data Detected',
          tone: 'info' as const,
          suggestions: [{ slug: 'json-to-csv', name: 'Convert CSV → JSON' }],
        };
      }
      // Check if it looks like YAML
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
      saveWorkspacePayload(snippet, 'home', 'Quick Paste');
    }
    window.location.href = `/${slug}`;
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) snippet = text;
    } catch {
      // clipboard permission declined
    }
  }
</script>

<div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
  <div class="flex items-center justify-between gap-2 border-b border-surface-700 px-3.5 py-2">
    <div class="flex items-center gap-2 text-xs font-medium text-ink-secondary">
      <Sparkles class="h-3.5 w-3.5 text-accent-hover" />
      <span>Smart Quick-Paste</span>
      <span class="hidden sm:inline font-mono text-[11px] text-ink-muted">
        — paste JSON, broken JSON, YAML, or CSV to launch the right tool
      </span>
    </div>
    <button
      type="button"
      onclick={pasteFromClipboard}
      class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:border-accent-border hover:text-ink-primary transition-colors cursor-pointer"
    >
      <ClipboardPaste class="h-3 w-3" />
      <span>Paste</span>
    </button>
  </div>

  <textarea
    bind:value={snippet}
    rows="3"
    placeholder={'Paste any JSON payload here, e.g. {"user":"tom","role":"admin","active":true}'}
    class="w-full resize-none bg-surface-850 px-3.5 py-2.5 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none"
  ></textarea>

  {#if detection}
    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-surface-700 bg-surface-900 px-3.5 py-2">
      <span
        class="inline-flex items-center rounded px-2 py-0.5 font-mono text-[11px] {detection.tone === 'ok'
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
            class="inline-flex items-center gap-1 rounded-md border border-accent-border bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-text hover:bg-accent hover:text-white transition-colors cursor-pointer"
          >
            <span>{s.name}</span>
            <ArrowRight class="h-3 w-3" />
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>
