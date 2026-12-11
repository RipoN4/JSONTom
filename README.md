# JSON TOM — 70 Fast Browser Tools for Everything JSON

**[https://jsontom.com](https://jsontom.com)** is an open-source, 100% client-side JSON workbench built with **Astro 5**, **Svelte 5**, **Tailwind CSS v4**, and **CodeMirror 6**, deployed on **Cloudflare Workers Static Assets**.

Every tool runs locally in your browser with zero server uploads, FOUC-proof device-synced Dark/Light studio theming, offline PWA support, zero-server shareable `#z=` links, and live cross-tool payload handoff.

---

## Ecosystem Packages

| Package | Location | Purpose |
| :--- | :--- | :--- |
| **Web App (70 Tools + 4 Cheatsheets)** | `src/` | Static Astro 5 + Svelte 5 workbench on Cloudflare Workers |
| **Browser Extension (Chrome / Edge / Firefox)** | `packages/extension/` | Manifest V3 raw JSON auto-formatter, right-click menu & quick popup |
| **npm CLI (`npx jsontom`)** | `packages/cli/` | Zero-dependency terminal companion (`format`, `minify`, `validate`, `to-ts`, `to-csv`, `redact`, `diff`) |
| **VS Code / Open VSX Extension** | `packages/vscode/` | Format/sort, minify, flatten, TypeScript codegen, PII redaction & web handoff |

---

## 70 Built-In JSON Micro-Tools

- **Format, Validate & Repair (8)**: Formatter, Minifier, Validator (RFC 8259 + duplicate keys), Auto-Fixer (LLM/JS/Python repair), Escape/Unescape, Stringify/Parse, Key Sorter (with priority pinning), JSON5/JSONC to JSON.
- **Visualize, Inspect & Diff (10)**: Tree Viewer, Semantic Diff, Visual Graph (SVG), Table Viewer, Size Analyzer, Large File Viewer, Path Finder, GeoJSON Viewer (SVG Map + BBox), HAR File Analyzer, OpenAPI / Swagger Inspector.
- **Query, Filter & Transform (12)**: JSONPath Tester, JMESPath Playground, `jq` Playground, Flatten/Unflatten, Deep Merge, JSON Patch (RFC 6902), PII Redactor, Key Case Converter, Array Deduplicator, Group By & Pivot, Array Splitter, Random Sampler.
- **Bidirectional Data Converters (17)**: YAML, CSV/TSV, XML, TOML, Query String, `.env`, NDJSON/JSONL, Base64/Base64URL, Markdown Table, HTML Table, SQL (Postgres/MySQL/SQLite), Excel (`.xlsx`), MongoDB Extended JSON, Java `.properties`, INI Config, MessagePack, CBOR (RFC 8949).
- **Code & Type Generators (12)**: TypeScript, Zod/Valibot/Yup, Go, Rust (Serde), Python (Pydantic/Dataclass), Java/Kotlin/C#, GraphQL SDL, Protobuf (`.proto`), Dart/Flutter, Swift (`Codable`), PHP (Array & 8.2 DTO), C++ (`nlohmann/json`).
- **AI & LLM JSON Tools (3)**: LLM JSON Extractor, JSON Token Counter & Cost Estimator, LLM Structured Output Schema (OpenAI / Gemini / Claude).
- **Schema, Mock & Dev Utils (8)**: JSON Schema Generator, JSON Schema Validator, Mock Data Generator, JWT Decoder, RFC 8785 Canonicalizer & SHA Hasher, JSON-LD Tester, cURL/Fetch/Python Builder, AWS IAM Policy Validator.

---

## Local Development & Deployment

```bash
pnpm install
pnpm dev          # Start local dev server
pnpm check        # Astro + Svelte + TypeScript strict check
pnpm build        # Build all 76 static pages + sitemap-index.xml into dist/
pnpm cf:deploy    # Deploy to Cloudflare Workers Static Assets
```

## License

MIT — see [LICENSE](./LICENSE).
