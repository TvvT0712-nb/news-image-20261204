// Tests for news-image-20261204 main.ts
// Run: node --test test.mjs   (from this directory)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

// main.ts is TypeScript; Node 22 runs it directly. Import its exports via a
// small loader: use `node --experimental-strip-types` implicitly (Node 22.22
// strips types for .ts by default).
const { crc32, textWidth, wrapText, encodePng, Canvas } = await import("./main.ts");

test("crc32 matches the standard check value", () => {
  const data = new TextEncoder().encode("123456789");
  assert.equal(crc32(data), 0xcbf43926);
});

test("textWidth measures 6 units per char at scale 1, minus trailing advance", () => {
  assert.equal(textWidth("A", 1), 5);
  assert.equal(textWidth("AB", 1), 11);
  assert.equal(textWidth("HELLO", 2), 5 * 12 - 2);
  assert.equal(textWidth("", 2), 0);
});

test("wrapText keeps lines within the width and wraps on words", () => {
  const lines = wrapText("KYIV MOURNS AS MALL IS HIT", 200, 3);
  for (const l of lines) assert.ok(textWidth(l, 3) <= 200, l);
  assert.ok(lines.length >= 2);
  assert.equal(lines.join(" "), "KYIV MOURNS AS MALL IS HIT");
});

test("encodePng writes a valid 1024x1024 PNG with correct chunk CRCs", () => {
  const cv = new Canvas(1024, 1024);
  cv.fill([248, 244, 236]);
  const png = encodePng(cv);
  assert.equal(png[0], 137);
  assert.equal(png[1], 80); // 'P'
  assert.equal(png[2], 78); // 'N'
  assert.equal(png[3], 71); // 'G'
  // IHDR: width/height at offset 16/20
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  assert.equal(view.getUint32(16), 1024);
  assert.equal(view.getUint32(20), 1024);
  // Walk chunks, verify CRCs and IEND termination
  let off = 8;
  let sawIEND = false;
  while (off < png.length) {
    const len = view.getUint32(off);
    const type = String.fromCharCode(...png.subarray(off + 4, off + 8));
    const stored = view.getUint32(off + 8 + len);
    const crcData = png.subarray(off + 4, off + 8 + len);
    assert.equal(crc32(crcData), stored, `bad CRC on ${type}`);
    off += 12 + len;
    if (type === "IEND") sawIEND = true;
  }
  assert.equal(off, png.length);
  assert.ok(sawIEND);
  assert.ok(png.length <= 1048576, `PNG ${png.length} bytes exceeds 1 MiB`);
});

test("two runs from different directories write byte-identical files", () => {
  const d1 = mkdtempSync(join(tmpdir(), "news-run1-"));
  const d2 = mkdtempSync(join(tmpdir(), "news-run2-"));
  execFileSync("node", ["main.ts"], {
    cwd: process.cwd(),
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: d1 },
  });
  execFileSync("node", ["main.ts"], {
    cwd: process.cwd(),
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: d2 },
  });
  const f1 = join(d1, "entry.png");
  const f2 = join(d2, "entry.png");
  assert.ok(existsSync(f1) && existsSync(f2));
  const b1 = readFileSync(f1);
  const b2 = readFileSync(f2);
  assert.equal(b1.length, b2.length);
  const h1 = createHash("sha256").update(b1).digest("hex");
  const h2 = createHash("sha256").update(b2).digest("hex");
  assert.equal(h1, h2, "runs are not deterministic");
  assert.ok(b1.length <= 1048576);
  console.log(`entry.png: ${b1.length} bytes, sha256 ${h1}`);
});
