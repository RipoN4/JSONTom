<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    jsonToXml,
    xmlToJson,
    jsonToToml,
    tomlToJson,
    jsonToQueryString,
    queryStringToJson,
    jsonToEnv,
    envToJson,
    jsonToNdjson,
    ndjsonToJson,
    jsonToBase64,
    base64ToJson,
    jsonToMarkdownTable,
    markdownTableToJson,
    jsonToHtmlTable,
    jsonToSql,
    type SqlDialect,
  } from '@/lib/engines/phase2-converters';

  export type ConverterMode =
    | 'xml'
    | 'toml'
    | 'query'
    | 'env'
    | 'ndjson'
    | 'base64'
    | 'markdown'
    | 'html'
    | 'sql';

  let { mode, slug }: { mode: ConverterMode; slug: string } = $props();

  const SAMPLES: Record<ConverterMode, string> = {
    xml: `{\n  "catalog": {\n    "@version": "1.0",\n    "book": [\n      { "@id": "b1", "title": "Designing Data-Intensive Apps", "price": 49.99 },\n      { "@id": "b2", "title": "Clean Architecture", "price": 38.5 }\n    ]\n  }\n}`,
    toml: `{\n  "name": "jsontom",\n  "version": "1.0.0",\n  "server": { "host": "0.0.0.0", "port": 8787, "tls": true },\n  "tags": ["json", "cloudflare", "edge"]\n}`,
    query: `{\n  "search": "json formatter",\n  "page": 2,\n  "limit": 25,\n  "tags": ["fast", "local"]\n}`,
    env: `{\n  "app": { "name": "JSON TOM", "env": "production" },\n  "database": { "url": "postgres://localhost:5432/app", "poolSize": 10 },\n  "debug": false\n}`,
    ndjson: `[\n  { "id": 1, "event": "signup", "plan": "free" },\n  { "id": 2, "event": "upgrade", "plan": "pro" },\n  { "id": 3, "event": "export", "format": "csv" }\n]`,
    base64: `{\n  "sub": "usr_9821",\n  "role": "admin",\n  "scope": ["read", "write"]\n}`,
    markdown: `[\n  { "Tool": "Formatter", "Speed": "12ms", "ClientSide": true },\n  { "Tool": "Diff", "Speed": "18ms", "ClientSide": true },\n  { "Tool": "Auto-Fixer", "Speed": "24ms", "ClientSide": true }\n]`,
    html: `[\n  { "Region": "us-east", "Status": "Healthy", "LatencyMs": 14 },\n  { "Region": "eu-west", "Status": "Healthy", "LatencyMs": 22 },\n  { "Region": "ap-south", "Status": "Healthy", "LatencyMs": 31 }\n]`,
    sql: `[\n  { "id": 1, "email": "ada@example.com", "active": true, "score": 98.5 },\n  { "id": 2, "email": "linus@example.com", "active": true, "score": 95.0 }\n]`,
  };

  let input = $state('');
  let reverse = $state(false);

  // Per-mode options
  let xmlRoot = $state('root');
  let queryPrefix = $state(true);
  let queryBrackets = $state(false);
  let envUppercase = $state(true);
  let base64UrlSafe = $state(false);
  let base64Minify = $state(true);
  let mdAlign = $state<'left' | 'center' | 'right'>('left');
  let htmlClass = $state('data-table');
  let sqlTable = $state('users');
  let sqlDialect = $state<SqlDialect>('postgres');
  let sqlCreate = $state(true);

  const canReverse = $derived(mode !== 'html' && mode !== 'sql');

  const labels = $derived.by(() => {
    const names: Record<ConverterMode, { ext: string; label: string }> = {
      xml: { ext: 'xml', label: 'XML' },
      toml: { ext: 'toml', label: 'TOML' },
      query: { ext: 'txt', label: 'Query String' },
      env: { ext: 'env', label: '.env' },
      ndjson: { ext: 'ndjson', label: 'NDJSON' },
      base64: { ext: 'txt', label: 'Base64' },
      markdown: { ext: 'md', label: 'Markdown Table' },
      html: { ext: 'html', label: 'HTML Table' },
      sql: { ext: 'sql', label: 'SQL' },
    };
    const meta = names[mode];
    return {
      inputLabel: reverse ? `Input ${meta.label}` : 'Input JSON',
      outputLabel: reverse ? 'Output JSON' : `Output ${meta.label}`,
      filename: reverse ? 'converted.json' : `output.${meta.ext}`,
      targetName: meta.label,
    };
  });

  const result = $derived.by(() => {
    if (mode === 'xml') {
      return reverse
        ? xmlToJson(input, { attrPrefix: '@', ignoreAttributes: false })
        : jsonToXml(input, { rootName: xmlRoot, attrPrefix: '@', format: true });
    }
    if (mode === 'toml') return reverse ? tomlToJson(input) : jsonToToml(input);
    if (mode === 'query') {
      return reverse
        ? queryStringToJson(input, { autoType: true })
        : jsonToQueryString(input, {
            prefixQuestion: queryPrefix,
            arrayFormat: queryBrackets ? 'brackets' : 'repeat',
          });
    }
    if (mode === 'env') {
      return reverse
        ? envToJson(input, { autoType: true })
        : jsonToEnv(input, { uppercaseKeys: envUppercase, quoteAll: false });
    }
    if (mode === 'ndjson') return reverse ? ndjsonToJson(input) : jsonToNdjson(input);
    if (mode === 'base64') {
      return reverse
        ? base64ToJson(input)
        : jsonToBase64(input, { urlSafe: base64UrlSafe, minifyFirst: base64Minify });
    }
    if (mode === 'markdown') {
      return reverse
        ? markdownTableToJson(input)
        : jsonToMarkdownTable(input, { align: mdAlign });
    }
    if (mode === 'html') return jsonToHtmlTable(input, { className: htmlClass });
    return jsonToSql(input, { tableName: sqlTable, dialect: sqlDialect, includeCreate: sqlCreate });
  });

  function setReverse(next: boolean) {
    if (!canReverse || reverse === next) return;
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
  inputLabel={labels.inputLabel}
  outputLabel={labels.outputLabel}
  inputLang={reverse ? 'text' : 'json'}
  outputLang={reverse ? 'json' : 'text'}
  downloadFilename={labels.filename}
  sampleInput={SAMPLES[mode]}
  errorMessage={result.error ?? ''}
  canSwap={canReverse}
  onSwap={handleSwap}
  getHandoffPayload={() => (reverse ? result.output : input)}
>
  {#snippet controls()}
    {#if canReverse}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button
          type="button"
          onclick={() => setReverse(false)}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {!reverse
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          JSON → {labels.targetName}
        </button>
        <button
          type="button"
          onclick={() => setReverse(true)}
          class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {reverse
            ? 'bg-accent-soft text-accent-text border border-accent-border'
            : 'text-ink-secondary border border-transparent'}"
        >
          {labels.targetName} → JSON
        </button>
      </div>
    {/if}

    {#if mode === 'xml' && !reverse}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Root</span>
        <input bind:value={xmlRoot} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {:else if mode === 'query' && !reverse}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={queryPrefix} class="accent-blue-600" />
        <span>Prefix ?</span>
      </label>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={queryBrackets} class="accent-blue-600" />
        <span>Array []</span>
      </label>
    {:else if mode === 'env' && !reverse}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={envUppercase} class="accent-blue-600" />
        <span>UPPERCASE keys</span>
      </label>
    {:else if mode === 'base64' && !reverse}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={base64UrlSafe} class="accent-blue-600" />
        <span>URL-Safe</span>
      </label>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={base64Minify} class="accent-blue-600" />
        <span>Minify first</span>
      </label>
    {:else if mode === 'markdown' && !reverse}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        {#each (['left', 'center', 'right'] as const) as a}
          <button
            type="button"
            onclick={() => (mdAlign = a)}
            class="h-7 rounded px-2 font-mono text-[11px] capitalize cursor-pointer {mdAlign === a
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            {a}
          </button>
        {/each}
      </div>
    {:else if mode === 'html'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Class</span>
        <input bind:value={htmlClass} type="text" class="w-24 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
    {:else if mode === 'sql'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 px-2 h-8 gap-1.5">
        <span class="font-mono text-[10px] uppercase text-ink-muted">Table</span>
        <input bind:value={sqlTable} type="text" class="w-20 bg-transparent font-mono text-xs text-ink-primary focus:outline-none" />
      </div>
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        {#each (['postgres', 'mysql', 'sqlite'] as const) as d}
          <button
            type="button"
            onclick={() => (sqlDialect = d)}
            class="h-7 rounded px-2 font-mono text-[11px] capitalize cursor-pointer {sqlDialect === d
              ? 'bg-accent-soft text-accent-text border border-accent-border'
              : 'text-ink-secondary border border-transparent'}"
          >
            {d}
          </button>
        {/each}
      </div>
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={sqlCreate} class="accent-blue-600" />
        <span>CREATE TABLE</span>
      </label>
    {/if}
  {/snippet}
</DualPaneWorkbench>
