[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/TvvT0712-nb/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/TvvT0712-nb/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

# news-image-20261204 — Sum up 4 December 2026 in one image

Entry for the make.fun competition `news-image-20261204`: one image that sums
up the world news of Friday 4 December 2026.

## The picture (v2 — revised 2026-12-04 to the winning bar)

A newspaper front page, drawn entirely in code by `main.ts` (no copied or
generated artwork): a navy masthead naming **Friday 4 December 2026**, a
"FRIDAY IN NUMBERS" strip (33 dead in 3 days of strikes on Kyiv, 13:30 UTC
US jobs report, €112bn Europe weather cost, 3,834 daily flu patients in
England, 40–41°C in western Sydney, Sindarov leads Gukesh 5–3), three lead
stories with drawn scenes and "WHY IT MATTERS", ten more illustrated cards,
a "WHERE IT HAPPENED" world map with pins 1–13, and 20 more sourced briefs.
**33 verified stories in total:**

1. **UKRAINE — Kyiv mourns, Zelenskyy seeks interceptors.** Day of mourning
   Friday after three days of Russian strikes killed 33, four at the Obolon
   mall.
2. **IRAN — Tehran claims tankers hit mines in Hormuz.** IRGC claim, marked
   CLAIM (unverified by independent monitors).
3. **EAST ASIA — Kim Jong Un returns home after China state visit.** KCNA
   confirmed, dawn return by armoured train.
4. **US — Nov jobs due today.** ~92k payrolls expected, 4.1% jobless.
5. **ITALY — General strike halts Italy.** 24-hour walkout.
6. **AUSTRALIA — Woolworths ran fake discounts.** Federal Court ruling.
7. **EUROPE — Weather to cost €112bn.** ECB-linked study, €304bn by 2030.
8. **UK — England flu record high.** 3,834 flu patients a day, double last
   year.
9. **AUSTRALIA — Sydney heat past 40°C.** Extreme heat and fire alerts.
10. **US — Bolton faces sentencing.** Ex-NSA chief, up to 5 years, Maryland.
11. **SUDAN — UN condemns Darfur strike.** Drone hit CARE's Nyala site.
12. **VENEZUELA — Gonzalez ends exile.** 2024 vote winner back in Caracas.
13. **CHESS — Gukesh trails Sindarov 3–5.** Game 9 today in Geneva.
14. Plus 20 more briefs: Boko Haram attack, Falcon 9 CHORUS radar
    satellites, Britain hits Russia's space networks, Israel razes settler
    outposts, Trump energy law, Seoul chip gains, South Korea airline fines,
    Monash IVF hack, NZ chairs UAE talks, Bangladesh–India Ganga talks,
    UNESCO Algeria mosaic, UNDP progress warning, shadow-ship checks,
    Bitcoin steadies, Moscow warns US over held journalist, Bali eVTOL deal,
    NASA rover-wheel theft, Japan–Colombia U-17, COSAFA youth games,
    Germany sends more IRIS-T missiles.

A **DATE CHECK** box names the stories deliberately left out because they are
NOT 4 December news (Huang Senate hearing, India parliament vote, Europa
Clipper flyby, Nepal 3,915 missing, EU Meta scam-ads finding, Carney 2030
target, Türkiye Çorum quake, Gaza tent flood death — all 3 Dec).

Every story was reported on Friday 4 December 2026 (sources: BBC, AP,
Reuters, KCNA, AFP, Guardian, NHS, UN, FIDE).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) draws the image and writes it to
`$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output`). No network, no
randomness, no clock: running it twice writes byte-identical output.
The PNG is 1024×1024 and well under the 1 MiB gate limit.

## Tests

```sh
node --test test.mjs
```

13 tests: PNG validity + determinism, € glyph, 33-story count, every
headline/body/brief/date-check line fits its box with no truncation, every
source fits beside its badge, and no text uses a glyph outside the font.
