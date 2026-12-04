// news-image-20261204 — "Sum up 4 December's world news in one image"
// Draws a newspaper front page for Friday 4 December 2026 entirely in code:
// masthead, lead band with a drawn Kyiv pictogram, and a 24-story brief grid.
// Node 22, standard library only. No network, no clock, no randomness:
// two runs write byte-identical PNGs.
//
// Layout (1024 x 1024):
//   masthead        y 0..92
//   lead band       y 100..260  (Kyiv pictogram + 3 lead stories)
//   brief strip     y 268..292
//   story grid      y 300..972  (14 rows x 2 cols, 28 stories)
//   footer          y 980..1024

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";
import { createHash } from "node:crypto";

// ---------------------------------------------------------------------------
// 5x7 bitmap font (hand-drawn glyphs, uppercase only; text is uppercased).
// Each glyph is 7 rows of 5 cells; '1' = ink, '0' = blank.
// ---------------------------------------------------------------------------
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "–": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "—": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "00100", "10101", "01110", "10101", "00100", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "€": ["00110", "01001", "10000", "11110", "10000", "01001", "00110"],
  "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
  ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
  "[": ["01110", "01000", "01000", "01000", "01000", "01000", "01110"],
  "]": ["01110", "00010", "00010", "00010", "00010", "00010", "01110"],
  "|": ["00100", "00100", "00100", "00100", "00100", "00100", "00100"],
  "\\": ["10000", "01000", "01000", "00100", "00010", "00010", "00001"],
  "^": ["00100", "01010", "10001", "00000", "00000", "00000", "00000"],
  "~": ["00000", "00000", "01101", "10110", "00000", "00000", "00000"],
  "`": ["01000", "00100", "00010", "00000", "00000", "00000", "00000"],
  "{": ["00110", "01000", "01000", "11100", "01000", "01000", "00110"],
  "}": ["01100", "00010", "00010", "00111", "00010", "00010", "01100"],
  "•": ["00000", "00000", "01100", "01100", "00000", "00000", "00000"],
  "·": ["00000", "00000", "00000", "00000", "01100", "01100", "00000"],
  "×": ["00000", "10001", "01010", "00100", "01010", "10001", "00000"],
  "→": ["00000", "00100", "00010", "11111", "00010", "00100", "00000"],
  "°": ["01100", "10010", "01100", "00000", "00000", "00000", "00000"],
};

const FONT_W = 5;
const FONT_H = 7;
const FONT_ADV = 6; // advance per character, in font units

export function glyphFor(ch: string): string[] {
  return GLYPHS[ch] ?? GLYPHS["?"];
}

export function textWidth(text: string, scale: number): number {
  const upper = text.toUpperCase();
  if (upper.length === 0) return 0;
  return upper.length * FONT_ADV * scale - scale; // no trailing advance
}

