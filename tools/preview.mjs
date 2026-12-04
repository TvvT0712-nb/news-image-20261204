// tools/preview.mjs — render 3 style-preview variants of v4 (style-presets skill).
// Usage: node tools/preview.mjs
// Variants differ ONLY in the :root CSS variable block (palette + type).
// A = safe Paper & Ink (as written in page.html). B = bold Swiss Modern.
// C = wildcard Vintage Editorial. Outputs round3/preview-a|b|c.png (1024x1024)
// plus the scrollHeight of each variant. Uses Chromium directly (no height gate)
// so an overflowing variant still produces a screenshot to look at.
// Restores src/page.html to variant A afterwards.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ENTRY = path.resolve(import.meta.dirname, '..');
const PAGE = path.join(ENTRY, 'src', 'page.html');
const OUT = path.resolve(ENTRY, '../news-image-20261204-revision/round3');
mkdirSync(OUT, { recursive: true });

const CHROME_CANDIDATES = [
  process.env.CHROME,
  path.join(process.env.HOME ?? '', '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
  path.join(process.env.HOME ?? '', '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
  '/opt/meta-chromium/chrome',
  'chromium',
  'google-chrome',
].filter(Boolean);
let CHROME = null;
for (const c of CHROME_CANDIDATES) {
  try { execFileSync(c, ['--version'], { stdio: 'ignore' }); CHROME = c; break; } catch { /* try next */ }
}
if (!CHROME) throw new Error('no headless Chromium found');

const VARIANTS = {
  // B: bold — Swiss Modern. White paper, black masthead, red accent, sans display+body.
  b: `:root {
    --paper: #ffffff;
    --ink: #111111;
    --navy: #111111;
    --accent: #ff3300;
    --gold: #ff3300;
    --muted: #555555;
    --faint: #e0e0e0;
    --rule: #111111;
    --display: "Liberation Sans", "DejaVu Sans", sans-serif;
    --body: "Liberation Sans", "DejaVu Sans", sans-serif;
    --sans: "Liberation Sans", "DejaVu Sans", sans-serif;
    --badge-radius: 0px;
    --card-border: 3px solid var(--ink);
    --num-red: #ff3300;
  }`,
  // C: wildcard — Vintage Editorial. Cream paper, ink masthead, warm tan panels,
  // red accent, serif display + serif body, 2px boxed cards.
  c: `:root {
    --paper: #f5f3ee;
    --ink: #1a1a1a;
    --navy: #1a1a1a;
    --accent: #b2221c;
    --gold: #b2221c;
    --muted: #6b6257;
    --faint: #ddd5c2;
    --rule: #1a1a1a;
    --display: "Noto Serif Display", "Liberation Serif", serif;
    --body: "Liberation Serif", "Noto Serif Display", serif;
    --sans: "Liberation Sans", "DejaVu Sans", sans-serif;
    --badge-radius: 2px;
    --card-border: 2px solid var(--ink);
    --num-red: #b2221c;
  }`,
};

const html = readFileSync(PAGE, 'utf8');
const rootRe = /:root \{[\s\S]*?\n  \}/;
if (!rootRe.test(html)) throw new Error('no :root block found in page.html');

function renderOne(letter, variantHtml) {
  writeFileSync(PAGE, variantHtml);
  const out = path.join(OUT, `preview-${letter}.png`);
  const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=5000', '--dump-dom', `file://${PAGE}`], { encoding: 'utf8', stdio: 'pipe' });
  const m = dom.match(/<title>H:(\d+)<\/title>/);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1024,1024', '--virtual-time-budget=5000', `--screenshot=${out}`, `file://${PAGE}`], { stdio: 'pipe' });
  console.log(`preview-${letter}: scrollHeight=${m ? m[1] : '?'} -> ${out}`);
}

try {
  renderOne('a', html);
  for (const [letter, rootBlock] of Object.entries(VARIANTS)) {
    renderOne(letter, html.replace(rootRe, () => rootBlock));
  }
} finally {
  writeFileSync(PAGE, html); // restore variant A (the page as written)
  console.log('src/page.html restored to variant A');
}
