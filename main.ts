// news-image-20261204 v7 — "Sum up 4 December's world news in one image"
//
// v7 revision (2026-12-05): the v6 ranking froze at 12-0-0 (rate 975111,
// rank ~3079) because its wins over the house images are margin 1 while
// the top 5 win by margin 4-5 — pictorial decisiveness, not stories.
// v7 restacks the leads into the winning formula's vertical
// picture-over-headline cards (Papua kept WIDE as the hero, 392px, 22px
// headline; Kyiv + Hormuz 290px each), restores the teal TIMELINE UTC
// band (5 times, all verified from our own notes), grows smalls scenes
// 38 -> 46px, promotes Tunisia (23 dead) and Duterte to cards, demotes
// Europe weather + Sudan to briefs, red FRIDAY IN NUMBERS block, green
// map land. 15 illustrated cards, 39 stories, region counts unchanged.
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
