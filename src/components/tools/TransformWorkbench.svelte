<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    stringifyText,
    parseStringified,
    sortJsonKeysAdvanced,
    json5ToStrictJson,
    flattenJson,
    unflattenJson,
    redactAndFilterJson,
    convertJsonKeyCase,
    buildHttpSnippet,
    type KeyCaseMode,
  } from '@/lib/engines/phase3-transform';
  import { generateJsonSchema } from '@/lib/engines/phase3-schema';

  export type TransformMode =
    | 'stringify'
    | 'sorter'
    | 'json5'
    | 'flatten'
    | 'redactor'
    | 'case'
    | 'schema-gen'
    | 'curl';

  let { mode, slug }: { mode: TransformMode; slug: string } = $props();

  const SAMPLES: Record<TransformMode, string> = {
    stringify: `Hello from JSON TOM!\nLine 2 has "quotes" and a tab:\tok.`,
    sorter: `{\n  "updatedAt": "2026-04-01",\n  "status": "active",\n  "id": "usr_101",\n  "name": "Aarav",\n  "meta": { "z": 1, "a": 2 }\n}`,
    json5: `{\n  // tsconfig / VS Code style JSONC\n  compilerOptions: {\n    target: 'ES2022',\n    strict: true,\n  },\n  /* Trailing comma allowed here */\n  include: ['src/**/*',],\n}`,
    flatten: `{\n  "nav": { "home": "Home", "docs": "Documentation" },\n  "auth": { "errors": { "invalid": "Invalid credentials" } }\n}`,
    redactor: `{\n  "userId": 402,\n  "email": "ada@example.com",\n  "apiKey": "sk_live_9821374812",\n  "password": "super-secret-password",\n  "phone": "+1-555-0192",\n  "nickname": "",\n  "deletedAt": null,\n  "role": "admin"\n}`,
    case: `{\n  "user_id": 42,\n  "first_name": "Elena",\n  "billing_address": {\n    "postal_code": "10115",\n    "country_code": "DE"\n  }\n}`,
    'schema-gen': `{\n  "id": "550e8400-e29b-41d4-a716-446655440000",\n  "email": "tom@jsontom.com",\n  "website": "https://jsontom.com",\n  "createdAt": "2026-04-01T12:00:00Z",\n  "credits": 150,\n  "active": true\n}`,
    curl: `{\n  "model": "edge-v1",\n  "prompt": "Format this payload",\n  "stream": false\n}`,
  };

  let input = $state('');
  let reverse = $state(false);

  // Per-mode options
  let sortOrder = $state<'asc' | 'desc'>('asc');
  let priorityKeys = $state('id, name, type');
  let flattenDelim = $state('.');
  let stripNulls = $state(true);
  let stripEmpty = $state(false);
  let redactSensitive = $state(true);
  let customRedactKeys = $state('');
  let caseMode = $state<KeyCaseMode>('camel');
  let schemaDraft = $state<'2020-12' | 'draft-07'>('2020-12');
  let schemaTitle = $state('Payload');
  let schemaRequired = $state(true);
  let httpTarget = $state<'curl' | 'fetch' | 'python'>('curl');
  let httpMethod = $state<'POST' | 'PUT' | 'PATCH'>('POST');
  let httpUrl = $state('https://api.example.com/v1/items');
  let httpToken = $state('');

  const canSwap = $derived(mode === 'stringify' || mode === 'flatten');

  const result = $derived.by(() => {
    if (mode === 'stringify') {
      return reverse ? parseStringified(input) : { output: stringifyText(input) };
    }
    if (mode === 'sorter') {
      return sortJsonKeysAdvanced(input, { order: sortOrder, priorityKeys, recursive: true });
    }
    if (mode === 'json5') {
      return json5ToStrictJson(input, 2);
    }
    if (mode === 'flatten') {
      return reverse ? unflattenJson(input, flattenDelim || '.') : flattenJson(input, flattenDelim || '.');
    }
    if (mode === 'redactor') {
      return redactAndFilterJson(input, {
        stripNulls,
        stripEmptyStrings: stripEmpty,
        redactSensitive,
        customKeys: customRedactKeys,
        maskText: '[REDACTED]',
      });
    }
    if (mode === 'case') {
      return convertJsonKeyCase(input, caseMode);
    }
    if (mode === 'schema-gen') {
      return generateJsonSchema(input, { draft: schemaDraft, title: schemaTitle, allRequired: schemaRequired });
    }
    return buildHttpSnippet(input, { target: httpTarget, url: httpUrl, method: httpMethod, bearerToken: httpToken });
  });

  function setReverse(next: boolean) {
    if (!canSwap || reverse === next) return;
    if (result.output) input = result.output;
    reverse = next;
  }

  function handleSwap() {
    setReverse(!reverse);
  }
