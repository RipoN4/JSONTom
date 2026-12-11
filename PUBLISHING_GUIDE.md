# JSON TOM — Complete Publishing Guide & Marketplace Kit

Step-by-step guide to publish **JSONTom.com** across GitHub, Cloudflare Workers, Chrome Web Store, Microsoft Edge Add-ons, Firefox AMO, VS Code Marketplace, Open VSX, and npm.

---

## Ready-to-Upload Files

| Asset | File Path | Used For |
| :--- | :--- | :--- |
| **Browser Extension (Chrome & Edge)** | `jsontom-extension-chrome-edge-v1.0.0.zip` | Chrome Web Store, Microsoft Edge Add-ons |
| **Browser Extension (Firefox AMO)** | `jsontom-extension-firefox-v1.0.0.zip` | Firefox Add-ons (AMO) |
| **VS Code Extension Package** | `packages/vscode/jsontom-vscode-1.0.0.vsix` | VS Code Marketplace, Open VSX Registry |
| **Screenshots (1–4, `1280×800`)** | `store-assets/screenshot-1-json-studio.png` … `screenshot-4-converters-context.png` | Chrome, Edge & Firefox |
| **Small Promo Tile (`440×280`)** | `store-assets/promo-small-440x280.png` | Chrome Web Store & Edge Add-ons |
| **Marquee Promo (`1400×560`)** | `store-assets/promo-marquee-1400x560.png` | Chrome Web Store & Edge Add-ons |
| **Store Icon (`128×128`)** | `store-assets/icon-128x128.png` | Chrome Web Store & Firefox AMO |
| **Edge Store Logo (`300×300`)** | `store-assets/logo-300x300.png` | Microsoft Edge Add-ons |
| **Master Brand SVG / PNG** | `store-assets/brand-icons/jsontom-icon.svg` & `jsontom-icon-1024.png` | Press, GitHub, Social, Future Builds |

---

## Copy-Paste Store Listing Metadata (Chrome, Edge & Firefox)

- **Name:** `JSON TOM — Local JSON Formatter & Tree Viewer`
- **Short Summary (≤ 132 chars):**
  `Format, explore in collapsible tree view, search, auto-fix, decode JWTs & convert JSON to TypeScript/CSV locally in your browser.`
- **Category:** `Developer Tools` *(Firefox AMO: `Web Development`)*
- **Homepage URL:** `https://jsontom.com`
- **Support / Source URL:** `https://github.com/RipoN4/JSONTom`
- **Privacy Policy URL:** `https://jsontom.com/privacy`
- **Full Description:**
```text
JSON TOM turns your browser into a fast, 100% local JSON workbench — no accounts, no tracking, and zero data ever leaves your device.

AUTO-DETECTED RAW JSON PAGE STUDIO
Whenever you open a raw JSON API response or .json file, JSON TOM automatically renders a clean dark-studio toolbar right inside the tab:
• Formatted View — Syntax-highlighted, indented JSON
• Interactive Collapsible Tree — Expand/collapse nested objects & click any node to copy its exact JSONPath
• Instant Converters — Switch between TypeScript Interfaces, RFC-4180 CSV, Minified, and Raw views
• Sort Keys A–Z & Live Search — Highlight matches and jump to keys instantly
• One-click Copy & Download

8-IN-1 TOOLBAR POPUP WORKBENCH
Click the JSON TOM icon on any tab to paste and run local tools immediately:
• Format & Prettify
• Minify (with byte/percentage savings)
• Auto-Fix Broken JSON (strips comments, trailing commas, single quotes, unquoted keys)
• Sort Keys A–Z
• JSON to TypeScript Interfaces
• JSON to CSV
• Escape / Unescape JSON Strings
• Decode JWT Header & Payload

LOCAL RIGHT-CLICK CONTEXT MENU
Highlight any JSON snippet or JWT on any webpage, right-click, and instantly:
• Format & Copy
• Minify & Copy
• Auto-Fix & Copy
• Convert to TypeScript & Copy
• Decode JWT & Copy

100% PRIVATE & OPEN SOURCE
Every single operation runs locally inside your browser. No analytics, no telemetry, no remote servers.
Open source on GitHub: https://github.com/RipoN4/JSONTom
Web workbench (70+ tools): https://jsontom.com
```

---

## 1. Chrome Web Store
1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) → **+ New Item** → Upload `jsontom-extension-v1.0.0.zip`.
2. **Store Listing**: Paste description, Category **Developer Tools**, Language **English**, upload `store-assets/icon-128x128.png`, the 4 `1280×800` screenshots, `promo-small-440x280.png`, and `promo-marquee-1400x560.png`.
3. **Privacy Practices**:
   - **Single purpose:** `Formats, validates, inspects, and converts JSON and JWT data locally inside the browser via raw JSON page rendering, a toolbar popup, and right-click context actions.`
   - **`activeTab`:** `Used only when the user clicks a right-click context menu action to copy the locally formatted JSON result to the clipboard and show a brief confirmation toast on the active tab.`
   - **`contextMenus`:** `Adds right-click menu options so users can format, minify, auto-fix, convert to TypeScript, or decode selected JSON/JWT text locally.`
   - **`scripting`:** `Injects a tiny clipboard-copy and toast-notification helper into the active tab only when the user explicitly triggers a right-click JSON action.`
   - **Host permissions (`<all_urls>`):** `Required to detect raw JSON API responses (application/json or plain-text JSON documents) on any domain or localhost endpoint so the extension can render the local formatter and collapsible tree viewer. The script exits immediately on normal HTML pages without modifying them.`
   - **Remote code:** `No, I am not using remote code.`
   - **Data usage:** Leave all collection boxes unchecked, certify, and set Privacy Policy URL to `https://jsontom.com/privacy`.
