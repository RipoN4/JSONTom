<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { jsonToCsv, csvToJson } from '@/lib/engines/json-converters';

  const SAMPLE = `[
  {
    "id": 101,
    "name": "Aarav Patel",
    "role": "Staff Engineer",
    "location": { "city": "Bengaluru", "country": "IN" },
    "active": true
  },
  {
    "id": 102,
    "name": "Elena Rostova",
    "role": "Product Designer",
    "location": { "city": "Berlin", "country": "DE" },
    "active": true
  },
  {
    "id": 103,
    "name": "Marcus Vance",
    "role": "DevOps Lead",
    "location": { "city": "Austin", "country": "US" },
    "active": false
  }
]`;

  let input = $state('');
  let direction = $state<'json-to-csv' | 'csv-to-json'>('json-to-csv');
  let delimiter = $state<',' | '\t' | ';'>(',');
  let flatten = $state(true);
  let dynamicTyping = $state(true);

  const result = $derived.by(() => {
    if (direction === 'json-to-csv') {
      return jsonToCsv(input, { delimiter, flatten });
    }
    return csvToJson(input, { dynamicTyping, delimiter: '' });
  });

  function setDirection(next: 'json-to-csv' | 'csv-to-json') {
    if (direction === next) return;
    if (result.output) input = result.output;
    direction = next;
  }

  function handleSwap() {
    setDirection(direction === 'json-to-csv' ? 'csv-to-json' : 'json-to-csv');
  }
</script>

<DualPaneWorkbench
  slug="json-to-csv"
  bind:input
  output={result.output}
  inputLabel={direction === 'json-to-csv' ? 'Input JSON Array' : 'Input CSV / TSV'}
  outputLabel={direction === 'json-to-csv' ? 'Output CSV / TSV' : 'Output JSON Array'}
  inputLang={direction === 'json-to-csv' ? 'json' : 'text'}
  outputLang={direction === 'json-to-csv' ? 'text' : 'json'}
  downloadFilename={direction === 'json-to-csv'
    ? delimiter === '\t'
      ? 'data.tsv'
      : 'data.csv'
    : 'data.json'}
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  statusBadge={result.rowCount ? `${result.rowCount} rows converted` : ''}
  statusTone="ok"
  canSwap={true}
  onSwap={handleSwap}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <button
        type="button"
        onclick={() => setDirection('json-to-csv')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {direction === 'json-to-csv'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        JSON → CSV
      </button>
      <button
        type="button"
        onclick={() => setDirection('csv-to-json')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {direction === 'csv-to-json'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        CSV → JSON
      </button>
    </div>

    {#if direction === 'json-to-csv'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <span class="px-2 font-mono text-[10px] uppercase text-ink-muted">Delim</span>
        {#each ([
          { val: ',' as const, label: 'Comma' },
          { val: '\t' as const, label: 'Tab (TSV)' },
          { val: ';' as const, label: 'Semi' },
        ]) as opt}
          <button
            type="button"
            onclick={() => (delimiter = opt.val)}
            class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {delimiter === opt.val
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            {opt.label}
          </button>
        {/each}
      </div>

      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={flatten} class="accent-blue-600" />
        <span>Flatten nested</span>
      </label>
    {:else}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={dynamicTyping} class="accent-blue-600" />
        <span>Auto-type numbers/booleans</span>
      </label>
    {/if}
  {/snippet}
</DualPaneWorkbench>
