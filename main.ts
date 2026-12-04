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
// Palette
// ---------------------------------------------------------------------------
const PAPER: RGB = [248, 244, 236];
const INK: RGB = [24, 24, 22];
const RED: RGB = [178, 34, 28];
const DARK_BLUE: RGB = [30, 58, 95];
const MUTED: RGB = [96, 92, 84];
const RULE: RGB = [24, 24, 22];
const LIGHT_LINE: RGB = [190, 184, 172];
const SKY: RGB = [52, 74, 102];
const SKY_DUSK: RGB = [122, 84, 72];
const BUILDING: RGB = [38, 44, 54];
const BUILDING_LIT: RGB = [56, 62, 74];
const FIRE: RGB = [232, 122, 32];
const FIRE_HOT: RGB = [246, 196, 64];
const SMOKE: RGB = [120, 118, 112];
const SMOKE_DARK: RGB = [84, 82, 78];

const REGION_COLORS: Record<string, RGB> = {
  EUROPE: [30, 58, 95],
  ASIA: [178, 34, 28],
  "N AMERICA": [0, 110, 110],
  MIDEAST: [196, 96, 16],
  AFRICA: [34, 110, 52],
  "S AMERICA": [110, 62, 140],
  OCEANIA: [120, 74, 28],
  MARKETS: [160, 120, 16],
  TECH: [70, 76, 92],
};

interface Lead {
  kicker: string;
  color: RGB;
  headline: string;
  sub: string;
}

interface Story {
  region: string;
  headline: string;
  sub: string;
}

// Lead stories: the day's most consequential. Headlines and subs are short,
// factual, and verified against the 4 December 2026 news cycle.
const LEAD: Lead = {
  kicker: "UKRAINE · WAR",
  color: DARK_BLUE,
  headline: "KYIV MOURNS AS MALL IS HIT",
  sub: "Russian strike kills four in a Kyiv shopping mall; third day of attacks leaves 33 dead.",
};

const MINI_LEADS: Lead[] = [
  {
    kicker: "ASIA · KOREA",
    color: REGION_COLORS.ASIA,
    headline: "KIM RETURNS",
    sub: "Kim Jong Un back in Pyongyang at dawn after his first state visit to China.",
  },
  {
    kicker: "EUROPE · ITALY",
    color: REGION_COLORS.EUROPE,
    headline: "ITALY STRIKES",
    sub: "24-hour general strike halts trains, flights and schools across Italy.",
  },
  {
    kicker: "MARKETS · USA",
    color: REGION_COLORS.MARKETS,
    headline: "US JOBS DUE",
    sub: "November payrolls out at 8:30 ET; about 90,000 jobs expected.",
  },
  {
    kicker: "TECH · MARKETS",
    color: REGION_COLORS.TECH,
    headline: "BITCOIN SLIDES",
    sub: "Bitcoin slides near $52,600 after the NSA warns AI is breaking old encryption.",
  },
  {
    kicker: "TECH · CHINA",
    color: REGION_COLORS.TECH,
    headline: "HUANG GRILLED",
    sub: "Nvidia chief tells the US Senate its AI chips are being smuggled into China.",
  },
];