</script>

<DualPaneWorkbench
  {slug}
  bind:input
  output={result.output}
  inputLabel={mode === 'stringify' ? (reverse ? 'JSON String' : 'Raw Text') : mode === 'json5' ? 'JSON5 / JSONC' : 'Input JSON'}
  outputLabel={mode === 'curl' ? `${httpTarget.toUpperCase()} Snippet` : mode === 'schema-gen' ? 'JSON Schema' : 'Output'}
  inputLang={mode === 'stringify' || mode === 'json5' ? 'text' : 'json'}
  outputLang={mode === 'curl' || (mode === 'stringify' && reverse) ? 'text' : 'json'}
  downloadFilename={mode === 'curl' ? (httpTarget === 'python' ? 'request.py' : httpTarget === 'fetch' ? 'request.js' : 'request.sh') : mode === 'schema-gen' ? 'schema.json' : 'output.json'}
  sampleInput={SAMPLES[mode]}
  errorMessage={result.error ?? ''}
  {canSwap}
  onSwap={handleSwap}
  getHandoffPayload={() => (mode === 'curl' ? input : result.output || input)}
>
  {#snippet controls()}
    {#if mode === 'stringify'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => setReverse(false)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {!reverse ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Stringify</button>
        <button type="button" onclick={() => setReverse(true)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {reverse ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Parse</button>
      </div>
    {:else if mode === 'sorter'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (sortOrder = 'asc')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {sortOrder === 'asc' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">A–Z</button>
        <button type="button" onclick={() => (sortOrder = 'desc')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {sortOrder === 'desc' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Z–A</button>
      </div>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Pin First</span>
        <input bind:value={priorityKeys} type="text" placeholder="id, name" class="w-28 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {:else if mode === 'flatten'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => setReverse(false)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {!reverse ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Flatten</button>
        <button type="button" onclick={() => setReverse(true)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {reverse ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Unflatten</button>
      </div>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Sep</span>
        <input bind:value={flattenDelim} type="text" class="w-8 bg-transparent font-mono text-xs text-center text-ink-primary focus:outline-none" />
      </div>
    {:else if mode === 'redactor'}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={redactSensitive} class="accent-blue-600" />
        <span>Mask PII/Secrets</span>
      </label>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={stripNulls} class="accent-blue-600" />
        <span>Strip nulls</span>
      </label>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={stripEmpty} class="accent-blue-600" />
        <span>Strip ""</span>
      </label>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Extra Keys</span>
        <input bind:value={customRedactKeys} type="text" placeholder="dob, ip" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {:else if mode === 'case'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        {#each ([
          { id: 'camel' as const, label: 'camelCase' },
          { id: 'snake' as const, label: 'snake_case' },
          { id: 'pascal' as const, label: 'PascalCase' },
          { id: 'kebab' as const, label: 'kebab-case' },
          { id: 'screaming' as const, label: 'UPPER_SNAKE' },
        ]) as opt}
          <button type="button" onclick={() => (caseMode = opt.id)} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {caseMode === opt.id ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">{opt.label}</button>
        {/each}
      </div>
    {:else if mode === 'schema-gen'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (schemaDraft = '2020-12')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {schemaDraft === '2020-12' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">2020-12</button>
        <button type="button" onclick={() => (schemaDraft = 'draft-07')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {schemaDraft === 'draft-07' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Draft-07</button>
      </div>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Title</span>
        <input bind:value={schemaTitle} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={schemaRequired} class="accent-blue-600" />
        <span>Required</span>
      </label>
    {:else if mode === 'curl'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        {#each (['curl', 'fetch', 'python'] as const) as t}
          <button type="button" onclick={() => (httpTarget = t)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {httpTarget === t ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">{t}</button>
        {/each}
      </div>
      <select bind:value={httpMethod} class="h-8 rounded-md border border-surface-700 bg-surface-850 px-2 font-mono text-xs text-ink-primary focus:outline-none">
        <option value="POST">POST</option>
        <option value="PUT">PUT</option>
        <option value="PATCH">PATCH</option>
      </select>
      <input bind:value={httpUrl} type="url" placeholder="https://api.example.com/v1" class="h-8 w-44 sm:w-56 rounded-md border border-surface-700 bg-surface-850 px-2.5 font-mono text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
      <input bind:value={httpToken} type="text" placeholder="Bearer token (optional)" class="hidden xl:block h-8 w-36 rounded-md border border-surface-700 bg-surface-850 px-2.5 font-mono text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
    {/if}
  {/snippet}
</DualPaneWorkbench>
