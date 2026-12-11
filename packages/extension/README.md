# JSON TOM Browser Extension (Chrome, Edge, Brave & Firefox)

Manifest V3 browser extension for **JSONTom.com**:
- **Auto-Formats Raw JSON Pages**: Automatically renders any `application/json` endpoint in a crisp Linear Dark Studio viewer with Formatted / Raw / Minified toggles, syntax highlighting, Copy, and 1-click handoff to `jsontom.com`.
- **Right-Click Context Menu**: Highlight JSON on any webpage → right-click → *JSON TOM* → Format, Auto-Fix, Tree Viewer, TypeScript, CSV, or YAML.
- **Quick-Launch Popup**: Format/minify snippets instantly in the toolbar popup or pipe them straight into any tool on `https://jsontom.com`.

## Load Locally (Chrome / Edge / Brave)
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this `packages/extension` folder.

## Package for Chrome Web Store / Edge Add-ons / Firefox AMO
Zip the contents of `packages/extension/` (so `manifest.json` is at the root of the `.zip`) and upload to:
- Chrome Web Store Developer Dashboard
- Microsoft Edge Partner Center
- Firefox Add-on Developer Hub (AMO)
