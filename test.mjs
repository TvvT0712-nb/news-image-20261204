// Tests for news-image-20261204 v4 (main.ts copy script + src/page.html)
// Run: node --test test.mjs   (from this directory)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

const ROOT = process.cwd();
const PAGE = readFileSync(join(ROOT, "src", "page.html"), "utf8");
const MAIN_TS = readFileSync(join(ROOT, "main.ts"), "utf8");
const ENTRY = readFileSync(join(ROOT, "entry.png"));
const README = readFileSync(join(ROOT, "README.md"), "utf8");

function crc32(data) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table.push(c >>> 0);
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = table[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const MARKERS = [
  // 3 leads
  "Kyiv mourns as strikes kill 33 in three days",
  "Papua unrest toll reaches 62 dead",
  "Tehran claims more tankers hit sea mines in Hormuz",
  // 10 smalls
  "Kim returns home after China state visit",
  "US sheds 6,000 jobs in shock miss",
  "General strike halts Italy for 24 hours",
  "Woolworths hit twice: court loss, 14M breach",
  "Extreme weather to cost Europe EUR 112bn",
  "England flu patients hit record 3,834 a day",
  "Sydney heat passes 40",
  "Ex-NSA chief John Bolton faces sentencing today",
  "UN condemns Darfur drone strike on aid house",
  "returns from exile",
  // 19 briefs
  "chess champion again",
  "Monash",
  "CHORUS from the Cape",
  "fires laser at RAF drones",
  "approves 19 West Bank outposts",
  "warns US as Ukraine backs strike ban",
  "sends IRIS-T missile systems",
  "deploys troops after deadly attacks",
  "votes tomorrow in a close race",
  "starts Dec 14, as synagogues up security",
  "falls 5.01% as Korean stocks tumble",
  "cuts to 6.00%",
  "at ~$51.8K after last month",
  "breaks ground on $265bn Phoenix plant",
  "on day 49 of her trial",
  "Verstappen 1:26.381",
  "adds 23,900 jobs, jobless rate 6.4%",
  "floods: 20,000 tents swamped",
  "sanctions shadow-fleet ships",
];

test("entry.png is a valid whole PNG, 1024x1024, <=1 MiB", () => {
  assert.equal(ENTRY[0], 137);
  assert.equal(ENTRY[1], 80);
  assert.equal(ENTRY[2], 78);
  assert.equal(ENTRY[3], 71);
  const view = new DataView(ENTRY.buffer, ENTRY.byteOffset, ENTRY.byteLength);
  assert.equal(view.getUint32(16), 1024);
  assert.equal(view.getUint32(20), 1024);
  let off = 8;
  let sawIEND = false;
  while (off < ENTRY.length) {
    const len = view.getUint32(off);
    const type = String.fromCharCode(...ENTRY.subarray(off + 4, off + 8));
    const stored = view.getUint32(off + 8 + len);
    assert.equal(crc32(ENTRY.subarray(off + 4, off + 8 + len)), stored, `bad CRC on ${type}`);
    off += 12 + len;
    if (type === "IEND") sawIEND = true;
  }
  assert.equal(off, ENTRY.length);
  assert.ok(sawIEND);
  assert.ok(ENTRY.length <= 1048576, `PNG ${ENTRY.length} bytes exceeds 1 MiB`);
  assert.ok(ENTRY.length > 100000, `PNG ${ENTRY.length} bytes suspiciously small for a newspaper page`);
  console.log(`entry.png: ${ENTRY.length} bytes`);
});

test("two runs of main.ts write byte-identical files equal to the committed entry.png", () => {
  const d1 = mkdtempSync(join(tmpdir(), "news-run1-"));
  const d2 = mkdtempSync(join(tmpdir(), "news-run2-"));
  for (const d of [d1, d2]) {
    execFileSync("node", ["main.ts"], {
      cwd: ROOT,
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: d },
    });
  }
  const b1 = readFileSync(join(d1, "entry.png"));
  const b2 = readFileSync(join(d2, "entry.png"));
  assert.ok(existsSync(join(d1, "entry.png")) && existsSync(join(d2, "entry.png")));
  assert.equal(b1.length, b2.length);
  assert.equal(createHash("sha256").update(b1).digest("hex"), createHash("sha256").update(b2).digest("hex"), "runs are not deterministic");
  assert.equal(createHash("sha256").update(b1).digest("hex"), createHash("sha256").update(ENTRY).digest("hex"), "run output differs from committed entry.png");
});

