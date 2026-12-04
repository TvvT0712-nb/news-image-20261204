# WIN CRITERIA — news-image-20261204

Competition: "Sum up 4 December's world news in one image" ($100, 50 paid places).
Judge: AI model (z-ai/glm-5.3-flash), pairwise image comparison, NO news feed,
NOT told which day. Criteria in order:
1. One day's news that NAMES that day, specific recognisable events of that day.
2. Selection and breadth — most consequential stories across regions and fields.
3. Reads clearly from the image alone.
4. Faithful, no hype or speculation as fact.
5. Craft — one clear composition, legible at ~300px, no smears/artefacts/garbled text.

## Live bar (checked 2026-12-04 ~09:53 CST)
- 2,643 submissions. Top 5 titles: 29 stories/6 continents; 31 stories one front
  page; "The world in one image — Friday 4 December 2026"; 26 stories/9 regions;
  37 stories/9 regions. Ranked 6–8: 8 pictures, 41 stories/13 regions, 38 stories.
- Winning density band: 26–41 verified stories. Our earlier 6-story entries are
  far below this bar.

## Win criteria for this build
1. "FRIDAY 4 DECEMBER 2026" prominent and unmistakable (judge criterion 1).
2. 30 verified stories (6 lead + 24 in brief) — inside the 26–41 winning band.
   (Final build: 34 stories — 6 lead + 28 in brief — after a post-audit review
   found rival entries claiming up to 40–48 stories.)
3. Breadth: all 6 continents (Europe, Asia, North America, Middle East, Africa,
   South America, Oceania) + markets/tech.
4. Lead with the day's most consequential stories: Kyiv mall strike, Kim returns,
   Italy general strike, US jobs due, Bitcoin 2-year low, Nvidia/Huang hearing.
5. Front-page newspaper composition: masthead, lead band with drawn Kyiv pictogram,
   "THE DAY IN BRIEF" grid, footer naming the day + sources.
6. Faithful: every story in the Dec 4 news cycle (BBC dated 4 Dec, or happened /
   first reported 4 Dec in some timezone). No Hormuz (Oct 31), no eurozone
   inflation (Dec 1), no EU sanctions package (Nov 23), no Libya corvette (Nov 22),
   no Modi parliament (Dec 2), no Kim Keon Hee ruling (Dec 3) — all excluded.
7. Deterministic, valid PNG: 1024×1024, ≤1 MiB, byte-identical across two runs,
   stdlib-only main.ts, no network, no clock, no randomness.

## Research conclusion (verified 2026-12-04, sources: BBC, AP, Reuters, KCNA, AFP)
- Kyiv: Russian strike hits Oasis mall, Obolon — 4 killed, 12+ wounded; 3rd day of
  strikes, 33 civilians dead in 3 days (BBC dated 4 Dec; AP/Reuters).
- Kim Jong Un returns to North Korea at dawn 4 Dec after first state visit to China
  (KCNA, reported 4 Dec).
- Italy: 24-hour nationwide general strike on 4 Dec — trains, flights, schools.
- US November jobs report due 4 Dec 08:30 ET (~90k expected, 4.1% jobless); Canada
  jobs data also due 4 Dec.
- Bitcoin falls to 2-year low (~$52,600, -11–15%) after NSA/AI crypto warning
  (reported 4 Dec by AJP; US-hours fall = 4 Dec in Asia).
- Nvidia CEO Jensen Huang grilled by US Senate 3 Dec over chip smuggling to China
  (BBC dated 4 Dec).
- Plus 24 more verified Dec 4-cycle stories (see main.ts STORIES): Germany IRIS-T
  missiles, Russia summons UK/French envoys, Rubio "not serious", Paris
  shadow-fleet conference (4 Dec), Gaza 500 troops in 60 days, Gaza floods, Israel
  coalition ultimatum, Syria naval chief killed, Carney drops 2030 target, NYC
  e-bike ban, US Supreme Court rifle-ban split, Trump/John Wayne airport, Bolivia
  ex-army chief jailed, Woolworths fake discounts, Grace Tame/Murdoch nephew,
  South Korea crypto-tax delay, China human-robot rules, China microdrama
  crackdown, billionaires hit record high (BBC dated 4 Dec), record El Niño, Nepal flood deaths,
  Senegal boat families mourn, Botswana elephant deaths.
