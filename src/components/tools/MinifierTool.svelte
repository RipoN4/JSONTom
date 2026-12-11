<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import { minifyJson } from '@/lib/engines/json-core';
  import { formatBytes } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "service": "api-gateway",
  "region": "global-edge",
  "routes": [
    { "path": "/v1/users", "cacheTtl": 300, "auth": true },
    { "path": "/v1/health", "cacheTtl": 10, "auth": false }
  ],
  "compression": true
}`;

  let input = $state('');
  const result = $derived(minifyJson(input));

  const badge = $derived(
    result.output
      ? `Saved ${result.savedPercent}% (${formatBytes(result.inputBytes)} → ${formatBytes(result.outputBytes)})`
      : ''
  );
</script>

<DualPaneWorkbench
  slug="json-minify"
  bind:input
  output={result.output}
  inputLabel="Formatted JSON"
  outputLabel="Minified JSON"
  downloadFilename="minified.json"
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  statusBadge={badge}
  statusTone="ok"
>
  {#snippet controls()}
    {#if result.output}
      <span class="inline-flex items-center rounded-md px-2.5 py-1 font-mono text-[11px] pill-ok">
        -{result.savedPercent}% smaller · {formatBytes(result.outputBytes)}
      </span>
    {:else}
      <span class="font-mono text-[11px] text-ink-muted">
        Strips all unnecessary whitespace & newlines
      </span>
    {/if}
  {/snippet}
</DualPaneWorkbench>
