<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    jsonToSchemaCode,
    jsonToGo,
    jsonToRust,
    jsonToPython,
    jsonToJvmCsharp,
    jsonToGraphql,
    jsonToProtobuf,
  } from '@/lib/engines/phase2-codegen';

  export type CodegenMode =
    | 'zod'
    | 'go'
    | 'rust'
    | 'python'
    | 'java'
    | 'graphql'
    | 'protobuf';

  let { mode, slug }: { mode: CodegenMode; slug: string } = $props();

  const SAMPLE = `{
  "id": 9042,
  "user_name": "tom_edge",
  "email": "tom@jsontom.com",
  "verified": true,
  "balance": 149.5,
  "roles": ["admin", "builder"],
  "profile": {
    "country": "US",
    "timezone": "UTC"
  }
}`;

  let input = $state('');
  let rootName = $state('UserPayload');
  let schemaLib = $state<'zod' | 'valibot' | 'yup'>('zod');
  let goOmitEmpty = $state(false);
  let rustDefault = $state(false);
  let pyStyle = $state<'pydantic' | 'dataclass'>('pydantic');
  let jvmLang = $state<'java' | 'kotlin' | 'csharp'>('java');
  let gqlKind = $state<'type' | 'input'>('type');
  let gqlNonNull = $state(true);
  let protoPkg = $state('api.v1');

  const meta = $derived.by(() => {
    const map: Record<CodegenMode, { label: string; ext: string; lang: 'typescript' | 'text' }> = {
      zod: { label: `${schemaLib.toUpperCase()} Schema`, ext: 'ts', lang: 'typescript' },
      go: { label: 'Go Structs', ext: 'go', lang: 'text' },
      rust: { label: 'Rust Serde Structs', ext: 'rs', lang: 'text' },
      python: { label: pyStyle === 'pydantic' ? 'Python Pydantic v2' : 'Python Dataclasses', ext: 'py', lang: 'text' },
      java: {
        label: jvmLang === 'java' ? 'Java Records' : jvmLang === 'kotlin' ? 'Kotlin Data Classes' : 'C# Records',
        ext: jvmLang === 'java' ? 'java' : jvmLang === 'kotlin' ? 'kt' : 'cs',
        lang: 'text',
      },
      graphql: { label: 'GraphQL SDL', ext: 'graphql', lang: 'text' },
      protobuf: { label: 'Protobuf (proto3)', ext: 'proto', lang: 'text' },
    };
    return map[mode];
  });

  const result = $derived.by(() => {
    if (mode === 'zod') return jsonToSchemaCode(input, { lib: schemaLib, rootName });
    if (mode === 'go') return jsonToGo(input, { rootName, omitempty: goOmitEmpty });
    if (mode === 'rust') return jsonToRust(input, { rootName, deriveDefault: rustDefault });
    if (mode === 'python') return jsonToPython(input, { rootName, style: pyStyle });
    if (mode === 'java') return jsonToJvmCsharp(input, { lang: jvmLang, rootName });
    if (mode === 'graphql') return jsonToGraphql(input, { rootName, nonNull: gqlNonNull, kind: gqlKind });
    return jsonToProtobuf(input, { rootName, packageName: protoPkg });
  });
</script>

<DualPaneWorkbench
  {slug}
  bind:input
  output={result.output}
  inputLabel="Input JSON"
  outputLabel={meta.label}
  inputLang="json"
  outputLang={meta.lang}
  downloadFilename={`${rootName || 'schema'}.${meta.ext}`}
  sampleInput={SAMPLE}
  errorMessage={result.error ?? ''}
  getHandoffPayload={() => input}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
      <span class="font-mono text-[10px] uppercase text-ink-muted">Root</span>
      <input bind:value={rootName} type="text" class="w-24 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
    </div>

    {#if mode === 'zod'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        {#each (['zod', 'valibot', 'yup'] as const) as l}
          <button
            type="button"
            onclick={() => (schemaLib = l)}
            class="h-7 rounded px-2.5 font-mono text-[11px] capitalize cursor-pointer {schemaLib === l
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            {l}
          </button>
        {/each}
      </div>
    {:else if mode === 'go'}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={goOmitEmpty} class="accent-blue-600" />
        <span>omitempty</span>
      </label>
    {:else if mode === 'rust'}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={rustDefault} class="accent-blue-600" />
        <span>derive(Default)</span>
      </label>
    {:else if mode === 'python'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button
          type="button"
          onclick={() => (pyStyle = 'pydantic')}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {pyStyle === 'pydantic'
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          Pydantic v2
        </button>
        <button
          type="button"
          onclick={() => (pyStyle = 'dataclass')}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {pyStyle === 'dataclass'
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          @dataclass
        </button>
      </div>
    {:else if mode === 'java'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        {#each ([
          { id: 'java' as const, label: 'Java' },
          { id: 'kotlin' as const, label: 'Kotlin' },
          { id: 'csharp' as const, label: 'C#' },
        ]) as l}
          <button
            type="button"
            onclick={() => (jvmLang = l.id)}
            class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {jvmLang === l.id
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            {l.label}
          </button>
        {/each}
      </div>
    {:else if mode === 'graphql'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button
          type="button"
          onclick={() => (gqlKind = 'type')}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {gqlKind === 'type'
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          type
        </button>
        <button
          type="button"
          onclick={() => (gqlKind = 'input')}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {gqlKind === 'input'
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          input
        </button>
      </div>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={gqlNonNull} class="accent-blue-600" />
        <span>Non-null (!)</span>
      </label>
    {:else if mode === 'protobuf'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Pkg</span>
        <input bind:value={protoPkg} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {/if}
  {/snippet}
</DualPaneWorkbench>
