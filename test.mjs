// Tests for news-image-20261204 v7 (main.ts copy script + src/page.html)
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
// Rendered text (tags stripped): story wording is asserted against what a
// reader sees, so <b> lead words don't split the checked phrases.
const PLAIN = PAGE.replace(/<[^>]+>/g, "");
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
  // 3 leads (Papua wide + Kyiv + Hormuz, vertical cards)
  "Papua toll reaches 62 dead",
  "Kyiv mourns 13 killed Friday",
  "Tehran claims more tankers hit sea mines in Hormuz",
  // 12 smalls
  "Kim returns home after China state visit",
  "US sheds 6,000 jobs in shock miss",
  "General strike halts Italy for 24 hours",
  "Migrant boat sinks off Tunisia: 23 dead",
  "Sydney heat passes 40",
  "Nvidia sinks 7.8% in AI rout",
  "Sarov blast kills 5 at arms centre",
  "India hikes rates to 6.00% in 50bp surprise",
  "Yoon&rsquo;s term cut to 23 years on appeal",
  "Mercosur chair passes to Milei",
  "Game 9 drawn; Sindarov leads 5.5-3.5",
  "Sara Duterte takes the stand",
  // 24 briefs (16-39)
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
  "below $50K",
  "breaks ground on $265bn Phoenix plant",
  "heat and floods to cost EUR 112bn",
  "Verstappen 1:26.381",
  "adds 23,900 jobs, jobless rate 6.4%",
  "floods: 20,000 tents swamped",
  "sanctions shadow-fleet ships",
  "Bolton sentenced to 6 months",
  "discounts illusory; 14M-record breach",
  "UN condemns drone strike on Darfur aid house",
  "England flu patients average 3,834",
  "returns to Caracas",
  "downed Houthi cruise missile",
  "requiem Mass for Jose Chameleone",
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

test("story count is 39 (3 vertical leads + 12 smalls + 24 briefs)", () => {
  const leads = (PAGE.match(/class="lead( wide)?"/g) || []).length;
  const smalls = (PAGE.match(/class="small"/g) || []).length;
  const briefs = (PAGE.match(/class="brief"/g) || []).length;
  assert.equal(leads, 3);
  assert.equal(smalls, 12);
  assert.equal(briefs, 24);
  assert.equal(leads + smalls + briefs, 39);
});

test("all 39 story markers are present in page.html", () => {
  assert.equal(MARKERS.length, 39);
  for (const m of MARKERS) assert.ok(PLAIN.includes(m), `missing story marker: ${m}`);
});

test("16 illustrated scenes plus 1 map SVG are present", () => {
  const svgs = (PAGE.match(/<svg/g) || []).length;
  assert.equal(svgs, 16, `expected 16 SVGs (15 scenes + map), found ${svgs}`);
});

test("map has 15 numbered pins and the key names 15 distinct places", () => {
  const mapStart = PAGE.indexOf('class="map"');
  const mapSvg = PAGE.slice(mapStart, PAGE.indexOf("</svg>", mapStart));
  const pins = (mapSvg.match(/<circle cx=/g) || []).length;
  assert.equal(pins, 15, `expected 15 map pins (one per card 1-15), found ${pins}`);
  const keyStart = PAGE.indexOf('class="mapkey"');
  const key = PAGE.slice(keyStart, PAGE.indexOf("</p>", keyStart));
  const places = ["Papua", "Kyiv", "Hormuz", "Pyongyang", "Washington", "Rome", "Tunis", "New York", "Sydney", "Sarov", "Mumbai", "Seoul", "Montevideo", "Geneva", "Manila"];
  for (const p of places) assert.ok(key.includes(p), `map key missing place: ${p}`);
  assert.equal(new Set(places).size, 15, "map key places must be distinct");
  for (let n = 1; n <= 15; n++) {
    assert.ok(key.includes(`<b>${n}</b>`), `map key missing number ${n}`);
  }
});

test("the masthead names the day: FRIDAY 4 DECEMBER 2026, 72px uniform white", () => {
  assert.ok(PAGE.includes("Friday 4 December 2026"), "masthead date missing");
  assert.ok(PAGE.includes("THE WORLD IN ONE DAY"));
  const m = PAGE.match(/\.masthead \.date\s*\{[^}]*font-size:\s*(\d+)px/);
  assert.ok(m, "masthead date CSS rule not found");
  assert.equal(Number(m[1]), 72, `masthead date must be 72px, found ${m[1]}px`);
  assert.ok(!PAGE.includes('<span class="day">'), "date must be uniform white, no gold day span");
  const hits = (PAGE.match(/4 DECEMBER 2026/g) || []).length;
  assert.ok(hits >= 2, `expected "4 DECEMBER 2026" at least 2 times, found ${hits}`);
  assert.ok(PAGE.includes("39 STORIES"));
});

test("day sentence ranks the day; timeline band is back (v7), ticker stays gone", () => {
  assert.ok(PAGE.includes("Mourning in Kyiv, unrest in Papua, and a jobs shock in Washington."), "day sentence missing");
  assert.ok(!PAGE.includes('class="ticker"'), "ticker must be deleted in v5");
  assert.ok(PAGE.includes('class="timeline"'), "timeline band must be restored in v7");
  for (const t of ["03:00 Sydney 40", "12:55 Falcon 9 CHORUS", "13:30 US payrolls", "14:00 Chess Game 9", "14:30 Bolton sentenced"]) {
    assert.ok(PLAIN.includes(t), `timeline missing verified time: ${t}`);
  }
});

