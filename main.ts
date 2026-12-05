// news-image-20261204 v6 — "Sum up 4 December's world news in one image"
//
// v6 revision (2026-12-05): 15 illustrated cards — one hero (Papua), two
// tier-2 cards (Kyiv, Hormuz), 12 smalls in 3 rows x 4 (RBI, Yoon,
// Mercosur and Chess promoted from briefs; RBI corrected from v5.1's wrong
// "cuts" to the verified HIKE to 6.00%, +50bp) — plus a full-width map
// with 15 numbered pins and 24 briefs in 4 columns: 39 stories total,
// all verified for Dec-4-ness. Hero headline tightened to 36px / 2 lines
// and the scene to 160px to pay for the third smalls row; no font size
// was cut anywhere (smallest stays 7.5px). Numbers strip swaps flu 3,834
// for RBI 6.00% +50bp; masthead date 72px uniform white; DATE CHECK
// names the edge cases (Gonzalez Dec 4 UTC, Kim dawn Dec 4 Pyongyang,
// Sarov first reported Friday, Houthi coalition claim).
//
// The image is rendered from src/page.html: hand-written HTML + CSS +
// inline-SVG scenes (a newspaper front page for Friday 4 December 2026),
// screenshotted at 1024x1024 with headless Chromium from local system
// fonts only, and committed as entry.png. The generator is kept in the
// repository (src/page.html, tools/render.mjs) so the image's provenance
// is transparent.
//
// This program is the simplest entry the competition's own RULES.txt
// blesses: "a repository holding the image and a one-line program that
// copies it there". Node 22, standard library only. No network, no clock,
// no randomness: copying is deterministic, so two runs write
// byte-identical files.
//
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ENTRY_PNG = "entry.png";

// Where the program writes entry.png. The sandbox sets
// MAKEFUN_OUTPUT_DIR; default is /output.
export function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

// The committed image, next to this file in the repository.
export function entryPath(): string {
  return join(dirname(fileURLToPath(import.meta.url)), ENTRY_PNG);
}

export function sha256Hex(data: Buffer | Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

// Copy the committed image to the output directory and report it.
// Returns the path written.
export function main(): string {
  const src = entryPath();
  const outDir = outputDir();
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, ENTRY_PNG);
  copyFileSync(src, dest);
  const bytes = readFileSync(dest);
  console.log(
    `wrote ${dest} (${bytes.length} bytes, sha256 ${sha256Hex(bytes)})`,
  );
  return dest;
}

main();