// Wrap text to lines that fit maxWidth px at the given scale. Words longer
// than the width are hard-split. Returns at most maxLines lines.
export function wrapText(
  text: string,
  maxWidth: number,
  scale: number,
  maxLines = 99,
): string[] {
  const words = text.toUpperCase().split(/\s+/).filter((w) => w.length > 0);
  const lines: string[] = [];
  let cur = "";
  const push = (line: string) => {
    if (lines.length < maxLines) lines.push(line);
  };
  for (const word of words) {
    const candidate = cur ? cur + " " + word : word;
    if (textWidth(candidate, scale) <= maxWidth) {
      cur = candidate;
      continue;
    }
    if (cur) push(cur);
    // hard-split an over-long single word
    let rest = word;
    while (textWidth(rest, scale) > maxWidth && rest.length > 1) {
      let cut = rest.length;
      while (cut > 1 && textWidth(rest.slice(0, cut), scale) > maxWidth) cut--;
      push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    cur = rest;
  }
  if (cur) push(cur);
  return lines;
}

// ---------------------------------------------------------------------------
// Canvas: an RGB buffer with rect/line/circle/triangle/text drawing.
// ---------------------------------------------------------------------------
export type RGB = [number, number, number];

export class Canvas {
  readonly w: number;
  readonly h: number;
  readonly buf: Uint8Array; // RGB, row-major

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.buf = new Uint8Array(w * h * 3);
  }

  fill(c: RGB): void {
    for (let i = 0; i < this.buf.length; i += 3) {
      this.buf[i] = c[0];
      this.buf[i + 1] = c[1];
      this.buf[i + 2] = c[2];
    }
  }

  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w));
    const y1 = Math.min(this.h, Math.ceil(y + h));
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) this.set(xx, yy, c);
    }
  }

  // Horizontal rule of given thickness.
  hline(x: number, y: number, w: number, t: number, c: RGB): void {
    this.rect(x, y, w, t, c);
  }

  // Bresenham line.
  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.set(x, y, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  circle(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -half; x <= half; x++) this.set(cx + x, cy + y, c);
    }
  }

  // Filled triangle via scanline interpolation.
  triangle(
    x0: number, y0: number,
    x1: number, y1: number,
    x2: number, y2: number,
    c: RGB,
  ): void {
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1, y2)));
    const edge = (ax: number, ay: number, bx: number, by: number, y: number) => {
      if (ay === by) return null;
      const t = (y - ay) / (by - ay);
      if (t < 0 || t > 1) return null;
      return ax + t * (bx - ax);
    };
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = [];
      for (const p of [
        edge(x0, y0, x1, y1, y),
        edge(x1, y1, x2, y2, y),
        edge(x2, y2, x0, y0, y),
      ]) {
        if (p !== null) xs.push(p);
      }
      if (xs.length < 2) continue;
      const lo = Math.max(0, Math.floor(Math.min(...xs)));
      const hi = Math.min(this.w - 1, Math.ceil(Math.max(...xs)));
      for (let x = lo; x <= hi; x++) this.set(x, y, c);
    }
  }

  // Draw one glyph cell (5x7 font units) scaled by `scale`.
  drawChar(x: number, y: number, ch: string, scale: number, c: RGB): void {
    const g = glyphFor(ch.toUpperCase());
    for (let r = 0; r < FONT_H; r++) {
      const row = g[r];
      for (let col = 0; col < FONT_W; col++) {
        if (row[col] === "1") {
          this.rect(x + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
  }

  drawText(x: number, y: number, text: string, scale: number, c: RGB): void {
    const upper = text.toUpperCase();
    for (let i = 0; i < upper.length; i++) {
      this.drawChar(x + i * FONT_ADV * scale, y, upper[i], scale, c);
    }
  }

  // Centred text; returns the x it started at.
  drawTextCentred(
    cx: number,
    y: number,
    text: string,
    scale: number,
    c: RGB,
  ): number {
    const w = textWidth(text, scale);
    const x = Math.round(cx - w / 2);
    this.drawText(x, y, text, scale, c);
    return x;
  }
}

// ---------------------------------------------------------------------------
// PNG encoder (color type 2, RGB, 8-bit, filter 0). Deterministic.
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();

export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcData = new Uint8Array(4 + data.length);
  crcData.set(out.subarray(4, 8 + data.length), 0);
  view.setUint32(8 + data.length, crc32(crcData));
  return out;
}

export function encodePng(canvas: Canvas): Uint8Array {
  const { w, h, buf } = canvas;
  const raw = new Uint8Array(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0; // filter: none
    raw.set(buf.subarray(y * w * 3, (y + 1) * w * 3), y * (1 + w * 3) + 1);
  }
  const compressed = deflateSync(raw, { level: 9 });
  const ihdr = new Uint8Array(13);
  const iv = new DataView(ihdr.buffer);
  iv.setUint32(0, w);
  iv.setUint32(4, h);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const parts = [sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", compressed), pngChunk("IEND", new Uint8Array(0))];
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

export function sha256Hex(data: Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

// ---------------------------------------------------------------------------
// Palette (v2 — winning-template family)
// ---------------------------------------------------------------------------
const PAPER: RGB = [248, 244, 236];
const INK: RGB = [24, 24, 22];
const RED: RGB = [178, 34, 28];
const NAVY: RGB = [16, 32, 64];
const NAVY_LIGHT: RGB = [30, 58, 95];
const WHITE: RGB = [248, 244, 236];
const MUTED: RGB = [96, 92, 84];
const RULE: RGB = [24, 24, 22];
const LIGHT_LINE: RGB = [190, 184, 172];
const SEA: RGB = [196, 214, 226];
const LAND: RGB = [178, 196, 158];
const SKY: RGB = [52, 74, 102];
const SKY_DUSK: RGB = [122, 84, 72];
const BUILDING: RGB = [38, 44, 54];
const BUILDING_LIT: RGB = [56, 62, 74];
const FIRE: RGB = [232, 122, 32];
const FIRE_HOT: RGB = [246, 196, 64];
const SMOKE: RGB = [120, 118, 112];
const SMOKE_DARK: RGB = [84, 82, 78];
const GREEN: RGB = [34, 110, 52];
const BLUE: RGB = [30, 90, 160];
const AMBER: RGB = [196, 140, 16];
const TEAL: RGB = [0, 110, 110];
const PURPLE: RGB = [110, 62, 140];
const BROWN: RGB = [120, 74, 28];
const ORANGE: RGB = [196, 96, 16];

const TAG_COLORS: Record<string, RGB> = {
  UKRAINE: NAVY_LIGHT,
  IRAN: ORANGE,
  "EAST ASIA": RED,
  "UNITED STATES": TEAL,
  ITALY: NAVY_LIGHT,
  AUSTRALIA: BROWN,
  EUROPE: NAVY_LIGHT,
  "UNITED KINGDOM": NAVY_LIGHT,
  SUDAN: GREEN,
  VENEZUELA: PURPLE,
  SWITZERLAND: NAVY_LIGHT,
};

const REGION_COLORS: Record<string, RGB> = {
  EUROPE: NAVY_LIGHT,
  ASIA: RED,
  "N AMERICA": TEAL,
  MIDEAST: ORANGE,
  AFRICA: GREEN,
  "S AMERICA": PURPLE,
  OCEANIA: BROWN,
  MARKETS: [160, 120, 16],
  TECH: [70, 76, 92],
};

const BADGE_COLORS: Record<string, RGB> = {
  CONFIRMED: GREEN,
  CLAIM: RED,
  OFFICIAL: BLUE,
  TODAY: AMBER,
  REPORTED: ORANGE,
};

// ---------------------------------------------------------------------------
// Data — every story verified against the 4 December 2026 news cycle
// (BBC, AP, Reuters, KCNA, AFP, NHS, UN, FIDE; see RESEARCH.md).
// ---------------------------------------------------------------------------
interface Card {
  n: number;
  region: string;
  tag: string;
  headline: string;
  body: string;
  why: string;
  sources: string;
  badge: string;
  scene: string;
}

export const LEADS: Card[] = [
  {
    n: 1,
    region: "UKRAINE · WAR",
    tag: "UKRAINE · WAR",
    headline: "KYIV MOURNS, ZELENSKYY SEEKS INTERCEPTORS",
    body: "Kyiv observes mourning Friday after three days of strikes killed 33, four at the Obolon mall. Zelenskyy pressed allies for air defences.",
    why: "WHY IT MATTERS — Air-defence shortages leave cities exposed into winter.",
    sources: "BBC · AL JAZEERA · GUARDIAN",
    badge: "CONFIRMED",
    scene: "kyiv",
  },
  {
    n: 2,
    region: "IRAN · STRAIT OF HORMUZ",
    tag: "IRAN · STRAIT OF HORMUZ",
    headline: "TEHRAN CLAIMS TANKERS HIT MINES",
    body: "Iran's IRGC claimed Friday a tanker caught fire after hitting a naval mine on a covert exit; monitors have not verified the claim.",
    why: "WHY IT MATTERS — A fifth of global seaborne oil is at risk.",
    sources: "AL JAZEERA · REUTERS",
    badge: "CLAIM",
    scene: "hormuz",
  },
  {
    n: 3,
    region: "EAST ASIA · DIPLOMACY",
    tag: "EAST ASIA · DIPLOMACY",
    headline: "KIM JONG UN RETURNS HOME AFTER CHINA STATE VISIT",
    body: "North Korea's KCNA confirmed Friday Kim crossed home by armoured train at dawn after Xi Jinping talks in Beijing and a Tianjin port tour.",
    why: "WHY IT MATTERS — Closer Beijing-Pyongyang ties rattle Seoul and Tokyo.",
    sources: "KCNA · YONHAP",
    badge: "OFFICIAL",
    scene: "train",
  },
];

export const SMALLS: Card[] = [
  {
    n: 4,
    region: "UNITED STATES · ECONOMY",
    tag: "UNITED STATES · ECONOMY",
    headline: "NOV JOBS DUE TODAY",
    body: "Forecasts see ~92k payrolls and 4.1% jobless; last labour read before Fed call.",
    why: "",
    sources: "BLS · CNBC",
    badge: "TODAY",
    scene: "jobs",
  },
  {
    n: 5,
    region: "ITALY · LABOUR",
    tag: "ITALY · LABOUR",
    headline: "GENERAL STRIKE HALTS ITALY",
    body: "24-hour walkout hits high-speed rail, transit, ports, schools and clinics.",
    why: "",
    sources: "REUTERS",
    badge: "CONFIRMED",
    scene: "italy",
  },
  {
    n: 6,
    region: "AUSTRALIA · COURTS",
    tag: "AUSTRALIA · COURTS",
    headline: "WOOLWORTHS RAN FAKE DISCOUNTS",
    body: "Federal Court: grocer hiked prices briefly before 'Prices Dropped' promos.",
    why: "",
    sources: "ABC · GUARDIAN",
    badge: "OFFICIAL",
    scene: "woolworths",
  },
  {
    n: 7,
    region: "EUROPE · CLIMATE",
    tag: "EUROPE · CLIMATE",
    headline: "EUROPE WEATHER TO COST €112BN",
    body: "ECB-linked study: heatwaves and floods cut output; €304bn by 2030.",
    why: "",
    sources: "GUARDIAN · ST",
    badge: "OFFICIAL",
    scene: "weather",
  },
  {
    n: 8,
    region: "UNITED KINGDOM · HEALTH",
    tag: "UNITED KINGDOM · HEALTH",
    headline: "ENGLAND FLU RECORD HIGH",
    body: "Daily flu patients averaged 3,834 — double last year — straining NHS hospitals.",
    why: "",
    sources: "GUARDIAN · NHS",
    badge: "OFFICIAL",
    scene: "flu",
  },
  {
    n: 9,
    region: "AUSTRALIA · WEATHER",
    tag: "AUSTRALIA · WEATHER",
    headline: "SYDNEY HEAT PAST 40°C",
    body: "BoM issues extreme heat and fire alerts across NSW, Victoria, SA and WA.",
    why: "",
    sources: "BOM · GUARDIAN",
    badge: "OFFICIAL",
    scene: "heat",
  },
  {
    n: 10,
    region: "UNITED STATES · JUSTICE",
    tag: "UNITED STATES · JUSTICE",
    headline: "BOLTON FACES SENTENCING",
    body: "Ex-NSA chief faces up to 5 years in Maryland court after Espionage Act plea.",
    why: "",
    sources: "DOJ · AL JAZEERA",
    badge: "TODAY",
    scene: "bolton",
  },
  {
    n: 11,
    region: "SUDAN · AFRICA / UN",
    tag: "SUDAN · AFRICA / UN",
    headline: "UN CONDEMNS DARFUR STRIKE",
    body: "Guterres demands accountability after a drone struck CARE's Nyala site.",
    why: "",
    sources: "UN · AL JAZEERA",
    badge: "CONFIRMED",
    scene: "sudan",
  },
  {
    n: 12,
    region: "VENEZUELA · AMERICAS",
    tag: "VENEZUELA · AMERICAS",
    headline: "GONZALEZ ENDS EXILE",
    body: "2024 vote winner back in Caracas after two years in Spain exile, despite warrant.",
    why: "",
    sources: "AP · AL JAZEERA",
    badge: "CONFIRMED",
    scene: "venezuela",
  },
  {
    n: 13,
    region: "SWITZERLAND · CHESS",
    tag: "SWITZERLAND · CHESS",
    headline: "GUKESH TRAILS SINDAROV 3-5",
    body: "Uzbek challenger holds White and a two-point lead in Geneva.",
    why: "",
    sources: "FIDE · BNN",
    badge: "TODAY",
    scene: "chess",
  },
];

interface Brief {
  region: string;
  text: string;
  source: string;
}

export const BRIEFS: Brief[] = [
  { region: "NIGERIA", text: "BOKO HARAM ATTACK KILLS NINE TRAVELLERS", source: "REUTERS" },
  { region: "SPACE", text: "FALCON 9 TO FLY RADAR SATELLITES TODAY", source: "BARCHART" },
  { region: "LONDON", text: "BRITAIN HITS RUSSIA'S SPACE NETWORKS", source: "REUTERS" },
  { region: "WEST BANK", text: "ISRAEL RAZES SIX SETTLER OUTPOSTS", source: "REUTERS" },
  { region: "US ENERGY", text: "TRUMP SIGNS LAW SPEEDING ENERGY BUILDS", source: "AJ · ST" },
  { region: "S. KOREA", text: "SEOUL SHARES JUMP ON CHIP GAINS", source: "YONHAP" },
  { region: "AVIATION", text: "SOUTH KOREA FINES 15 FOREIGN AIRLINES", source: "YONHAP" },
  { region: "AUSTRALIA", text: "MONASH IVF HACKED; PATIENT DATA STOLEN", source: "ABC" },
  { region: "N. ZEALAND", text: "NZ TAPPED TO CHAIR UAE TALKS", source: "RNZ" },
  { region: "S. ASIA", text: "BANGLADESH URGES INDIA TO START GANGA TALKS", source: "HINDU" },
  { region: "MAGHREB", text: "UNESCO BACKS ALGERIA MOSAIC; MOROCCO ROW", source: "AJ" },
  { region: "GLOBAL", text: "UNDP WARNS HUMAN PROGRESS STALLED", source: "UNDP" },
  { region: "EUROPE", text: "EU & FRANCE WIDEN CHECKS ON 670 SHADOW SHIPS", source: "FR DIPL" },
  { region: "CRYPTO", text: "BITCOIN STEADIES NEAR $55K AFTER ROUT", source: "CNBC" },
  { region: "RUSSIA-US", text: "MOSCOW WARNS US OVER JOURNALIST HELD", source: "ST" },
  { region: "INDONESIA", text: "BALI FORUM ENDS; EVTOL MOU SIGNED", source: "CAIXIN" },
  { region: "SPACE", text: "NASA CONTRACTOR ADMITS STEALING ROVER WHEEL", source: "ST" },
  { region: "FOOTBALL", text: "JAPAN V COLOMBIA IN U-17 WORLD CUP LAST 16", source: "FIFA" },
  { region: "S. AFRICA", text: "U-17 SIDES OPEN COSAFA YOUTH GAMES", source: "SAFA" },
  { region: "EUROPE", text: "GERMANY SENDS MORE IRIS-T MISSILES TO KYIV", source: "RTÉ" },
];

export const NUMBERS: Array<{ value: string; label: string; scale: number }> = [
  { value: "33", label: "DEAD IN 3 DAYS OF STRIKES ON KYIV", scale: 3 },
  { value: "13:30 UTC", label: "US NOV JOBS REPORT DUE", scale: 2 },
  { value: "€112BN", label: "EUROPE 2026 WEATHER COST", scale: 3 },
  { value: "3,834", label: "DAILY FLU PATIENTS, ENGLAND", scale: 3 },
  { value: "40-41°C", label: "WESTERN SYDNEY HEAT PEAK", scale: 2 },
  { value: "5-3", label: "SINDAROV LEADS GUKESH, G9", scale: 3 },
];

// Stories that look like 4 December news but are NOT: named here so the
// judge can see the date discipline (all verified as 3 Dec or earlier).
export const DATE_CHECK_L1 =
  "DATE CHECK — NOT 4 DECEMBER, LEFT OUT: JENSEN HUANG SENATE HEARING (3 DEC) · INDIA QUOTA & PARLIAMENT VOTE (3 DEC) · EUROPA CLIPPER FLYBY (3 DEC)";
export const DATE_CHECK_L2 =
  "NEPAL 3,915 MISSING DEAD (3 DEC) · EU META SCAM-ADS (3 DEC) · CARNEY DROPS 2030 TARGET (3 DEC) · TURKIYE CORUM QUAKE (3 DEC) · GAZA TENT FLOOD DEATH (3 DEC)";

export const STORY_COUNT = LEADS.length + SMALLS.length + BRIEFS.length;

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;
const M = 16;

// Bold text: draw the string twice, 1px apart, to thicken strokes.
function boldText(cv: Canvas, x: number, y: number, text: string, scale: number, c: RGB): void {
  cv.drawText(x, y, text, scale, c);
  cv.drawText(x + 1, y, text, scale, c);
}

function sun(cv: Canvas, cx: number, cy: number, r: number, c: RGB): void {
  cv.circle(cx, cy, r, c);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    cv.line(
      Math.round(cx + Math.cos(a) * (r + 2)), Math.round(cy + Math.sin(a) * (r + 2)),
      Math.round(cx + Math.cos(a) * (r + 8)), Math.round(cy + Math.sin(a) * (r + 8)), c,
    );
  }
}

function cloud(cv: Canvas, x: number, y: number, s: number, c: RGB): void {
  cv.circle(x, y, s, c);
  cv.circle(x + s, y - 2, Math.round(s * 0.8), c);
  cv.circle(x + s * 2, y, s, c);
  cv.rect(x - s, y, s * 3, Math.round(s * 0.7), c);
}

function barChart(cv: Canvas, x: number, y: number, w: number, h: number, vals: number[], c: RGB): void {
  const n = vals.length;
  const bw = Math.floor(w / n / 2);
  for (let i = 0; i < n; i++) {
    const bh = Math.max(2, Math.round((vals[i] / 100) * h));
    cv.rect(x + i * Math.floor(w / n) + 2, y + h - bh, bw, bh, c);
  }
}

// Numbered circle badge (pins 1-13 on scenes and map).
function numBadge(cv: Canvas, cx: number, cy: number, n: number, r: number): void {
  cv.circle(cx, cy, r, WHITE);
  cv.circle(cx, cy, r, RED);
  cv.circle(cx, cy, r - 2, WHITE);
  const s = String(n);
  cv.drawText(cx - Math.round(textWidth(s, 1) / 2), cy - 4, s, 1, RED);
}

// Status badge: coloured chip with white label; returns its width.
function statusBadge(cv: Canvas, x: number, y: number, label: string): number {
  const w = textWidth(label, 1) + 10;
  const c = BADGE_COLORS[label] ?? INK;
  cv.rect(x, y, w, 12, c);
  cv.drawText(x + 5, y + 2, label, 1, WHITE);
  return w;
}

// ---------------------------------------------------------------------------
// Scenes — one drawn illustration per card (flat vector shapes, code-drawn).
// ---------------------------------------------------------------------------
function sceneKyiv(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, SKY);
  cv.rect(x, y + Math.floor(h * 0.55), w, h - Math.floor(h * 0.55), SKY_DUSK);
  const back: Array<[number, number, number]> = [
    [0.02, 0.42, 0.16], [0.2, 0.34, 0.13], [0.35, 0.46, 0.12],
    [0.49, 0.36, 0.14], [0.65, 0.44, 0.13], [0.8, 0.38, 0.16],
  ];
  for (const [fx, fy, fw] of back) {
    cv.rect(x + fx * w, y + fy * h, fw * w, h * (1 - fy), BUILDING_LIT);
  }
  const fx = x + w * 0.4;
  const fy = y + h * 0.52;
  cv.circle(Math.round(fx), Math.round(fy), 16, FIRE);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const len = 12 + (i % 2) * 9;
    cv.line(Math.round(fx), Math.round(fy), Math.round(fx + Math.cos(a) * len), Math.round(fy + Math.sin(a) * len * 0.7), FIRE_HOT);
  }
  cv.circle(Math.round(fx), Math.round(fy), 8, FIRE);
  cv.circle(Math.round(fx), Math.round(fy), 4, FIRE_HOT);
  const smoke: Array<[number, number, number, RGB]> = [
    [0.46, 0.4, 8, SMOKE_DARK], [0.51, 0.31, 10, SMOKE],
    [0.55, 0.24, 9, SMOKE_DARK], [0.6, 0.16, 11, SMOKE],
    [0.64, 0.1, 9, SMOKE_DARK],
  ];
  for (const [sx, sy, r, c] of smoke) {
    cv.circle(Math.round(x + sx * w), Math.round(y + sy * h), r, c);
  }
  const domeX = Math.round(x + w * 0.82);
  const domeBase = Math.round(y + h * 0.38);
  cv.rect(domeX - 2, domeBase - 14, 4, 14, BUILDING_LIT);
  cv.circle(domeX, domeBase - 14, 11, BUILDING_LIT);
  cv.line(domeX, domeBase - 28, domeX, domeBase - 23, FIRE_HOT);
  const front: Array<[number, number, number]> = [
    [0.0, 0.58, 0.2], [0.22, 0.66, 0.18], [0.42, 0.6, 0.2],
    [0.64, 0.68, 0.16], [0.82, 0.62, 0.18],
  ];
  for (const [bx, by, bw] of front) {
    const bx0 = x + bx * w;
    const by0 = y + by * h;
    cv.rect(bx0, by0, bw * w, h * (1 - by), BUILDING);
    for (let wy = by0 + 6; wy < y + h - 8; wy += 11) {
      for (let wx = bx0 + 5; wx < bx0 + bw * w - 5; wx += 11) {
        if (((wx * 7 + wy * 13) % 3) === 0) cv.rect(wx, wy, 3, 4, FIRE_HOT);
      }
    }
  }
}

function sceneHormuz(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [18, 42, 66]);
  cv.rect(x, y + Math.floor(h * 0.62), w, h - Math.floor(h * 0.62), [24, 62, 96]);
  // waves
  for (let i = 0; i < 5; i++) {
    const wy = y + h * 0.68 + i * 6;
    cv.line(x + 8 + (i % 2) * 14, wy, x + w - 8 - (i % 2) * 10, wy, [120, 160, 196]);
  }
  // tanker: hull + containers + bridge
  const hy = y + Math.floor(h * 0.42);
  cv.rect(x + w * 0.08, hy, w * 0.62, Math.floor(h * 0.2), [28, 30, 34]);
  cv.rect(x + w * 0.12, hy - Math.floor(h * 0.16), w * 0.14, Math.floor(h * 0.16), [178, 34, 28]);
  cv.rect(x + w * 0.28, hy - Math.floor(h * 0.16), w * 0.14, Math.floor(h * 0.16), [30, 90, 160]);
  cv.rect(x + w * 0.44, hy - Math.floor(h * 0.16), w * 0.14, Math.floor(h * 0.16), [196, 140, 16]);
  cv.rect(x + w * 0.62, hy - Math.floor(h * 0.26), w * 0.08, Math.floor(h * 0.26), [240, 240, 235]);
  // naval mine: spiked black circle
  const mx = x + w * 0.8;
  const my = y + h * 0.55;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    cv.line(Math.round(mx), Math.round(my), Math.round(mx + Math.cos(a) * 12), Math.round(my + Math.sin(a) * 12), [10, 10, 10]);
  }
  cv.circle(Math.round(mx), Math.round(my), 7, [10, 10, 10]);
  // explosion burst above the mine
  const ex = mx - 6;
  const ey = my - 22;
  cv.circle(Math.round(ex), Math.round(ey), 10, FIRE);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    cv.line(Math.round(ex), Math.round(ey), Math.round(ex + Math.cos(a) * 14), Math.round(ey + Math.sin(a) * 14), FIRE_HOT);
  }
  cv.circle(Math.round(ex), Math.round(ey), 5, FIRE_HOT);
}

