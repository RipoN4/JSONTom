# jsontom (CLI)

Zero-dependency command-line companion to **[JSONTom.com](https://jsontom.com)** (70 browser-based JSON tools).

## Usage

```bash
# Format & sort keys from a file or stdin
npx jsontom format data.json --sort
cat data.json | npx jsontom minify

# Validate in CI/CD (exits 0 on valid, 1 on error)
npx jsontom validate config.json

# Generate TypeScript interfaces or CSV
npx jsontom to-ts response.json --root ApiResponse
npx jsontom to-csv users.json > users.csv

# Semantic diff (ignores key order & whitespace)
npx jsontom diff staging.json prod.json

# Redact emails, tokens, passwords & API keys before sharing logs
npx jsontom redact debug.json
```

For interactive Tree Viewer, Diff, GeoJSON Map, HAR Analyzer, JWT Decoder, and 60+ more tools, visit **[https://jsontom.com](https://jsontom.com)**.
