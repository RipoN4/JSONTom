<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import {
    Copy,
    Check,
    Download,
    Trash2,
    Upload,
    ClipboardPaste,
    ArrowLeftRight,
    FileCode2,
    WrapText,
    ChevronDown,
    Share2,
  } from 'lucide-svelte';
  import CodeEditor, { type EditorLang } from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import {
    analyzeJsonText,
    formatBytes,
    readWorkspacePayload,
  } from '@/lib/workspace-sync';
  import { encodePayloadToShareUrl, readPayloadFromUrlHash } from '@/lib/share-url';

  let {
    slug,
    input = $bindable(''),
    output = '',
    inputLabel = 'Input JSON',
    outputLabel = 'Output',
    inputLang = 'json',
    outputLang = 'json',
    downloadFilename = 'output.json',
    sampleInput = '',
    errorMessage = '',
    statusBadge = '',
    statusTone = 'ok',
    canSwap = false,
    onSwap,
    getHandoffPayload,
    controls,
  }: {
    slug: string;
    input: string;
    output: string;
    inputLabel?: string;
    outputLabel?: string;
    inputLang?: EditorLang;
    outputLang?: EditorLang;
    downloadFilename?: string;
    sampleInput?: string;
    errorMessage?: string;
    statusBadge?: string;
    statusTone?: 'ok' | 'err' | 'warn' | 'info';
    canSwap?: boolean;
    onSwap?: () => void;
    getHandoffPayload?: () => string;
    controls?: Snippet;
  } = $props();

  let mobileTab = $state<'input' | 'output'>('input');
  let wordWrap = $state(true);
  let copied = $state(false);
  let sharedState = $state<'idle' | 'copied' | 'too-large'>('idle');
  let syncedFrom = $state<string | null>(null);
  let fileInputEl: HTMLInputElement | undefined = $state();

  const stats = $derived.by(() => {
    const target = inputLang === 'json' ? input : outputLang === 'json' ? output : input;
    return analyzeJsonText(target);
  });

  onMount(() => {
    // 1. Check Zero-Server Shareable URL Hash (#z=...) first
    readPayloadFromUrlHash().then((fromHash) => {
      if (fromHash) {
        input = fromHash;
        syncedFrom = 'Shared Link';
        return;
      }
      // 2. Otherwise hydrate from Cross-Tool Sync Buffer
      const synced = readWorkspacePayload(slug);
      if (synced && synced.content.trim()) {
        input = synced.content;
        if (synced.sourceSlug !== slug) {
          syncedFrom = synced.sourceName;
        }
      } else if (!input && sampleInput) {
        input = sampleInput;
      }
    });

    const onLoadExample = (e: Event) => {
      const detail = (e as CustomEvent<{ content: string }>).detail;
      if (detail?.content) {
        input = detail.content;
        syncedFrom = null;
      }
    };
    window.addEventListener('jsontom:load-example', onLoadExample);
    return () => window.removeEventListener('jsontom:load-example', onLoadExample);
  });

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      copied = true;
      setTimeout(() => (copied = false), 1600);
    } catch {
      // ignore
    }
  }

  async function pasteInput() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        input = text;
        syncedFrom = null;
      }
    } catch {
      // ignore
    }
  }

  async function shareLink() {
    const res = await encodePayloadToShareUrl(input);
    if (res.url) {
      window.history.replaceState(null, '', res.url);
      await navigator.clipboard.writeText(res.url).catch(() => {});
      sharedState = 'copied';
      setTimeout(() => (sharedState = 'idle'), 1800);
    } else {
      sharedState = 'too-large';
      setTimeout(() => (sharedState = 'idle'), 2200);
    }
  }

  function downloadOutput() {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadFilename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFileUpload(e: Event) {
    const files = (e.currentTarget as HTMLInputElement).files;
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        input = reader.result;
        syncedFrom = null;
      }
    };
    reader.readAsText(file);
  }

  function resolveHandoff(): string {
    if (getHandoffPayload) return getHandoffPayload();
    if (outputLang === 'json' && output.trim()) return output;
    return input;
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <!-- Top Tool Options Bar -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      {#if controls}
        {@render controls()}
      {/if}

      {#if syncedFrom}
        <span class="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] pill-info">
          Synced from {syncedFrom}
        </span>
      {/if}
    </div>

    <div class="flex items-center gap-1.5">
      {#if canSwap && onSwap}
        <button
          type="button"
          onclick={onSwap}
          class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs font-medium text-ink-secondary hover:border-accent-border hover:text-ink-primary transition-colors cursor-pointer"
          title="Swap Input & Output"
        >
          <ArrowLeftRight class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">Swap</span>
        </button>
      {/if}

      <button
        type="button"
        onclick={() => (wordWrap = !wordWrap)}
        class="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer {wordWrap
          ? 'border-accent-border bg-accent-soft text-accent-text'
          : 'border-surface-700 bg-surface-850 text-ink-muted hover:text-ink-primary'}"
        title="Toggle word wrap"
        aria-label="Toggle word wrap"
      >
        <WrapText class="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onclick={copyOutput}
        disabled={!output}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40 transition-colors cursor-pointer"
      >
        {#if copied}
          <Check class="h-3.5 w-3.5" />
          <span>Copied</span>
        {:else}
          <Copy class="h-3.5 w-3.5" />
          <span>Copy</span>
        {/if}
      </button>

      <button
        type="button"
        onclick={shareLink}
        disabled={!input.trim()}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs font-medium text-ink-secondary hover:border-accent-border hover:text-ink-primary disabled:opacity-40 transition-colors cursor-pointer"
        title="Copy zero-server shareable link (#z=...)"
      >
        {#if sharedState === 'copied'}
          <Check class="h-3.5 w-3.5 text-emerald-400" />
          <span class="hidden sm:inline text-emerald-400">Link Copied</span>
        {:else if sharedState === 'too-large'}
          <span class="text-[11px] text-amber-400">Max 24KB</span>
        {:else}
          <Share2 class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">Share</span>
        {/if}
      </button>

      <button
        type="button"
        onclick={downloadOutput}
        disabled={!output}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs font-medium text-ink-secondary hover:border-accent-border hover:text-ink-primary disabled:opacity-40 transition-colors cursor-pointer"
        title={`Download ${downloadFilename}`}
      >
        <Download class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Download</span>
      </button>
    </div>
  </div>

  <!-- Mobile Segmented Switcher (< md) -->
  <div class="flex items-center justify-between border-b border-surface-700 bg-surface-900 px-3 py-1.5 md:hidden select-none">
    <div class="grid w-full grid-cols-2 rounded-md border border-surface-700 bg-surface-850 p-0.5">
      <button
        type="button"
        onclick={() => (mobileTab = 'input')}
        class="h-8 rounded text-xs font-medium transition-colors cursor-pointer {mobileTab === 'input'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        {inputLabel}
      </button>
      <button
        type="button"
        onclick={() => (mobileTab = 'output')}
        class="h-8 rounded text-xs font-medium transition-colors cursor-pointer {mobileTab === 'output'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        {outputLabel}
      </button>
    </div>
  </div>

  <!-- Dual-Pane Studio Editors -->
  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <!-- Input Pane -->
    <div class="flex flex-col min-h-0 overflow-hidden {mobileTab === 'input' ? 'flex' : 'hidden md:flex'}">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 select-none">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {inputLabel}
        </span>
        <div class="flex items-center gap-1">
          <button
            type="button"
            onclick={pasteInput}
            class="inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] text-ink-secondary hover:bg-surface-800 hover:text-ink-primary cursor-pointer"
            title="Paste from clipboard"
          >
            <ClipboardPaste class="h-3 w-3" />
            <span>Paste</span>
          </button>
          <button
            type="button"
            onclick={() => fileInputEl?.click()}
            class="inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] text-ink-secondary hover:bg-surface-800 hover:text-ink-primary cursor-pointer"
            title="Upload file"
          >
            <Upload class="h-3 w-3" />
            <span class="hidden sm:inline">File</span>
          </button>
          <input
            bind:this={fileInputEl}
            type="file"
            accept=".json,.txt,.yaml,.yml,.csv,.tsv"
            onchange={handleFileUpload}
            class="hidden"
          />
          {#if sampleInput}
            <button
              type="button"
              onclick={() => {
                input = sampleInput;
                syncedFrom = null;
              }}
              class="inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] text-ink-secondary hover:bg-surface-800 hover:text-ink-primary cursor-pointer"
              title="Load sample data"
            >
              <FileCode2 class="h-3 w-3" />
              <span>Sample</span>
            </button>
          {/if}
          <button
            type="button"
            onclick={() => {
              input = '';
              syncedFrom = null;
            }}
            class="inline-flex h-6 w-6 items-center justify-center rounded text-ink-muted hover:bg-surface-800 hover:text-red-400 cursor-pointer"
            title="Clear input"
            aria-label="Clear input"
          >
            <Trash2 class="h-3 w-3" />
          </button>
        </div>
      </div>

      <div class="flex-1 min-h-0">
        <CodeEditor
          bind:value={input}
          lang={inputLang}
          {wordWrap}
          ariaLabel={inputLabel}
        />
      </div>
    </div>

    <!-- Output Pane -->
    <div class="flex flex-col min-h-0 overflow-hidden {mobileTab === 'output' ? 'flex' : 'hidden md:flex'}">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 select-none">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {outputLabel}
        </span>
        <span class="font-mono text-[11px] text-ink-muted">
          {formatBytes(new TextEncoder().encode(output).length)}
        </span>
      </div>

      {#if errorMessage}
        <div class="border-b border-surface-700 bg-surface-900 p-3">
          <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">
            {errorMessage}
          </div>
        </div>
      {/if}

      <div class="flex-1 min-h-0">
        <CodeEditor
          value={output}
          lang={outputLang}
          readonly={true}
          {wordWrap}
          placeholder="Formatted output appears here instantly..."
          ariaLabel={outputLabel}
        />
      </div>
    </div>
  </div>

  <!-- Cross-Tool Live Sync Handoff Bar -->
  <CrossToolSyncBar currentSlug={slug} getPayload={resolveHandoff} />

  <!-- Bottom Status Dock -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <div class="flex flex-wrap items-center gap-2">
      {#if errorMessage}
        <span class="rounded px-2 py-0.5 pill-err">Error</span>
      {:else if statusBadge}
        <span
          class="rounded px-2 py-0.5 {statusTone === 'ok'
            ? 'pill-ok'
            : statusTone === 'warn'
              ? 'pill-warn'
              : statusTone === 'err'
                ? 'pill-err'
                : 'pill-info'}"
        >
          {statusBadge}
        </span>
      {:else if input.trim() && stats.valid}
        <span class="rounded px-2 py-0.5 pill-ok">Valid JSON</span>
      {:else if input.trim() && !stats.valid && inputLang === 'json'}
        <span class="rounded px-2 py-0.5 pill-err">
          Ln {stats.error?.line ?? 1}, Col {stats.error?.column ?? 1}
        </span>
      {/if}

      <span>{formatBytes(stats.bytes)}</span>
      <span>·</span>
      <span>{stats.lines} lines</span>
      {#if stats.keys > 0}
        <span class="hidden sm:inline">·</span>
        <span class="hidden sm:inline">{stats.keys} keys</span>
        <span class="hidden sm:inline">·</span>
        <span class="hidden sm:inline">depth {stats.depth}</span>
      {/if}
    </div>

    <a
      href="#tool-guide"
      class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary transition-colors"
    >
      <span>Guide & Examples</span>
      <ChevronDown class="h-3 w-3" />
    </a>
  </div>
</div>
