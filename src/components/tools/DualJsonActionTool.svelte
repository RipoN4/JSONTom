<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import {
    deepMergeJson,
    generateJsonPatch,
    applyJsonPatch,
  } from '@/lib/engines/phase3-transform';
  import { validateAgainstSchema } from '@/lib/engines/phase3-schema';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  export type DualMode = 'merge' | 'patch' | 'schema-validate';

  let { mode, slug }: { mode: DualMode; slug: string } = $props();

  const DEFAULTS: Record<DualMode, { a: string; b: string; labelA: string; labelB: string }> = {
    merge: {
      labelA: 'Base JSON',
      labelB: 'Override JSON',
      a: `{\n  "app": "jsontom",\n  "cache": { "ttl": 60, "edge": true },\n  "regions": ["us-east", "eu-west"]\n}`,
      b: `{\n  "cache": { "ttl": 300 },\n  "regions": ["eu-west", "ap-south"],\n  "debug": false\n}`,
    },
    patch: {
      labelA: 'Source JSON',
      labelB: 'Target JSON (or Patch Array)',
      a: `{\n  "title": "Draft",\n  "views": 10,\n  "tags": ["json"]\n}`,
      b: `{\n  "title": "Published",\n  "views": 42,\n  "tags": ["json", "edge"]\n}`,
    },
    'schema-validate': {
      labelA: 'JSON Data',
      labelB: 'JSON Schema',
      a: `{\n  "id": 101,\n  "email": "tom@jsontom.com",\n  "plan": "pro"\n}`,
      b: `{\n  "type": "object",\n  "required": ["id", "email", "plan"],\n  "properties": {\n    "id": { "type": "integer", "minimum": 1 },\n    "email": { "type": "string", "format": "email" },\n    "plan": { "type": "string", "enum": ["free", "pro", "team"] }\n  }\n}`,
    },
  };

  let leftInput = $state(DEFAULTS[mode].a);
  let rightInput = $state(DEFAULTS[mode].b);
  let arrayStrategy = $state<'replace' | 'concat' | 'unique'>('unique');
  let patchAction = $state<'generate' | 'apply'>('generate');
  let copied = $state(false);

  onMount(() => {
    const synced = readWorkspacePayload(slug);
    if (synced?.content.trim()) leftInput = synced.content;
  });

  const mergeRes = $derived(mode === 'merge' ? deepMergeJson(leftInput, rightInput, arrayStrategy) : null);
  const patchRes = $derived(
    mode === 'patch'
      ? patchAction === 'generate'
        ? generateJsonPatch(leftInput, rightInput)
        : applyJsonPatch(leftInput, rightInput)
      : null
  );
  const schemaRes = $derived(mode === 'schema-validate' ? validateAgainstSchema(leftInput, rightInput) : null);

  const outputText = $derived(
    mode === 'merge' ? mergeRes?.output ?? '' : mode === 'patch' ? patchRes?.output ?? '' : ''
  );

  async function copyOut() {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2">
      {#if mode === 'merge'}
        <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
          <span class="px-2 font-mono text-[10px] uppercase text-ink-muted">Arrays</span>
          {#each (['unique', 'concat', 'replace'] as const) as st}
            <button type="button" onclick={() => (arrayStrategy = st)} class="h-7 rounded px-2 font-mono text-[11px] capitalize cursor-pointer {arrayStrategy === st ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">{st}</button>
          {/each}
        </div>
      {:else if mode === 'patch'}
        <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
          <button type="button" onclick={() => (patchAction = 'generate')} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {patchAction === 'generate' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Generate Patch</button>
          <button type="button" onclick={() => (patchAction = 'apply')} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {patchAction === 'apply' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Apply Patch</button>
        </div>
      {:else if schemaRes}
        {#if schemaRes.parseError}
          <span class="rounded px-2.5 py-1 font-mono text-[11px] pill-err">Syntax Error</span>
        {:else if schemaRes.valid}
          <span class="rounded px-2.5 py-1 font-mono text-[11px] pill-ok">Valid Against Schema</span>
        {:else}
          <span class="rounded px-2.5 py-1 font-mono text-[11px] pill-err">{schemaRes.violations.length} Schema Violations</span>
        {/if}
      {/if}
    </div>

    {#if outputText}
      <button
        type="button"
        onclick={copyOut}
        class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer"
      >
        {#if copied}<Check class="h-3.5 w-3.5" /><span>Copied</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy Result</span>{/if}
      </button>
    {/if}
  </div>

  <!-- 2 Input Editors (top half) -->
  <div class="grid h-[48%] min-h-[180px] shrink-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700 border-b border-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-8 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        {DEFAULTS[mode].labelA}
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={leftInput} lang="json" ariaLabel={DEFAULTS[mode].labelA} />
      </div>
    </div>
    <div class="flex flex-col min-h-0 overflow-hidden border-t md:border-t-0 border-surface-700">
      <div class="flex h-8 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        {mode === 'patch' && patchAction === 'apply' ? 'RFC 6902 Patch Array' : DEFAULTS[mode].labelB}
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={rightInput} lang="json" ariaLabel={DEFAULTS[mode].labelB} />
      </div>
    </div>
  </div>

  <!-- Output / Validation Results (bottom half) -->
  <div class="flex flex-1 flex-col min-h-0 overflow-hidden bg-surface-950">
    {#if mode === 'schema-validate' && schemaRes}
      <div class="flex-1 overflow-auto p-3 space-y-2">
        {#if schemaRes.parseError}
          <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{schemaRes.parseError}</div>
        {:else if schemaRes.valid}
          <div class="rounded-md px-3 py-2.5 font-mono text-xs pill-ok">
            All schema constraints satisfied (type, required, enum, format, min/max, pattern).
          </div>
        {:else}
          {#each schemaRes.violations as v}
            <div class="flex items-start justify-between gap-3 rounded-md px-3 py-2 font-mono text-xs pill-err">
              <span class="font-semibold">{v.path}</span>
              <span class="text-right">{v.message}</span>
            </div>
          {/each}
        {/if}
      </div>
    {:else}
      {@const err = mode === 'merge' ? mergeRes?.error : patchRes?.error}
      {#if err}
        <div class="p-3"><div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{err}</div></div>
      {:else}
        <div class="flex-1 min-h-0 overflow-hidden">
          <CodeEditor value={outputText} lang="json" readonly={true} ariaLabel="Output JSON" />
        </div>
      {/if}
    {/if}
  </div>

  <CrossToolSyncBar currentSlug={slug} getPayload={() => outputText || leftInput} />

  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>{mode === 'merge' ? 'Deep Recursive Merge' : mode === 'patch' ? 'RFC 6902 JSON Patch' : 'JSON Schema Validator'}</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary">
      <span>Guide</span>
      <ChevronDown class="h-3 w-3" />
    </a>
  </div>
</div>
