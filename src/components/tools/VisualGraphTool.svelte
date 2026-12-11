<script lang="ts">
  import { onMount } from 'svelte';
  import { ZoomIn, ZoomOut, Download, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { readWorkspacePayload } from '@/lib/workspace-sync';

  const SAMPLE = `{
  "app": "JSON TOM",
  "edge": {
    "provider": "Cloudflare",
    "regions": ["US", "EU", "APAC"]
  },
  "features": {
    "local": true,
    "tools": 50
  }
}`;

  interface GraphNode {
    id: string;
    label: string;
    sublabel: string;
    x: number;
    y: number;
    kind: 'object' | 'array' | 'primitive';
  }
  interface GraphEdge {
    from: { x: number; y: number };
    to: { x: number; y: number };
  }

  let input = $state('');
  let zoom = $state(1);

  onMount(() => {
    const synced = readWorkspacePayload('json-graph');
    input = synced?.content.trim() ? synced.content : SAMPLE;
  });

  const graph = $derived.by(() => {
    if (!input.trim()) return { nodes: [] as GraphNode[], edges: [] as GraphEdge[], width: 600, height: 400, error: '' };
    try {
      const parsed = JSON.parse(input);
      const nodes: GraphNode[] = [];
      const edges: GraphEdge[] = [];
      let rowCounter = 0;
      const colW = 210;
      const rowH = 54;
      const MAX_NODES = 140;

      const build = (val: unknown, label: string, depth: number, parent?: { x: number; y: number }) => {
        if (nodes.length >= MAX_NODES) return;
        const isArr = Array.isArray(val);
        const isObj = val !== null && typeof val === 'object' && !isArr;
        const kind = isArr ? 'array' : isObj ? 'object' : 'primitive';
        const sublabel = isArr
          ? `[${(val as unknown[]).length} items]`
          : isObj
            ? `{${Object.keys(val as object).length} keys}`
            : String(val).slice(0, 24);

        const x = 24 + depth * colW;
        const startRow = rowCounter;
        const nodeIdx = nodes.length;
        nodes.push({ id: `${depth}-${nodeIdx}`, label: label.slice(0, 20), sublabel, x, y: 24 + startRow * rowH, kind });

        if (isArr) {
          const arr = val as unknown[];
          if (arr.length === 0) rowCounter++;
          else arr.slice(0, 15).forEach((item, i) => build(item, `[${i}]`, depth + 1, { x: x + 165, y: 0 }));
        } else if (isObj) {
          const entries = Object.entries(val as Record<string, unknown>);
          if (entries.length === 0) rowCounter++;
          else entries.slice(0, 20).forEach(([k, v]) => build(v, k, depth + 1, { x: x + 165, y: 0 }));
        } else {
          rowCounter++;
        }

        const endRow = Math.max(startRow, rowCounter - 1);
        const centerY = 24 + ((startRow + endRow) / 2) * rowH;
        nodes[nodeIdx].y = centerY;

        if (parent) {
          edges.push({ from: { x: parent.x, y: parent.y }, to: { x, y: centerY + 18 } });
        }
      };

      // Two-pass edge fixup via direct parent node reference
      const nodes2: GraphNode[] = [];
      const edgeRefs: { fromIdx: number; toIdx: number }[] = [];
      rowCounter = 0;

      const walk = (val: unknown, label: string, depth: number, parentIdx: number | null) => {
        if (nodes2.length >= MAX_NODES) return;
        const isArr = Array.isArray(val);
        const isObj = val !== null && typeof val === 'object' && !isArr;
        const kind = isArr ? 'array' : isObj ? 'object' : 'primitive';
        const sublabel = isArr
          ? `Array(${(val as unknown[]).length})`
          : isObj
            ? `Object(${Object.keys(val as object).length})`
            : JSON.stringify(val).slice(0, 22);

        const idx = nodes2.length;
        const x = 24 + depth * colW;
        const startRow = rowCounter;
        nodes2.push({ id: `n-${idx}`, label: label.slice(0, 22), sublabel, x, y: 0, kind });
        if (parentIdx !== null) edgeRefs.push({ fromIdx: parentIdx, toIdx: idx });

        if (isArr) {
          const arr = val as unknown[];
          if (arr.length === 0) rowCounter++;
          else arr.slice(0, 15).forEach((item, i) => walk(item, `[${i}]`, depth + 1, idx));
        } else if (isObj) {
          const entries = Object.entries(val as Record<string, unknown>);
          if (entries.length === 0) rowCounter++;
          else entries.slice(0, 20).forEach(([k, v]) => walk(v, k, depth + 1, idx));
        } else {
          rowCounter++;
        }

        const endRow = Math.max(startRow, rowCounter - 1);
        nodes2[idx].y = 24 + ((startRow + endRow) / 2) * rowH;
      };

      walk(parsed, 'root', 0, null);
      const finalEdges = edgeRefs.map(({ fromIdx, toIdx }) => ({
        from: { x: nodes2[fromIdx].x + 168, y: nodes2[fromIdx].y + 19 },
        to: { x: nodes2[toIdx].x, y: nodes2[toIdx].y + 19 },
      }));

      const maxX = Math.max(600, ...nodes2.map((n) => n.x + 210));
      const maxY = Math.max(400, ...nodes2.map((n) => n.y + 70));
      return { nodes: nodes2, edges: finalEdges, width: maxX, height: maxY, error: '' };
    } catch (err) {
      return { nodes: [], edges: [], width: 600, height: 400, error: err instanceof Error ? err.message : 'Invalid JSON' };
    }
  });

  function downloadSvg() {
    const svgEl = document.getElementById('jsontom-graph-svg');
    if (!svgEl) return;
    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'json-graph.svg';
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex items-center gap-1.5">
      <button type="button" onclick={() => (zoom = Math.max(0.5, Number((zoom - 0.15).toFixed(2))))} class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-secondary hover:text-ink-primary cursor-pointer" aria-label="Zoom out"><ZoomOut class="h-3.5 w-3.5" /></button>
      <span class="w-12 text-center font-mono text-xs text-ink-secondary">{Math.round(zoom * 100)}%</span>
      <button type="button" onclick={() => (zoom = Math.min(2, Number((zoom + 0.15).toFixed(2))))} class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-surface-700 bg-surface-850 text-ink-secondary hover:text-ink-primary cursor-pointer" aria-label="Zoom in"><ZoomIn class="h-3.5 w-3.5" /></button>
    </div>

    <button type="button" onclick={downloadSvg} class="inline-flex h-8 items-center gap-1.5 rounded-md border border-accent-border bg-accent px-3 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer">
      <Download class="h-3.5 w-3.5" />
      <span>Export SVG</span>
    </button>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[360px_1fr] lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="JSON Graph Input" />
    </div>

    <div class="flex-1 min-h-0 overflow-auto bg-surface-950 p-4 border-t lg:border-t-0 border-surface-700">
      {#if graph.error}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{graph.error}</div>
      {:else}
        <svg
          id="jsontom-graph-svg"
          width={graph.width * zoom}
          height={graph.height * zoom}
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          xmlns="http://www.w3.org/2000/svg"
          class="block"
        >
          {#each graph.edges as edge}
            {@const mx = (edge.from.x + edge.to.x) / 2}
            <path
              d={`M ${edge.from.x} ${edge.from.y} C ${mx} ${edge.from.y}, ${mx} ${edge.to.y}, ${edge.to.x} ${edge.to.y}`}
              fill="none"
              stroke="var(--surface-700)"
              stroke-width="1.5"
            />
          {/each}

          {#each graph.nodes as node (node.id)}
            <g transform={`translate(${node.x}, ${node.y})`}>
              <rect
                width="168"
                height="38"
                rx="6"
                fill="var(--surface-900)"
                stroke={node.kind === 'object' ? '#3b82f6' : node.kind === 'array' ? '#10b981' : 'var(--surface-700)'}
                stroke-width="1.2"
              />
              <text x="10" y="15" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--text-primary)">
                {node.label}
              </text>
              <text x="10" y="30" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--text-secondary)">
                {node.sublabel}
              </text>
            </g>
          {/each}
        </svg>
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="json-graph" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>{graph.nodes.length} nodes rendered</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
