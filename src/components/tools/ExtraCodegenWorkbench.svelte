<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    jsonToDart,
    jsonToSwift,
    jsonToPhp,
    jsonToCpp,
  } from '@/lib/engines/phase4-ai-codegen';

  export type ExtraCodegenMode = 'dart' | 'swift' | 'php' | 'cpp';

  let { mode, slug }: { mode: ExtraCodegenMode; slug: string } = $props();

  const SAMPLE = `{
  "user_id": 4092,
  "display_name": "Maya Lin",
  "is_verified": true,
  "rating": 4.9,
  "skills": ["flutter", "swift", "api"],
  "address": {
    "city": "Tokyo",
    "postal_code": "100-0001"
  }
}`;

  let input = $state('');
  let rootName = $state('UserProfile');

  // Dart
  let dartCopyWith = $state(true);
  let dartNullable = $state(false);
  // Swift
  let swiftSendable = $state(true);
  let swiftLet = $state(true);
  // PHP
  let phpMode = $state<'array' | 'dto'>('array');
  let phpShortArray = $state(true);
  // C++
  let cppNamespace = $state('api');

  const meta = $derived.by(() => {
    if (mode === 'dart') return { label: 'Dart / Flutter Model', ext: 'dart' };
    if (mode === 'swift') return { label: 'Swift Codable', ext: 'swift' };
    if (mode === 'php') return { label: phpMode === 'array' ? 'PHP Associative Array' : 'PHP 8.2 Readonly DTO', ext: 'php' };
    return { label: 'C++ (nlohmann/json)', ext: 'hpp' };
  });

  const result = $derived.by(() => {
    if (mode === 'dart') return jsonToDart(input, { rootName, includeCopyWith: dartCopyWith, nullableFields: dartNullable });
    if (mode === 'swift') return jsonToSwift(input, { rootName, sendable: swiftSendable, letProps: swiftLet });
    if (mode === 'php') return jsonToPhp(input, { mode: phpMode, rootName, shortArray: phpShortArray });
    return jsonToCpp(input, { rootName, namespaceName: cppNamespace });
  });
</script>

<DualPaneWorkbench
  {slug}
  bind:input
  output={result.output}
  inputLabel="Input JSON"
  outputLabel={meta.label}
  inputLang="json"
  outputLang="text"
  downloadFilename={`${rootName || 'model'}.${meta.ext}`}
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  getHandoffPayload={() => input}
>
  {#snippet controls()}
    {#if mode !== 'php' || phpMode === 'dto'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Root</span>
        <input bind:value={rootName} type="text" class="w-24 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {/if}

    {#if mode === 'dart'}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={dartCopyWith} class="accent-blue-600" />
        <span>copyWith()</span>
      </label>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={dartNullable} class="accent-blue-600" />
        <span>Nullable (?)</span>
      </label>
    {:else if mode === 'swift'}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={swiftSendable} class="accent-blue-600" />
        <span>Sendable & Equatable</span>
      </label>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (swiftLet = true)} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {swiftLet ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">let</button>
        <button type="button" onclick={() => (swiftLet = false)} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {!swiftLet ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">var</button>
      </div>
    {:else if mode === 'php'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (phpMode = 'array')} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {phpMode === 'array' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">PHP Array</button>
        <button type="button" onclick={() => (phpMode = 'dto')} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {phpMode === 'dto' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">PHP 8.2 DTO</button>
      </div>
      {#if phpMode === 'array'}
        <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
          <input type="checkbox" bind:checked={phpShortArray} class="accent-blue-600" />
          <span>Short [] syntax</span>
        </label>
      {/if}
    {:else if mode === 'cpp'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Namespace</span>
        <input bind:value={cppNamespace} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {/if}
  {/snippet}
</DualPaneWorkbench>
