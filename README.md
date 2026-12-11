<p align="center">
  <a href="https://jsontom.com">
    <img src="./public/og-image.png" alt="JSON TOM - 70 Fast Browser Tools for Everything JSON" width="100%" />
  </a>
</p>

# JSON TOM

**Free, open-source, 100% client-side JSON workbench.**  
Live at **[https://jsontom.com](https://jsontom.com)**

JSON TOM brings together **70 specialized JSON tools**, **native browser extensions**, a **VS Code / Open VSX extension**, and a **zero-dependency CLI** (`npx jsontom`). Every parser, formatter, diff engine, and code generator runs locally on your machine. Nothing you paste or upload ever leaves your device.

---

## Why JSON TOM?

Most online JSON formatters are slow, overloaded with ads, or send your payloads to a remote backend. When you are debugging a production API response, a JWT, an AWS IAM policy, or a Chrome DevTools `.har` file, you should not have to worry about where that data goes.

JSON TOM is built to be fast, private, and connected:

- **100% local execution** - every tool runs inside your browser, editor, or terminal with zero server uploads and zero tracking.
- **Cross-Tool Live Sync** - repair broken JSON in the Fixer, inspect it in the Tree Viewer, and export to TypeScript or CSV without copy-pasting between tabs.
- **Drag & drop file support** - drop `.json`, `.jsonl`, `.har`, `.geojson`, `.csv`, `.yaml`, or `.xlsx` files right on the homepage or inside any tool.
- **Zero-server shareable links** - compress payloads into URL hash fragments (`#z=...`) that browsers never send to any server.
- **Offline PWA** - works without an internet connection after the first visit, with device-synced Dark and Light themes.

---

## Install Across Your Workflow

| Platform | Install / Link | What You Get |
| :--- | :--- | :--- |
| **Web App (70 Tools)** | [jsontom.com](https://jsontom.com) | Full browser workbench, 4 cheatsheets, offline PWA |
| **Chrome / Brave / Arc** | [Chrome Web Store](https://chromewebstore.google.com/detail/ffmmdihhgbbnhamgndoegagfhlbknnfp) | Auto-formatted raw JSON pages, collapsible tree, 8-in-1 popup, local right-click actions |
| **Mozilla Firefox** | [Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/jsontom/) | Native Manifest V3 add-on with zero data collection |
| **Microsoft Edge** | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/search/JSON%20TOM) | Local raw JSON studio and toolbar workbench for Edge |
| **VS Code** | [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=RipoN.jsontom-vscode) | 12 local in-editor JSON commands (`code --install-extension RipoN.jsontom-vscode`) |
| **Cursor / Antigravity / Windsurf / VSCodium** | [Open VSX Registry](https://open-vsx.org/extension/RipoN/jsontom-vscode) | Same 12 local commands for all Open VSX-compatible editors |
| **Terminal CLI** | [npm (`jsontom`)](https://www.npmjs.com/package/jsontom) | Zero-dependency Node.js 18+ CLI (`npx jsontom`) |

### Quick Terminal Usage

```bash
# Format and sort keys from an API response
curl -s https://api.github.com/repos/RipoN4/JSONTom | npx jsontom format --sort

# Generate TypeScript interfaces from a JSON file
npx jsontom to-ts response.json > types.ts

# Mask secrets, tokens, and emails before sharing logs
npx jsontom redact prod-log.json
```

### Quick Editor Install

```bash
code --install-extension RipoN.jsontom-vscode
```

---

## All 70 Built-In Web Tools

- **Format, Validate & Repair (8):** Formatter, Minifier, Validator (RFC 8259 + duplicate keys), Broken JSON Auto-Fixer, Escape / Unescape, Stringify / Parse, Key Sorter (with priority pinning), JSON5 / JSONC to JSON.
- **Visualize, Inspect & Diff (10):** Interactive Tree Viewer, Semantic Diff, Visual Graph (SVG), Table Viewer, Size Analyzer, Large JSON Viewer, Path Finder, GeoJSON Viewer (SVG Map + BBox), HAR Network Analyzer, OpenAPI / Swagger Inspector.
- **Query, Filter & Transform (12):** JSONPath Tester, JMESPath Playground, `jq` Playground, Flatten / Unflatten, Deep Merge, JSON Patch (RFC 6902), PII & Secret Redactor, Key Case Converter, Array Deduplicator, Group By & Pivot, Array Splitter, Random Sampler.
- **Bidirectional Data Converters (17):** YAML, CSV / TSV, XML, TOML, Query String, `.env`, NDJSON / JSONL, Base64 / Base64URL, Markdown Table, HTML Table, SQL (`CREATE TABLE` + `INSERT`), Excel (`.xlsx`), MongoDB Extended JSON, Java `.properties`, INI Config, MessagePack, CBOR (RFC 8949).
- **Code & Type Generators (12):** TypeScript, Zod / Valibot / Yup, Go, Rust (Serde), Python (Pydantic / Dataclass), Java / Kotlin / C#, GraphQL SDL, Protobuf (`.proto`), Dart / Flutter, Swift (`Codable`), PHP (Array & 8.2 DTO), C++ (`nlohmann/json`).
- **AI & LLM JSON Tools (3):** LLM JSON Extractor, JSON Token Counter & Cost Estimator, LLM Structured Output Schema (OpenAI / Gemini / Claude).
- **Schema, Mock & Dev Utils (8):** JSON Schema Generator, JSON Schema Validator, Mock Data Generator, JWT Decoder, RFC 8785 Canonicalizer & SHA Hasher, JSON-LD Tester, cURL / Fetch / Python Builder, AWS IAM Policy Validator.

Plus 4 evergreen developer cheatsheets at `/cheatsheet/jsonpath`, `/cheatsheet/jq`, `/cheatsheet/json-errors`, and `/cheatsheet/json-vs-yaml-vs-toml`.

---

## Repository Structure

```text
.
├── src/                  # Astro 5 + Svelte 5 + Tailwind CSS v4 + CodeMirror 6 web app
├── public/               # Static icons, PWA manifest, service worker, llms.txt, IndexNow key
├── packages/
│   ├── extension/        # Chrome, Edge, and Firefox Manifest V3 browser extension
│   ├── vscode/           # VS Code & Open VSX extension (12 local commands)
│   └── cli/              # Zero-dependency npm CLI (`npx jsontom`)
├── scripts/              # Build and IndexNow submission helpers
└── store-assets/         # Store screenshots, promo tiles, and master brand vector icon
```

---

## Local Development

Requires **Node.js 20+** and **pnpm**.

```bash
pnpm install       # Install dependencies
pnpm dev           # Start local Astro dev server
pnpm check         # Run Astro + Svelte + TypeScript diagnostics
pnpm build         # Build all 82 static pages + sitemap into dist/
pnpm preview       # Preview the production build locally
pnpm indexnow      # Submit all URLs in dist/sitemap-0.xml to IndexNow
```

---

## Privacy & License

JSON TOM does not use analytics, cookies, user accounts, or external APIs to process your data. See [jsontom.com/privacy](https://jsontom.com/privacy) for details.

Licensed under the **MIT License** - see [LICENSE](./LICENSE).
