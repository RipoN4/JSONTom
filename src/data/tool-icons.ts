export interface ToolIconSvg {
  viewBox: string;
  body: string;
  tileClass: string;
}

export const TOOL_ICONS: Record<string, ToolIconSvg> = {
  "json-formatter": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M7 4a2 2 0 0 0-2 2v3a2 3 0 0 1-2 3a2 3 0 0 1 2 3v3a2 2 0 0 0 2 2M17 4a2 2 0 0 1 2 2v3a2 3 0 0 0 2 3a2 3 0 0 0-2 3v3a2 2 0 0 1-2 2\"/>",
    "tileClass": "bg-gradient-to-br from-blue-500/15 to-indigo-500/5 border-blue-500/25 text-blue-600 dark:text-blue-400"
  },
  "json-minify": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M5 9h4V5M3 3l6 6m-4 6h4v4m-6 2l6-6m10-6h-4V5m0 4l6-6m-2 12h-4v4m0-4l6 6\"/>",
    "tileClass": "bg-gradient-to-br from-cyan-500/15 to-teal-500/5 border-cyan-500/25 text-cyan-600 dark:text-cyan-400"
  },
  "json-validator": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M11.46 20.846A12 12 0 0 1 3.5 6A12 12 0 0 0 12 3a12 12 0 0 0 8.5 3a12 12 0 0 1-.09 7.06M15 19l2 2l4-4\"/>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "json-fixer": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M6 21L21 6l-3-3L3 18zm9-15l3 3M9 3a2 2 0 0 0 2 2a2 2 0 0 0-2 2a2 2 0 0 0-2-2a2 2 0 0 0 2-2m10 10a2 2 0 0 0 2 2a2 2 0 0 0-2 2a2 2 0 0 0-2-2a2 2 0 0 0 2-2\"/>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "json-escape": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"m7 5l10 14\"/>",
    "tileClass": "bg-gradient-to-br from-violet-500/15 to-indigo-500/5 border-violet-500/25 text-violet-600 dark:text-violet-400"
  },
  "json-stringify": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6q0 4-4 5m13-7h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6q0 4-4 5\"/>",
    "tileClass": "bg-gradient-to-br from-indigo-500/15 to-blue-500/5 border-indigo-500/25 text-indigo-600 dark:text-indigo-400"
  },
  "json-sorter": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M15 10V5c0-1.38.62-2 2-2s2 .62 2 2v5m0-3h-4m4 14h-4l4-7h-4M4 15l3 3l3-3M7 6v12\"/>",
    "tileClass": "bg-gradient-to-br from-teal-500/15 to-emerald-500/5 border-teal-500/25 text-teal-600 dark:text-teal-400"
  },
  "json5-to-json": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M10 12H9v5h1m4-5h1v5h-1m0-14v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2\"/></g>",
    "tileClass": "bg-gradient-to-br from-orange-500/15 to-red-500/5 border-orange-500/25 text-orange-600 dark:text-orange-400"
  },
  "json-tree-viewer": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M14 6a2 2 0 1 0-4 0a2 2 0 0 0 4 0m-7 8a2 2 0 1 0-4 0a2 2 0 0 0 4 0m14 0a2 2 0 1 0-4 0a2 2 0 0 0 4 0m-7 4a2 2 0 1 0-4 0a2 2 0 0 0 4 0M12 8v8m-5.684-3.504l4.368-4.992m7 4.992l-4.366-4.99\"/>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "json-diff": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2m-5-11v4m-2-2h4m-4 5h4\"/></g>",
    "tileClass": "bg-gradient-to-br from-rose-500/15 to-pink-500/5 border-rose-500/25 text-rose-600 dark:text-rose-400"
  },
  "json-graph": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M10 3h4v4h-4zM3 17h4v4H3zm14 0h4v4h-4zM7 17l5-4l5 4M12 7v6\"/>",
    "tileClass": "bg-gradient-to-br from-fuchsia-500/15 to-purple-500/5 border-fuchsia-500/25 text-fuchsia-600 dark:text-fuchsia-400"
  },
  "json-table-viewer": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 5h18M10 3v18\"/>",
    "tileClass": "bg-gradient-to-br from-sky-500/15 to-blue-500/5 border-sky-500/25 text-sky-600 dark:text-sky-400"
  },
  "json-analyzer": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M3 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zm12-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM4 20h14\"/>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "large-json-viewer": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6\"/><path d=\"M4 6v6a8 3 0 0 0 16 0V6\"/><path d=\"M4 12v6a8 3 0 0 0 16 0v-6\"/></g>",
    "tileClass": "bg-gradient-to-br from-indigo-500/15 to-blue-500/5 border-indigo-500/25 text-indigo-600 dark:text-indigo-400"
  },
  "json-path-finder": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M11 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0m7.5 3.5L21 21M4 6h16M4 12h4m-4 6h4\"/>",
    "tileClass": "bg-gradient-to-br from-cyan-500/15 to-teal-500/5 border-cyan-500/25 text-cyan-600 dark:text-cyan-400"
  },
  "jsonpath-tester": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M3 19a2 2 0 1 0 4 0a2 2 0 0 0-4 0M19 7a2 2 0 1 0 0-4a2 2 0 0 0 0 4m-8 12h5.5a3.5 3.5 0 0 0 0-7h-8a3.5 3.5 0 0 1 0-7H13\"/>",
    "tileClass": "bg-gradient-to-br from-violet-500/15 to-indigo-500/5 border-violet-500/25 text-violet-600 dark:text-violet-400"
  },
  "jmespath-tester": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M4 4h16v2.172a2 2 0 0 1-.586 1.414L15 12v7l-6 2v-8.5L4.52 7.572A2 2 0 0 1 4 6.227z\"/>",
    "tileClass": "bg-gradient-to-br from-blue-500/15 to-indigo-500/5 border-blue-500/25 text-blue-600 dark:text-blue-400"
  },
  "jq-playground": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"m8 9l3 3l-3 3m5 0h3\"/><path d=\"M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/></g>",
    "tileClass": "bg-gradient-to-br from-lime-500/15 to-emerald-500/5 border-lime-500/25 text-lime-600 dark:text-lime-400"
  },
  "json-flatten": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M8 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z\"/><path d=\"M16 16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2\"/></g>",
    "tileClass": "bg-gradient-to-br from-teal-500/15 to-emerald-500/5 border-teal-500/25 text-teal-600 dark:text-teal-400"
  },
  "json-merge": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M5 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0m10 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 8v8\"/><path d=\"M7 8a4 4 0 0 0 4 4h4\"/></g>",
    "tileClass": "bg-gradient-to-br from-blue-500/15 to-indigo-500/5 border-blue-500/25 text-blue-600 dark:text-blue-400"
  },
  "json-patch": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2m-5-10v6m-3-3h6\"/></g>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "json-redactor": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M10.585 10.587a2 2 0 0 0 2.829 2.828\"/><path d=\"M16.681 16.673A8.7 8.7 0 0 1 12 18q-5.4 0-9-6q1.908-3.18 4.32-4.674m2.86-1.146A9 9 0 0 1 12 6q5.4 0 9 6q-1 1.665-2.138 2.87M3 3l18 18\"/></g>",
    "tileClass": "bg-gradient-to-br from-rose-500/15 to-pink-500/5 border-rose-500/25 text-rose-600 dark:text-rose-400"
  },
  "json-case-converter": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M14 15.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M3 19V8.5a3.5 3.5 0 0 1 7 0V19m-7-6h7m11-1v7\"/>",
    "tileClass": "bg-gradient-to-br from-pink-500/15 to-fuchsia-500/5 border-pink-500/25 text-pink-600 dark:text-pink-400"
  },
  "json-to-yaml": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2M9 9h1m-1 4h6m-6 4h6\"/></g>",
    "tileClass": "bg-gradient-to-br from-rose-500/15 to-pink-500/5 border-rose-500/25 text-rose-600 dark:text-rose-400"
  },
  "json-to-csv": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M5 12V5a2 2 0 0 1 2-2h7l5 5v4M7 16.5a1.5 1.5 0 0 0-3 0v3a1.5 1.5 0 0 0 3 0m3 .75c0 .414.336.75.75.75H12a1 1 0 0 0 1-1v-1a1 1 0 0 0-1-1h-1a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h1.25a.75.75 0 0 1 .75.75m3-.75l2 6l2-6\"/></g>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "json-to-xml": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M5 12V5a2 2 0 0 1 2-2h7l5 5v4M4 15l4 6m-4 0l4-6m11 0v6h3m-11 0v-6l2.5 3l2.5-3v6\"/></g>",
    "tileClass": "bg-gradient-to-br from-orange-500/15 to-red-500/5 border-orange-500/25 text-orange-600 dark:text-orange-400"
  },
  "json-to-toml": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M10 14a2 2 0 1 0 4 0a2 2 0 1 0-4 0m2-3.5V12m0 4v1.5m3.031-5.25l-1.299.75m-3.464 2l-1.3.75m6.032.053l-1.285-.773m-3.43-2.06L9 12.197M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2\"/></g>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "json-to-query-string": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"m9 15l6-6m-4-3l.463-.536a5 5 0 0 1 7.071 7.072L18 13m-5 5l-.397.534a5.07 5.07 0 0 1-7.127 0a4.97 4.97 0 0 1 0-7.071L6 11\"/>",
    "tileClass": "bg-gradient-to-br from-sky-500/15 to-blue-500/5 border-sky-500/25 text-sky-600 dark:text-sky-400"
  },
  "json-to-env": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M12 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 6h8m4 0h4M6 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0m-2 0h2m4 0h10m-5 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 18h11m4 0h1\"/>",
    "tileClass": "bg-gradient-to-br from-lime-500/15 to-emerald-500/5 border-lime-500/25 text-lime-600 dark:text-lime-400"
  },
  "json-to-ndjson": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M13 5h8m-8 4h5m-5 6h8m-8 4h5M3 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zm0 10a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z\"/>",
    "tileClass": "bg-gradient-to-br from-cyan-500/15 to-teal-500/5 border-cyan-500/25 text-cyan-600 dark:text-cyan-400"
  },
  "json-to-base64": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z\"/><path d=\"M11 16a1 1 0 1 0 2 0a1 1 0 0 0-2 0m-3-5V7a4 4 0 1 1 8 0v4\"/></g>",
    "tileClass": "bg-gradient-to-br from-violet-500/15 to-indigo-500/5 border-violet-500/25 text-violet-600 dark:text-violet-400"
  },
  "json-to-markdown": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"M7 15V9l2 2l2-2v6m3-2l2 2l2-2m-2 2V9\"/></g>",
    "tileClass": "bg-gradient-to-br from-sky-500/15 to-blue-500/5 border-sky-500/25 text-sky-600 dark:text-sky-400"
  },
  "json-to-html-table": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M5 12V5a2 2 0 0 1 2-2h7l5 5v4M2 21v-6m3 0v6m-3-3h3m15-3v6h2m-9 0v-6l2 3l2-3v6m-9.5-6h3M9 15v6\"/></g>",
    "tileClass": "bg-gradient-to-br from-orange-500/15 to-red-500/5 border-orange-500/25 text-orange-600 dark:text-orange-400"
  },
  "json-to-sql": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M14 3v4a1 1 0 0 0 1 1h4M5 20.25c0 .414.336.75.75.75H7a1 1 0 0 0 1-1v-1a1 1 0 0 0-1-1H6a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h1.25a.75.75 0 0 1 .75.75\"/><path d=\"M5 12V5a2 2 0 0 1 2-2h7l5 5v4m-1 3v6h2m-7-6a2 2 0 0 1 2 2v2a2 2 0 1 1-4 0v-2a2 2 0 0 1 2-2m1 5l1.5 1.5\"/></g>",
    "tileClass": "bg-gradient-to-br from-blue-500/15 to-indigo-500/5 border-blue-500/25 text-blue-600 dark:text-blue-400"
  },
  "json-to-excel": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M5 12V5a2 2 0 0 1 2-2h7l5 5v4M4 15l4 6m-4 0l4-6m9 5.25c0 .414.336.75.75.75H19a1 1 0 0 0 1-1v-1a1 1 0 0 0-1-1h-1a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h1.25a.75.75 0 0 1 .75.75M11 15v6h3\"/></g>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "json-to-typescript": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M15 17.5c.32.32.754.5 1.207.5h.543c.69 0 1.25-.56 1.25-1.25v-.25a1.5 1.5 0 0 0-1.5-1.5a1.5 1.5 0 0 1-1.5-1.5v-.25c0-.69.56-1.25 1.25-1.25h.543c.453 0 .887.18 1.207.5M9 12h4m-2 0v6\"/><path d=\"M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2\"/></g>",
    "tileClass": "bg-gradient-to-br from-blue-500/15 to-indigo-500/5 border-blue-500/25 text-blue-600 dark:text-blue-400"
  },
  "json-to-zod": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0\"/><path d=\"m9 12l2 2l4-4\"/></g>",
    "tileClass": "bg-gradient-to-br from-indigo-500/15 to-blue-500/5 border-indigo-500/25 text-indigo-600 dark:text-indigo-400"
  },
  "json-to-go": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M15.695 14.305c1.061 1.06 2.953.888 4.226-.384c1.272-1.273 1.444-3.165.384-4.226s-2.953-.888-4.226.384c-1.272 1.273-1.444 3.165-.384 4.226M12.68 9.233c-1.084-.497-2.545-.191-3.591.846c-1.284 1.273-1.457 3.165-.388 4.226c1.07 1.06 2.978.888 4.261-.384A3.67 3.67 0 0 0 14 12h-2.427M5.5 15H4m2-6H4m1 3H2\"/>",
    "tileClass": "bg-gradient-to-br from-cyan-500/15 to-teal-500/5 border-cyan-500/25 text-cyan-600 dark:text-cyan-400"
  },
  "json-to-rust": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M10.139 3.463c.473-1.95 3.249-1.95 3.722 0a1.916 1.916 0 0 0 2.859 1.185c1.714-1.045 3.678.918 2.633 2.633a1.916 1.916 0 0 0 1.184 2.858c1.95.473 1.95 3.249 0 3.722a1.916 1.916 0 0 0-1.185 2.859c1.045 1.714-.918 3.678-2.633 2.633a1.916 1.916 0 0 0-2.858 1.184c-.473 1.95-3.249 1.95-3.722 0a1.916 1.916 0 0 0-2.859-1.185c-1.714 1.045-3.678-.918-2.633-2.633a1.916 1.916 0 0 0-1.184-2.858c-1.95-.473-1.95-3.249 0-3.722A1.916 1.916 0 0 0 4.648 7.28c-1.045-1.714.918-3.678 2.633-2.633a1.914 1.914 0 0 0 2.858-1.184\"/><path d=\"M8 12h6a2 2 0 1 0 0-4H8v8z\"/><path d=\"M19 16h-2a2 2 0 0 1-2-2a2 2 0 0 0-2-2h-1M9 8H5m0 8h4\"/></g>",
    "tileClass": "bg-gradient-to-br from-orange-500/15 to-red-500/5 border-orange-500/25 text-orange-600 dark:text-orange-400"
  },
  "json-to-python": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M12 9H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h3m4-2h7a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3\"/><path d=\"M8 9V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4m-5-9v.01M13 18v.01\"/></g>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "json-to-java": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M3 14c.83.642 2.077 1.017 3.5 1c1.423.017 2.67-.358 3.5-1s2.077-1.017 3.5-1c1.423-.017 2.67.358 3.5 1M8 3a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2m4-4a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2\"/><path d=\"M3 10h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z\"/><path d=\"M16.746 16.726a3 3 0 1 0 .252-5.555\"/></g>",
    "tileClass": "bg-gradient-to-br from-rose-500/15 to-pink-500/5 border-rose-500/25 text-rose-600 dark:text-rose-400"
  },
  "json-to-graphql": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"m4 8l8-5l8 5v8l-8 5l-8-5z\"/><path d=\"m12 4l7.5 12h-15z\"/><path d=\"M11 3a1 1 0 1 0 2 0a1 1 0 0 0-2 0m0 18a1 1 0 1 0 2 0a1 1 0 0 0-2 0M3 8a1 1 0 1 0 2 0a1 1 0 0 0-2 0m0 8a1 1 0 1 0 2 0a1 1 0 0 0-2 0m16 0a1 1 0 1 0 2 0a1 1 0 0 0-2 0m0-8a1 1 0 1 0 2 0a1 1 0 0 0-2 0\"/></g>",
    "tileClass": "bg-gradient-to-br from-pink-500/15 to-fuchsia-500/5 border-pink-500/25 text-pink-600 dark:text-pink-400"
  },
  "json-to-protobuf": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"m12 3l8 4.5v9L12 21l-8-4.5v-9zm0 9l8-4.5M12 12v9m0-9L4 7.5\"/>",
    "tileClass": "bg-gradient-to-br from-teal-500/15 to-emerald-500/5 border-teal-500/25 text-teal-600 dark:text-teal-400"
  },
  "json-schema-generator": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M5 2h5v4H5zm10 8h5v4h-5zM5 18h5v4H5zm0-8h5v4H5zm5 2h5M7.5 6v4m0 4v4\"/>",
    "tileClass": "bg-gradient-to-br from-violet-500/15 to-indigo-500/5 border-violet-500/25 text-violet-600 dark:text-violet-400"
  },
  "json-schema-validator": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M9.615 20H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8m-3 5l2 2l4-4M9 8h4m-4 4h2\"/>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "json-mock-generator": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path fill=\"currentColor\" d=\"M8 8.5a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0m7 0a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0m0 7a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0m-7 0a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0m3.5-3.5a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0\"/></g>",
    "tileClass": "bg-gradient-to-br from-fuchsia-500/15 to-purple-500/5 border-fuchsia-500/25 text-fuchsia-600 dark:text-fuchsia-400"
  },
  "jwt-decoder": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"m16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1-4.069 0l-.301-.301l-6.558 6.558a2 2 0 0 1-1.239.578L5.172 21H4a1 1 0 0 1-.993-.883L3 20v-1.172a2 2 0 0 1 .467-1.284l.119-.13L4 17h2v-2h2v-2l2.144-2.144l-.301-.301a2.877 2.877 0 0 1 0-4.069l2.643-2.643a2.877 2.877 0 0 1 4.069 0M15 9h.01\"/>",
    "tileClass": "bg-gradient-to-br from-rose-500/15 to-pink-500/5 border-rose-500/25 text-rose-600 dark:text-rose-400"
  },
  "json-canonicalizer": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M5 9h14M5 15h14M11 4L7 20M17 4l-4 16\"/>",
    "tileClass": "bg-gradient-to-br from-sky-500/15 to-blue-500/5 border-sky-500/25 text-sky-600 dark:text-sky-400"
  },
  "json-ld-tester": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M20.942 13.02a9 9 0 1 0-9.47 7.964M3.6 9h16.8M3.6 15h9.9\"/><path d=\"M11.5 3a17 17 0 0 0 0 18m1-18c2 3.206 2.837 6.913 2.508 10.537M20 21l2-2l-2-2m-3 0l-2 2l2 2\"/></g>",
    "tileClass": "bg-gradient-to-br from-lime-500/15 to-emerald-500/5 border-lime-500/25 text-lime-600 dark:text-lime-400"
  },
  "json-to-curl": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M10 14L21 3m0 0l-6.5 18a.55.55 0 0 1-1 0L10 14l-7-3.5a.55.55 0 0 1 0-1z\"/>",
    "tileClass": "bg-gradient-to-br from-cyan-500/15 to-teal-500/5 border-cyan-500/25 text-cyan-600 dark:text-cyan-400"
  },
  "json-to-dart": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M7 14l-3-3l8-8h6zm7 7h-5l-3-3l8-8h5l-5 5l5 5z\"/>",
    "tileClass": "bg-gradient-to-br from-sky-500/15 to-cyan-500/5 border-sky-500/25 text-sky-600 dark:text-sky-400"
  },
  "json-to-swift": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M20 4c-2 5-5.5 8-9 9c2.5-2.5 3.5-5 4-8c-2 3-5.5 5-9.5 5.5c2 2.5 5 4 8 4c-3.5 1.5-7 1.5-10 0c3 3.5 7.5 5.5 12 4c2-.7 3.5-2 4.5-3.5c.8-2.5 1-6.5 0-11z\"/>",
    "tileClass": "bg-gradient-to-br from-orange-500/15 to-red-500/5 border-orange-500/25 text-orange-600 dark:text-orange-400"
  },
  "json-to-php": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"6\"/><path d=\"M6 13v-3h1.5a1 1 0 0 1 0 2H6m5-2v3m0-1.5h2m0-1.5v3m3 0v-3h1.5a1 1 0 0 1 0 2H16\"/></g>",
    "tileClass": "bg-gradient-to-br from-indigo-500/15 to-violet-500/5 border-indigo-500/25 text-indigo-600 dark:text-indigo-400"
  },
  "json-to-cpp": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M18 12h4m-2-2v4m-8-2h4m-2-2v4M9 9.5A3.5 3.5 0 0 0 3.5 12A3.5 3.5 0 0 0 9 14.5\"/>",
    "tileClass": "bg-gradient-to-br from-blue-500/15 to-indigo-500/5 border-blue-500/25 text-blue-600 dark:text-blue-400"
  },
  "llm-json-extractor": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2-2a2 2 0 0 1-2-2a2 2 0 0 1-2 2m0-12a2 2 0 0 1 2 2a2 2 0 0 1 2-2a2 2 0 0 1-2-2a2 2 0 0 1-2 2M9 18a6 6 0 0 1 6-6a6 6 0 0 1-6-6a6 6 0 0 1-6 6a6 6 0 0 1 6 6\"/>",
    "tileClass": "bg-gradient-to-br from-violet-500/15 to-fuchsia-500/5 border-violet-500/25 text-violet-600 dark:text-violet-400"
  },
  "json-token-counter": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1-1.8-1M12 7v10\"/></g>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-teal-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "llm-structured-output": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><rect x=\"4\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"4\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M14 17h6m-3-3v6\"/></g>",
    "tileClass": "bg-gradient-to-br from-fuchsia-500/15 to-pink-500/5 border-fuchsia-500/25 text-fuchsia-600 dark:text-fuchsia-400"
  },
  "json-deduplicate": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M4 7h16M7 12h10M10 17h4\"/><path d=\"M16 15l2 2l4-4\"/></g>",
    "tileClass": "bg-gradient-to-br from-teal-500/15 to-emerald-500/5 border-teal-500/25 text-teal-600 dark:text-teal-400"
  },
  "json-group-by": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><rect x=\"3\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/></g>",
    "tileClass": "bg-gradient-to-br from-indigo-500/15 to-blue-500/5 border-indigo-500/25 text-indigo-600 dark:text-indigo-400"
  },
  "json-splitter": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M21 17h-8l-3.5-5H3\"/><path d=\"M21 7h-8l-3.5 5\"/><path d=\"M18 4l3 3l-3 3M18 14l3 3l-3 3\"/></g>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "json-sampler": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M18 4l3 3l-3 3M18 20l3-3l-3-3\"/><path d=\"M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5\"/><path d=\"M21 7h-5a4.98 4.98 0 0 0-3 1m-4 8a5 5 0 0 1-3 1H3\"/></g>",
    "tileClass": "bg-gradient-to-br from-pink-500/15 to-rose-500/5 border-pink-500/25 text-pink-600 dark:text-pink-400"
  },
  "mongodb-json-converter": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M12 3c-3 4-5 7.5-5 11a5 5 0 0 0 10 0c0-3.5-2-7-5-11m0 18v-9\"/>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "json-to-properties": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2\"/><path d=\"M9 13h6M9 17h4\"/></g>",
    "tileClass": "bg-gradient-to-br from-lime-500/15 to-emerald-500/5 border-lime-500/25 text-lime-600 dark:text-lime-400"
  },
  "json-to-ini": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 9h8M8 13h5M8 17h6\"/></g>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-yellow-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  },
  "json-to-msgpack": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M12 3l8 4.5v9L12 21l-8-4.5v-9z\"/><path d=\"M12 12l8-4.5M12 12v9M12 12L4 7.5M16 5.25l-8 4.5\"/></g>",
    "tileClass": "bg-gradient-to-br from-cyan-500/15 to-sky-500/5 border-cyan-500/25 text-cyan-600 dark:text-cyan-400"
  },
  "json-to-cbor": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 8h2v8H8zm6 0h2v8h-2z\"/></g>",
    "tileClass": "bg-gradient-to-br from-violet-500/15 to-purple-500/5 border-violet-500/25 text-violet-600 dark:text-violet-400"
  },
  "geojson-viewer": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M3 7l6-3l6 3l6-3v13l-6 3l-6-3l-6 3zM9 4v13m6-10v13\"/></g>",
    "tileClass": "bg-gradient-to-br from-emerald-500/15 to-teal-500/5 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
  },
  "har-json-viewer": {
    "viewBox": "0 0 24 24",
    "body": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\" d=\"M3 12h4l3 8l4-16l3 8h4\"/>",
    "tileClass": "bg-gradient-to-br from-sky-500/15 to-cyan-500/5 border-sky-500/25 text-sky-600 dark:text-sky-400"
  },
  "openapi-json-viewer": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M4 13h5m3 3V8h3a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-3m8-5v8M9 16v-5.5a2.5 2.5 0 0 0-5 0V16\"/></g>",
    "tileClass": "bg-gradient-to-br from-lime-500/15 to-emerald-500/5 border-lime-500/25 text-lime-600 dark:text-lime-400"
  },
  "aws-iam-json-validator": {
    "viewBox": "0 0 24 24",
    "body": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.65\"><path d=\"M12 3a12 12 0 0 0 8.5 3A12 12 0 0 1 12 21A12 12 0 0 1 3.5 6A12 12 0 0 0 12 3\"/><circle cx=\"12\" cy=\"11\" r=\"1.5\"/><path d=\"M12 12.5v2.5\"/></g>",
    "tileClass": "bg-gradient-to-br from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-600 dark:text-amber-400"
  }
};

export function getToolIcon(slug: string): ToolIconSvg {
  return TOOL_ICONS[slug] ?? TOOL_ICONS['json-formatter'];
}
