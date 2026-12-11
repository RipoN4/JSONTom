<script lang="ts">
  import DualPaneWorkbench from '@/components/DualPaneWorkbench.svelte';
  import {
    cleanMongoEjson,
    jsonToMongoEjson,
    jsonToProperties,
    propertiesToJson,
    jsonToIni,
    iniToJson,
    jsonToMsgPack,
    msgPackToJson,
    jsonToCbor,
    cborToJson,
  } from '@/lib/engines/phase5-data-binary';

  export type SerMode = 'mongodb' | 'properties' | 'ini' | 'msgpack' | 'cbor';

  let { mode, slug }: { mode: SerMode; slug: string } = $props();

  const SAMPLES: Record<SerMode, string> = {
    mongodb: `{\n  "_id": { "$oid": "661a9f2c8b4e2a001f4c9012" },\n  "email": "tom@jsontom.com",\n  "credits": { "$numberLong": "2500" },\n  "balance": { "$numberDecimal": "49.95" },\n  "createdAt": { "$date": "2026-04-01T12:00:00.000Z" }\n}`,
    properties: `{\n  "server": { "port": 8080, "compression": { "enabled": true } },\n  "spring": { "application": { "name": "jsontom-api" } }\n}`,
    ini: `{\n  "server": { "host": "0.0.0.0", "port": 8787, "tls": true },\n  "cache": { "driver": "edge", "ttl": 300 }\n}`,
    msgpack: `{\n  "event": "telemetry.ping",\n  "ok": true,\n  "latencyMs": 14,\n  "tags": ["edge", "cf"]\n}`,
    cbor: `{\n  "rp": { "id": "jsontom.com", "name": "JSON TOM" },\n  "alg": -7,\n  "residentKey": true\n}`,
  };

  let input = $state('');
  let reverse = $state(false);
  let nestDots = $state(true);
  let binEncoding = $state<'hex' | 'base64'>('hex');

  const meta = $derived.by(() => {
    const map: Record<SerMode, { fwd: string; rev: string; ext: string }> = {
      mongodb: { fwd: 'EJSON → Clean JSON', rev: 'JSON → Mongo EJSON', ext: 'json' },
      properties: { fwd: 'JSON → .properties', rev: '.properties → JSON', ext: 'properties' },
      ini: { fwd: 'JSON → INI', rev: 'INI → JSON', ext: 'ini' },
      msgpack: { fwd: 'JSON → MessagePack', rev: 'MessagePack → JSON', ext: 'txt' },
      cbor: { fwd: 'JSON → CBOR', rev: 'CBOR → JSON', ext: 'txt' },
    };
    return map[mode];
  });

  const result = $derived.by(() => {
    if (mode === 'mongodb') {
      const r = reverse ? jsonToMongoEjson(input) : cleanMongoEjson(input);
      return { output: r.output, error: r.error ?? '', badge: '' };
    }
    if (mode === 'properties') {
      const r = reverse ? propertiesToJson(input, nestDots) : jsonToProperties(input);
      return { output: r.output, error: r.error ?? '', badge: '' };
    }
    if (mode === 'ini') {
      const r = reverse ? iniToJson(input) : jsonToIni(input);
      return { output: r.output, error: r.error ?? '', badge: '' };
    }
    if (mode === 'msgpack') {
      if (reverse) {
        const r = msgPackToJson(input, binEncoding);
        return { output: r.output, error: r.error ?? '', badge: 'Decoded MessagePack' };
      }
      const r = jsonToMsgPack(input, binEncoding);
      return { output: r.output, error: r.error ?? '', badge: r.byteSize ? `${r.byteSize} bytes (${binEncoding.toUpperCase()})` : '' };
    }
    if (reverse) {
      const r = cborToJson(input, binEncoding);
      return { output: r.output, error: r.error ?? '', badge: 'Decoded CBOR' };
    }
    const r = jsonToCbor(input, binEncoding);
    return { output: r.output, error: r.error ?? '', badge: r.byteSize ? `${r.byteSize} bytes (${binEncoding.toUpperCase()})` : '' };
  });

  function setReverse(next: boolean) {
    if (reverse === next) return;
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
  inputLabel={reverse ? meta.rev.split(' → ')[0] : meta.fwd.split(' → ')[0]}
  outputLabel={reverse ? meta.rev.split(' → ')[1] : meta.fwd.split(' → ')[1]}
  inputLang={mode === 'mongodb' || !reverse ? 'json' : 'text'}
  outputLang={mode === 'mongodb' || reverse ? 'json' : 'text'}
  downloadFilename={reverse ? 'converted.json' : `output.${meta.ext}`}
  sampleInput={SAMPLES[mode]}
  errorMessage={result.error}
  statusBadge={result.badge}
  statusTone="ok"
  canSwap={true}
  onSwap={handleSwap}
  getHandoffPayload={() => (mode === 'mongodb' || reverse ? result.output || input : input)}
>
  {#snippet controls()}
    <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
      <button type="button" onclick={() => setReverse(false)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {!reverse ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">{meta.fwd}</button>
      <button type="button" onclick={() => setReverse(true)} class="h-7 rounded px-2.5 font-mono text-[11px] cursor-pointer {reverse ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">{meta.rev}</button>
    </div>

    {#if mode === 'properties' && reverse}
      <label class="inline-flex items-center gap-1.5 rounded-md border border-surface-700 bg-surface-850 px-2.5 h-8 text-xs text-ink-secondary cursor-pointer">
        <input type="checkbox" bind:checked={nestDots} class="accent-blue-600" />
        <span>Nest dot keys</span>
      </label>
    {:else if mode === 'msgpack' || mode === 'cbor'}
      <div class="inline-flex items-center rounded-md border border-surface-700 bg-surface-850 p-0.5 text-xs">
        <button type="button" onclick={() => (binEncoding = 'hex')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {binEncoding === 'hex' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Hex</button>
        <button type="button" onclick={() => (binEncoding = 'base64')} class="h-7 rounded px-2 font-mono text-[11px] cursor-pointer {binEncoding === 'base64' ? 'bg-accent-soft text-accent-text border border-accent-border' : 'text-ink-secondary border border-transparent'}">Base64</button>
      </div>
    {/if}
  {/snippet}
</DualPaneWorkbench>
