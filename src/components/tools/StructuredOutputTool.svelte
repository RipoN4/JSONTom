<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { generateLlmStructuredSchema } from '@/lib/engines/phase4-ai-codegen';

  const SAMPLE = `{
  "sentiment": "positive",
  "confidence": 0.94,
  "keyPoints": ["Fast edge caching", "Zero server uploads"],
  "actionItems": [
    { "owner": "engineering", "priority": 1, "completed": false }
  ]
}`;

  let input = $state('');
  let provider = $state<'openai' | 'gemini' | 'anthropic'>('openai');
  let schemaName = $state('extracted_result');
  let includeDescriptions = $state(false);

  const result = $derived(
    generateLlmStructuredSchema(input, { provider, schemaName, includeDescriptions })
  );
</script>

<DualPaneWorkbench
  slug="llm-structured-output"
  bind:input
  output={result.output}
  inputLabel="Sample Target JSON"
  outputLabel={provider === 'openai' ? 'OpenAI response_format' : provider === 'gemini' ? 'Gemini responseSchema' : 'Claude Tool input_schema'}
  inputLang="json"
  outputLang="json"
  downloadFilename={`${provider}-structured-schema.json`}
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  getHandoffPayload={() => result.output || input}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      {#each ([
        { id: 'openai' as const, label: 'OpenAI Strict' },
        { id: 'gemini' as const, label: 'Gemini' },
        { id: 'anthropic' as const, label: 'Claude Tool' },
      ]) as p}
        <button
          type="button"
          onclick={() => (provider = p.id)}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {provider === p.id
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          {p.label}
        </button>
      {/each}
    </div>

    {#if provider !== 'gemini'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Name</span>
        <input bind:value={schemaName} type="text" class="w-28 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {/if}

    <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
      <input type="checkbox" bind:checked={includeDescriptions} class="accent-blue-600" />
      <span>Add descriptions</span>
    </label>
  {/snippet}
</DualPaneWorkbench>
