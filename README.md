[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/TvvT0712-nb/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/TvvT0712-nb/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

# news-image-20261204 — Sum up 4 December 2026 in one image

Entry for the make.fun competition `news-image-20261204`: one image that sums
up the world news of Friday 4 December 2026.

## The picture (v4 — revised 2026-12-05 to the top-50 bar)

A newspaper front page, rendered from hand-written HTML + CSS + inline-SVG
scenes (`src/page.html`) with headless Chromium and smooth system fonts —
no bitmap/pixel type anywhere. The date is the hero: a 64px navy masthead
naming **Friday 4 December 2026**, a ticker of the day's biggest stories,
a "FRIDAY IN NUMBERS" strip directly under the masthead (33 Kyiv dead in
3 days, 62 Papua dead, −6,000 US payrolls, EUR 112bn weather cost, 3,834
flu patients a day, 40°C Sydney heat), a day-timeline strip in UTC with
day-part labels (DAWN / MORNING / MIDDAY / AFTERNOON / TONIGHT), a
region-breadth bar (Europe 9 · Americas 6 · Asia-Pacific 8 · Middle East 4
· Africa 3 · Global 2), three lead stories with drawn scenes and
"WHY IT MATTERS", ten more illustrated cards, a flat "WHERE IT HAPPENED"
world map with pins 1–13, and 19 more sourced briefs numbered 14–32.
**32 verified stories in total** — inside the Dec-4 winners' 25–32 band
(the 45+ figure belonged to the Nov-29 contest, not this one):

1. **UKRAINE — Kyiv mourns as strikes kill 33 in three days.** Day of
   mourning Friday after three days of strikes killed 33, four at the
   Obolon mall.
2. **INDONESIA — Papua unrest toll reaches 62 dead.** Police confirmed
   Friday: 62 killed, 69 injured, 11,111 displaced.
3. **IRAN — Tehran claims more tankers hit sea mines in Hormuz.** IRGC
   claim, marked CLAIM (unverified by independent monitors).
4. **NORTH KOREA — Kim returns home after China state visit.** KCNA
   confirmed, dawn return by armoured train.
5. **UNITED STATES — US sheds 6,000 jobs in shock miss.** Payrolls fell
   in November, far short of the 90,000 expected; jobless rate 4.0%.
   (v3 only had the forecast; v4 carries the actual result.)
6. **ITALY — General strike halts Italy for 24 hours.** Walkout hit
   high-speed rail, transit, ports and schools.
7. **AUSTRALIA — Woolworths hit twice: court loss, 14M breach.** Court
   ruled its discounts illusory; then came a 14M-record breach.
8. **EUROPE — Extreme weather to cost Europe EUR 112bn in 2026.**
   ECB-linked study; could hit EUR 304bn by 2030.
9. **UNITED KINGDOM — England flu patients hit record 3,834 a day.**
   Double last year.
10. **AUSTRALIA — Sydney heat passes 40°C.** Extreme heat and fire
    alerts across NSW, Victoria, SA and WA.
11. **UNITED STATES — Ex-NSA chief John Bolton faces sentencing today.**
    Faces up to 5 years in Maryland after his Espionage Act plea.
12. **SUDAN — UN condemns Darfur drone strike on aid house.** Guterres
    demands accountability after a drone struck CARE's Nyala site.
13. **VENEZUELA — Opposition leader González returns from exile.** 2024
    vote winner returns to Caracas after two years in Spain.
14. Plus 19 more briefs: Gukesh is chess champion again, Monash study,
    SpaceX CHORUS launch, Britain fires laser at RAF drones, Israel
    approves 19 West Bank outposts, Moscow warns US, Germany sends IRIS-T,
    Nigeria deploys troops, Gambia votes tomorrow, Hanukkah starts Dec 14,
    KOSPI −5.01%, RBI 6.00%, Bitcoin ~$51.8K, TSMC $265bn Phoenix plant,
    Duterte day 49, F1 Verstappen fastest in Abu Dhabi practice, Canada
    +23,900 jobs, Gaza floods, EU shadow-fleet sanctions.

A **DATE CHECK** box states the one-day rule and explains the four edge
cases: Kyiv's 33 deaths are the toll of the three days before the mourning
day; Hormuz is Iran's own claim, labelled CLAIM; Gambia votes Dec 5;
Hanukkah starts Dec 14. No story is dated before Dec 4.

Every story was reported on Friday 4 December 2026 (sources: BBC, AP,
Reuters, KCNA, AFP, Guardian, NHS, UN, FIDE, Yonhap, ASX). v4 changes vs
v3: date as a 64px hero (was a small right-aligned date), numbers strip
moved under the masthead, day-timeline and region bar added, markets
(KOSPI, RBI, Bitcoin, TSMC) moved from cards to briefs, four new pictorial
cards (Europe weather, Bolton, Sudan, Venezuela), US jobs now the actual
result (not the forecast), flat world map redrawn with separated
continents, and the euro sign written out as EUR (the € glyph renders as
"C" in Noto Serif Display).

## How it is made

`src/page.html` is the whole front page: masthead, ticker, 3 leads, 10
smalls, numbers strip, briefs, map, DATE CHECK, footer — HTML + CSS +
inline SVG, system fonts (Noto Serif Display, Liberation Serif/Sans).
`tools/render.mjs` screenshots it at 1024×1024 with headless Chromium
(two renders are byte-identical) and writes `entry.png`.
`main.ts` (Node 22+, standard library only) is the competition-blessed
simplest entry: it copies the committed `entry.png` to
`$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output`). No network, no
randomness, no clock: running it twice writes byte-identical output.
The PNG is 1024×1024 and well under the 1 MiB gate limit.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Re-render the image

```sh
node tools/render.mjs entry.png --twice   # renders + verifies determinism
```

## Tests

```sh
node --test test.mjs
```

17 tests: PNG validity + determinism, copy-script stdlib purity, 32-story
count and markers, 14 SVGs, map pins + key, masthead date, DATE CHECK,
numbers strip, no stale figures (incl. no euro glyph), CLAIM labels,
Chromium render fits + deterministic, 300px legibility proxy, measured
contrast audit (tools/contrast.py, WCAG AA), README badges.