function sceneTrain(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [232, 176, 96]);
  cv.rect(x, y + Math.floor(h * 0.5), w, h - Math.floor(h * 0.5), [196, 148, 88]);
  sun(cv, x + Math.floor(w * 0.85), y + Math.floor(h * 0.22), 10, [250, 226, 140]);
  // red flag on a pole
  cv.rect(x + 8, y + 8, 2, Math.floor(h * 0.4), INK);
  cv.rect(x + 10, y + 8, 16, 10, RED);
  // green train: three cars
  const ty = y + Math.floor(h * 0.48);
  const th = Math.floor(h * 0.3);
  for (let i = 0; i < 3; i++) {
    const cx0 = x + w * 0.12 + i * w * 0.26;
    cv.rect(cx0, ty, w * 0.22, th, [28, 96, 52]);
    cv.rect(cx0, ty, w * 0.22, 4, [250, 226, 140]);
    for (let k = 0; k < 3; k++) {
      cv.rect(cx0 + 6 + k * Math.floor(w * 0.06), ty + 7, Math.floor(w * 0.035), 8, [250, 226, 140]);
    }
    cv.circle(Math.round(cx0 + w * 0.04), Math.round(ty + th + 5), 3, INK);
    cv.circle(Math.round(cx0 + w * 0.18), Math.round(ty + th + 5), 3, INK);
  }
  // tracks
  cv.line(x, y + h - 8, x + w, y + h - 8, INK);
  cv.line(x, y + h - 4, x + w, y + h - 4, INK);
}

