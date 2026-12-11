<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { formatJson } from '@/lib/engines/json-core';

  const SAMPLE = `{"project":"JSON TOM","version":1,"features":["formatter","validator","auto-fix","cross-tool-sync"],"hosting":{"provider":"Cloudflare Workers","edge":true},"metrics":{"avgLatencyMs":12,"privacy":"100% local"}}`;

  let input = $state('');
  let indent = $state<'2' | '4' | 'tab'>('2');
  let sortKeys = $state<'none' | 'asc' | 'desc'>('none');

  const result = $derived(formatJson(input, { indent, sortKeys }));
</script>

<DualPaneWorkbench
  slug="json-formatter"
  bind:input
  output={result.output}
  inputLabel="Raw JSON"
  outputLabel="Formatted JSON"
  downloadFilename="formatted.json"
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  statusBadge={result.output ? `Indent: ${indent === 'tab' ? 'Tab' : `${indent}sp`}` : ''}
  statusTone="ok"
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <span class="px-2 font-mono text-[10px] uppercase text-ink-muted">Indent</span>
      {#each (['2', '4', 'tab'] as const) as opt}
        <button
          type="button"
          onclick={() => (indent = opt)}
          class="h-7 rounded px-2 font-mono text-[11px] transition-colors cursor-pointer {indent === opt
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary hover:text-ink-primary border border-transparent'}"
        >
          {opt === 'tab' ? 'Tab' : `${opt}sp`}
        </button>
      {/each}
    </div>

    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <span class="px-2 font-mono text-[10px] uppercase text-ink-muted">Keys</span>
      {#each ([
        { id: 'none', label: 'Original' },
        { id: 'asc', label: 'A–Z' },
        { id: 'desc', label: 'Z–A' },
      ] as const) as opt}
        <button
          type="button"
          onclick={() => (sortKeys = opt.id)}
          class="h-7 rounded px-2 font-mono text-[11px] transition-colors cursor-pointer {sortKeys === opt.id
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary hover:text-ink-primary border border-transparent'}"
        >
          {opt.label}
        </button>
      {/each}
    </div>
  {/snippet}
</DualPaneWorkbench>