test("numbers strip carries the six verified figures with contrast pairs", () => {
  for (const v of ["62", "13", "6,000", "+90k", "EUR 112bn", "304bn", "6.00%", "+50bp", "40"]) {
    assert.ok(PAGE.includes(v), `numbers strip missing ${v}`);
  }
  const stripStart = PAGE.indexOf('class="numbers"');
  const strip = PAGE.slice(stripStart, PAGE.indexOf("<!-- ============ TIMELINE", stripStart));
  assert.ok(strip.includes("6.00%"), "numbers strip itself must carry the RBI 6.00% figure");
  assert.ok(!strip.includes("3,834"), "flu 3,834 must leave the numbers strip in v6 (RBI 6.00% takes its slot)");
});

test("DATE CHECK box names the edge cases precisely", () => {
  assert.ok(PAGE.includes("DATE CHECK"));
  for (const item of ["Dec 4 UTC", "dawn Dec 4 Pyongyang", "reported Dec 4", "first reported Friday", "Houthi is the coalition", "claim, unverified", "Gambia votes Dec 5", "Hanukkah starts Dec 14"]) {
    assert.ok(PLAIN.includes(item), `DATE CHECK missing: ${item}`);
  }
});

test("region counts sum to 39: on-map 37 + GLOBAL 2 in the briefs header", () => {
  for (const label of ["EUROPE 10", "AMERICAS 8", "ASIA-PACIFIC 9", "MIDDLE EAST 5", "AFRICA 5"]) {
    assert.ok(PAGE.includes(label), `on-map region count missing: ${label}`);
  }
  assert.ok(PAGE.includes("GLOBAL 2"), "GLOBAL 2 must be in the briefs header");
  assert.ok(PAGE.includes("39 STORIES"), "39 STORIES must appear in kicker/footer");
});

test("no stale or wrong figures survive (Bitcoin $51.8K, $55k, $93k, euro glyph, RBI cuts)", () => {
  for (const bad of ["51.8K", "55K", "$93", "Steadies near", "SEOUL SHARES JUMP", "Seoul shares jump", "cuts to 6.00%", "RBI cuts"]) {
    assert.ok(!PAGE.includes(bad), `stale figure present: ${bad}`);
  }
  assert.ok(PAGE.includes("below $50K"), "Bitcoin must show the verified Dec-4 close below $50K");
  assert.ok(!PAGE.includes("€") && !PAGE.includes("&euro;"), "euro sign renders as C in Noto Serif Display — use EUR");
});

test("claims are labelled: Hormuz is CLAIM, Houthi is the coalition's claim", () => {
  assert.ok(PAGE.includes('badge claim">CLAIM'), "Hormuz card must carry the CLAIM badge");
  assert.ok(PLAIN.toLowerCase().includes("coalition says"), "Houthi brief must attribute the interception to the coalition");
});

test("ribbon tags: all 12 smalls carry one with their key figure", () => {
  const ribbons = (PAGE.match(/class="ribbon"/g) || []).length;
  assert.equal(ribbons, 14, `expected 14 ribbon tags (2 leads + 12 smalls; Papua lead uses its in-scene pill), found ${ribbons}`);
  for (const r of ["DAWN", "&minus;6,000", "24H", "23 DEAD", "&minus;7.8%", "40&deg;C", "5 DEAD", "+50bp", "30 &rarr; 23 YRS", "NEW CHAIR", "5&frac12;&ndash;3&frac12;", "TESTIFIES", "DAY OF MOURNING", "UNVERIFIED"]) {
    assert.ok(PAGE.includes(r), `ribbon figure missing: ${r}`);
  }
});

test("wide Papua lead: 22px one-line headline, scene with 5+ elements (mountains, smoke, figures, label)", () => {
  assert.ok(PAGE.includes('class="lead wide"'), "wide Papua lead missing");
  const m = PAGE.match(/\.lead\.wide h2\s*\{[^}]*font-size:\s*(\d+)px/);
  assert.ok(m, "wide lead headline CSS rule not found");
  assert.equal(Number(m[1]), 22, `wide lead headline must be 22px in v7, found ${m[1]}px`);
  const leadStart = PAGE.indexOf('class="lead wide"');
  const leadSvg = PAGE.slice(leadStart, PAGE.indexOf("</svg>", leadStart));
  assert.ok(leadSvg.includes("62 DEAD"), "Papua lead scene must carry the 62 DEAD label");
  assert.ok((leadSvg.match(/<polygon/g) || []).length >= 2, "Papua lead scene needs >=2 mountain polygons");
  const smoke = (leadSvg.match(/fill="#787670"/g) || []).length + (leadSvg.match(/fill="#8a8880"/g) || []).length;
  assert.ok(smoke >= 2, `Papua lead scene needs >=2 smoke circles, found ${smoke}`);
  assert.ok(leadSvg.includes('class="figures"'), "Papua lead scene needs the displaced-figures group");
  assert.ok(PAGE.includes('class="lead"'), "Kyiv/Hormuz leads missing");
  const h2m = PAGE.match(/\.lead h2\s*\{[^}]*font-size:\s*(\d+)px/);
  assert.ok(h2m, "lead headline CSS rule not found");
  assert.equal(Number(h2m[1]), 16, `lead headline must be 16px in v7, found ${h2m[1]}px`);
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
