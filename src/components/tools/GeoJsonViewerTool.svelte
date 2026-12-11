<script lang="ts">
  import { onMount } from 'svelte';
  import { Download, CheckCircle2, AlertTriangle, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { analyzeGeoJson } from '@/lib/engines/phase6-inspectors';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Bay Area Zone" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [-122.52, 37.70],
          [-122.35, 37.70],
          [-122.35, 37.82],
          [-122.52, 37.82],
          [-122.52, 37.70]
        ]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Transit Corridor" },
      "geometry": {
        "type": "LineString",
        "coordinates": [[-122.49, 37.73], [-122.42, 37.77], [-122.38, 37.80]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "HQ" },
      "geometry": { "type": "Point", "coordinates": [-122.4194, 37.7749] }
    }
  ]
}`;

  let input = $state('');

  onMount(() => {
    const synced = readWorkspacePayload('geojson-viewer');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const analysis = $derived(analyzeGeoJson(input));

  // Project lon/lat into a 600x400 SVG canvas with 36px padding
  const projection = $derived.by(() => {
    const bbox = analysis.report?.bbox;
    if (!bbox) return null;
    const [minLon, minLat, maxLon, maxLat] = bbox;
    const spanLon = Math.max(0.0001, maxLon - minLon);
    const spanLat = Math.max(0.0001, maxLat - minLat);
    const W = 600;
    const H = 380;
    const pad = 40;
    const scale = Math.min((W - pad * 2) / spanLon, (H - pad * 2) / spanLat);
    const ox = (W - spanLon * scale) / 2;
    const oy = (H - spanLat * scale) / 2;

    const project = ([lon, lat]: [number, number]): [number, number] => [
      ox + (lon - minLon) * scale,
      H - (oy + (lat - minLat) * scale),
    ];

    return { W, H, project };
  });

  function downloadSvg() {
    const el = document.getElementById('jsontom-geojson-svg');
    if (!el) return;
    const blob = new Blob([el.outerHTML], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'geojson-map.svg';
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-2 font-mono text-xs">
      {#if analysis.report}
        <span class="rounded px-2 py-0.5 {analysis.report.issues.some((i) => i.severity === 'error') ? 'pill-err' : 'pill-ok'}">
          {analysis.report.type}
        </span>
        <span class="text-ink-muted">{analysis.report.featureCount} features · {analysis.report.vertexCount} vertices</span>
      {/if}
    </div>
    <button type="button" onclick={downloadSvg} disabled={!projection} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer">
      <Download class="h-3.5 w-3.5" />
      <span>Export SVG</span>
    </button>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-2 lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="GeoJSON Editor" />
    </div>

    <div class="flex flex-col min-h-0 overflow-auto bg-surface-950 p-4 space-y-4 border-t lg:border-t-0 border-surface-700">
      {#if analysis.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{analysis.error}</div>
      {:else if analysis.report}
        {@const r = analysis.report}
        {#if projection}
          <div class="rounded-lg border border-surface-700 bg-surface-900 overflow-hidden">
            <svg id="jsontom-geojson-svg" viewBox={`0 0 ${projection.W} ${projection.H}`} class="w-full h-auto block" xmlns="http://www.w3.org/2000/svg">
              <!-- Subtle coordinate grid -->
              {#each [1, 2, 3, 4] as step}
                <line x1={(projection.W / 5) * step} y1="0" x2={(projection.W / 5) * step} y2={projection.H} stroke="var(--surface-700)" stroke-opacity="0.4" stroke-dasharray="3 3" />
                <line x1="0" y1={(projection.H / 5) * step} x2={projection.W} y2={(projection.H / 5) * step} stroke="var(--surface-700)" stroke-opacity="0.4" stroke-dasharray="3 3" />
              {/each}

              {#each r.shapes as shape}
                {#if shape.kind === 'polygon'}
                  {@const pts = shape.coords.map(projection.project).map((p) => p.join(',')).join(' ')}
                  <polygon points={pts} fill="#3b82f6" fill-opacity="0.2" stroke="#60a5fa" stroke-width="2" />
                {:else if shape.kind === 'line'}
                  {@const pts = shape.coords.map(projection.project).map((p) => p.join(',')).join(' ')}
                  <polyline points={pts} fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                {:else if shape.kind === 'point'}
                  {@const [cx, cy] = projection.project(shape.coords[0])}
                  <circle {cx} {cy} r="5.5" fill="#f59e0b" stroke="#0a0b0f" stroke-width="1.5" />
                  <text x={cx + 9} y={cy + 4} fill="var(--text-primary)" font-family="JetBrains Mono, monospace" font-size="11">{shape.label}</text>
                {/if}
              {/each}
            </svg>
          </div>
        {/if}

        {#if r.bbox}
          <div class="rounded-lg border border-surface-700 bg-surface-900 p-3 font-mono text-xs">
            <div class="text-[10px] uppercase text-ink-muted mb-1">Bounding Box (RFC 7946 bbox)</div>
            <div class="text-ink-primary select-all">[{r.bbox.map((n) => Number(n.toFixed(5))).join(', ')}]</div>
          </div>
        {/if}

        {#if r.issues.length === 0}
          <div class="flex items-center gap-2 rounded-md px-3 py-2 text-xs pill-ok">
            <CheckCircle2 class="h-4 w-4 shrink-0" />
            <span>Valid RFC 7946 GeoJSON geometry</span>
          </div>
        {:else}
          <div class="space-y-1.5">
            {#each r.issues as issue}
              <div class="flex items-start gap-2 rounded-md px-3 py-2 text-xs {issue.severity === 'error' ? 'pill-err' : 'pill-warn'}">
                <AlertTriangle class="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{issue.message}</span>
              </div>
            {/each}
          </div>
        {/if}
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="geojson-viewer" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>RFC 7946 GeoJSON Validator & Bounding Box Inspector</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