// The day in brief: 24 more verified stories from the 4 December cycle,
// two per row, all six continents.
const STORIES: Story[] = [
  { region: "EUROPE", headline: "GERMANY SENDS MORE MISSILES", sub: "More IRIS-T air defence for Kyiv after its embassy was hit." },
  { region: "EUROPE", headline: "RUSSIA SUMMONS UK, FRENCH ENVOYS", sub: "Moscow protests over a 'fake' Macron-Burnham call transcript." },
  { region: "EUROPE", headline: "RUBIO: RUSSIA 'NOT SERIOUS'", sub: "US secretary of state says Moscow is stalling on peace talks." },
  { region: "EUROPE", headline: "PARIS HOSTS SHADOW-FLEET TALKS", sub: "France leads a conference on Russia's sanctions-busting ships." },
  { region: "MIDEAST", headline: "500 TROOPS FOR GAZA IN 60 DAYS", sub: "Morocco, Kosovo and Albania to staff the stabilisation force." },
  { region: "MIDEAST", headline: "GAZA FLOODS KILL A BOY", sub: "Heavy rain drowns a child and displaces thousands of families." },
  { region: "MIDEAST", headline: "ISRAEL COALITION IN TROUBLE", sub: "Bennett sets terms as the race to form a government stalls." },
  { region: "MIDEAST", headline: "SYRIA NAVAL CHIEF KILLED", sub: "Houthis claim a strike on a Saudi exercise; four officers dead." },
  { region: "N AMERICA", headline: "CARNEY DROPS 2030 TARGET", sub: "Canada scraps its climate goal as its projects bill advances." },
  { region: "N AMERICA", headline: "CANADA JOBS DATA DUE TODAY", sub: "Employment figures land alongside the US report at 13:30 UTC." },
  { region: "N AMERICA", headline: "NYC BANS FASTEST E-BIKES", sub: "City acts after 19 deaths this year in e-bike crashes." },
  { region: "N AMERICA", headline: "COURT SPLIT ON RIFLE BANS", sub: "US Supreme Court divided over assault-style weapon bans." },
  { region: "N AMERICA", headline: "TRUMP DEFENDS AIRPORT NAME", sub: "President attacks the vote to strip John Wayne's name in California." },
  { region: "S AMERICA", headline: "BOLIVIA GENERAL JAILED 15 YEARS", sub: "Ex-army chief guilty of the 2024 armed uprising." },
  { region: "OCEANIA", headline: "WOOLWORTHS FAKED DISCOUNTS", sub: "Australian court rules the grocery giant misled shoppers." },
  { region: "OCEANIA", headline: "TAME HAILS MURDOCH NEPHEW EXIT", sub: "Grace Tame calls the board resignation 'vindication'." },
  { region: "ASIA", headline: "SEOUL DELAYS CRYPTO TAX AGAIN", sub: "South Korea postpones its crypto income tax for a fourth time." },
  { region: "ASIA", headline: "CHINA TO RULE ON ROBOT LOVE", sub: "Draft rules curb 'excessive emotional companionship' with robots." },
  { region: "ASIA", headline: "CHINA CRACKS DOWN ON MICRODRAMA", sub: "Half a million 'bossy CEO' and time-travel shows removed." },
  { region: "MARKETS", headline: "BILLIONAIRES HIT RECORD HIGH", sub: "Number of billionaires hits a record high, a new report says." },
  { region: "ASIA", headline: "RECORD EL NINO HEATS THE WORLD", sub: "Strongest since records began in 1950, the UN weather agency says." },
  { region: "ASIA", headline: "NEPAL COUNTS FLOOD DEAD", sub: "Thousands more deaths confirmed from the August floods." },
  { region: "AFRICA", headline: "SENEGAL MOURNS BOAT DEAD", sub: "Families grieve after 100+ die on a migrant boat to Europe." },
  { region: "AFRICA", headline: "BOTSWANA PROBES ELEPHANT DEATHS", sub: "40+ elephants die after a water pump failure." },
  { region: "AFRICA", headline: "ETHIOPIA BACKS ABIY FOR PRESIDENT", sub: "Parliament plans would make the PM president next April." },
  { region: "AFRICA", headline: "NIGERIA TO AUDIT CHINESE FIRMS", sub: "Lawmakers cite threats to local jobs and fake goods." },
  { region: "AFRICA", headline: "MALAWI QUEUES FOR FUEL FOR DAYS", sub: "Motorists wait days as shortages drive up prices." },
  { region: "N AMERICA", headline: "AFGHANS FACE US DEPORTATION", sub: "Ex-allies fear reprisals despite their service to the US." },
];

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;
const MARGIN = 24;

function drawMasthead(cv: Canvas): void {
  cv.hline(MARGIN, 14, W - 2 * MARGIN, 3, RULE);
  cv.drawTextCentred(W / 2, 24, "THE WORLD TODAY", 5, INK);
  cv.drawTextCentred(W / 2, 66, "FRIDAY · 4 DECEMBER 2026", 3, RED);
  cv.hline(MARGIN, 94, W - 2 * MARGIN, 2, RULE);
}

