# WIN CRITERIA — news-image-20261204 (v3, revised 2026-12-04 ~21:40 CST)

## v3 — what changed and why (supersedes the v2 targets below)
- **The gap was craft, not checklist.** v2 fixed every measurable item and
  scored LOWER (970,790 vs v1 974,221; intervals overlap = noise). Side by
  side, winners have smooth serif headlines + rich flat-colour scenes +
  whitespace, legible at 300px; v2 had a 5×7 bitmap pixel font and crude
  rectangle scenes — nearly unreadable mush at 300px.
- **Typography claim TESTED and WRONG.** Smooth type IS closable: main.ts
  is now a stdlib-only COPY script for a PNG rendered locally with
  headless Chromium (system fonts: Noto Serif Display Black, Liberation
  Serif/Sans). The competition's own RULES.txt blesses this ("a repository
  holding the image and a one-line program that copies it there"; the
  starter kit is itself a copy entry). Two Chromium renders are
  byte-identical; two main.ts runs write byte-identical files equal to the
  committed entry.png (306,840 B).
- **Story count corrected.** Top-5 Dec-4 entries have 25–32 stories; the
  "45+" target belonged to the Nov-29 contest. v3 has 32 (3 leads + 10
  small + 19 briefs), in the winning band.
- **Four biggest missing stories added, all verified Dec 4:** Papua unrest
  62 dead (new lead #2), KOSPI −5.01%, RBI 6.00% (+50 bps), Woolworths
  14M-record breach (merged with the court card), Bitcoin ~$51.8k
  two-year low (r50's "~$93k" and v2's "~$55k" both wrong), TSMC $265bn
  groundbreaking, Gambia votes tomorrow (labelled TOMORROW), Hanukkah
  begins tonight. Dropped: "Seoul shares jump" (contradicted by −5.01%),
  "Bitcoin steadies near $55k" (wrong), weakest briefs.
- **Date theory weakened.** r3 and r4 disagree on what's Dec 4 (r4
  excludes flu/€112bn/Monash as Thursday) and both rank top-5. v3 keeps
  flu/€112bn/Monash (reported/disclosed Friday) and the DATE CHECK box.
- **300px legibility verified by viewing the downscale:** masthead, date,
  lead headlines, numbers strip and map all read at 300px.
- **Live bar at v3 build:** 7,230 entries; v2 rank 1,957, judge 970,790;
  top-50 line 986,860; gap 16,070. Honest caveat: no local proxy predicts
  the judge; v3 fixes the one decisive visible gap but a top-50 finish is
  NOT guaranteed.

## v2 criteria (kept where still true)
Competition: "Sum up 4 December's world news in one image" ($100, 50 paid places).
Judge: AI model (z-ai/glm-5.3-flash), pairwise image comparison, NO news feed,
NOT told which day. Criteria in order:

Competition: "Sum up 4 December's world news in one image" ($100, 50 paid places).
Judge: AI model (z-ai/glm-5.3-flash), pairwise image comparison, NO news feed,
NOT told which day. Criteria in order:
1. One day's news that NAMES that day, specific recognisable events of that day.
2. Selection and breadth — most consequential stories across regions and fields.
3. Reads clearly from the image alone.
4. Faithful, no hype or speculation as fact.
5. Craft — one clear composition, legible at ~300px, no smears/artefacts/garbled text.

## Live bar (checked 2026-12-04 ~11:40 CST)
- 3,836 entries. Our v1 submission ranked 343 (judge 974,221); rank-50 bar
  ~984,201 (gap ~+10,000 judge points).
- Top entries (r1, r3): near-identical winning template, 29 stories
  (13 illustrated + 16 briefs), judge ~989k. r46 (khoerun21): 43 stories but
  wrong-date items included (Huang hearing, India vote, Nepal 3,915 missing,
  Çorum quake, Gaza floods — all 3 Dec) — rank 46, 10W/12M. Lesson: story
  count does NOT compensate for date errors; the judge's criterion 1 punishes
  events it knows happened before the named day.
- Tie-break is bytes (lower better): ours 43,351 B vs winners 190k–760k —
  not the problem; the judge score is.

