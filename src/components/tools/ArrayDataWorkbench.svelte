<script lang="ts">
  import { RefreshCw } from 'lucide-svelte';
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    deduplicateJsonArray,
    groupByJsonArray,
    sampleJsonArray,
  } from '@/lib/engines/phase5-data-binary';

  export type ArrayToolMode = 'deduplicate' | 'groupby' | 'sampler';

  let { mode, slug }: { mode: ArrayToolMode; slug: string } = $props();

  const SAMPLES: Record<ArrayToolMode, string> = {
    deduplicate: `[
  { "id": 1, "email": "ada@example.com", "plan": "pro" },
  { "id": 2, "email": "linus@example.com", "plan": "team" },
  { "id": 3, "email": "ADA@example.com", "plan": "enterprise" },
  { "id": 4, "email": "grace@example.com", "plan": "pro" },
  { "id": 2, "email": "linus@example.com", "plan": "team" }
]`,
    groupby: `[
  { "id": 1, "region": "US", "plan": "pro", "mrr": 49 },
  { "id": 2, "region": "EU", "plan": "team", "mrr": 199 },
  { "id": 3, "region": "US", "plan": "team", "mrr": 199 },
  { "id": 4, "region": "APAC", "plan": "pro", "mrr": 49 },
  { "id": 5, "region": "EU", "plan": "pro", "mrr": 49 }
]`,
    sampler: `[
  { "id": 1, "city": "Tokyo" },
  { "id": 2, "city": "Berlin" },
  { "id": 3, "city": "Austin" },
  { "id": 4, "city": "Bengaluru" },
  { "id": 5, "city": "Toronto" },
  { "id": 6, "city": "London" },
  { "id": 7, "city": "Sydney" },
  { "id": 8, "city": "Singapore" }
]`,
  };

  let input = $state('');

  // Deduplicator options
  let dedupKey = $state('email');
  let dedupKeep = $state<'first' | 'last'>('first');
  let dedupCaseInsensitive = $state(true);

  // Group By options
  let groupKey = $state('region');
  let aggKey = $state('mrr');
  let summaryOnly = $state(false);

  // Sampler options
  let sampleMode = $state<'count' | 'percent'>('count');
  let sampleValue = $state(3);
  let preserveOrder = $state(true);
  let shuffleTick = $state(0);

  const result = $derived.by(() => {
    if (mode === 'deduplicate') {
      const r = deduplicateJsonArray(input, {
        keyField: dedupKey,
        keep: dedupKeep,
        caseInsensitive: dedupCaseInsensitive,
      });
      return {
        output: r.output,
        error: r.error ?? '',
        badge: r.originalCount ? `${r.uniqueCount} unique (${r.removedCount} removed)` : '',
      };
    }
    if (mode === 'groupby') {
      const r = groupByJsonArray(input, { groupKey, aggKey, summaryOnly });
      return {
        output: r.output,
        error: r.error ?? '',
        badge: r.groupCount ? `${r.groupCount} groups` : '',
      };
    }
    void shuffleTick;
    const r = sampleJsonArray(input, { mode: sampleMode, value: sampleValue, preserveOrder });
    return {
      output: r.output,
      error: r.error ?? '',
      badge: r.totalCount ? `Sampled ${r.sampledCount} of ${r.totalCount}` : '',
    };
  });
</script>

<DualPaneWorkbench
  {slug}
  bind:input
  output={result.output}
  inputLabel="Input JSON Array"
  outputLabel={mode === 'deduplicate' ? 'Deduplicated Array' : mode === 'groupby' ? 'Grouped Output' : 'Random Sample'}
  downloadFilename={`${mode}-output.json`}
  sampleInput={SAMPLES[mode]}
  errorMessage={result.error}
  statusBadge={result.badge}
  statusTone="ok"
  getHandoffPayload={() => result.output || input}
>
  {#snippet controls()}
    {#if mode === 'deduplicate'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Key</span>
        <input bind:value={dedupKey} type="text" placeholder="(full object)" class="w-24 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (dedupKeep = 'first')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {dedupKeep === 'first' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Keep First</button>
        <button type="button" onclick={() => (dedupKeep = 'last')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {dedupKeep === 'last' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Keep Last</button>
      </div>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={dedupCaseInsensitive} class="accent-blue-600" />
        <span>Ignore case</span>
      </label>
    {:else if mode === 'groupby'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Group By</span>
        <input bind:value={groupKey} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Aggregate</span>
        <input bind:value={aggKey} type="text" placeholder="(optional)" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={summaryOnly} class="accent-blue-600" />
        <span>Summary only</span>
      </label>
    {:else}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (sampleMode = 'count')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {sampleMode === 'count' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Count</button>
        <button type="button" onclick={() => (sampleMode = 'percent')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {sampleMode === 'percent' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Percent %</button>
      </div>
      <input bind:value={sampleValue} type="number" min="1" max={sampleMode === 'percent' ? 100 : 10000} class="h-8 w-18 rounded-md border border-surface-700 bg-surface-850 px-2 font-mono text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={preserveOrder} class="accent-blue-600" />
        <span>Keep order</span>
      </label>
      <button type="button" onclick={() => (shuffleTick += 1)} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer">
        <RefreshCw class="h-3.5 w-3.5" />
        <span>Reshuffle</span>
      </button>
    {/if}
  {/snippet}
</DualPaneWorkbench>
