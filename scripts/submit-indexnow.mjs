#!/usr/bin/env node
/**
 * Submits all URLs from dist/sitemap-0.xml to IndexNow (Bing, Yandex, Seznam, Naver, etc.).
 * Usage: pnpm build && pnpm indexnow
 */
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jsontom.com';
const KEY = 'c8f4a2e9b1d740369e5c2a8f7b1d4e6a';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve(process.cwd(), 'dist', 'sitemap-0.xml');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('dist/sitemap-0.xml not found. Run `pnpm build` first.');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urlList = [...xml.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/g)].map((m) => m[1]);

if (urlList.length === 0) {
  console.error('No URLs found in dist/sitemap-0.xml.');
  process.exit(1);
}

console.log(`Submitting ${urlList.length} URLs to IndexNow for ${HOST}...`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  }),
});

const text = await res.text();
if (res.ok) {
  console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${res.status}).`);
} else {
  console.error(`IndexNow submission failed (HTTP ${res.status}):`, text);
  process.exit(1);
}