4. Click **Submit for Review** (usually 1–3 business days).

---

## 2. Microsoft Edge Add-ons *(Free)*
1. Go to [Microsoft Partner Center — Edge Add-ons](https://partner.microsoft.com/en-us/dashboard/microsoftedge/overview) → **Create new extension**.
2. Upload `jsontom-extension-v1.0.0.zip`.
3. **Properties:** Category **Developer Tools**, Privacy Policy `https://jsontom.com/privacy`, Website `https://jsontom.com`.
4. **Store Listings (English US):** Paste description, upload `store-assets/logo-300x300.png`, the 4 `1280×800` screenshots, and `promo-small-440x280.png`.
5. **Notes for Certification:**
   `100% offline/local extension. To test: (1) Open any raw JSON URL such as https://api.github.com to see the auto-formatted view, collapsible tree, TypeScript/CSV tabs, and search bar; (2) Click the toolbar icon for the 8-in-1 local JSON popup; (3) Select JSON text on any page, right-click → JSON TOM to format and copy locally.`
6. Click **Publish** (usually 2–5 days).

---

## 3. Firefox Add-ons (AMO) *(Free)*
1. Go to [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/) → **Submit a New Add-on** → **On this site**.
2. Upload `jsontom-extension-v1.0.0.zip`.
3. **Do you need to submit source code?** Select **No** (all extension files are plain, unminified JavaScript).
4. Paste Summary & Full Description, Category **Web Development**, License **MIT**, Homepage `https://jsontom.com`, Support `https://github.com/RipoN4/JSONTom`, Privacy Policy `https://jsontom.com/privacy`, upload `store-assets/icon-128x128.png` and the 4 `1280×800` screenshots → **Submit Version**.

---

## 4. Visual Studio Code Marketplace *(Free, No PAT Needed)*
1. Go to [marketplace.visualstudio.com/manage/publishers/ripon](https://marketplace.visualstudio.com/manage/publishers/ripon).
2. Click **+ New extension → Visual Studio Code**.
3. Drag-and-drop `packages/vscode/jsontom-vscode-1.0.0.vsix`. Done! *(Live in ~5–10 minutes.)*

To rebuild after future edits:
```powershell
cd packages/vscode
npx @vscode/vsce package --no-dependencies
```

---

## 5. Open VSX Registry *(Cursor, Windsurf, Antigravity, VSCodium — Free)*
1. Ensure your namespace claim (`RipoN`) is approved and the **Eclipse Open VSX Publisher Agreement** is accepted on your profile.
2. **One-time initial `1.0.0` release** (required once before Trusted Publishing activates):
   - Create a temporary token at [open-vsx.org/user-settings/tokens](https://open-vsx.org/user-settings/tokens) and run:
     ```powershell
     cd packages/vscode
     npx ovsx publish jsontom-vscode-1.0.0.vsix -p <YOUR_OVSX_TOKEN>
     ```
   - Delete the temporary token right after `1.0.0` is live.
3. **All future releases (Zero Tokens via Trusted Publishing):**
   - Push this repo to `https://github.com/RipoN4/JSONTom.git` (includes `.github/workflows/publish-openvsx.yml`).
   - Register the Trusted Publisher at [open-vsx.org/user-settings/trusted-publishers](https://open-vsx.org/user-settings/trusted-publishers):
     - **Provider:** GitHub Actions · **Namespace:** `RipoN` · **Owner:** `RipoN4` · **Repo:** `JSONTom` · **Workflow:** `publish-openvsx.yml`
   - For updates, bump `"version"` in `packages/vscode/package.json` and click **Run workflow** in GitHub Actions.

---

## 6. Push to GitHub & Deploy Web App (When Ready)

### Push to GitHub (`https://github.com/RipoN4/JSONTom.git`)
```powershell
git init
git add .
git commit -m "feat: initial release of JSON TOM (70 tools, PWA, extensions & CLI)"
git branch -M main
git remote add origin https://github.com/RipoN4/JSONTom.git
git push -u origin main
```

### Publish npm CLI (`npx jsontom`)
```powershell
cd packages/cli
npm login
npm publish --access public
```

### Deploy Website to Cloudflare Workers (`https://jsontom.com`)
Connect `RipoN4/JSONTom` in **Cloudflare Dashboard → Workers & Pages → Create → Workers → Connect to Git** (Build command: `pnpm build`, Assets directory: `dist`), or run `npx wrangler login && pnpm cf:deploy`.
