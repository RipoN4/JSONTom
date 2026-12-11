import type { ToolGuideContent } from '@/components/EditorialGuide.astro';

export interface Phase3PageMeta {
  seoTitle: string;
  seoDescription: string;
  guide: ToolGuideContent;
}

export const PHASE3_GUIDES: Record<string, Phase3PageMeta> = {
  'json-stringify': {
    seoTitle: 'JSON Stringify & Parse — Convert Text to JSON String Online',
    seoDescription: 'Convert multiline text into a valid JSON string literal or parse stringified JSON back into readable text locally in your browser.',
    guide: {
      summary: 'Turn raw multiline text, prompts, or HTML snippets into a properly escaped JSON string literal with JSON.stringify—or parse a quoted JSON string back into plain text in one click.',
      whenToUse: [
        'Preparing multiline LLM prompts or Markdown content for a JSON API request body.',
        'Unwrapping stringified JSON values copied from browser localStorage or database text columns.',
      ],
      edgeCases: [
        { title: 'Newlines & Quotes', detail: 'Line breaks convert cleanly to \\n and internal double quotes escape to \\" so the resulting string is valid RFC 8259 JSON.' },
      ],
      faqs: [
        { question: 'How is Stringify different from Escape?', answer: 'Stringify wraps the raw text in outer JSON double quotes and escapes all control characters according to JSON.stringify rules.' },
      ],
    },
  },
  'json-sorter': {
    seoTitle: 'JSON Key Sorter — Sort Object Keys A–Z, Z–A & Pin Priority Keys',
    seoDescription: 'Recursively sort JSON object keys alphabetically or pin priority keys like id, name, and type to the top locally in your browser.',
    guide: {
      summary: 'Recursively sort JSON object keys in ascending (A–Z) or descending (Z–A) natural order, with an optional Pin First list so high-signal fields like id, name, and type always stay at the top of every object.',
      whenToUse: [
        'Normalizing i18n translation files (en.json, de.json) before committing so git diffs stay clean.',
        'Ordering API response snapshots so id and name remain easy to scan at the top of each record.',
      ],
      edgeCases: [
        { title: 'Array Element Order Is Preserved', detail: 'Only object keys are sorted; elements inside JSON arrays keep their original index order.' },
      ],
      cliEquivalent: [{ label: 'jq', command: "jq -S '.' input.json > sorted.json" }],
      faqs: [
        { question: 'Does natural sorting handle numbered keys?', answer: 'Yes. Keys like item2 and item10 sort naturally (item2 before item10) instead of raw ASCII order.' },
      ],
    },
  },
  'json5-to-json': {
    seoTitle: 'JSON5 & JSONC to Strict JSON Converter — Strip Comments & Trailing Commas',
    seoDescription: 'Convert JSON5 and JSONC files (tsconfig.json, VS Code settings, wrangler.jsonc) into strict RFC 8259 JSON by stripping comments and trailing commas.',
    guide: {
      summary: 'Strip // and /* */ comments, trailing commas, single-quoted strings, and unquoted keys from JSON5 or JSONC files (like tsconfig.json, wrangler.jsonc, and VS Code settings.json) into strict, spec-compliant JSON.',
      whenToUse: [
        'Feeding tsconfig.json or wrangler.jsonc into strict CLI parsers like jq that reject comments.',
        'Cleaning up hand-written JSON5 configuration files before passing them to production APIs.',
      ],
      edgeCases: [
        { title: 'Comments Inside Strings Are Safe', detail: 'URLs like "https://example.com" inside string values are preserved and never mistaken for // comments.' },
      ],
      faqs: [
        { question: 'What is the difference between JSONC and JSON5?', answer: 'JSONC (JSON with Comments) adds // and /* */ comments plus trailing commas. JSON5 goes further with unquoted keys and single-quoted strings. This tool handles both.' },
      ],
    },
  },
  'json-graph': {
    seoTitle: 'JSON Visual Graph — Interactive Node-Link Diagram & SVG Export',
    seoDescription: 'Visualize nested JSON structures as a clean node-link diagram with zoom controls and 1-click SVG export locally in your browser.',
    guide: {
      summary: 'Render nested JSON objects and arrays as a clean left-to-right node-link diagram. Color-coded borders distinguish objects, arrays, and primitive leaves, and you can export the diagram as a crisp vector SVG for docs or architecture slides.',
      whenToUse: [
        'Explaining complex API response hierarchies in engineering RFCs or onboarding docs.',
        'Spotting deeply nested branches visually without tracing indentation lines by hand.',
      ],
      edgeCases: [
        { title: 'Large Payloads', detail: 'To keep browser rendering smooth, the graph caps at 140 nodes. For multi-megabyte files, use Large JSON Viewer or Tree Viewer.' },
      ],
      faqs: [
        { question: 'Can I download the JSON graph?', answer: 'Yes. Click Export SVG in the top toolbar to download a crisp, scalable vector diagram.' },
      ],
    },
  },
  'json-table-viewer': {
    seoTitle: 'JSON Table Viewer — Sortable & Searchable JSON Data Grid',
    seoDescription: 'View any JSON array as an interactive, sortable, searchable spreadsheet table directly in your browser.',
    guide: {
      summary: 'Inspect arrays of JSON objects as a clean, sortable, searchable data grid. Click any column header to sort numerically or alphabetically, filter rows live, and pipe the dataset straight to CSV or Excel.',
      whenToUse: [
        'Quickly scanning paginated REST API responses or database exports in tabular form.',
        'Sorting records by latency, price, or timestamp without importing into a spreadsheet first.',
      ],
      edgeCases: [
        { title: 'Heterogeneous Rows', detail: 'If different objects in the array have different keys, all unique keys are collected into the table header automatically.' },
      ],
      faqs: [
        { question: 'Does it support nested objects inside rows?', answer: 'Yes. Nested objects or arrays inside cells are rendered as compact JSON strings so nothing is hidden.' },
      ],
    },
  },
  'json-analyzer': {
    seoTitle: 'JSON Size & Structure Analyzer — Payload Weight, Depth & Gzip Breakdown',
    seoDescription: 'Analyze JSON payload size by key, nesting depth, node counts, estimated gzip size, and repeated strings locally in your browser.',
    guide: {
      summary: 'Diagnose bloated API responses before they slow down your frontend. JSON Size Analyzer breaks down byte weight by top-level key, counts total keys and nodes, measures max nesting depth, estimates gzip size, and highlights repeated strings.',
      whenToUse: [
        'Auditing heavy REST or GraphQL payloads to find which field accounts for 80% of the response bytes.',
        'Checking nesting depth limits before ingesting JSON into strict parsers or search indices.',
      ],
      edgeCases: [
        { title: 'Repeated Strings & Compression', detail: 'Repeated long strings inflate raw JSON size heavily but compress well under Brotli/Gzip—or can be normalized into lookup tables.' },
      ],
      faqs: [
        { question: 'How is the Gzip estimate calculated?', answer: 'It provides a fast client-side estimate based on typical JSON compression ratios over minified bytes.' },
      ],
    },
  },
  'large-json-viewer': {
    seoTitle: 'Large JSON Viewer — Paginated Explorer for Multi-MB JSON Files',
    seoDescription: 'Open and inspect large local JSON files (10MB–50MB+) smoothly using chunked pagination and instant record search.',
    guide: {
      summary: 'Inspect huge JSON exports without crashing your browser tab. Large JSON Viewer paginates top-level array items or object keys 50 records at a time, with instant text filtering and a dedicated right-hand node inspector.',
      whenToUse: [
        'Opening 20MB+ database dumps, analytics exports, or GeoJSON collections that freeze standard editors.',
        'Searching for a specific record inside a giant JSON array and copying just that single object.',
      ],
      edgeCases: [
        { title: 'Zero Server Upload', detail: 'Files are read straight from disk via the browser FileReader API and never leave your machine.' },
      ],
      faqs: [
        { question: 'Why does this stay fast on large files?', answer: 'Instead of mounting tens of thousands of DOM nodes at once, it renders only 50 records per page plus the single node you select.' },
      ],
    },
  },
  'json-path-finder': {
    seoTitle: 'JSON Path Finder — Click Any Node for JSONPath, JS, Python & jq Paths',
    seoDescription: 'Click any key or value in a JSON document to copy its exact JSONPath, JavaScript accessor, Python dict path, or jq selector.',
    guide: {
      summary: 'Stop manually counting nested array indices. Click any key or value in the interactive tree to generate and copy four ready-to-paste accessors simultaneously: JSONPath ($.a[0].b), JavaScript (data.a[0].b), Python (data[\'a\'][0][\'b\']), and jq (.a[0].b).',
      whenToUse: [
        'Writing jq pipelines, Python data-extraction scripts, or JSONPath assertions in API tests.',
        'Navigating deeply nested webhook payloads from Stripe, GitHub, or Shopify.',
      ],
      edgeCases: [
        { title: 'Special Key Names', detail: 'Keys containing spaces or hyphens automatically switch to bracket notation so the copied path stays valid.' },
      ],
      faqs: [
        { question: 'Which path formats are generated?', answer: 'Every click updates four copyable cards: JSONPath ($), JavaScript, Python dictionary indexing, and jq.' },
      ],
    },
  },
  'jsonpath-tester': {
    seoTitle: 'JSONPath Evaluator & Tester — Live Browser Playground',
    seoDescription: 'Test JSONPath expressions ($, .., *, slices, and filter predicates) live against any JSON payload locally in your browser.',
    guide: {
      summary: 'Write and test JSONPath expressions live with instant result previews and clickable presets. Supports root ($), dot and bracket notation, wildcards (*), recursive descent (..), array slices ([0:2]), and filter expressions ([?(@.price < 100)]).',
      whenToUse: [
        'Building JSONPath extractors for Postman tests, AWS Step Functions, Kubernetes kubectl, or n8n workflows.',
        'Extracting a single list of IDs or emails from a deeply nested API response.',
      ],
      edgeCases: [
        { title: 'Filter Comparisons', detail: 'String comparisons in filters use single or double quotes: $.items[?(@.status == "active")].' },
      ],
      faqs: [
        { question: 'What does .. mean in JSONPath?', answer: 'Recursive descent (..key) searches every nested level of the document for matching property names.' },
      ],
    },
  },
  'jmespath-tester': {
    seoTitle: 'JMESPath Playground — Test AWS CLI & Azure CLI JSON Queries',
    seoDescription: 'Evaluate JMESPath query expressions live against JSON payloads. Ideal for AWS CLI --query and Azure CLI --query filters.',
    guide: {
      summary: 'Test JMESPath expressions live before running them in AWS CLI (--query) or Azure CLI (--query). Supports property projections, array wildcards ([*]), and filter expressions ([?field==value]).',
      whenToUse: [
        'Crafting aws ec2 describe-instances --query or az vm list --query filters against saved JSON output.',
        'Projecting clean subsets of nested cloud resource metadata.',
      ],
      edgeCases: [
        { title: 'Single vs Multiple Matches', detail: 'Wildcard projections ([*]) always return an array, while direct index access ([0]) returns the single element.' },
      ],
      faqs: [
        { question: 'Why use JMESPath instead of JSONPath?', answer: 'JMESPath is the native query language built into AWS CLI, boto3, and Azure CLI.' },
      ],
    },
  },
  'jq-playground': {
    seoTitle: 'jq Playground — Run jq Filters & Pipelines in Your Browser',
    seoDescription: 'Test jq-style JSON filter pipelines (., .[], |, keys, length, map, select, sort_by, unique, reverse) directly in your browser.',
    guide: {
      summary: 'Prototype jq filter pipelines interactively in your browser without installing a binary. Supports piping (|), property extraction, .[], keys, length, type, reverse, unique, flatten, map(), select(), and sort_by().',
      whenToUse: [
        'Testing jq one-liners before embedding them into shell scripts or GitHub Actions workflows.',
        'Filtering, sorting, and reshaping JSON arrays quickly with Unix-style pipes.',
      ],
      edgeCases: [
        { title: 'Chaining Pipes', detail: 'Combine multiple operations with |, for example: .products | map(select(.inStock == true)) | sort_by(.price).' },
      ],
      cliEquivalent: [{ label: 'jq CLI', command: "jq '.products | map(select(.inStock == true))' data.json" }],
      faqs: [
        { question: 'Does this run locally without a server?', answer: 'Yes. The jq pipeline evaluator executes 100% client-side in your browser.' },
      ],
    },
  },
  'json-flatten': {
    seoTitle: 'JSON Flatten & Unflatten — Dot-Notation Key Converter for i18n',
    seoDescription: 'Flatten nested JSON objects into dot-notation key-value maps and unflatten dot-notation back into nested JSON online.',
    guide: {
      summary: 'Flatten deeply nested JSON objects into single-level dot-notation key maps (or any custom separator like / or _) and unflatten them back into nested objects. Built for i18n locale files, feature flags, and spreadsheet prep.',
      whenToUse: [
        'Preparing nested React/Vue/Astro i18n translation files for translation platforms that require flat key-value JSON.',
        'Reconstructing nested config objects from flat key-value stores.',
      ],
      edgeCases: [
        { title: 'Numeric Segments Become Arrays on Unflatten', detail: 'Keys like items.0.name automatically reconstruct into an items array when unflattening.' },
      ],
      faqs: [
        { question: 'Can I change the delimiter from a dot?', answer: 'Yes. Type any delimiter (such as _, /, or :) into the Sep field in the toolbar.' },
      ],
    },
  },
  'json-merge': {
    seoTitle: 'JSON Deep Merge — Combine Two JSON Objects With Array Strategies',
    seoDescription: 'Deep-merge two JSON documents online with configurable array conflict strategies (deduplicate, concatenate, or override).',
    guide: {
      summary: 'Deeply combine a base JSON document with an override JSON document recursively. Choose how conflicting arrays are handled: deduplicate unique items, concatenate both arrays, or let the override array replace the base.',
      whenToUse: [
        'Combining base and environment-specific config files (config.base.json + config.prod.json).',
        'Merging partial i18n locale updates into a master translation file.',
      ],
      edgeCases: [
        { title: 'Nested Objects Always Deep-Merge', detail: 'When both sides contain an object at the same key, nested properties are merged recursively rather than wiping sibling keys.' },
      ],
      cliEquivalent: [{ label: 'jq', command: 'jq -s \'.[0] * .[1]\' base.json override.json' }],
      faqs: [
        { question: 'How does Unique array merging work?', answer: 'It appends items from the Override array that are not already present in the Base array (comparing deep JSON equality).' },
      ],
    },
  },
  'json-patch': {
    seoTitle: 'JSON Patch (RFC 6902) Generator & Applier — Create & Test Patch Ops',
    seoDescription: 'Generate RFC 6902 JSON Patch arrays (add, remove, replace) from two JSON documents, or apply a JSON Patch to a target document online.',
    guide: {
      summary: 'Generate spec-compliant RFC 6902 JSON Patch operation arrays (add, remove, replace) by comparing two JSON documents, or switch to Apply Patch mode to preview the exact result of applying a patch to a document.',
      whenToUse: [
        'Building HTTP PATCH payloads for REST APIs that implement application/json-patch+json.',
        'Auditing minimal state deltas for event sourcing, CRDTs, or Kubernetes strategic patches.',
      ],
      edgeCases: [
        { title: 'JSON Pointer Escaping (RFC 6901)', detail: 'Keys containing / or ~ are escaped as ~1 and ~0 per RFC 6901 so patch paths remain unambiguous.' },
      ],
      faqs: [
        { question: 'What is RFC 6902?', answer: 'RFC 6902 is the standard JSON Patch format defining atomic operations (add, remove, replace) using JSON Pointer paths.' },
      ],
    },
  },
  'json-redactor': {
    seoTitle: 'JSON PII Redactor & Filter — Mask Secrets, Emails & Strip Nulls',
    seoDescription: 'Mask sensitive JSON fields (passwords, tokens, API keys, emails, phones) and strip null or empty values before sharing logs.',
    guide: {
      summary: 'Sanitize production JSON payloads before pasting them into bug reports, Slack threads, or AI prompts. Automatically redacts common PII and secret keys (password, token, apiKey, secret, email, phone, ssn), supports custom key lists, and strips null or empty fields.',
      whenToUse: [
        'Cleaning sensitive API logs or user profiles before attaching them to a GitHub issue or support ticket.',
        'Stripping noisy null and empty-string fields from verbose ORM responses.',
      ],
      edgeCases: [
        { title: '100% Local Processing', detail: 'Redaction happens entirely inside your browser tab—raw secrets are never sent over the network.' },
      ],
      faqs: [
        { question: 'Can I redact custom field names?', answer: 'Yes. Enter a comma-separated list of custom key names in the Extra Keys box (e.g. dob, ip, license).' },
      ],
    },
  },
  'json-case-converter': {
    seoTitle: 'JSON Key Case Converter — camelCase, snake_case, PascalCase & kebab-case',
    seoDescription: 'Recursively convert all JSON object keys between camelCase, snake_case, PascalCase, kebab-case, and SCREAMING_SNAKE_CASE online.',
    guide: {
      summary: 'Convert every object key recursively across nested objects and arrays between camelCase, snake_case, PascalCase, kebab-case, and UPPER_SNAKE_CASE while keeping all values untouched.',
      whenToUse: [
        'Converting snake_case Python/Ruby/PostgreSQL API payloads into camelCase for TypeScript frontends.',
        'Normalizing inconsistent third-party webhook keys before saving to a database.',
      ],
      edgeCases: [
        { title: 'Values Remain Untouched', detail: 'Only object property names are transformed; string values, numbers, booleans, and arrays stay exactly as-is.' },
      ],
      faqs: [
        { question: 'Does it convert keys inside nested arrays of objects?', answer: 'Yes. The converter walks every nested object and array recursively to any depth.' },
      ],
    },
  },
  'json-schema-generator': {
    seoTitle: 'JSON Schema Generator — Infer Draft 2020-12 & Draft-07 Schemas',
    seoDescription: 'Generate JSON Schema (Draft 2020-12 or Draft-07) from sample JSON with automatic email, uuid, uri, date-time, and ipv4 format detection.',
    guide: {
      summary: 'Infer clean Draft 2020-12 or Draft-07 JSON Schemas directly from sample JSON payloads. Automatically detects string formats including email, uuid, uri, date-time, date, and ipv4, plus required property lists.',
      whenToUse: [
        'Bootstrapping OpenAPI / Swagger request schemas from real API responses.',
        'Creating JSON Schemas for OpenAI Structured Outputs, VS Code config autocomplete, or Ajv validation.',
      ],
      edgeCases: [
        { title: 'Integer vs Number', detail: 'Whole numbers infer as "type": "integer" while decimals infer as "type": "number".' },
      ],
      faqs: [
        { question: 'Which JSON Schema draft should I pick?', answer: 'Draft 2020-12 is the latest standard used by modern validators and OpenAPI 3.1; choose Draft-07 for legacy Ajv or VS Code tooling.' },
      ],
    },
  },
  'json-schema-validator': {
    seoTitle: 'JSON Schema Validator — Validate JSON Against Any JSON Schema',
    seoDescription: 'Validate JSON payloads against JSON Schema rules (type, required, enum, format, min/max, pattern, additionalProperties) locally.',
    guide: {
      summary: 'Validate any JSON document against a JSON Schema live in your browser. Checks types, required keys, enum constraints, string minLength/maxLength/pattern/format, numeric bounds, array item schemas, and additionalProperties with exact JSONPath error reports.',
      whenToUse: [
        'Testing sample API payloads against your OpenAPI or JSON Schema contract before shipping.',
        'Debugging why a config file failed CI schema validation.',
      ],
      edgeCases: [
        { title: 'Path-Level Diagnostics', detail: 'Every violation reports its exact JSONPath (e.g. $.user.email) alongside the violated constraint.' },
      ],
      faqs: [
        { question: 'Can I generate a schema first and validate against it?', answer: 'Yes—use JSON Schema Generator to infer a schema from your sample, then test edge-case payloads here.' },
      ],
    },
  },
  'json-mock-generator': {
    seoTitle: 'JSON Mock Data Generator — Generate Realistic Fake JSON Datasets',
    seoDescription: 'Generate realistic mock JSON arrays (UUIDs, names, emails, roles, countries, prices, ISO dates) locally in your browser.',
    guide: {
      summary: 'Build realistic mock JSON datasets in seconds without writing faker scripts. Define custom field names and types (ID, UUID, Full Name, Email, Role, Country, Price, Boolean, ISO Date), pick up to 200 rows, and export directly to JSON, CSV, SQL, or Excel.',
      whenToUse: [
        'Populating frontend tables, charts, and pagination UIs before backend endpoints exist.',
        'Creating realistic seed fixtures for unit tests, Storybook stories, or local SQLite/Postgres databases.',
      ],
      edgeCases: [
        { title: 'Instant Cross-Tool Export', detail: 'Click JSON to SQL or JSON ↔ CSV in the Continue bar to turn your generated mock JSON straight into SQL INSERTs or spreadsheets.' },
      ],
      faqs: [
        { question: 'Are the generated UUIDs RFC 4122 v4 compliant?', answer: 'Yes, they use the browser native crypto.randomUUID() API.' },
      ],
    },
  },
  'jwt-decoder': {
    seoTitle: 'JWT Decoder & Inspector — Decode JSON Web Tokens 100% Locally',
    seoDescription: 'Decode JWT Header and Payload into formatted JSON with automatic exp/iat timestamp inspection. Zero network requests.',
    guide: {
      summary: 'Decode JSON Web Tokens (JWTs) into formatted Header and Payload JSON right inside your browser. Automatically checks exp (expiration) timestamps so you know immediately whether a token is still valid or expired, and lets you pipe the payload into any other JSON TOM tool.',
      whenToUse: [
        'Debugging OAuth2 / OIDC access tokens, Cognito ID tokens, Auth0 sessions, or Supabase JWTs.',
        'Verifying custom roles, scopes, and expiration timestamps during API auth troubleshooting.',
      ],
      edgeCases: [
        { title: 'Decoding Does Not Verify Signatures', detail: 'JWT headers and payloads are Base64URL-encoded (not encrypted). Signature verification requires your server secret or JWKS public key and should never be done with private keys in a browser.' },
      ],
      faqs: [
        { question: 'Is it safe to paste my JWT here?', answer: 'Yes—JSON TOM decodes tokens strictly in browser memory with zero network calls. Still, avoid sharing active production tokens publicly.' },
      ],
    },
  },
  'json-canonicalizer': {
    seoTitle: 'JSON Canonicalizer (RFC 8785 JCS) & SHA-256 / SHA-512 Hasher',
    seoDescription: 'Produce deterministic RFC 8785 canonical JSON (JCS) and compute SHA-256, SHA-384, and SHA-512 digests using Web Crypto API.',
    guide: {
      summary: 'Convert any JSON document into deterministic RFC 8785 JSON Canonicalization Scheme (JCS) form—sorted keys, zero extraneous whitespace, canonical literals—and compute SHA-256, SHA-384, and SHA-512 cryptographic digests locally via the Web Crypto API.',
      whenToUse: [
        'Hashing JSON payloads for deterministic cache keys, content-addressable storage, or idempotency keys.',
        'Preparing canonical JSON bodies for webhook HMAC or Ed25519 cryptographic signatures.',
      ],
      edgeCases: [
        { title: 'Identical Data Always Yields the Same Hash', detail: 'Two JSON documents with different indentation or key ordering produce the exact same JCS string and SHA-256 hash.' },
      ],
      faqs: [
        { question: 'What is RFC 8785 (JCS)?', answer: 'RFC 8785 defines a deterministic serialization of JSON so cryptographic signatures and hashes match across different languages and runtimes.' },
      ],
    },
  },
  'json-ld-tester': {
    seoTitle: 'JSON-LD & Schema.org Tester — Validate SEO Structured Data',
    seoDescription: 'Validate, format, and build Schema.org JSON-LD structured data blocks (Article, FAQPage, Product) with 1-click <script> copy.',
    guide: {
      summary: 'Validate and format Schema.org JSON-LD structured data blocks before deploying to production. Checks strict JSON syntax, verifies @context and @type declarations, includes starter templates for Article, FAQPage, and Product, and copies a ready-to-paste <script type="application/ld+json"> tag.',
      whenToUse: [
        'Auditing structured data markup for Google Rich Results (Articles, FAQs, Products, SoftwareApplication).',
        'Fixing subtle syntax errors in hand-edited JSON-LD script tags.',
      ],
      edgeCases: [
        { title: 'Supports @graph Arrays', detail: 'Multi-entity JSON-LD blocks using @graph are inspected and all detected @type entities are listed.' },
      ],
      faqs: [
        { question: 'Where should the copied <script> tag go?', answer: 'Place the <script type="application/ld+json"> block inside your page <head> or <body> HTML.' },
      ],
    },
  },
  'json-to-curl': {
    seoTitle: 'JSON to cURL, Fetch & Python Requests Builder — API Snippet Tool',
    seoDescription: 'Turn any JSON payload into ready-to-paste curl, JavaScript fetch(), or Python requests snippets with custom URL, method, and Bearer auth.',
    guide: {
      summary: 'Wrap any JSON payload into ready-to-run HTTP request code for cURL, JavaScript fetch(), or Python requests. Set the target endpoint URL, HTTP method (POST, PUT, PATCH), and optional Bearer token, then copy a properly escaped snippet in one click.',
      whenToUse: [
        'Sharing reproducible API requests with teammates in Slack, Linear, or GitHub issues.',
        'Converting a tested JSON body into a quick shell curl command or Python script.',
      ],
      edgeCases: [
        { title: 'Shell-Safe Single-Quote Escaping', detail: 'In cURL mode, single quotes inside your JSON payload are escaped cleanly (\'\\\'\') so the command runs cleanly in bash and zsh.' },
      ],
      faqs: [
        { question: 'Does it send any HTTP requests?', answer: 'No. It only generates the code snippet locally in your browser so you can run it from your terminal or app.' },
      ],
    },
  },
};
