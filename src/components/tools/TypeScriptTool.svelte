<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { jsonToTypeScript } from '@/lib/engines/json-converters';

  const SAMPLE = `{
  "user": {
    "id": 4821,
    "username": "tom_dev",
    "email": "tom@jsontom.com",
    "isPro": true,
    "lastLogin": null
  },
  "projects": [
    { "id": "p1", "name": "Edge API", "stars": 42, "tags": ["cloudflare", "ts"] },
    { "id": "p2", "name": "Schema CLI", "stars": 19, "deprecated": false }
  ]
}`;

  let input = $state('');
  let rootName = $state('ApiResponse');
  let style = $state<'interface' | 'type'>('interface');
  let exportTypes = $state(true);
  let readonlyProps = $state(false);

  const result = $derived(
    jsonToTypeScript(input, { rootName, style, exportTypes, readonlyProps })
  );
</script>

<DualPaneWorkbench
  slug="json-to-typescript"
  bind:input
  output={result.output}
  inputLabel="Input JSON"
  outputLabel="TypeScript Definitions"
  inputLang="json"
  outputLang="typescript"
  downloadFilename={`${rootName || 'types'}.ts`}
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  statusBadge={result.output ? `TypeScript (${style})` : ''}
  statusTone="ok"
  getHandoffPayload={() => input}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
      <span class="font-mono text-[10px] uppercase text-ink-muted">Root</span>
      <input
        bind:value={rootName}
        type="text"
        aria-label="Root type name"
        class="w-24 bg-transparent font-mono text-xs text-ink-primary focus:outline-none"
      />
    </div>

    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <button
        type="button"
        onclick={() => (style = 'interface')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {style === 'interface'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        interface
      </button>
      <button
        type="button"
        onclick={() => (style = 'type')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {style === 'type'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        type
      </button>
    </div>

    <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
      <input type="checkbox" bind:checked={exportTypes} class="accent-blue-600" />
      <span>export</span>
    </label>

    <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
      <input type="checkbox" bind:checked={readonlyProps} class="accent-blue-600" />
      <span>readonly</span>
    </label>
  {/snippet}
</DualPaneWorkbench>
