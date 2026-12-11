<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { analyzeOpenApiSpec, type OpenApiEndpoint } from '@/lib/engines/phase6-inspectors';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "openapi": "3.1.0",
  "info": { "title": "JSON TOM Edge API", "version": "1.2.0", "description": "Sample OpenAPI 3.1 JSON specification." },
  "servers": [{ "url": "https://api.jsontom.com/v1" }],
  "paths": {
    "/users": {
      "get": {
        "summary": "List users",
        "tags": ["Users"],
        "parameters": [{ "name": "limit", "in": "query", "required": false }],
        "responses": { "200": { "description": "Paginated list of users" } }
      },
      "post": {
        "summary": "Create user",
        "tags": ["Users"],
        "responses": { "201": { "description": "User created" }, "400": { "description": "Validation error" } }
      }
    },
    "/users/{id}": {
      "delete": {
        "summary": "Delete user by ID",
        "tags": ["Users"],
        "parameters": [{ "name": "id", "in": "path", "required": true }],
        "responses": { "204": { "description": "Deleted" } }
      }
    }
  },
  "components": { "schemas": { "User": { "type": "object" }, "Error": { "type": "object" } } }
}`;

  let input = $state('');
  let search = $state('');
  let selected = $state<OpenApiEndpoint | null>(null);

  onMount(() => {
    const synced = readWorkspacePayload('openapi-json-viewer');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const analysis = $derived(analyzeOpenApiSpec(input));
  const endpoints = $derived.by(() => {
    const list = analysis.report?.endpoints ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((e) => e.path.toLowerCase().includes(q) || e.method.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q));
  });

  const methodPill = (m: string) => {
    if (m === 'GET') return 'pill-ok';
    if (m === 'POST') return 'pill-info';
    if (m === 'DELETE') return 'pill-err';
    return 'pill-warn';
  };
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex items-center gap-2">
      <div class="relative flex items-center">
        <Search class="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-muted" />
        <input bind:value={search} type="text" placeholder="Filter endpoints..." class="h-8 w-52 rounded-md border border-surface-700 bg-surface-850 pl-8 pr-2.5 text-xs text-ink-primary focus:border-accent-border focus:outline-none" />
      </div>
      {#if analysis.report}
        <span class="font-mono text-xs text-ink-secondary">
          {analysis.report.title} <span class="text-ink-muted">v{analysis.report.version} (OAS {analysis.report.specVersion})</span>
        </span>
      {/if}
    </div>
    {#if analysis.report}
      <span class="font-mono text-xs text-ink-muted">{analysis.report.endpoints.length} endpoints · {analysis.report.schemaNames.length} schemas</span>
    {/if}
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-2 lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="OpenAPI JSON Spec" />
    </div>

    <div class="flex-1 min-h-0 overflow-auto bg-surface-950 p-4 space-y-4 border-t lg:border-t-0 border-surface-700">
      {#if analysis.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{analysis.error}</div>
      {:else if analysis.report}
        {#if analysis.report.servers.length > 0}
          <div class="rounded-md border border-surface-700 bg-surface-900 px-3 py-2 font-mono text-xs text-ink-secondary">
            Base URL: <span class="text-ink-primary">{analysis.report.servers[0]}</span>
          </div>
        {/if}

        <div class="space-y-2">
          {#each endpoints as ep (ep.id)}
            <div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
              <button
                type="button"
                onclick={() => (selected = selected?.id === ep.id ? null : ep)}
                class="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-surface-800/60 cursor-pointer"
              >
                <div class="flex items-center gap-2.5 min-w-0 font-mono text-xs">
                  <span class={`rounded px-2 py-0.5 text-[10px] font-semibold ${methodPill(ep.method)}`}>{ep.method}</span>
                  <span class="truncate font-semibold text-ink-primary">{ep.path}</span>
                </div>
                <span class="truncate text-xs text-ink-secondary">{ep.summary}</span>
              </button>

              {#if selected?.id === ep.id}
                <div class="border-t border-surface-700 bg-surface-850 p-3 space-y-2.5 font-mono text-xs">
                  {#if ep.parameters.length > 0}
                    <div>
                      <div class="text-[10px] uppercase text-ink-muted mb-1">Parameters</div>
                      <div class="flex flex-wrap gap-1.5">
                        {#each ep.parameters as p}
                          <span class="rounded border border-surface-700 bg-surface-900 px-2 py-0.5 text-[11px]">{p.name} ({p.in}){p.required ? '*' : ''}</span>
                        {/each}
                      </div>
                    </div>
                  {/if}
                  {#if ep.responses.length > 0}
                    <div>
                      <div class="text-[10px] uppercase text-ink-muted mb-1">Responses</div>
                      {#each ep.responses as res}
                        <div class="text-[11px] text-ink-secondary"><span class="text-ink-primary font-semibold">{res.code}</span> — {res.description}</div>
                      {/each}
                    </div>
                  {/if}
                </div>
              {/if}
            </div>
          {/each}
        </div>

        {#if analysis.report.schemaNames.length > 0}
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3 space-y-2">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Components / Schemas</div>
            <div class="flex flex-wrap gap-1.5 font-mono text-xs">
              {#each analysis.report.schemaNames as s}
                <span class="rounded border border-surface-700 bg-surface-850 px-2 py-0.5 text-ink-primary">{s}</span>
              {/each}
            </div>
          </div>
        {/if}
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="openapi-json-viewer" getPayload={() => selected?.rawOperation || input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>OpenAPI 3.x & Swagger 2.0 Local Spec Explorer</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
