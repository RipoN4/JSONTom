import type { ToolGuideContent } from '@/components/EditorialGuide.astro';

export interface Phase5Meta {
  seoTitle: string;
  seoDescription: string;
  guide: ToolGuideContent;
}

export const PHASE5_GUIDES: Record<string, Phase5Meta> = {
  'json-deduplicate': {
    seoTitle: 'JSON Array Deduplicator — Remove Duplicate Objects by Key or Value',
    seoDescription: 'Remove duplicate items from a JSON array by deep equality or any key (id, email), keeping the first or last occurrence locally.',
    guide: {
      summary: 'Remove duplicate records from any JSON array using deep object comparison (ignoring key order) or by deduplicating on a specific field such as email, id, or nested user.id. Choose Keep First or Keep Last and toggle case-insensitive matching.',
      whenToUse: [
        'Cleaning merged CRM exports or webhook replays that contain duplicate user emails.',
        'Deduplicating combined API pages where overlapping cursor windows returned the same record twice.',
      ],
      edgeCases: [
        { title: 'Leave Key Blank for Deep Equality', detail: 'When Key is empty, objects with identical data are deduplicated even if their property order differs.' },
      ],
      faqs: [
        { question: 'Does it support nested keys like user.email?', answer: 'Yes. Enter dot notation such as user.email in the Key field.' },
      ],
    },
  },
  'json-group-by': {
    seoTitle: 'JSON Group By & Pivot Aggregator — Count, Sum, Avg, Min & Max',
    seoDescription: 'Group JSON arrays by any key and compute count, sum, average, min, and max aggregations locally in your browser.',
    guide: {
      summary: 'Group any JSON array of objects by a chosen key (like region, status, or category) and optionally aggregate any numeric field (like mrr, latencyMs, or price) to calculate count, sum, avg, min, and max.',
      whenToUse: [
        'Summarizing API billing records by region or subscription plan without spinning up a database.',
        'Building quick grouped JSON fixtures for dashboard charts.',
      ],
      edgeCases: [
        { title: 'Summary Only Mode', detail: 'Enable Summary only to output clean group metrics (count/sum/avg/min/max) without duplicating the raw items array.' },
      ],
      faqs: [
        { question: 'Can I group without numeric aggregation?', answer: 'Yes. Clear the Aggregate box to produce a clean map of groupKey → array of matching objects.' },
      ],
    },
  },
  'json-splitter': {
    seoTitle: 'JSON Array Splitter & Chunker — Split Large JSON Into Batches',
    seoDescription: 'Split large JSON arrays into fixed-size chunks or N equal batches for API bulk upload limits locally in your browser.',
    guide: {
      summary: 'Split a large JSON array into smaller batch files either by fixed items per chunk (e.g. 500 records per request for Elasticsearch, Algolia, or DynamoDB bulk limits) or into an exact number of equal chunks.',
      whenToUse: [
        'Breaking a 5,000-row JSON export into 100-row batches for a rate-limited REST bulk endpoint.',
        'Dividing test fixtures evenly across parallel CI workers.',
      ],
      edgeCases: [
        { title: 'Instant Chunk Preview & Download', detail: 'Click any Chunk tab to inspect, copy, or download that exact batch as chunk-N.json.' },
      ],
      faqs: [
        { question: 'Does splitting modify any record values?', answer: 'No—every record is preserved identically; only the outer array is sliced into sequential chunks.' },
      ],
    },
  },
  'json-sampler': {
    seoTitle: 'JSON Random Sampler — Extract Random Subset From JSON Arrays',
    seoDescription: 'Pick N random records or a percentage subset from a JSON array using unbiased Fisher-Yates shuffling locally in your browser.',
    guide: {
      summary: 'Pull an unbiased random sample (by exact count or percentage) from any JSON array using Fisher-Yates shuffling. Optionally preserve original array ordering and reshuffle in one click.',
      whenToUse: [
        'Creating a representative 50-row test fixture from a 10,000-row production export.',
        'Sampling evaluation prompts or labeled records for ML/LLM benchmarking.',
      ],
      edgeCases: [
        { title: 'No Duplicate Picks', detail: 'Sampling is performed without replacement, so no index is ever selected twice in the same sample.' },
      ],
      faqs: [
        { question: 'What does Keep order do?', answer: 'It selects items randomly, then sorts the picked indices back into their original order from the input array.' },
      ],
    },
  },
  'mongodb-json-converter': {
    seoTitle: 'MongoDB Extended JSON (EJSON) Cleaner & Converter',
    seoDescription: 'Convert MongoDB Extended JSON ($oid, $date, $numberLong, $numberDecimal) into clean standard JSON and back locally.',
    guide: {
      summary: 'Clean MongoDB Compass, mongoexport, and Atlas Extended JSON (wrapping values in $oid, $date, $numberLong, $numberInt, $numberDecimal, and $uuid) into clean, standard JSON—or convert standard JSON back into MongoDB EJSON.',
      whenToUse: [
        'Cleaning mongoexport dumps before importing them into PostgreSQL, TypeScript, or CSV.',
        'Removing verbose {"$oid": "..."} and {"$date": {"$numberLong": "..."}} wrappers from MongoDB API logs.',
      ],
      edgeCases: [
        { title: 'Both Canonical and Relaxed $date Formats', detail: 'Handles both ISO string $date values and legacy {"$date": {"$numberLong": "..."}} millisecond timestamps.' },
      ],
      faqs: [
        { question: 'Does it work on arrays of MongoDB documents?', answer: 'Yes. Paste a single document or an array of documents and all nested EJSON wrappers are unwrapped recursively.' },
      ],
    },
  },
  'json-to-properties': {
    seoTitle: 'JSON to Java .properties & .properties to JSON Converter',
    seoDescription: 'Convert JSON configs to Java Spring Boot .properties files and parse .properties files back into nested JSON online.',
    guide: {
      summary: 'Convert nested JSON configurations into Java / Spring Boot application.properties files (dot-separated key=value pairs) and parse .properties files (with # or ! comments) back into nested or flat JSON.',
      whenToUse: [
        'Migrating Spring Boot application.properties to JSON/YAML or inspecting Java resource bundles.',
        'Generating flat key=value localization bundles from nested JSON.',
      ],
      edgeCases: [
        { title: 'Nested vs Flat .properties Parsing', detail: 'Keep "Nest dot keys" enabled to turn server.port=8080 into {"server":{"port":8080}}, or uncheck it for flat keys.' },
      ],
      faqs: [
        { question: 'Are comments in .properties ignored when converting to JSON?', answer: 'Yes. Both # and ! comment lines are skipped cleanly.' },
      ],
    },
  },
  'json-to-ini': {
    seoTitle: 'JSON to INI & INI to JSON Converter — Config File Tool',
    seoDescription: 'Convert JSON objects to .ini configuration files with [section] headers and parse .ini files back into typed JSON locally.',
    guide: {
      summary: 'Bidirectional converter between JSON objects and .ini configuration files (php.ini, .gitconfig, desktop and server configs). Nested top-level objects map cleanly to [section] headers, and INI scalars auto-type back to numbers and booleans.',
      whenToUse: [
        'Converting legacy .ini service configs into JSON for cloud deployments.',
        'Generating readable [section] INI files from structured JSON settings.',
      ],
      edgeCases: [
        { title: 'Comments & Quotes', detail: 'Both ; and # INI comments are ignored on parse, and values containing special characters are safely quoted on export.' },
      ],
      faqs: [
        { question: 'How are top-level keys without a section handled?', answer: 'Primitive top-level keys appear before the first [section] header, while nested objects become named [section] blocks.' },
      ],
    },
  },
  'json-to-msgpack': {
    seoTitle: 'JSON to MessagePack & MessagePack Decoder — Hex & Base64',
    seoDescription: 'Encode JSON to binary MessagePack (Hex or Base64) and decode MessagePack payloads back into formatted JSON locally.',
    guide: {
      summary: 'Encode JSON payloads into compact binary MessagePack format (displayed as Hex bytes or Base64) with exact byte counts, or decode MessagePack Hex/Base64 strings from Redis, RPC services, or game protocols back into formatted JSON.',
      whenToUse: [
        'Debugging MessagePack-serialized payloads stored in Redis, NATS, or SignalR.',
        'Measuring exact binary byte size savings of MessagePack compared to JSON.',
      ],
      edgeCases: [
        { title: '100% Spec-Compliant Client Codec', detail: 'Supports fixint, uint8/16/32, int8/16/32, float32/64, fixstr/str8/16/32, fixarray/array16/32, and fixmap/map16/32.' },
      ],
      faqs: [
        { question: 'Can I paste hex with or without spaces or 0x prefixes?', answer: 'Yes. Spaces, newlines, and 0x prefixes are stripped automatically before decoding.' },
      ],
    },
  },
  'json-to-cbor': {
    seoTitle: 'JSON to CBOR & CBOR Decoder (RFC 8949) — WebAuthn & IoT Tool',
    seoDescription: 'Encode JSON to RFC 8949 CBOR (Hex/Base64) and decode CBOR payloads from WebAuthn Passkeys, COSE, and IoT devices into JSON.',
    guide: {
      summary: 'Encode JSON into compact RFC 8949 CBOR (Concise Binary Object Representation) in Hex or Base64, or decode CBOR payloads from WebAuthn / Passkey attestation objects, FIDO2, COSE tokens, and IoT telemetry into readable JSON.',
      whenToUse: [
        'Inspecting WebAuthn / Passkey authenticatorData and attestationObject CBOR payloads during auth debugging.',
        'Testing compact binary CBOR payloads for constrained IoT / CoAP devices.',
      ],
      edgeCases: [
        { title: 'Byte Strings in CBOR', detail: 'Binary byte-string fields (CBOR Major Type 2, common in WebAuthn keys) decode cleanly to readable hex strings inside the resulting JSON.' },
      ],
      faqs: [
        { question: 'What is the difference between CBOR and MessagePack?', answer: 'CBOR (RFC 8949) is an IETF standard used heavily in WebAuthn/Passkeys, COSE, and IoT, featuring semantic tags and deterministic encoding.' },
      ],
    },
  },
};
