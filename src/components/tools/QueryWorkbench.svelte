<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    evaluateJsonPath,
    evaluateJmesPath,
    evaluateJqPipeline,
  } from '@/lib/engines/phase3-query';

  export type QueryMode = 'jsonpath' | 'jmespath' | 'jq';

  let { mode, slug }: { mode: QueryMode; slug: string } = $props();

  const SAMPLE = `{
  "service": "catalog",
  "products": [
    { "id": 1, "name": "Mechanical Keyboard", "category": "hardware", "price": 129, "inStock": true },
    { "id": 2, "name": "USB-C Cable", "category": "accessory", "price": 19, "inStock": true },
    { "id": 3, "name": "4K Monitor", "category": "hardware", "price": 499, "inStock": false },
    { "id": 4, "name": "Desk Mat", "category": "accessory", "price": 35, "inStock": true }
  ]
}`;

  const PRESETS: Record<QueryMode, { label: string; expr: string }[]> = {
    jsonpath: [
      { label: 'All names', expr: '$.products[*].name' },
      { label: 'Under $100', expr: '$.products[?(@.price < 100)]' },
      { label: 'In stock', expr: '$.products[?(@.inStock == true)].name' },
      { label: 'All prices', expr: '$..price' },
    ],
    jmespath: [
      { label: 'All names', expr: 'products[*].name' },
      { label: 'Hardware only', expr: "products[?category=='hardware'].name" },
      { label: 'First item', expr: 'products[0]' },
    ],
    jq: [
      { label: 'Names', expr: '.products | map(.name)' },
      { label: 'In stock', expr: '.products | map(select(.inStock == true))' },
      { label: 'Sort by price', expr: '.products | sort_by(.price)' },
      { label: 'Keys', expr: '. | keys' },
    ],
  };

  let input = $state('');
  let query = $state(PRESETS[mode][0].expr);

  const result = $derived.by(() => {
    if (mode === 'jsonpath') return evaluateJsonPath(input, query);
    if (mode === 'jmespath') return evaluateJmesPath(input, query);
    return evaluateJqPipeline(input, query);
  });
</script>

<DualPaneWorkbench
  {slug}
  bind:input
  output={result.output}
  inputLabel="Input JSON"
  outputLabel="Query Result"
  inputLang="json"
  outputLang="json"
  downloadFilename="query-result.json"
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  getHandoffPayload={() => result.output || input}
>
  {#snippet controls()}
    <div class="flex flex-wrap items-center gap-1.5">
      <div class="inline-flex items-center rounded-md border border-accent-border bg-surface-850 px-2.5 h-8 gap-2">
        <span class="font-mono text-[10px] uppercase text-ink-muted">{mode}</span>
        <input
          bind:value={query}
          type="text"
          aria-label={`${mode} expression`}
          class="w-48 sm:w-64 bg-transparent font-mono text-xs text-ink-primary focus:outline-none"
        />
      </div>

      <div class="hidden xl:flex items-center gap-1">
        {#each PRESETS[mode] as p}
          <button
            type="button"
            onclick={() => (query = p.expr)}
            class="h-7 rounded-md border border-surface-700 bg-surface-850 px-2 font-mono text-[11px] text-ink-secondary hover:border-accent-border hover:text-ink-primary cursor-pointer"
          >
            {p.label}
          </button>
        {/each}
      </div>
    </div>
  {/snippet}
</DualPaneWorkbench>
