[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/TvvT0712-nb/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/TvvT0712-nb/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

# news-image-20261204 — Sum up 4 December 2026 in one image

Entry for the make.fun competition `news-image-20261204`: one image that sums
up the world news of Friday 4 December 2026.

## The picture (v3 — revised 2026-12-04 to the winning bar)

A newspaper front page, rendered from hand-written HTML + CSS + inline-SVG
scenes (`src/page.html`) with headless Chromium and smooth system fonts —
no bitmap/pixel type anywhere. Navy masthead naming **FRIDAY 4 DECEMBER
2026**, a ticker of the day's biggest stories, three lead stories with
drawn scenes and "WHY IT MATTERS", ten more illustrated cards, a
"FRIDAY IN NUMBERS" strip (62 Papua dead, KOSPI −5.01%, RBI 6.00%, 14M
Woolworths records, 33 Kyiv dead in 3 days, 40°C Sydney heat), a
"WHERE IT HAPPENED" world map with pins 1–13, and 19 more sourced briefs.
**32 verified stories in total** — inside the Dec-4 winners' 25–32 band
(the 45+ figure belonged to the Nov-29 contest, not this one):

1. **UKRAINE — Kyiv mourns, Zelenskyy seeks interceptors.** Day of mourning
   Friday after three days of Russian strikes killed 33, four at the Obolon
   mall.
2. **INDONESIA — Papua unrest toll reaches 62 dead.** Police confirmed
   Friday: 62 killed, 69 injured, 11,111 displaced.
3. **IRAN — Tehran claims tanker hit a mine in Hormuz.** IRGC claim, marked
   CLAIM (unverified by independent monitors).
4. **NORTH KOREA — Kim returns home after China state visit.** KCNA
   confirmed, dawn return by armoured train.
5. **SOUTH KOREA — Kospi plunges 5.01% in AI selloff.** Closed 5,241.55;
   circuit breakers tripped.
6. **INDIA — Central bank hikes rate to 6.00%.** +50 bps, double the
   expected move.
7. **AUSTRALIA — Woolworths hit twice: court loss, 14M breach.** Federal
   Court ruled discounts illusory; hours later a breach of ~14M records
   was disclosed.
8. **CRYPTO — Bitcoin sinks to ~$51.8K, a two-year low.** Down as much as
   12% on the day.
9. **UNITED STATES — Trump breaks ground on TSMC's $265bn plant.** Fifth
   fab in Phoenix; $265bn across 12 facilities.
10. **US — November jobs report due at 13:30 UTC.** ~92,000 payrolls, 4.1%
    jobless expected.
11. **ITALY — General strike halts Italy.** 24-hour walkout.
12. **UK — England flu patients hit record 3,834 a day.** Double last year.
13. **AUSTRALIA — Sydney heat passes 40°C.** Extreme heat and fire alerts.
14. Plus 19 more briefs: Bolton sentencing, UN condemns Darfur strike,
    González ends exile, Gukesh trails Sindarov 3–5, Monash IVF hack,
    Falcon 9 CHORUS satellites, Europe weather €112bn, Britain hits
    Russia's space networks, Israel razes settler outposts, Trump energy
    law, Bangladesh–India Ganga talks, UNESCO Algeria mosaic, UNDP progress
    warning, shadow-ship checks, Moscow warns US, Germany sends IRIS-T,
    Boko Haram attack, Gambia votes tomorrow, Hanukkah begins tonight.

A **DATE CHECK** box names the stories deliberately left out because they are
NOT 4 December news (Huang Senate hearing, India parliament vote, Europa
Clipper flyby, Nepal 3,915 missing, EU Meta scam-ads finding, Carney 2030
target, Türkiye Çorum quake, Gaza tent flood death — all 3 Dec; Gambia votes
Sat 5 Dec — previewed, not today).

Every story was reported on Friday 4 December 2026 (sources: BBC, AP,
Reuters, KCNA, AFP, Guardian, NHS, UN, FIDE, Yonhap, ASX). v3 corrects two
v2 errors: Bitcoin was ~$51.8K (not ~$55K) and Seoul shares fell 5.01%
(the "Seoul shares jump" brief is dropped).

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

16 tests: PNG validity + determinism, copy-script stdlib purity, 32-story
count and markers, 14 SVGs, map pins + key, masthead date, DATE CHECK,
numbers strip, no stale figures, CLAIM/TOMORROW labels, Chromium render
fits + deterministic, 300px legibility proxy, README badges.
