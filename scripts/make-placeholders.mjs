#!/usr/bin/env node
// scripts/make-placeholders.mjs
//
// Reads `content/images.json` and, for every manifest entry, writes a tiny
// flat-colour placeholder WebP under `placeholders/<same relative path as
// under public/work/>`. These ship in the public repo instead of the real,
// full-resolution artwork (see .gitignore) — the site reads the real pixel
// dimensions for layout from the manifest's `w`/`h` fields, not from the
// placeholder file, so the placeholder itself only needs to be small.
//
// Usage: node scripts/make-placeholders.mjs   (or `npm run placeholders`)

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'content', 'images.json');
const PLACEHOLDERS_ROOT = path.join(ROOT, 'placeholders');

const MAX_EDGE = 32; // placeholder file's own longest edge, in px
const DARKEN_FACTOR = 0.45; // placeholder fill = manifest `dom` colour scaled toward black

function darken(hex, factor) {
  const n = hex.replace('#', '');
  const r = Math.round(parseInt(n.slice(0, 2), 16) * factor);
  const g = Math.round(parseInt(n.slice(2, 4), 16) * factor);
  const b = Math.round(parseInt(n.slice(4, 6), 16) * factor);
  return { r, g, b };
}

async function main() {
  const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
  const manifest = JSON.parse(raw);

  let count = 0;
  for (const slug of Object.keys(manifest)) {
    for (const category of Object.keys(manifest[slug])) {
      for (const entry of manifest[slug][category]) {
        const rel = entry.src.replace(/^\/work\//, '');
        const outPath = path.join(PLACEHOLDERS_ROOT, rel);
        await fs.mkdir(path.dirname(outPath), { recursive: true });

        const scale = MAX_EDGE / Math.max(entry.w, entry.h);
        const w = Math.max(1, Math.round(entry.w * scale));
        const h = Math.max(1, Math.round(entry.h * scale));
        const { r, g, b } = darken(entry.dom, DARKEN_FACTOR);

        await sharp({
          create: { width: w, height: h, channels: 3, background: { r, g, b } },
        })
          .webp({ quality: 40, effort: 5 })
          .toFile(outPath);

        count += 1;
      }
    }
  }

  console.log(`Wrote ${count} placeholders to ${PLACEHOLDERS_ROOT}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
