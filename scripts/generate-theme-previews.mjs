#!/usr/bin/env node
/** Render the actual bundled themes with local photography, then capture them. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { demos, photos, demoData } from './lib/theme-demo.mjs';

const root = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(root, 'apps/storefront/public');
const themeDir = path.join(publicDir, 'themes');
const refresh = process.argv.includes('--refresh-photos');
await fs.mkdir(path.join(themeDir, 'photography'), { recursive: true });
await fs.mkdir(path.join(themeDir, 'previews'), { recursive: true });
await fs.mkdir(path.join(root, 'docs/images/themes'), { recursive: true });

// Commit these images so builds and captures never require the image provider.
for (const [key, [photo]] of Object.entries(photos)) {
  const file = path.join(themeDir, 'photography', `${key}.jpg`);
  if (!refresh && await fs.stat(file).then(() => true, () => false)) continue;
  const url = `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1600&q=85`;
  const response = await fetch(url, { signal: AbortSignal.timeout(45_000) });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
    throw new Error(`Photo ${key}: ${response.status} ${url}`);
  }
  await fs.writeFile(file, Buffer.from(await response.arrayBuffer()));
  console.log(`[photo] ${key}`);
}

const vite = await createServer({ configFile: false, root, server: { middlewareMode: true }, appType: 'custom' });
const pages = new Map();
const server = createHttpServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (pages.has(url.pathname)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(pages.get(url.pathname));
    } else if (url.pathname.startsWith('/static/themes/photography/')) {
      const key = path.basename(url.pathname, '.jpg');
      if (!Object.hasOwn(photos, key)) { res.writeHead(404).end(); return; }
      res.setHeader('Content-Type', 'image/jpeg');
      res.end(await fs.readFile(path.join(themeDir, 'photography', `${key}.jpg`)));
    } else { res.writeHead(404).end(); }
  } catch (error) { res.writeHead(500).end(String(error)); }
});
let browser;
try {
  for (const id of Object.keys(demos)) {
    const { default: theme } = await vite.ssrLoadModule(`/themes/${id}/src/index.ts`);
    const { context, home } = demoData(id);
    const tokens = theme.manifest.designTokens.map(token => `--t-${token.key}:${token.default}`).join(';');
    pages.set(`/${id}`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${demos[id].brand} — ${id} theme demo</title><style>:root{${tokens}}${theme.css}</style></head><body>${theme.renderHome(context, home)}</body></html>`);
  }
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
  const page = await browser.newPage();
  for (const id of Object.keys(demos)) {
    for (const [device, viewport] of Object.entries({ desktop: { width: 1440, height: 1080 }, mobile: { width: 390, height: 844 } })) {
      await page.setViewportSize(viewport);
      await page.goto(`${origin}/${id}`, { waitUntil: 'networkidle' });
      // Eager loading is a capture concern, not a change to the live storefront.
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
        await document.fonts.ready;
        await Promise.all([...document.images].map(img => img.decode()));
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      if (overflow) throw new Error(`${id} ${device} overflows horizontally`);
      await page.screenshot({ path: path.join(root, 'docs/images/themes', `${id}-${device}.jpg`), type: 'jpeg', quality: 86, fullPage: true, animations: 'disabled' });
      if (device === 'desktop') {
        await page.screenshot({ path: path.join(themeDir, 'previews', `${id}.webp`), type: 'webp', quality: 86, fullPage: true, animations: 'disabled' });
      }
      console.log(`[theme] ${id} ${device}: all photos decoded, no overflow`);
    }
  }
} finally {
  await browser?.close();
  server.close();
  await vite.close();
}