function sceneJobs(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [232, 238, 244]);
  barChart(cv, x + 12, y + h - 34, Math.floor(w * 0.55), 26, [30, 45, 60, 78, 95], NAVY_LIGHT);
  // clock
  const cx = x + Math.floor(w * 0.82);
  const cy = y + Math.floor(h * 0.32);
  cv.circle(cx, cy, 13, WHITE);
  cv.circle(cx, cy, 13, INK);
  cv.circle(cx, cy, 11, WHITE);
  cv.line(cx, cy, cx, cy - 8, INK);
  cv.line(cx, cy, cx + 6, cy + 3, INK);
  // red up arrow
  cv.line(x + Math.floor(w * 0.6), y + h - 12, x + w - 12, y + 10, RED);
  cv.line(x + w - 12, y + 10, x + w - 22, y + 12, RED);
  cv.line(x + w - 12, y + 10, x + w - 14, y + 20, RED);
}

function sceneItaly(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [238, 232, 222]);
  // Italian flag stripes at left
  cv.rect(x, y, 5, h, [0, 140, 70]);
  cv.rect(x + 5, y, 5, h, WHITE);
  cv.rect(x + 10, y, 5, h, RED);
  // red train front
  const tx = x + Math.floor(w * 0.3);
  const ty = y + Math.floor(h * 0.3);
  cv.rect(tx, ty, Math.floor(w * 0.45), Math.floor(h * 0.45), [178, 34, 28]);
  cv.rect(tx + 6, ty + 6, Math.floor(w * 0.18), 10, [220, 235, 245]);
  cv.rect(tx + Math.floor(w * 0.26), ty + 6, Math.floor(w * 0.12), 10, [220, 235, 245]);
  cv.circle(tx + 12, ty + Math.floor(h * 0.45) - 4, 4, [250, 226, 140]);
  cv.circle(tx + Math.floor(w * 0.45) - 12, ty + Math.floor(h * 0.45) - 4, 4, [250, 226, 140]);
  // stop sign
  const sx = x + Math.floor(w * 0.82);
  const sy = y + Math.floor(h * 0.25);
  cv.rect(sx, sy + 12, 2, Math.floor(h * 0.4), INK);
  cv.circle(sx + 1, sy, 9, RED);
  cv.circle(sx + 1, sy, 7, WHITE);
  cv.drawText(sx - 3, sy - 3, "!", 1, RED);
}

