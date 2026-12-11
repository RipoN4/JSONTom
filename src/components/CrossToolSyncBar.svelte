<script lang="ts">
  import { ArrowRight, Sparkles } from 'lucide-svelte';
  import { getRelatedTools, getToolBySlug } from '@/data/tools';
  import { saveWorkspacePayload } from '@/lib/workspace-sync';

  let {
    currentSlug,
    getPayload,
  }: {
    currentSlug: string;
    getPayload: () => string;
  } = $props();

  const currentTool = $derived(getToolBySlug(currentSlug));
  const related = $derived(getRelatedTools(currentSlug));

  function handleHandoff() {
    const payload = getPayload();
    if (payload && payload.trim() && currentTool) {
      saveWorkspacePayload(payload, currentTool.slug, currentTool.shortName);
    }
  }
</script>

{#if related.length > 0}
  <div class="flex flex-wrap items-center gap-1.5 border-t border-surface-700 bg-surface-900 px-3 py-2 text-xs select-none">
    <span class="inline-flex items-center gap-1.5 pr-1 font-mono text-[11px] text-ink-muted">
      <Sparkles class="h-3 w-3 text-accent-hover" />
      <span>Continue with this JSON:</span>
    </span>
    {#each related as tool (tool.slug)}
      <a
        href={`/${tool.slug}`}
        onclick={handleHandoff}
        class="inline-flex items-center gap-1 rounded-md border border-surface-700 bg-surface-850 px-2.5 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent-text"
      >
        <span>{tool.shortName}</span>
        <ArrowRight class="h-3 w-3 opacity-70" />
      </a>
    {/each}
  </div>
{/if}
