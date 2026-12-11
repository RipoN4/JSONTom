<script lang="ts">
  import { Plus, Trash2, Copy, Check, Download, RefreshCw, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { generateMockDataset } from '@/lib/engines/phase3-schema';

  let count = $state(10);
  let seed = $state(0);
  let copied = $state(false);
  let fields = $state([
    { name: 'id', kind: 'id' },
    { name: 'uuid', kind: 'uuid' },
    { name: 'fullName', kind: 'name' },
    { name: 'email', kind: 'email' },
    { name: 'role', kind: 'role' },
    { name: 'country', kind: 'country' },
    { name: 'active', kind: 'boolean' },
    { name: 'createdAt', kind: 'date' },
  ]);

  const output = $derived.by(() => {
    void seed;
    return generateMockDataset(count, fields);
  });

  function addField() {
    fields = [...fields, { name: `field_${fields.length + 1}`, kind: 'name' }];
  }

  function removeField(idx: number) {
    fields = fields.filter((_, i) => i !== idx);
  }

  async function copyOut() {
    await navigator.clipboard.writeText(output);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }

  function downloadOut() {
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mock-${count}-records.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex items-center gap-3">
      <label class="inline-flex items-center gap-2 font-mono text-xs text-ink-secondary">
        <span>Rows: {count}</span>
        <input type="range" min="1" max="200" bind:value={count} class="w-28 accent-blue-600" />
      </label>
      <button type="button" onclick={() => (seed += 1)} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer">
        <RefreshCw class="h-3.5 w-3.5" />
        <span>Regenerate</span>
      </button>
    </div>

    <div class="flex items-center gap-1.5">
      <button type="button" onclick={copyOut} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer">
        {#if copied}<Check class="h-3.5 w-3.5" /><span>Copied</span>{:else}<Copy class="h-3.5 w-3.5" /><span>Copy</span>{/if}
      </button>
      <button type="button" onclick={downloadOut} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 text-xs text-ink-secondary hover:text-ink-primary cursor-pointer">
        <Download class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">Download</span>
      </button>
    </div>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[340px_1fr] lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden bg-surface-900">
      <div class="flex h-9 shrink-0 items-center justify-between border-b border-surface-700 px-3">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Fields</span>
        <button type="button" onclick={addField} class="inline-flex h-6 items-center gap-1 rounded border border-surface-700 bg-surface-850 px-2 text-[11px] text-ink-primary hover:border-accent-border cursor-pointer">
          <Plus class="h-3 w-3" /> Add Field
        </button>
      </div>
      <div class="flex-1 overflow-y-auto p-3 space-y-2">
        {#each fields as field, idx}
          <div class="flex items-center gap-1.5">
            <input bind:value={field.name} type="text" class="h-8 min-w-0 flex-1 rounded-md border border-surface-700 bg-surface-850 px-2.5 font-mono text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
            <select bind:value={field.kind} class="h-8 rounded-md border border-surface-700 bg-surface-850 px-2 font-mono text-xs text-ink-primary focus:outline-none">
              <option value="id">ID (int)</option>
              <option value="uuid">UUID</option>
              <option value="name">Full Name</option>
              <option value="email">Email</option>
              <option value="role">Role</option>
              <option value="country">Country</option>
              <option value="price">Price</option>
              <option value="boolean">Boolean</option>
              <option value="date">ISO Date</option>
            </select>
            <button type="button" onclick={() => removeField(idx)} class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-muted hover:text-red-400 cursor-pointer" aria-label="Remove field">
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        {/each}
      </div>
    </div>

    <div class="flex flex-col min-h-0 overflow-hidden border-t lg:border-t-0 border-surface-700">
      <CodeEditor value={output} lang="json" readonly={true} ariaLabel="Generated Mock JSON" />
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-mock-generator" getPayload={() => output} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>Generated {count} mock records locally</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
