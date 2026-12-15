# Gameplay progress

## 2026-12-15 · Election and fieldwork balance

Merged in [PR 40](https://github.com/dmnbusch-cell/Civic_Blocks/pull/40) as `36355fd`.

- Re-election now requires 56% approval instead of 51%. Submitted field results affect that year's approval, appear in council minutes, and fade by half each year. Repair support, housing matches, accessible visits, standby services, transit dispatch and construction inspection have bounded effects.
- GitHub Actions run [49450970256](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49450970256) passed syntax and simulation checks, balance and seeded/holdout calibration scripts, and browser checks at 390 and 1280 px.
- The balance sample shows weak Bayfield plans losing at the new threshold while the tax-credit and mixed plans still win. The CI calibration scripts passed, but the exact 168-run Bayfield experiment has not yet been reproduced. New weights remain provisional pending that comparison and observed player sessions.

## 2026-12-13 · Baseline
[PR 27](https://github.com/dmnbusch-cell/Civic_Blocks/pull/27) · gameplay-v2-baseline at 6b46800, identical game to main 2dbe7ee. Node 24.22.3, Python 3.12.14. No game or paid asset changes. Grid branch a997119 deferred. CI on 6b46800 passed.

Local commands (exit 0 after the environment fixes below):
- node scripts/check-balance.js (stdout below)
- node scripts/calibrate-economy.js and node scripts/gameplay-baseline.js (72 rows, repeated exactly, every original field preserved). Original wrapper needed subprocess access. New wrapper imports calibration directly. CI archives both JSON outputs.
- node scripts/check-gameplay.cjs (annual timing, construction, saves, debt, restrictions, elections and unlock)
- python scripts/check-art.py (9 images), python scripts/build-lattice.py (26 reachable challenges, 33 routes, 2 returns, font cache warnings, SVG unchanged)
- node --check on each dist/*.js
- CHROMIUM_PATH=/usr/bin/chromium node scripts/check-living-city.cjs (390 and 1280 px, bundled executable missing so added optional system browser path).

All 24 city/strategy groups had identical completed years, goal identities and election wins/losses across three fiscal rules. 22 had identical recorded annual traces. Cash peaks include the opening balance and each annual closing balance. Grandhaven save peaked at $33M, preservation at $17M. Distributed Bayfield ended with 94 waiting, Help and Grow, 48% loss. Credits alone lost at 39%. No debt-only wins. Winning families: Bayfield preserve, Grandhaven preserve/zoning/distributed. No observed human playtests. Next: ordered agenda and browser workflow, with individual cases free of points and subject to cash limits.

~~~
Bayfield   Save every year                     approval 59,54,55,48 | elections 4L | AA | 10 mills | goals none
Bayfield   Bond every year                     approval 59,50,55,48 | elections 4L | BBB | 10 mills | goals none
Bayfield   Bond every year, defend rating      approval 59,50,55,50 | elections 4L | A | 10.5 mills | goals none
Bayfield   Tax credits when affordable         approval 59,54,66,66,66,56,53,48 | elections 4W 8L | AA | 10 mills | goals Grow
Bayfield   Repairs, then vouchers              approval 59,54,55,48 | elections 4L | AA | 10 mills | goals none
Bayfield   Mixed: credits, repair, two bonds   approval 59,54,64,55,63,51,59,52 | elections 4W 8W | A | 10 mills | goals Help+Grow
Bayfield   Follow town hall option A           approval 59,47,64,47 | elections 4L | A | 10 mills | goals none
Grandhaven Save every year                     approval 60,55,56,52,53,49,50,46 | elections 4W 8L | AA | 10 mills | goals none
Grandhaven Bond every year, defend rating      approval 60,54,52,50 | elections 4L | A | 10 mills | goals none
Grandhaven Preservation when affordable        approval 65,63,68,67,73,66,67,61,61,60 | elections 4W 8W | AA | 10 mills | goals none
Grandhaven Follow town hall option A           approval 60,55,56,54,49,48,46,42 | elections 4W 8L | BBB | 10 mills | goals none
~~~

### Frozen calibration outcomes (tax-first)
City | Family | Years | Goals | Lost | Approval | Peak $M | End $M | Waiting
---|---|---|---|---|---|---|---|---
1 | save | 4 | — | True | 48 | 13 | 13 | 154
1 | bonds | 4 | — | True | 45 | 10.592 | 10.592 | 125
1 | credits | 8 | Grow | True | 39 | 5 | 1 | 131
1 | preserve | 8 | Keep | False | 56 | 10 | 9 | 142
1 | zoning | 8 | Grow | True | 47 | 8 | 1 | 121
1 | growth-only | 8 | Grow | True | 34 | 5 | 1 | 132
1 | cash-infrastructure | 8 | Grow | True | 47 | 5 | 0.25 | 136
1 | bond-infrastructure | 8 | Grow | True | 43 | 6.726 | 6.726 | 141
1 | contributions | 8 | — | False | 53 | 7 | 3.81 | 126
1 | hearing | 4 | — | True | 47 | 7.848 | 7.848 | 134
1 | distributed | 8 | Help, Grow | True | 48 | 5 | 1 | 94
1 | balanced | 8 | — | False | 56 | 5 | 0.15 | 144
2 | save | 8 | — | True | 46 | 33 | 33 | 352
2 | bonds | 4 | — | True | 49 | 18.696 | 18.696 | 261
2 | credits | 8 | — | True | 46 | 9 | 9 | 293
2 | preserve | 10 | Keep | False | 69 | 17 | 10 | 237
2 | zoning | 10 | Grow | False | 51 | 19 | 16 | 245
2 | growth-only | 8 | — | True | 46 | 9 | 9 | 293
2 | cash-infrastructure | 8 | — | True | 48 | 10.05 | 9.4 | 293
2 | bond-infrastructure | 8 | — | True | 47 | 13.684 | 13.684 | 293
2 | contributions | 8 | — | True | 48 | 18 | 18 | 268
2 | hearing | 8 | — | True | 42 | 18.12 | 18.12 | 277
2 | distributed | 10 | Grow | False | 46 | 9 | 6 | 238
2 | balanced | 8 | — | True | 50 | 17 | 17 | 308

## 2026-12-13 · Annual agenda
Baseline [b51cf0d](https://github.com/dmnbusch-cell/Civic_Blocks/commit/b51cf0d) passed [CI](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49136348611) and merged as e892fb5. gameplay-v2-agenda starts from that baseline head. Production changes held for validation. No paid assets.

- Each entry uses the stable policy ID and district pair. First to last order governs eligibility, spending and benefits. Individual building, curb and access decisions cost zero staff points. Targeted programs cost one. A financed build or large expansion costs two including authorization, so a second issue exceeds capacity. Preventive options consider funded openings within two years. Unrestricted cash is checked before annual deposits. The sandbox and hearing comparisons model separate single proposals, with the council desk showing the full package.
- Version 2 retains the local storage key and old record.i. Pending legacy proposals migrate once. Preview and adoption share a clone, synchronous global adapter and one annual settlement. Save and reload keep the draft. Legacy single motion simulation remains for historical comparisons.
- node scripts/check-agenda.cjs passed. node scripts/gameplay-baseline.js matched the pre-refactor trace byte for byte (cmp). CHROMIUM_PATH=/usr/bin/chromium node scripts/check-living-city.cjs passed. CHROMIUM_PATH=/usr/bin/chromium node scripts/check-agenda-browser.cjs passed after using localhost and supplying a favicon. Both cities at widths 390 (emulated touch) and 1280: add across districts, reorder, reload, remove, adopt, recap, reload, no console errors.
- Next calibration defines family by priority (rental placements, net supply, building protection, mixed capacity, borrowing), success by completing the term with every scheduled election won and at least one goal met. Test fiscal variants separately; do not count them as distinct families. Hold out acquisition and zoning combinations for validation. No human timing, accessibility audit or release signoff yet.

## 2026-12-13 · Approval and fiscal calibration
[Agenda PR 28](https://github.com/dmnbusch-cell/Civic_Blocks/pull/28) at a342b32 passed [CI](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49136927623). gameplay-v2-calibration builds on that branch. No published gameplay changes or spending.

- Fictional standing sentiment uses 75% current conditions and 25% prior conditions. News reacts immediately and decays separately. Convert travel and student gaps to household equivalents, divide by stock plus urgent need, and share one disruption weight among travel (35%), water (25%), schools and services (20% each). These are exposure proxies, not measured residents. Supply credit scales to one third of starting need. No change to election or housing targets.
- First iteration allowed repeated Grandhaven debt wins. Tax strain above 10% total bill growth and inflexibility above 50% of post-core revenue committed to debt now count separately. These provisional thresholds reflect steep bill changes and a majority of discretionary revenue committed. They need playtesting.
- node scripts/calibrate-agenda.cjs: 36 runs at base tax and ±0.5 mills. Pre/post wins Bayfield 13→14 of 18, Grandhaven 9→9 of 18. Annual approval min/median/max 22/62/78→30/62/78 and 47/59/69→29/60/79. Grandhaven mixed steady/low/higher taxes ended with 161/190/257 waiting, last run lost. Each city showed fiscal sensitivity and all three goals across winning runs. This does not prove every fiscal choice matters.
- node scripts/calibrate-agenda.cjs --holdout: 48 runs including 12 reserved acquisition and reform variants. Bayfield 19/24 wins, Grandhaven 13/24. Acquisition falls back to land/repair/vouchers where unavailable. Zero of six pure borrowing wins. CI checks goals by identity, distinct families, fiscal sensitivity, explanation sums and debt exploit. Deterministic, no human mission behavior or seed variation.
- node scripts/check-balance.js, node scripts/check-agenda.cjs, node scripts/gameplay-baseline.js (0 debt-only wins per city), CHROMIUM_PATH=/usr/bin/chromium node scripts/check-living-city.cjs passed. Next: Construction Manager prototype, resume, bounded impact, browser checks.

## 2026-12-13 · Construction Manager
[Calibration PR 29](https://github.com/dmnbusch-cell/Civic_Blocks/pull/29) at 3f4bbf5 passed [CI](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49137211886). gameplay-v2-construction is based on that head.

- Replaced the occupancy worksheet with five simultaneous shifts, two crews, a site-specific delivery or weather interruption, inspection and optional move-in kits. The first existing pipeline project within the term is used once per city. Legacy completion is respected. The annual boiler visit takes priority. No reward farming. Pausing saves the shift log and selected jobs. Existing artwork only, no spending.
- Missing inspection adds one annual simulation tick to that project only, the smallest scheduling change the annual queue supports. Cash and other projects are untouched. This can push a final-year opening beyond the term. The ledger is applied on adoption only. No permit costs or rewards invented. This prototype needs human timing and enjoyment observations.
- node scripts/check-agenda.cjs passed: three solvable variations, impossible actions rejected, partial completion accepts delay, saved replay and duplicate submission. CHROMIUM_PATH=/usr/bin/chromium node scripts/check-living-city.cjs passed (including missed inspection). CHROMIUM_PATH=/usr/bin/chromium node scripts/check-agenda-browser.cjs passed in both cities through year 3 with keyboard (1280) and emulated touch (390), reload after shift one, no console errors. Reviewed screenshots, removed a sticky control covering tasks, retested. No public deployment. Next: convert remaining missions and coordinate annual triggers.

## 2026-12-13 · Fieldwork
[Construction PR 30](https://github.com/dmnbusch-cell/Civic_Blocks/pull/30) at 1c142d6 passed [CI](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49137580063). gameplay-v2-fieldwork builds on it. No spending or deployment.

- Shared end-of-year field plan with pause, local save, restart, shift and choice checks, per-kind completion ledger, recap and no perfect-score requirement. Priority is Rae's building, then delivery, then relevant agenda cases and current capacity gaps. Each format runs once per city. Town hall comparisons are accessible before adoption. A new eligible case may be deferred by an earlier priority.
- Up to three supported lease-ups depend on matching different participating apartments. The full program appropriation is committed regardless. A failed repair sign-off adds two days of disruption. Appointment mismatch adds seven days to consenting residents' wait. Transit dispatch affects up to two car trips for one year. Standby teams reduce temporary service gaps without permanent capacity. Heating replaces a bill quiz with an emergency assistance choice under the existing separate grant.
- node scripts/check-agenda.cjs passed: replay, no effects in forecasts, partial outcomes, consent, temporary effects and ledger. node scripts/gameplay-baseline.js and node scripts/calibrate-agenda.cjs --holdout passed. CHROMIUM_PATH=/usr/bin/chromium node scripts/check-living-city.cjs passed in Chromium at 390 and 1280 including all five new field forms and bus animation. Field choices are prototypes; timing, variety and understanding remain unmeasured. Next: seeded events and forecast isolation.

## 2026-12-13 · Economic uncertainty
[Fieldwork PR 31](https://github.com/dmnbusch-cell/Civic_Blocks/pull/31) at 43129da passed [CI](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49138028218). gameplay-v2-outlook builds on it. No paid assets or public release.

- New terms get a saved seed. Version 1 draws are keyed by seed, city, year and event channel. Employer openings, grants, inspections, weather and vacancies are bounded. Weather affects one due project once and honors site inspection. Contract prices are fixed, so rain costs time only. Next-year spreads move by up to 25 basis points around rating rates; existing contracts do not reprice. Legacy saves and the classroom replay option keep deterministic rules. Change mode only by restarting the term.
- One-year housing ranges enumerate public economic branches and districts before field adjustments. Sandbox freezes conditions and uses detached copies. Normal hearings and budget omit election predictions. Public scenarios are assumptions, not probabilities or secret draws.
- node scripts/check-agenda.cjs: 10 interrupted replays matched uninterrupted histories, distinct seeds differed, classroom matched preview. node scripts/calibrate-agenda.cjs --holdout --seeds: 384 runs, eight fixed seeds; Bayfield 142/192 and Grandhaven 93/192 wins, all three goals on every seed in each city, zero pure borrowing wins. Strategies exercise rules directly without human field play. node scripts/check-balance.js, node scripts/gameplay-baseline.js and deterministic --holdout passed. CHROMIUM_PATH=/usr/bin/chromium node scripts/check-agenda-browser.cjs passed four through-year-3 flows including normal hearing privacy. Next: map and guided first year, validation. Human gates outstanding.

## 2026-12-13 · City desk and release checks
[Outlook PR 32](https://github.com/dmnbusch-cell/Civic_Blocks/pull/32) at cb73554 passed [CI](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49138332955). gameplay-v2-city builds on that head and includes the complete stack. No new art spend. Main has only the baseline changes.

- The first screen goes straight to a selectable illustrated panorama, three primary views, a resident concern, four core metrics and a three-step Bayfield town hall. Additional building views live under neighborhood details. Planning appears after election one, with the capital plan in Grandhaven. Finance opens on debt or shortfall. Existing interviews, maps and animation retained. Agenda position in local Chromium at 1280×850 moved from 1138 to 536 px; at 390×850 from 2447 to 1222 px with a direct jump above the map. These measurements say nothing about real decision time.
- CHROMIUM_PATH=/usr/bin/chromium node scripts/check-terms.cjs passed. Scripted classroom growth via proposal handlers, actual mission and year-end controls at 390 and 1280, reduced motion. Bayfield elections 72/77, Grandhaven 63/74. Both met Help and Grow. Covered onboarding, reset, interviews (MP3 decoded, sound quality not assessed), election reload, sandbox, graduation and history, pending legacy bond migration and malformed-save recovery. No console errors. Earlier city runs of check-living-city.cjs and check-agenda-browser.cjs passed at both widths.
- node --check across dist, node scripts/check-gameplay.cjs, check-agenda.cjs, check-balance.js, gameplay-baseline.js, calibrate-agenda.cjs --holdout with and without --seeds, python scripts/check-art.py and python scripts/build-lattice.py passed. Eight seeds each had all goals and at least three winning families per city. These strategy runs do not play the field scenes.
- Release blocked on observed sessions. See [the guide](playtest-v2.md). Test mission variety and timing, map comprehension, taxation and difficulty in particular. Chromium viewport tests do not cover physical devices, screen readers or other engines. Keep campaign expansion frozen. After observations, fix issues and rerun the full checks on the integrated candidate. Only then consider merging the stack in order and verifying Pages.

## 2026-12-13 · Neighborhoods map motion

- The ferry overlapped a pier, duplicated traffic crossed painted vehicles, and the water effect displaced strips of the scenery. Switched to native painting coordinates with a clear ferry route, a moving wake, reflections, gliding gulls and details at the station, mill, fountain and lighthouse. Replaced the generic extra bus with district service markers. The map keeps its 2∶1 shape on phones. Original assets remain available. No new image generation or cost.
- The same presentation fix is isolated from 2.0 in [PR 34](https://github.com/dmnbusch-cell/Civic_Blocks/pull/34). Both versions passed local Chromium check-living-city including check-atlas. Sampled each crossing every half second, checked label bounds at 320, 390 and 1280 pixels, exercised zoom, layer switching, service expiry, reduced motion, pause, playback and missing artwork. Inspected candidate frames in both cities including zoom at 1440 pixels and the narrow layouts. Physical device review remains open.
- This work changes neither simulation nor saves. The gameplay stack still needs the observed sessions described in the playtest guide.

## 2026-12-14 · Compact Neighborhoods labels

- Standalone map fix PR 34 passed its checks and merged as f7df975. The GitHub Pages entry point, both atlas scripts, anime.css, the ferry and both paintings returned HTTP 200 and matched main byte for byte.
- The first 2.0 build failed [the narrow layout check](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49140457004) at 320 pixels in Grandhaven. On map scenes up to 430 pixels wide, the 2.0 overview shows homes at risk and district bus markers. Zoom shows the full funded count. Both figures stay in the accessible name. The 2.0 Chromium suite passed locally with checks at 320, 360, 390, 480 and 1280 pixels including narrow-screen zoom. Reviewed both cities with every district marked for bus priority. Human playtesting is still pending.

## 2026-12-14 · District delivery and occupied repairs

Based on the integrated [city candidate](https://github.com/dmnbusch-cell/Civic_Blocks/pull/33) at 1cb2fc5. No new assets or charges. Gameplay remains in playtest.

- Reproduced 48 due in year 3 for two 24-home projects due a year apart. One district schedule now groups the committed queue by year without reordering it. The map pin gives only the first opening. The selected district, neighborhood walk and recap show the dates, with inspection and weather delays where recorded. The recap links back to the district. Legacy saves without a stored reason keep the original dates. Town hall comparisons use agenda validation for the available cash, staff points, project size and potential lease-ups.
- The old repair visit had one timely schedule in 81. New visits use a four-morning van schedule with a Tuesday part delivery and a Wednesday or Thursday inspection. One support request per affected household is distributed across the days using fictional plan-specific weights. Moving a crew restores resident support on its old day. After the inspection, the remaining day automatically covers residents. An agenda change clears the schedule only after checking the full replacement plan. Saved version 1 visits can finish under their original rules.
- A late request represents one household-day at the existing disruption rate of 0.05 approval points times city scale, capped by the affected household count. At most 12 households are affected, so this costs up to 0.6 approval points in Bayfield before existing event decay. The existing two-day inspection disruption is separate. No housing inventory or payment is created. The extra charge for temporary apartments remains $500,000. The new weighting and timing need player review.
- Node agenda tests cover the two opening dates, a combined delayed opening and reload, rain, an empty queue, both repair options, legacy drafts, ordered same-year survey and repairs, insolvency and single settlement. For the eight-home examples, 4 of 10 valid Wednesday plans and 9 of 17 Thursday plans passed. The best same-day support schedules differed by housing plan. The 384 seeded strategy runs had 142/192 wins in Bayfield and 93/192 in Grandhaven. They do not play the missions.
- Local Chromium checks covered both maps, recap navigation, restart, pause, reload before and after report, insufficient funds, both inspection windows, keyboard and touch layouts. Examined 320, 390 and 1280 pixel layouts. The preview was also played through the Old Town repair at 390 pixels using the on-screen controls. Agenda browser and full scripted term checks passed for both cities. Both terms met Help and Grow. The challenge graph had 26 reachable challenges, 33 routes and two returns.
- [Observed session guide](playtest-v2.md) updated. No observed player sessions yet. Verify comprehension, real device accessibility and mission timing before deciding on further mission redesigns, public release or economic expansion.

## 2026-12-14 · Branch consolidation

PR 33 brings the complete gameplay stack to main. The integrated build at 2e84477 passed [regression checks](https://github.com/dmnbusch-cell/Civic_Blocks/actions/runs/49211773374). The separate Level 09 prototype from PR 9 is preserved at tag `archive/level-09-grid-capacity` for later review.

GitHub Pages remains on the previous public build while the observed sessions are outstanding. During this period the deploy workflow accepts manual runs only. Once playtesting and release checks are complete, restore the push trigger for `dist/**` and `.github/workflows/pages.yml` on main, and verify the deployment.
