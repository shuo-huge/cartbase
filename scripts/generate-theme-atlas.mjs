#!/usr/bin/env node
/**
 * Regenerates the 4x2 theme preview atlas.
 *
 * Uses only committed screenshots from `pnpm theme:previews`.
 * Never falls back to schematic SVG artwork.
 *
 * Usage: pnpm theme:atlas
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const root = path.resolve(import.meta.dirname, "..");
const themeDir = path.join(root, "apps", "storefront", "public", "themes");
const photoDir = path.join(themeDir, "previews");
const output = path.join(themeDir, "theme-previews-atlas.webp");
const themes = [
  "default",
  "beauty",
  "electronics",
  "fashion",
  "home",
  "jewelry",
  "single-product",
  "sports",
];

for (const theme of themes) {
  if (!fs.existsSync(path.join(photoDir, theme + ".webp"))) {
    throw new Error("Missing captured preview: " + theme + ". Run pnpm theme:previews first.");
  }
}
const cells = themes.map(theme => {
  const data = fs.readFileSync(path.join(photoDir, theme + ".webp")).toString("base64");
  return '<div class="cell"><img src="data:image/webp;base64,' + data + '" alt=""></div>';
}).join("");

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; width: 1920px; height: 720px; background: #fff; }
  .grid { display: grid; grid-template-columns: repeat(4, 480px); grid-template-rows: repeat(2, 360px); }
  .cell { width: 480px; height: 360px; overflow: hidden; background: #f7f5f1; }
  .cell img { display: block; width: 480px; height: auto; }
</style></head><body><div class="grid">${cells}</div></body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 720 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => Promise.all(
    Array.from(document.images).map((image) => (image.complete ? undefined : new Promise((resolve) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    }))),
  ));
  await page.screenshot({ path: output, type: "webp", quality: 88, animations: "disabled" });
  console.log(`[theme-atlas] ${path.relative(root, output)}`);
} finally {
  await browser.close();
}
