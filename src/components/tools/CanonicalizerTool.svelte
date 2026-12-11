<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { canonicalizeJson, computeDigestHex } from '@/lib/engines/phase3-transform';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{\n  "z": 1,\n  "a": [true, null, "hello"],\n  "b": { "y": 2, "x": 1 }\n}`;

  let input = $state('');
  let sha256 = $state('');
  let sha384 = $state('');
  let sha512 = $state('');
  let copiedKey = $state('');

  onMount(() => {
    const synced = readWorkspacePayload('json-canonicalizer');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const canon = $derived(canonicalizeJson(input));

  $effect(() => {
    const text = canon.output;
    if (!text) {
      sha256 = '';
      sha384 = '';
      sha512 = '';
      return;
    }
    Promise.all([
      computeDigestHex(text, 'SHA-256'),
      computeDigestHex(text, 'SHA-384'),
      computeDigestHex(text, 'SHA-512'),
    ]).then(([h256, h384, h512]) => {
      sha256 = h256;
      sha384 = h384;
      sha512 = h512;
    });
  });

  async function copyVal(key: string, val: string) {
    if (!val) return;
    await navigator.clipboard.writeText(val);
    copiedKey = key;
    setTimeout(() => (copiedKey = ''), 1400);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-2 lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        Input JSON
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CodeEditor bind:value={input} lang="json" ariaLabel="JSON to Canonicalize" />
      </div>
    </div>

    <div class="flex flex-col min-h-0 overflow-auto bg-surface-950 p-4 space-y-4 border-t lg:border-t-0 border-surface-700">
      {#if canon.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{canon.error}</div>
      {:else}
        <div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
          <div class="flex items-center justify-between border-b border-surface-700 px-3 py-2">
            <span class="font-mono text-[11px] font-semibold uppercase text-ink-muted">Canonical JSON (RFC 8785 JCS)</span>
            <button type="button" onclick={() => copyVal('jcs', canon.output)} class="inline-flex items-center gap-1 font-mono text-xs text-accent-text cursor-pointer">
              {#if copiedKey === 'jcs'}<Check class="h-3.5 w-3.5" /> Copied{:else}<Copy class="h-3.5 w-3.5" /> Copy{/if}
            </button>
          </div>
          <pre class="overflow-x-auto bg-surface-850 p-3 font-mono text-xs text-ink-primary break-all whitespace-pre-wrap">{canon.output}</pre>
        </div>

        {#each ([
          { key: 'sha256', label: 'SHA-256 Digest', val: sha256 },
          { key: 'sha384', label: 'SHA-384 Digest', val: sha384 },
          { key: 'sha512', label: 'SHA-512 Digest', val: sha512 },
        ]) as h}
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="font-mono text-[10px] font-semibold uppercase text-ink-muted">{h.label}</span>
              <button type="button" onclick={() => copyVal(h.key, h.val)} class="inline-flex items-center gap-1 font-mono text-[11px] text-ink-secondary hover:text-ink-primary cursor-pointer">
                {#if copiedKey === h.key}<Check class="h-3 w-3 text-emerald-400" /> Copied{:else}<Copy class="h-3 w-3" /> Copy{/if}
              </button>
            </div>
            <div class="font-mono text-xs text-ink-primary break-all select-all">{h.val || '—'}</div>
          </div>
        {/each}
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-canonicalizer" getPayload={() => canon.output || input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>RFC 8785 JCS + Native Web Crypto API</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
