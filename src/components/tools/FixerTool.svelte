<script lang="ts">
  import { jsonrepair } from 'jsonrepair';
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';

  const SAMPLE = `{
  // Copied from JS / LLM response with comments & broken syntax
  project: 'JSON TOM',
  active: True,
  fallback: None,
  tags: ['fast', 'local',],
  config: {
    retries: 3,
    mode: "edge"`;

  let input = $state('');
  let pretty = $state(true);

  const result = $derived.by(() => {
    if (!input.trim()) return { output: '', status: '', tone: 'ok' as const, error: '' };
    // Check if already valid
    try {
      const parsed = JSON.parse(input);
      return {
        output: pretty ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed),
        status: 'Already valid JSON',
        tone: 'ok' as const,
        error: '',
      };
    } catch {
      try {
        const repaired = jsonrepair(input);
        const parsed = JSON.parse(repaired);
        return {
          output: pretty ? JSON.stringify(parsed, null, 2) : repaired,
          status: 'Auto-Repaired Successfully',
          tone: 'warn' as const,
          error: '',
        };
      } catch (err) {
        return {
          output: '',
          status: 'Could not auto-repair',
          tone: 'err' as const,
          error: err instanceof Error ? err.message : 'Unable to repair this input',
        };
      }
    }
  });
</script>

<DualPaneWorkbench
  slug="json-fixer"
  bind:input
  output={result.output}
  inputLabel="Broken JSON / JS / Python Dict"
  outputLabel="Repaired Valid JSON"
  downloadFilename="repaired.json"
  sampleInput={SAMPLE}
  errorMessage={result.error}
  statusBadge={result.status}
  statusTone={result.tone}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <button
        type="button"
        onclick={() => (pretty = true)}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {pretty
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        Pretty Output
      </button>
      <button
        type="button"
        onclick={() => (pretty = false)}
        class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {!pretty
          ? 'bg-accent-soft text-accent-text border border-accent-border'
          : 'text-ink-secondary border border-transparent'}"
      >
        Compact
      </button>
    </div>
  {/snippet}
</DualPaneWorkbench>