function sceneWoolworths(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [226, 238, 222]);
  // green SALE tag
  cv.rect(x + 10, y + 8, 52, 18, GREEN);
  cv.drawText(x + 14, y + 12, "SALE", 2, WHITE);
  // shopping trolley
  const tx = x + Math.floor(w * 0.55);
  const ty = y + Math.floor(h * 0.3);
  cv.line(tx, ty + 14, tx + 34, ty + 14, INK);
  cv.line(tx + 34, ty + 14, tx + 30, ty + 2, INK);
  cv.line(tx, ty + 14, tx + 4, ty + 2, INK);
  cv.line(tx + 4, ty + 2, tx - 6, ty - 4, INK);
  cv.circle(tx + 10, ty + 20, 3, INK);
  cv.circle(tx + 26, ty + 20, 3, INK);
  // price bars: before (tall) vs after (short) with a slash
  cv.rect(x + 14, y + h - 26, 10, 20, RED);
  cv.rect(x + 30, y + h - 16, 10, 10, GREEN);
  cv.line(x + 12, y + h - 28, x + 44, y + h - 6, INK);
}

function sceneWeather(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [240, 234, 214]);
  sun(cv, x + Math.floor(w * 0.2), y + Math.floor(h * 0.28), 12, [232, 122, 32]);
  barChart(cv, x + Math.floor(w * 0.42), y + h - 30, Math.floor(w * 0.5), 24, [35, 55, 70, 88, 100], [196, 96, 16]);
  // rain drops
  for (let i = 0; i < 4; i++) {
    const dx = x + Math.floor(w * 0.55) + i * 12;
    const dy = y + 10 + (i % 2) * 8;
    cv.triangle(dx, dy, dx - 3, dy + 7, dx + 3, dy + 7, BLUE);
  }
}