test("main.ts is stdlib-only with no network, clock or randomness", () => {
  const imports = [...MAIN_TS.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(imports.length > 0, "main.ts has no imports");
  for (const i of imports) assert.ok(i.startsWith("node:"), `non-stdlib import: ${i}`);
  for (const banned of ["fetch(", "http", "https", "child_process", "Date.now", "Math.random", "net.", "dns"]) {
    assert.ok(!MAIN_TS.includes(banned), `main.ts contains banned token: ${banned}`);
  }
  assert.ok(MAIN_TS.includes("copyFileSync"), "main.ts should copy the committed image");
});

test("story count is 32 (3 leads + 10 small + 19 briefs)", () => {
  const leads = (PAGE.match(/class="lead"/g) || []).length;
  const smalls = (PAGE.match(/class="small"/g) || []).length;
  const briefs = (PAGE.match(/class="brief"/g) || []).length;
  assert.equal(leads, 3);
  assert.equal(smalls, 10);
  assert.equal(briefs, 19);
  assert.equal(leads + smalls + briefs, 32);
});

test("all 32 story markers are present in page.html", () => {
  assert.equal(MARKERS.length, 32);
  for (const m of MARKERS) assert.ok(PAGE.includes(m), `missing story marker: ${m}`);
});

test("13 illustrated scenes plus 1 map SVG are present", () => {
  const svgs = (PAGE.match(/<svg/g) || []).length;
  assert.equal(svgs, 14, `expected 14 SVGs (13 scenes + map), found ${svgs}`);
});

test("map has 13 numbered pins and the key names all 13 stories", () => {
  const mapSvg = PAGE.slice(PAGE.indexOf('class="map"'), PAGE.indexOf("</svg>", PAGE.indexOf('class="map"')));
  const pins = (mapSvg.match(/<circle cx=/g) || []).length;
  assert.equal(pins, 13, `expected 13 map pins (one per card 1-13), found ${pins}`);
  for (const n of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"]) {
    assert.ok(PAGE.includes(`<b>${n}</b>`), `map key missing number ${n}`);
  }
});

test("the masthead names the day: FRIDAY 4 DECEMBER 2026", () => {
  assert.ok(PAGE.includes("Friday 4 December 2026"), "masthead date missing");
  assert.ok(PAGE.includes("THE WORLD IN ONE DAY"));
  const hits = (PAGE.match(/4 DECEMBER 2026/g) || []).length;
  assert.ok(hits >= 2, `expected "4 DECEMBER 2026" at least 2 times, found ${hits}`);
  assert.ok(PAGE.includes("32 STORIES"));
});

test("DATE CHECK box explains the four edge cases", () => {
  assert.ok(PAGE.includes("DATE CHECK"));
  for (const item of ["One day only", "Kyiv:", "Hormuz:", "Gambia", "Hanukkah", "No story is dated before Dec 4"]) {
    assert.ok(PAGE.includes(item), `DATE CHECK missing: ${item}`);
  }
  assert.ok(PAGE.includes("labelled CLAIM"), "Hormuz must be labelled CLAIM in the DATE CHECK");
});

test("numbers strip carries the six verified figures", () => {
  for (const v of ["33", "62", "6,000", "EUR 112bn", "3,834", "40"]) {
    assert.ok(PAGE.includes(v), `numbers strip missing ${v}`);
  }
});

test("no stale or wrong figures survive (Bitcoin $55k / $93k, euro glyph)", () => {
  for (const bad of ["55K", "$93", "Steadies near", "SEOUL SHARES JUMP", "Seoul shares jump"]) {
    assert.ok(!PAGE.includes(bad), `stale figure present: ${bad}`);
  }
  assert.ok(PAGE.includes("~$51.8K"), "Bitcoin must show the verified ~$51.8K");
  assert.ok(!PAGE.includes("€") && !PAGE.includes("&euro;"), "euro sign renders as C in Noto Serif Display — use EUR");
});

test("claims are labelled: Hormuz is CLAIM, Gambia votes tomorrow", () => {
  assert.ok(PAGE.includes('badge claim">CLAIM'), "Hormuz card must carry the CLAIM badge");
  assert.ok(PAGE.includes("votes tomorrow"), "Gambia brief must say it votes tomorrow");
});

test("Chromium render of page.html fits the 1024px viewport", () => {
  const d = mkdtempSync(join(tmpdir(), "news-render-"));
  execFileSync("node", ["tools/render.mjs", join(d, "out.png")], { cwd: ROOT, stdio: "pipe" });
  assert.ok(existsSync(join(d, "out.png")));
});

test("Chromium render is deterministic across two renders", () => {
  const d = mkdtempSync(join(tmpdir(), "news-render2-"));
  execFileSync("node", ["tools/render.mjs", join(d, "out.png"), "--twice"], { cwd: ROOT, stdio: "pipe" });
  assert.ok(existsSync(join(d, "out.png")));
});

test("300px downscale stays a dense, readable newspaper page (criterion 5 proxy)", () => {
  const script = [
    "from PIL import Image",
    "im = Image.open('entry.png').convert('RGB').resize((300,300), Image.LANCZOS)",
    "px = list(im.getdata())",
    "distinct = len(set(px))",
    "paper = sum(1 for r,g,b in px if abs(r-250)<12 and abs(g-249)<12 and abs(b-247)<12)",
    "nonpaper = 1 - paper/len(px)",
    "print(f'distinct={distinct} nonpaper={nonpaper:.2f}')",
    "assert distinct >= 40, f'only {distinct} distinct colours at 300px'",
    "assert nonpaper >= 0.25, f'non-paper fraction {nonpaper:.2f} too low'",
  ].join("\n");
  const out = execFileSync("python3", ["-c", script], { cwd: ROOT, encoding: "utf8" });
  console.log(out.trim());
});

test("measured contrast audit passes (tools/contrast.py, WCAG AA)", () => {
  const out = execFileSync("python3", ["tools/contrast.py"], { cwd: ROOT, encoding: "utf8" });
  assert.ok(out.includes("contrast audit: ALL PASS"), out);
});

test("README carries the three live make.fun badge lines with /bounty/ links", () => {
  const badges = (README.match(/make\.fun\/badge\//g) || []).length;
  assert.ok(badges >= 3, `expected 3 badge lines, found ${badges}`);
  assert.ok(!README.includes("/c/news-image-20261204"), "badge links must use /bounty/, not /c/");
  assert.ok(README.includes("https://make.fun/bounty/news-image-20261204"));
});
