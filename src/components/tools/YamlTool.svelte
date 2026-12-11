<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { jsonToYaml, yamlToJson } from '@/lib/engines/json-converters';

  const SAMPLE = `{
  "apiVersion": "apps/v1",
  "kind": "Deployment",
  "metadata": {
    "name": "jsontom-edge",
    "labels": { "tier": "frontend", "env": "production" }
  },
  "spec": {
    "replicas": 3,
    "ports": [80, 443]
  }
}`;

  let input = $state('');
  let direction = $state<'json-to-yaml' | 'yaml-to-json'>('json-to-yaml');
  let indent = $state(2);
  let sortKeys = $state(false);

  const result = $derived.by(() => {
    if (direction === 'json-to-yaml') {
      return jsonToYaml(input, { indent, sortKeys });
    }
    return yamlToJson(input, indent);
  });

  function setDirection(next: 'json-to-yaml' | 'yaml-to-json') {
    if (direction === next) return;
    if (result.output) input = result.output;
    direction = next;
  }

  function handleSwap() {
    setDirection(direction === 'json-to-yaml' ? 'yaml-to-json' : 'json-to-yaml');
  }
</script>

<DualPaneWorkbench
  slug="json-to-yaml"
  bind:input
  output={result.output}
  inputLabel={direction === 'json-to-yaml' ? 'Input JSON' : 'Input YAML'}
  outputLabel={direction === 'json-to-yaml' ? 'Output YAML' : 'Output JSON'}
  inputLang={direction === 'json-to-yaml' ? 'json' : 'yaml'}
  outputLang={direction === 'json-to-yaml' ? 'yaml' : 'json'}
  downloadFilename={direction === 'json-to-yaml' ? 'converted.yaml' : 'converted.json'}
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  statusBadge={direction === 'json-to-yaml' ? 'JSON → YAML' : 'YAML → JSON'}
  statusTone="ok"
  canSwap={true}
  onSwap={handleSwap}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <button
        type="button"
        onclick={() => setDirection('json-to-yaml')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {direction === 'json-to-yaml'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        JSON → YAML
      </button>
      <button
        type="button"
        onclick={() => setDirection('yaml-to-json')}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {direction === 'yaml-to-json'
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        YAML → JSON
      </button>
    </div>

    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <span class="px-2 font-mono text-[10px] uppercase text-ink-muted">Indent</span>
      {#each [2, 4] as sp}
        <button
          type="button"
          onclick={() => (indent = sp)}
          class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {indent === sp
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          {sp}sp
        </button>
      {/each}
    </div>

    {#if direction === 'json-to-yaml'}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={sortKeys} class="accent-blue-600" />
        <span>Sort keys</span>
      </label>
    {/if}
  {/snippet}
</DualPaneWorkbench>