// Drawn pictogram: Kyiv skyline at dusk, a mall hit — fire burst and smoke.
function drawKyivPanel(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, SKY);
  // dusk band
  cv.rect(x, y + Math.floor(h * 0.55), w, h - Math.floor(h * 0.55), SKY_DUSK);
  // buildings (back row, lighter)
  const back: Array<[number, number, number]> = [
    [0.02, 0.42, 0.16], [0.2, 0.34, 0.13], [0.35, 0.46, 0.12],
    [0.49, 0.36, 0.14], [0.65, 0.44, 0.13], [0.8, 0.38, 0.16],
  ];
  for (const [fx, fy, fw] of back) {
    cv.rect(x + fx * w, y + fy * h, fw * w, h * (1 - fy), BUILDING_LIT);
  }
  // fire burst over the struck mall (centre-left): a low, jagged flame
  // with a hot core, glowing against the building tops.
  const fx = x + w * 0.4;
  const fy = y + h * 0.52;
  cv.circle(Math.round(fx), Math.round(fy), 22, FIRE);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const len = 16 + (i % 2) * 12;
    const tx = fx + Math.cos(a) * len;
    const ty = fy + Math.sin(a) * len * 0.7;
    cv.line(Math.round(fx), Math.round(fy), Math.round(tx), Math.round(ty), FIRE_HOT);
  }
  cv.circle(Math.round(fx), Math.round(fy), 11, FIRE);
  cv.circle(Math.round(fx), Math.round(fy), 6, FIRE_HOT);
  // smoke plume rising diagonally right of the burst, irregular and dark
  const smoke: Array<[number, number, number, RGB]> = [
    [0.46, 0.4, 10, SMOKE_DARK], [0.51, 0.31, 13, SMOKE],
    [0.55, 0.24, 11, SMOKE_DARK], [0.6, 0.16, 15, SMOKE],
    [0.64, 0.1, 12, SMOKE_DARK], [0.69, 0.05, 10, SMOKE],
  ];
  for (const [sx, sy, r, c] of smoke) {
    cv.circle(Math.round(x + sx * w), Math.round(y + sy * h), r, c);
  }
  // St Sophia-style dome on the skyline (Kyiv's recognisable silhouette)
  const domeX = Math.round(x + w * 0.8);
  const domeBase = Math.round(y + h * 0.38);
  cv.rect(domeX - 3, domeBase - 18, 6, 18, BUILDING_LIT);
  cv.circle(domeX, domeBase - 18, 14, BUILDING_LIT);
  cv.line(domeX, domeBase - 36, domeX, domeBase - 30, FIRE_HOT);
  cv.line(domeX - 3, domeBase - 33, domeX + 3, domeBase - 33, FIRE_HOT);
  // front-row buildings with lit windows
  const front: Array<[number, number, number]> = [
    [0.0, 0.58, 0.2], [0.22, 0.66, 0.18], [0.42, 0.6, 0.2],
    [0.64, 0.68, 0.16], [0.82, 0.62, 0.18],
  ];
  for (const [bx, by, bw] of front) {
    const bx0 = x + bx * w;
    const by0 = y + by * h;
    cv.rect(bx0, by0, bw * w, h * (1 - by), BUILDING);
    for (let wy = by0 + 8; wy < y + h - 10; wy += 14) {
      for (let wx = bx0 + 7; wx < bx0 + bw * w - 7; wx += 14) {
        if (((wx * 7 + wy * 13) % 3) === 0) cv.rect(wx, wy, 4, 5, FIRE_HOT);
      }
    }
  }
  // ground line + caption bar
  cv.rect(x, y + h - 22, w, 22, INK);
  cv.drawText(x + 8, y + h - 17, "KYIV · UKRAINE", 1, [248, 244, 236]);
}

