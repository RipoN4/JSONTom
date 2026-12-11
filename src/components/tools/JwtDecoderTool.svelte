<script lang="ts">
  import { Copy, Check, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { decodeJwtToken } from '@/lib/engines/phase3-schema';

  const SAMPLE =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfNDgyMSIsIm5hbWUiOiJUb20gRGV2Iiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  let token = $state(SAMPLE);
  let copied = $state(false);

  const decoded = $derived(decodeJwtToken(token));
  const payloadJson = $derived(decoded.result ? JSON.stringify(decoded.result.payload, null, 2) : '');
  const headerJson = $derived(decoded.result ? JSON.stringify(decoded.result.header, null, 2) : '');

  async function copyPayload() {
    if (!payloadJson) return;
    await navigator.clipboard.writeText(payloadJson);
    copied = true;
    setTimeout(() => (copied = false), 1400);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex items-center gap-2 font-mono text-xs">
      {#if decoded.error}
        <span class="rounded px-2 py-0.5 pill-err">Invalid JWT</span>
      {:else if decoded.result}
        <span class="rounded px-2 py-0.5 pill-ok">Decoded</span>
        {#if decoded.result.isExpired === true}
          <span class="rounded px-2 py-0.5 pill-warn">Expired ({decoded.result.expiresAt})</span>
        {:else if decoded.result.isExpired === false}
          <span class="rounded px-2 py-0.5 pill-info">Valid until {decoded.result.expiresAt}</span>
        {/if}
      {/if}
    </div>

    <button type="button" onclick={copyPayload} disabled={!payloadJson} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer">
      {#if copied}<Check class="h-3.5 w-3.5" /><span>Copied Payload</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy Payload JSON</span>{/if}
    </button>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-2 lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        <span>Encoded JWT Token</span>
        <button type="button" onclick={() => (token = SAMPLE)} class="font-mono text-[11px] normal-case text-ink-secondary hover:text-ink-primary cursor-pointer">Sample</button>
      </div>
      <textarea
        bind:value={token}
        placeholder="Paste JWT (header.payload.signature)..."
        class="flex-1 resize-none bg-surface-850 p-4 font-mono text-xs leading-relaxed text-ink-primary break-all focus:outline-none"
      ></textarea>
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden border-t lg:border-t-0 border-surface-700">
      {#if decoded.error}
        <div class="p-4"><div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{decoded.error}</div></div>
      {:else}
        <div class="flex h-[34%] min-h-[120px] flex-col overflow-hidden border-b border-surface-700">
          <div class="flex h-8 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Header (JOSE)
          </div>
          <div class="flex-1 min-h-0 overflow-hidden">
            <CodeEditor value={headerJson} lang="json" readonly={true} ariaLabel="JWT Header" />
          </div>
        </div>
        <div class="flex flex-1 flex-col min-h-0 overflow-hidden">
          <div class="flex h-8 shrink-0 items-center border-b border-surface-700 bg-surface-900/70 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Payload (Claims)
          </div>
          <div class="flex-1 min-h-0 overflow-hidden">
            <CodeEditor value={payloadJson} lang="json" readonly={true} ariaLabel="JWT Payload" />
          </div>
        </div>
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="jwt-decoder" getPayload={() => payloadJson} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Decoded 100% locally — tokens never leave your browser</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