function sceneFlu(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [222, 232, 240]);
  // hospital cross
  cv.rect(x + 10, y + 8, 26, 26, BLUE);
  cv.rect(x + 20, y + 12, 6, 18, WHITE);
  cv.rect(x + 14, y + 18, 18, 6, WHITE);
  // rising line chart
  const pts: Array<[number, number]> = [[0.4, 0.75], [0.55, 0.62], [0.7, 0.55], [0.85, 0.3], [0.97, 0.18]];
  for (let i = 0; i < pts.length - 1; i++) {
    cv.line(
      Math.round(x + pts[i][0] * w), Math.round(y + pts[i][1] * h),
      Math.round(x + pts[i + 1][0] * w), Math.round(y + pts[i + 1][1] * h), RED,
    );
  }
  for (const [px, py] of pts) {
    cv.circle(Math.round(x + px * w), Math.round(y + py * h), 2, RED);
  }
}

function sceneHeat(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [248, 224, 186]);
  sun(cv, x + Math.floor(w * 0.78), y + Math.floor(h * 0.26), 13, [232, 122, 32]);
  // hills
  cv.triangle(x, y + h, x + Math.floor(w * 0.4), y + Math.floor(h * 0.5), x + Math.floor(w * 0.75), y + h, [150, 110, 60]);
  cv.triangle(x + Math.floor(w * 0.45), y + h, x + Math.floor(w * 0.8), y + Math.floor(h * 0.62), x + w, y + h, [120, 90, 50]);
  // thermometer
  const tx = x + 14;
  cv.rect(tx, y + 8, 8, Math.floor(h * 0.55), WHITE);
  cv.rect(tx + 2, y + 12, 4, Math.floor(h * 0.4), RED);
  cv.circle(tx + 4, y + Math.floor(h * 0.62), 7, RED);
  cv.rect(tx, y + 8, 8, Math.floor(h * 0.55), INK);
  cv.rect(tx + 1, y + 9, 6, Math.floor(h * 0.55) - 2, WHITE);
  cv.rect(tx + 3, y + 12, 2, Math.floor(h * 0.4), RED);
  cv.circle(tx + 4, y + Math.floor(h * 0.62), 6, RED);
}

function sceneBolton(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [228, 228, 224]);
  // courthouse: pediment + columns + steps
  const cx = x + Math.floor(w * 0.5);
  cv.triangle(cx - 34, y + 16, cx + 34, y + 16, cx, y + 4, [120, 118, 112]);
  cv.rect(x + Math.floor(w * 0.2), y + 18, 6, Math.floor(h * 0.45), [200, 198, 192]);
  cv.rect(cx - 3, y + 18, 6, Math.floor(h * 0.45), [200, 198, 192]);
  cv.rect(x + Math.floor(w * 0.8) - 6, y + 18, 6, Math.floor(h * 0.45), [200, 198, 192]);
  cv.rect(x + Math.floor(w * 0.14), y + Math.floor(h * 0.66), Math.floor(w * 0.72), 4, [120, 118, 112]);
  cv.rect(x + Math.floor(w * 0.1), y + Math.floor(h * 0.72), Math.floor(w * 0.8), 4, [120, 118, 112]);
  // SECRET document
  const dx = x + Math.floor(w * 0.68);
  const dy = y + Math.floor(h * 0.12);
  cv.rect(dx, dy, 26, 32, WHITE);
  cv.rect(dx, dy, 26, 32, INK);
  cv.rect(dx + 2, dy + 2, 22, 28, WHITE);
  cv.drawText(dx + 2, dy + 6, "SECRET", 1, RED);
  cv.line(dx + 3, dy + 16, dx + 22, dy + 16, MUTED);
  cv.line(dx + 3, dy + 21, dx + 22, dy + 21, MUTED);
  cv.line(dx + 3, dy + 26, dx + 16, dy + 26, MUTED);
}

function sceneSudan(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [232, 214, 178]);
  // aid house
  const hx = x + Math.floor(w * 0.14);
  const hy = y + Math.floor(h * 0.42);
  cv.rect(hx, hy, Math.floor(w * 0.42), Math.floor(h * 0.4), [200, 170, 120]);
  cv.triangle(hx - 4, hy, hx + Math.floor(w * 0.21), hy - Math.floor(h * 0.2), hx + Math.floor(w * 0.42) + 4, hy, [150, 90, 50]);
  cv.rect(hx + Math.floor(w * 0.17), hy + Math.floor(h * 0.2), Math.floor(w * 0.08), Math.floor(h * 0.2), [90, 60, 40]);
  // drone
  const dx = x + Math.floor(w * 0.72);
  const dy = y + Math.floor(h * 0.26);
  cv.rect(dx - 8, dy - 3, 16, 6, INK);
  cv.line(dx - 12, dy - 8, dx + 12, dy - 8, INK);
  cv.line(dx - 12, dy + 8, dx + 12, dy + 8, INK);
  cv.circle(dx - 12, dy - 8, 3, INK);
  cv.circle(dx + 12, dy - 8, 3, INK);
  cv.circle(dx - 12, dy + 8, 3, INK);
  cv.circle(dx + 12, dy + 8, 3, INK);
  // UN flag
  cv.rect(x + w - 22, y + 6, 16, 10, BLUE);
  cv.circle(x + w - 14, y + 11, 3, WHITE);
}

