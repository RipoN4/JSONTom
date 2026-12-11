<script lang="ts">
  import { CheckCircle2, AlertTriangle, Copy, Check, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { inspectJsonLd } from '@/lib/engines/phase3-schema';

  const TEMPLATES: Record<string, string> = {
    Article: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: 'How Edge Caching Works',
        author: { '@type': 'Person', name: 'Tom Dev' },
        datePublished: '2026-04-01',
      },
      null,
      2
    ),
    FAQPage: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Is JSON TOM client-side?',
            acceptedAnswer: { '@type': 'Answer', text: 'Yes, all tools run locally in your browser.' },
          },
        ],
      },
      null,
      2
    ),
    Product: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'JSON TOM Pro Workbench',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      null,
      2
    ),
  };

  let input = $state(TEMPLATES.Article);
  let copied = $state(false);

  const report = $derived(inspectJsonLd(input));
  const scriptTag = $derived(`<script type="application/ld+json">\n${input}\n` + '<' + '/script>');

  async function copyScript() {
    await navigator.clipboard.writeText(scriptTag);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-1.5">
      <span class="font-mono text-[10px] uppercase text-ink-muted pr-1">Templates:</span>
      {#each Object.keys(TEMPLATES) as name}
        <button type="button" onclick={() => (input = TEMPLATES[name])} class="h-7 rounded-md border border-surface-700 bg-surface-850 px-2.5 font-mono text-[11px] text-ink-secondary hover:border-accent-border hover:text-ink-primary cursor-pointer">
          {name}
        </button>
      {/each}
    </div>

    <button type="button" onclick={copyScript} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer">
      {#if copied}<Check class="h-3.5 w-3.5" /><span>Copied &lt;script&gt;</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy &lt;script&gt; Tag</span>{/if}
    </button>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[1fr_340px] lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="JSON-LD Editor" />
    </div>

    <div class="flex flex-col min-h-0 overflow-auto bg-surface-900 p-4 space-y-3 border-t lg:border-t-0 border-surface-700">
      <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Schema.org Inspection</div>

      {#if report.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{report.error}</div>
      {:else if report.validJson}
        <div class="rounded-md px-3 py-2.5 text-xs space-y-1 {report.warnings.length === 0 ? 'pill-ok' : 'pill-warn'}">
          <div class="flex items-center gap-1.5 font-semibold">
            {#if report.warnings.length === 0}<CheckCircle2 class="h-4 w-4" /> Valid JSON-LD{:else}<AlertTriangle class="h-4 w-4" /> Valid JSON with notes{/if}
          </div>
          {#if report.types.length > 0}
            <div class="font-mono text-[11px]">Detected @type: {report.types.join(', ')}</div>
          {/if}
        </div>

        {#each report.warnings as w}
          <div class="rounded-md px-3 py-2 text-xs pill-warn">{w}</div>
        {/each}
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-ld-tester" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Schema.org JSON-LD Structured Data Tester</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