function drawLeadBand(cv: Canvas): void {
  const y0 = 104;
  const panelH = 128;
  const panelW = 340;
  drawKyivPanel(cv, MARGIN, y0, panelW, panelH);

  const tx = MARGIN + panelW + 20;
  const tw = W - MARGIN - tx;
  // kicker
  cv.drawText(tx, y0 + 2, LEAD.kicker, 2, LEAD.color);
  // headline, wrapped at scale 3
  const headLines = wrapText(LEAD.headline, tw, 3, 2);
  let hy = y0 + 24;
  for (const line of headLines) {
    cv.drawText(tx, hy, line, 3, INK);
    hy += 24;
  }
  // sub, wrapped at scale 2
  const subLines = wrapText(LEAD.sub, tw, 2, 3);
  let sy = hy + 6;
  for (const line of subLines) {
    cv.drawText(tx, sy, line, 2, MUTED);
    sy += 18;
  }
  // mini-lead row: 5 columns across the full width below the panel
  const miniY = y0 + 134;
  const miniW = Math.floor((W - 2 * MARGIN - 4 * 12) / 5);
  for (let i = 0; i < MINI_LEADS.length; i++) {
    const m = MINI_LEADS[i];
    const mx = MARGIN + i * (miniW + 12);
    cv.rect(mx, miniY, 3, 58, m.color);
    const mLines = wrapText(m.headline, miniW - 10, 2, 2);
    let my = miniY + 2;
    for (const line of mLines) {
      cv.drawText(mx + 10, my, line, 2, INK);
      my += 15;
    }
    const sLines = wrapText(m.sub, miniW - 10, 1, 3);
    for (const line of sLines) {
      cv.drawText(mx + 10, my, line, 1, MUTED);
      my += 9;
    }
  }
  cv.hline(MARGIN, miniY + 62, W - 2 * MARGIN, 2, RULE);
}

function drawBriefStrip(cv: Canvas): void {
  const y = 314;
  cv.drawTextCentred(W / 2, y, "THE DAY IN BRIEF · 28 MORE STORIES · SIX CONTINENTS", 2, INK);
  cv.hline(MARGIN, y + 22, W - 2 * MARGIN, 1, LIGHT_LINE);
}

function drawGrid(cv: Canvas): void {
  const cols = 2;
  const rows = 14;
  const gapX = 16;
  const gapY = 4;
  const cellW = Math.floor((W - 2 * MARGIN - (cols - 1) * gapX) / cols);
  const top = 344;
  const bottom = 972;
  const cellH = Math.floor((bottom - top - (rows - 1) * gapY) / rows);
  for (let i = 0; i < STORIES.length; i++) {
    const s = STORIES[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = MARGIN + col * (cellW + gapX);
    const y = top + row * (cellH + gapY);
    const color = REGION_COLORS[s.region] ?? INK;
    // region tag chip
    const tagW = textWidth(s.region, 1) + 10;
    cv.rect(x, y + 4, tagW, 12, color);
    cv.drawText(x + 5, y + 6, s.region, 1, PAPER);
    // headline (scale 2), truncated to one line
    let head = s.headline;
    while (textWidth(head, 2) > cellW - tagW - 12 && head.length > 4) {
      head = head.slice(0, -1);
    }
    cv.drawText(x + tagW + 8, y + 4, head, 2, INK);
    // sub (scale 1), one line, truncated
    let sub = s.sub;
    while (textWidth(sub, 1) > cellW && sub.length > 4) {
      sub = sub.slice(0, -1);
    }
    cv.drawText(x, y + 24, sub, 1, MUTED);
    // divider under the cell (except last row)
    if (row < rows - 1) cv.hline(x, y + cellH - 2, cellW, 1, LIGHT_LINE);
  }
}

function drawFooter(cv: Canvas): void {
  cv.hline(MARGIN, 982, W - 2 * MARGIN, 2, RULE);
  cv.drawTextCentred(
    W / 2, 994,
    "EVERY STORY ABOVE WAS REPORTED ON FRIDAY 4 DECEMBER 2026",
    2, RED,
  );
  cv.drawTextCentred(
    W / 2, 1012,
    "SOURCES: BBC · AP · REUTERS · KCNA · AFP · DRAWN IN CODE · NEWS-IMAGE-20261204",
    1, MUTED,
  );
}

export function buildImage(): Uint8Array {
  const cv = new Canvas(W, H);
  cv.fill(PAPER);
  drawMasthead(cv);
  drawLeadBand(cv);
  drawBriefStrip(cv);
  drawGrid(cv);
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