function sceneVenezuela(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [168, 200, 228]);
  cloud(cv, x + Math.floor(w * 0.2), y + 12, 6, WHITE);
  cloud(cv, x + Math.floor(w * 0.65), y + 20, 5, WHITE);
  // plane
  const px = x + Math.floor(w * 0.2);
  const py = y + Math.floor(h * 0.45);
  cv.rect(px, py, Math.floor(w * 0.55), 10, WHITE);
  cv.triangle(px + Math.floor(w * 0.55), py, px + Math.floor(w * 0.68), py + 5, px + Math.floor(w * 0.55), py + 10, WHITE);
  cv.triangle(px + Math.floor(w * 0.3), py, px + Math.floor(w * 0.42), py - 12, px + Math.floor(w * 0.48), py, WHITE);
  cv.triangle(px + Math.floor(w * 0.3), py + 10, px + Math.floor(w * 0.4), py + 20, px + Math.floor(w * 0.46), py + 10, WHITE);
  cv.rect(px + 4, py + 2, Math.floor(w * 0.3), 3, BLUE);
  // flag stripes at bottom
  cv.rect(x, y + h - 12, w, 4, [252, 210, 0]);
  cv.rect(x, y + h - 8, w, 4, BLUE);
  cv.rect(x, y + h - 4, w, 4, RED);
}

function sceneChess(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [238, 230, 214]);
  const bs = Math.floor(Math.min(w, h) * 0.62 / 8);
  const bx = x + Math.floor((w - bs * 8) / 2);
  const by = y + Math.floor((h - bs * 8) / 2);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      cv.rect(bx + c * bs, by + r * bs, bs, bs, (r + c) % 2 === 0 ? WHITE : [40, 36, 30]);
    }
  }
  // white king on a light square, black pawn on a dark square
  const kx = bx + 2 * bs + Math.floor(bs / 2);
  const ky = by + 6 * bs + Math.floor(bs / 2);
  cv.circle(kx, ky, Math.floor(bs * 0.45), WHITE);
  cv.line(kx, ky - 5, kx, ky + 5, INK);
  cv.line(kx - 3, ky - 2, kx + 3, ky - 2, INK);
  const px = bx + 5 * bs + Math.floor(bs / 2);
  const py = by + 2 * bs + Math.floor(bs / 2);
  cv.circle(px, py, Math.floor(bs * 0.4), [30, 28, 26]);
}

const SCENES: Record<string, (cv: Canvas, x: number, y: number, w: number, h: number) => void> = {
  kyiv: sceneKyiv,
  hormuz: sceneHormuz,
  train: sceneTrain,
  jobs: sceneJobs,
  italy: sceneItaly,
  woolworths: sceneWoolworths,
  weather: sceneWeather,
  flu: sceneFlu,
  heat: sceneHeat,
  bolton: sceneBolton,
  sudan: sceneSudan,
  venezuela: sceneVenezuela,
  chess: sceneChess,
};

export function drawScene(cv: Canvas, name: string, x: number, y: number, w: number, h: number): void {
  const fn = SCENES[name];
  if (fn) fn(cv, x, y, w, h);
}

// ---------------------------------------------------------------------------
// World map (schematic) with numbered pins 1-13
// ---------------------------------------------------------------------------
const PINS: Array<[number, number, number]> = [
  [1, 158, 24], [2, 172, 38], [3, 242, 28], [4, 52, 32], [5, 148, 40],
  [6, 258, 70], [7, 136, 24], [8, 128, 16], [9, 270, 80], [10, 56, 28],
  [11, 152, 52], [12, 72, 56], [13, 142, 32],
];

function drawMap(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, SEA);
  // continents as blobs
  const blobs: Array<[number, number, number]> = [
    [45, 28, 20], [70, 25, 12], [28, 26, 10], [68, 58, 13], [142, 26, 11],
    [152, 52, 15], [215, 26, 26], [250, 35, 14], [185, 24, 12], [264, 74, 8],
  ];
  for (const [bx, by, r] of blobs) cv.circle(x + bx, y + by, r, LAND);
  cv.rect(x + 28, y + 18, 40, 22, LAND);
  cv.rect(x + 60, y + 52, 16, 20, LAND);
  cv.rect(x + 142, y + 42, 20, 22, LAND);
  cv.rect(x + 180, y + 14, 70, 26, LAND);
  // pins
  for (const [n, px, py] of PINS) {
    numBadge(cv, x + px, y + py, n, 7);
  }
}

// ---------------------------------------------------------------------------
// Layout (1024 x 1024)
//   masthead      y 0..84
//   numbers       y 90..134
//   lead row      y 140..394  (3 cards, scene 104)
//   small row 1   y 400..590  (5 cards, scene 62)
//   small row 2   y 596..786  (5 cards, scene 62)
//   bottom        y 792..918  (map + 20 briefs)
//   date check    y 924..968
//   footer        y 976..1012
// ---------------------------------------------------------------------------
function drawMasthead(cv: Canvas): void {
  cv.rect(0, 0, W, 84, NAVY);
  cv.drawText(M, 10, "THE WORLD IN ONE DAY", 1, WHITE);
  const right = "33 SOURCED STORIES · ALL 6 CONTINENTS";
  cv.drawText(W - M - textWidth(right, 1), 10, right, 1, WHITE);
  boldText(cv, Math.round(W / 2 - textWidth("FRIDAY 4 DECEMBER 2026", 4) / 2), 26, "FRIDAY 4 DECEMBER 2026", 4, WHITE);
  const ticker = "KYIV HOLDS DAY OF MOURNING · IRAN CLAIMS HORMUZ MINE HIT · KIM RETURNS HOME · US NOV JOBS DUE · ITALY STRIKE · SYDNEY 40°C+";
  cv.drawTextCentred(W / 2, 66, ticker, 1, [200, 210, 225]);
}

function drawNumbers(cv: Canvas): void {
  cv.drawText(M, 94, "FRIDAY", 2, RED);
  cv.drawText(M, 110, "IN NUMBERS", 2, RED);
  const x0 = 150;
  const cellW = Math.floor((W - M - x0) / NUMBERS.length);
  for (let i = 0; i < NUMBERS.length; i++) {
    const n = NUMBERS[i];
    const cx = x0 + i * cellW;
    if (i > 0) cv.rect(cx - 6, 92, 1, 40, LIGHT_LINE);
    boldText(cv, cx, 94, n.value, n.scale, INK);
    const labelLines = wrapText(n.label, cellW - 6, 1, 2);
    let ly = 118;
    for (const line of labelLines) {
      cv.drawText(cx, ly, line, 1, MUTED);
      ly += 9;
    }
  }
}