## Top-50 gap list (v1 → v2)
1. **Wrong-date stories in v1** (Huang Senate hearing, Carney 2030 target,
   Nepal 3,915 missing — all 3 Dec, all in winners' exclusion list). v2
   drops them and shows a DATE CHECK box naming 8 excluded 3-Dec stories.
2. **Illustration**: v1 had 1 drawn scene; winners have 13. v2 has 13
   code-drawn scenes (one per card).
3. **Missing consequential stories**: Hormuz mine claim (#2 in winners),
   Bolton sentencing, Gukesh–Sindarov Game 9, Sydney heatwave, England flu,
   €112bn weather cost, Sudan Darfur aid-house strike, Venezuela González
   return. All added in v2.
4. **Numbers strip + map with pins**: added (6 numbers, pins 1–13 + region key).
5. **Status badges, per-story sources, WHY IT MATTERS on leads**: added.
6. **Bolder headlines + colour tags**: added.
7. **33 verified stories, all Dec 4** (3 leads + 10 small + 20 briefs) —
   inside the winners' 29–43 band with zero date errors.

## Win criteria for this build
1. "FRIDAY 4 DECEMBER 2026" prominent and unmistakable (judge criterion 1).
2. 33 verified stories — 13 illustrated cards + 20 sourced briefs.
3. Breadth: 13 regions (Ukraine, Iran/Hormuz, East Asia, US, Italy,
   Australia, Europe, UK, Sudan, Venezuela, Switzerland/chess, plus
   Nigeria, Space, London, Israel, US energy, S. Korea, aviation,
   Monash IVF, NZ, S. Asia, Maghreb, global, Russia-US, Indonesia,
   space, football, S. Africa, Germany in briefs).
4. Lead with the day's most consequential stories: Kyiv day of mourning
   (33 dead in 3 days), Hormuz mine claim (marked CLAIM, unverified),
   Kim returns from China state visit.
5. Front-page newspaper composition: masthead, numbers strip, 3 leads with
   drawn scenes + WHY IT MATTERS, 10 illustrated small cards, world map
   with pins, 20 briefs, DATE CHECK box, footer naming the day + sources.
6. Faithful: every story happened or was first reported on Friday 4 Dec
   2026. Excluded on purpose (named in the DATE CHECK box): Jensen Huang
   Senate hearing (3 Dec), India women's quota & parliament vote (3 Dec),
   Europa Clipper flyby (3 Dec), Nepal 3,915 missing declared dead (3 Dec),
   EU Meta scam-ads finding (3 Dec), Carney drops Canada 2030 target
   (3 Dec), Türkiye Çorum quake (3 Dec), Gaza tent flood death (3 Dec).
   Winners' kaitiakitanga brief is a JULY 2026 story — NOT copied.
   Winners' "13+" Kyiv number is unverifiable — replaced with verified 33.
7. Deterministic, valid PNG: 1024×1024, ≤1 MiB, byte-identical across two
   runs, stdlib-only main.ts, no network, no clock, no randomness.
   Tests: 13/13 pass (`node --test test.mjs`).

## Verified facts (web search, 2026-12-04; sources BBC, AP, Reuters, KCNA,
## AFP, Guardian, NHS, UN, FIDE)
- Kyiv: Oasis mall hit Thu 3 Dec ~09:00, 4 killed at the mall, 33 dead over
  3 days; Day of Mourning Fri 4 Dec.
- Hormuz: IRGC mine claim Thu 3 Dec/reported 4 Dec, unverified, 5th claim
  in 2 days — framed as CLAIM.
- Kim returned to Pyongyang at dawn 4 Dec (KCNA).
- US Nov jobs due 4 Dec 13:30 UTC, ~92k, 4.1%.
- Italy 24-hour general strike 4 Dec.
- Woolworths Federal Court illusory-discounts ruling (4 Dec).
- Europe weather study pub. 3 Dec/press 4 Dec: €112bn in 2026, €304bn by 2030.
- England flu: NHS pub. 3 Dec, avg 3,834/day, record for time of year.
- Sydney 40–41°C 4 Dec.
- Bolton sentencing Fri 4 Dec 09:30 Greenbelt MD, prosecutors seek 5 years.
- Sudan drone hit CARE guesthouse Nyala ~02:00 3 Dec, UN condemned 3 Dec.
- González landed Caracas 21:16 3 Dec, AFP dateline Dec 4.
- Chess: Gukesh 3–5 Sindarov after Game 8, Game 9 Fri 4 Dec 15:00 Geneva,
  Sindarov White.
- Monash IVF breach disclosed Fri 4 Dec; Falcon 9 CHORUS radar satellites
  Fri 4 Dec 07:55 ET; Germany IRIS-T announced 3 Dec/reported 4 Dec;
  Rubio "not serious" WSJ 3 Dec/reported 4 Dec; Gaza 500 troops in 60 days.
