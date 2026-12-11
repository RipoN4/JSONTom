<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { analyzeJsonTokens } from '@/lib/engines/phase4-ai-codegen';
  import { formatBytes, readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `[
  { "id": 101, "name": "Aarav Patel", "department": "Platform", "region": "APAC", "active": true },
  { "id": 102, "name": "Elena Rostova", "department": "Design", "region": "EU", "active": true },
  { "id": 103, "name": "Marcus Vance", "department": "Security", "region": "US", "active": false },
  { "id": 104, "name": "Priya Sharma", "department": "Data", "region": "APAC", "active": true }
]`;

  let input = $state('');
  let copiedFormat = $state('');

  onMount(() => {
    const synced = readWorkspacePayload('json-token-counter');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const analysis = $derived(analyzeJsonTokens(input));

  async function copyPreview(format: string, text: string) {
    await navigator.clipboard.writeText(text);
    copiedFormat = format;
    setTimeout(() => (copiedFormat = ''), 1400);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-2 lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted select-none">
        <span>JSON Prompt Payload</span>
        {#if analysis.report}
          <span class="font-mono text-ink-secondary">{formatBytes(analysis.report.bytes)} · {analysis.report.chars.toLocaleString()} chars</span>
        {/if}
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={input} lang="json" ariaLabel="JSON Token Input" />
      </div>
    </div>

    <div class="flex-1 min-h-0 overflow-auto bg-surface-950 p-4 space-y-5 border-t lg:border-t-0 border-surface-700">
      {#if analysis.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{analysis.error}</div>
      {:else if analysis.report}
        {@const r = analysis.report}
        <div class="grid grid-cols-2 gap-2.5 font-mono">
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3.5">
            <div class="text-[10px] uppercase text-ink-muted">Pretty JSON Tokens</div>
            <div class="mt-1 text-lg font-semibold text-ink-primary">~{r.prettyTokens.toLocaleString()}</div>
          </div>
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3.5">
            <div class="text-[10px] uppercase text-ink-muted">Minified JSON Tokens</div>
            <div class="mt-1 text-lg font-semibold text-emerald-400">~{r.minifiedTokens.toLocaleString()}</div>
          </div>
        </div>

        <div class="rounded-lg border border-surface-700 bg-surface-900 p-4 space-y-3">
          <h2 class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Prompt Format Token Savings</h2>
          <div class="space-y-3">
            {#each r.comparisons as c}
              {@const barWidth = r.prettyTokens > 0 ? Math.max(8, Math.round((c.tokens / r.prettyTokens) * 100)) : 100}
              <div class="space-y-1.5 font-mono text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-ink-primary">{c.format}</span>
                  <div class="flex items-center gap-2">
                    <span class="text-ink-secondary">~{c.tokens.toLocaleString()} tok</span>
                    {#if c.savingsPercent > 0}
                      <span class="rounded px-1.5 py-0.5 text-[10px] pill-ok">-{c.savingsPercent}%</span>
                    {/if}
                    <button
                      type="button"
                      onclick={() => copyPreview(c.format, c.preview)}
                      class="inline-flex h-6 items-center gap-1 rounded border border-surface-700 bg-surface-850 px-2 text-[10px] text-ink-secondary hover:text-ink-primary cursor-pointer"
                    >
                      {#if copiedFormat === c.format}<Check class="h-3 w-3 text-emerald-400" /> Copied{:else}<Copy class="h-3 w-3" /> Copy{/if}
                    </button>
                  </div>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-surface-850">
                  <div class="h-full rounded-full {c.savingsPercent > 15 ? 'bg-emerald-500' : 'bg-accent'}" style={`width: ${Math.min(100, barWidth)}%`}></div>
                </div>
              </div>
            {/each}
          </div>
        </div>

        <div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
          <div class="border-b border-surface-700 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Estimated Input Cost (Per 1,000 API Calls)
          </div>
          <table class="w-full text-left font-mono text-xs">
            <thead class="border-b border-surface-700 bg-surface-850 text-[10px] uppercase text-ink-muted">
              <tr>
                <th class="px-4 py-2">Model Tier</th>
                <th class="px-4 py-2">Price / 1M tok</th>
                <th class="px-4 py-2 text-right">1,000 Calls</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-700">
              {#each r.costs as row}
                <tr>
                  <td class="px-4 py-2 text-ink-primary">{row.model}</td>
                  <td class="px-4 py-2 text-ink-secondary">${row.inputPer1M.toFixed(2)}</td>
                  <td class="px-4 py-2 text-right font-semibold text-ink-primary">{row.costPer1kCalls}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-token-counter" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Client-side BPE token estimator & prompt compression benchmark</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