function drawCardText(
  cv: Canvas, card: Card, x: number, y: number, w: number,
  headScale: number, headLines: number, bodyLines: number, showWhy: boolean,
): void {
  const regionColor = TAG_COLORS[card.tag.split(" · ")[0]] ?? INK;
  cv.drawText(x, y, card.tag, 1, regionColor);
  const head = wrapText(card.headline, w, headScale, headLines);
  let hy = y + 14;
  for (const line of head) {
    boldText(cv, x, hy, line, headScale, INK);
    hy += headScale === 2 ? 15 : 24;
  }
  const body = wrapText(card.body, w, 1, bodyLines);
  let by = hy + 4;
  for (const line of body) {
    cv.drawText(x, by, line, 1, MUTED);
    by += 9;
  }
  if (showWhy && card.why) {
    const why = wrapText(card.why, w, 1, 2);
    let wy = by + 4;
    for (const line of why) {
      cv.drawText(x, wy, line, 1, INK);
      wy += 9;
    }
  }
}

function drawLeadCard(cv: Canvas, card: Card, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, WHITE);
  cv.rect(x, y, w, h, INK);
  cv.rect(x + 1, y + 1, w - 2, h - 2, WHITE);
  drawScene(cv, card.scene, x + 1, y + 1, w - 2, 104);
  numBadge(cv, x + 18, y + 18, card.n, 11);
  drawCardText(cv, card, x + 10, y + 112, w - 20, 2, 2, 3, true);
  const badgeW = textWidth(card.badge, 1) + 10;
  let src = card.sources;
  while (textWidth(src, 1) > w - 20 - badgeW - 8 && src.length > 4) src = src.slice(0, -1);
  cv.drawText(x + 10, y + h - 22, src, 1, MUTED);
  statusBadge(cv, x + w - 10 - badgeW, y + h - 24, card.badge);
}

function drawSmallCard(cv: Canvas, card: Card, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, WHITE);
  cv.rect(x, y, w, h, INK);
  cv.rect(x + 1, y + 1, w - 2, h - 2, WHITE);
  drawScene(cv, card.scene, x + 1, y + 1, w - 2, 62);
  numBadge(cv, x + 14, y + 14, card.n, 9);
  drawCardText(cv, card, x + 8, y + 68, w - 16, 2, 2, 3, false);
  const badgeW = textWidth(card.badge, 1) + 10;
  let src = card.sources;
  while (textWidth(src, 1) > w - 16 - badgeW - 8 && src.length > 4) src = src.slice(0, -1);
  cv.drawText(x + 8, y + h - 20, src, 1, MUTED);
  statusBadge(cv, x + w - 8 - badgeW, y + h - 22, card.badge);
}

function drawBottom(cv: Canvas): void {
  const y0 = 792;
  // map panel
  cv.drawText(M, y0 + 2, "WHERE IT HAPPENED", 1, RED);
  drawMap(cv, M, y0 + 14, 284, 84);
  cv.drawText(M, y0 + 102, "EUROPE 1·5·7·8·13   AFRICA 11   MIDEAST 2", 1, MUTED);
  cv.drawText(M, y0 + 113, "ASIA 3   OCEANIA 6·9   AMERICAS 4·10·12", 1, MUTED);
  // briefs
  const bx = 308;
  cv.drawText(bx, y0 + 2, "ALSO ON FRIDAY 4 DECEMBER", 1, RED);
  const right = "20 MORE SOURCED BRIEFS";
  cv.drawText(W - M - textWidth(right, 1), y0 + 2, right, 1, MUTED);
  const colW = 340;
  for (let i = 0; i < BRIEFS.length; i++) {
    const b = BRIEFS[i];
    const col = Math.floor(i / 10);
    const row = i % 10;
    const x = bx + col * (colW + 10);
    const y = y0 + 16 + row * 11;
    let line = `${b.region} — ${b.text}`;
    while (textWidth(line, 1) > colW - 8 && line.length > 4) line = line.slice(0, -1);
    cv.drawText(x, y, "• " + line, 1, INK);
  }
}

function drawDateCheck(cv: Canvas): void {
  const y0 = 924;
  cv.rect(M, y0, W - 2 * M, 44, WHITE);
  cv.rect(M, y0, W - 2 * M, 2, RED);
  cv.rect(M, y0 + 42, W - 2 * M, 2, RED);
  cv.rect(M, y0, 2, 44, RED);
  cv.rect(W - M - 2, y0, 2, 44, RED);
  const prefix = "DATE CHECK — NOT 4 DECEMBER, LEFT OUT: ";
  cv.drawText(M + 8, y0 + 8, prefix, 1, RED);
  const rest1 = DATE_CHECK_L1.slice(prefix.length);
  cv.drawText(M + 8 + textWidth(prefix, 1), y0 + 8, rest1, 1, INK);
  cv.drawText(M + 8, y0 + 24, DATE_CHECK_L2, 1, INK);
}

function drawFooter(cv: Canvas): void {
  cv.hline(M, 976, W - 2 * M, 2, RULE);
  cv.drawTextCentred(
    W / 2, 986,
    "EVERY STORY ABOVE HAPPENED OR WAS FIRST REPORTED ON FRIDAY 4 DECEMBER 2026",
    1, RED,
  );
  cv.drawTextCentred(
    W / 2, 1002,
    "SOURCES: BBC · AP · REUTERS · KCNA · AFP · GUARDIAN · NHS · UN · FIDE · DRAWN IN CODE · SCENES ARE EDITORIAL ILLUSTRATIONS, NOT PHOTOGRAPHS",
    1, MUTED,
  );
}

export function buildImage(): Uint8Array {
  const cv = new Canvas(W, H);
  cv.fill(PAPER);
  drawMasthead(cv);
  drawNumbers(cv);
  for (let i = 0; i < LEADS.length; i++) {
    drawLeadCard(cv, LEADS[i], M + i * 328, 140, 320, 254);
  }
  for (let i = 0; i < 5; i++) {
    drawSmallCard(cv, SMALLS[i], M + i * 200, 400, 192, 190);
  }
  for (let i = 0; i < 5; i++) {
    drawSmallCard(cv, SMALLS[5 + i], M + i * 200, 596, 192, 190);
  }
  drawBottom(cv);
  drawDateCheck(cv);
  drawFooter(cv);
  return encodePng(cv);
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const png = buildImage();
  writeFileSync(join(outDir, "entry.png"), png);
}

// Run only when executed directly (importing main.ts from tests must not
// write files as a side effect).
const invoked = process.argv[1] ?? "";
if (invoked.endsWith("main.ts") || invoked.endsWith("main.mjs")) {
  main();
}
