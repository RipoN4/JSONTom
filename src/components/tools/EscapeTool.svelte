<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { escapeJsonString, unescapeJsonString } from '@/lib/engines/json-core';

  const SAMPLE = `{"event":"user.login","ip":"203.0.113.42","message":"Welcome \"Tom\"!\\nSession ready."}`;

  let input = $state('');
  let direction = $state<'escape' | 'unescape'>('escape');
  let target = $state<'json' | 'sql' | 'env'>('json');

  const result = $derived.by(() => {
    if (!input.trim()) return { output: '', error: '' };
    if (direction === 'escape') {
      return { output: escapeJsonString(input, target), error: '' };
    }
    const res = unescapeJsonString(input);
    return { output: res.output, error: res.error ?? '' };
  });

  function setDirection(next: 'escape' | 'unescape') {
    if (direction === next) return;
    if (result.output) input = result.output;
    direction = next;
  }

  function handleSwap() {
    setDirection(direction === 'escape' ? 'unescape' : 'escape');
  }
</script>

<DualPaneWorkbench
  slug="json-escape"
  bind:input
  output={result.output}
  inputLabel={direction === 'escape' ? 'Raw JSON' : 'Escaped String'}
  outputLabel={direction === 'escape' ? 'Escaped String' : 'Unescaped JSON'}
  inputLang={direction === 'escape' ? 'json' : 'text'}
  outputLang={direction === 'escape' ? 'text' : 'json'}
  downloadFilename={direction === 'escape' ? 'escaped.txt' : 'unescaped.json'}
  sampleInput={SAMPLE}
  errorMessage={result.error}
  statusBadge={direction === 'escape' ? `Escaped (${target.toUpperCase()})` : 'Unescaped'}
  statusTone="ok"
  canSwap={true}
  onSwap={handleSwap}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <button
        type="button"
        onclick={() => setDirection('escape')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {direction === 'escape'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        Escape
      </button>
      <button
        type="button"
        onclick={() => setDirection('unescape')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {direction === 'unescape'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        Unescape
      </button>
    </div>

    {#if direction === 'escape'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <span class="px-2 font-mono text-[10px] uppercase text-ink-muted">Target</span>
        {#each ([
          { id: 'json', label: 'JS / JSON' },
          { id: 'sql', label: 'SQL' },
          { id: 'env', label: '.env' },
        ] as const) as opt}
          <button
            type="button"
            onclick={() => (target = opt.id)}
            class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {target === opt.id
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            {opt.label}
          </button>
        {/each}
      </div>
    {/if}
  {/snippet}
</DualPaneWorkbench>
