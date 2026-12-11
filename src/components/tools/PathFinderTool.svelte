<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import TreeNode from '@/components/tools/TreeNode.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "organization": {
    "name": "JSON TOM",
    "members": [
      { "id": 1, "handle": "tom", "role": "owner" },
      { "id": 2, "handle": "maya", "role": "maintainer" }
    ]
  }
}`;

  let input = $state('');
  let selectedPath = $state('$.organization.members[0].handle');
  let copiedFormat = $state('');

  onMount(() => {
    const synced = readWorkspacePayload('json-path-finder');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const parsed = $derived.by(() => {
    try {
      return { ok: true, data: JSON.parse(input), error: '' };
    } catch (err) {
      return { ok: false, data: null, error: err instanceof Error ? err.message : 'Invalid JSON' };
    }
  });

  const formats = $derived.by(() => {
    const jp = selectedPath || '$';
    const js = jp.replace(/^\$/, 'data');
    const jq = jp.replace(/^\$/, '') || '.';
    const py = jp
      .replace(/^\$/, 'data')
      .replace(/\.([a-zA-Z_$][a-zA-Z0-9_$]*)/g, "['$1']");
    return [
      { id: 'jsonpath', label: 'JSONPath', value: jp },
      { id: 'js', label: 'JavaScript', value: js },
      { id: 'python', label: 'Python', value: py },
      { id: 'jq', label: 'jq', value: jq },
    ];
  });

  async function copy(id: string, value: string) {
    await navigator.clipboard.writeText(value);
    copiedFormat = id;
    setTimeout(() => (copiedFormat = ''), 1300);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <!-- 4 Live Copyable Path Formats -->
  <div class="grid gap-2 border-b border-surface-700 bg-surface-900 p-3 sm:grid-cols-2 xl:grid-cols-4">
    {#each formats as f (f.id)}
      <button
        type="button"
        onclick={() => copy(f.id, f.value)}
        class="flex items-center justify-between gap-2 rounded-md border border-surface-700 bg-surface-850 px-2.5 py-1.5 text-left hover:border-accent-border cursor-pointer"
      >
        <div class="min-w-0">
          <div class="font-mono text-[10px] uppercase text-ink-muted">{f.label}</div>
          <div class="truncate font-mono text-xs text-ink-primary">{f.value}</div>
        </div>
        {#if copiedFormat === f.id}
          <Check class="h-3.5 w-3.5 shrink-0 text-emerald-400" />
        {:else}
          <Copy class="h-3.5 w-3.5 shrink-0 text-ink-muted" />
        {/if}
      </button>
    {/each}
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden md:grid-cols-2 md:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="JSON Input" />
    </div>
    <div class="flex-1 min-h-0 overflow-auto bg-surface-850 p-3 border-t md:border-t-0 border-surface-700">
      {#if parsed.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{parsed.error}</div>
      {:else if parsed.ok}
        <TreeNode value={parsed.data} path="$" onCopyPath={(p) => (selectedPath = p)} />
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-path-finder" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Click any node in the tree to generate JSONPath, JS, Python & jq selectors</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
