# Civic Blocks

An educational city policy game about affordable housing, local budgets, and the consequences that follow policy decisions.

## Run locally

Open `dist/index.html` in a browser or serve the `dist` directory with a static file server. The game uses browser local storage for its city save.

## Game dictionary

Choose **Dictionary** in the header, on the advisor card, or inside a decision to look up a word without leaving the current screen. No advisor selection is required. New words appear before related choices. Turn off **Show new words as I play** to keep only manual lookup. The browser remembers this setting and previously introduced words separately from the city save, including across replays.

Definitions, examples, search terms and policy mappings live in `dist/dictionary.js`. The browser suite in `scripts/check-living-city.cjs` includes dictionary tests.

### Bayfield introduction

New players can hear Jada introduce the town or skip directly to the first housing vote. Replay the story from the ballot or City Hall. Add `?intro=1` to the game URL to preview it once with the current save, or use `?practice=1&intro=1` for the separate practice city.

Jada tells her story on the ferry. Mara, Dana, Theo, Rosa and Sam then debate the first vote. `dist/intro-animation.js` draws the characters, harbor and neighborhood outside the council chamber directly on canvas. `dist/intro.js` synchronizes the shots, captions and mouth movements to `dist/audio/bayfield.mp3` (40 seconds). The voice track uses Kokoro voices af_heart, bf_emma, af_kore, am_michael, af_sarah and bm_george in speaking order, with harbor ambience generated with Sound. If replacing the recording, update the cue times, duration and phoneme timing tracks together. Captions advance on a timer if playback fails. Reduced motion holds one pose per shot. Run `node scripts/check-living-city.cjs` to test playback, skipping, replay and saved progress.

## Project structure

- `dist/` contains the playable game, illustrated assets, campaign lattice, and interview audio.
- [`scripts/render-interviews.py`](scripts/render-interviews.py) generates the two MP3 answers for each fictional resident from `dist/interviews.js` using [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) locally. Players only load the selected recording. Review both takes after dialogue changes and run `node scripts/check-living-city.cjs` to check playback.
- `scripts/build-lattice.py` validates the challenge graph and regenerates its SVG view.
- `scripts/check-art.py` fails if any image in `dist/art` is truncated or is not really an image.
- `scripts/check-balance.js` plays scripted strategies through the rules and prints approval, elections, ratings and goals. Run it after changing `dist/budget.js`.

## City budget model (`dist/budget.js`)

Each year the council sets an ordered agenda using three staff points, then adopts the next budget. Major decisions generally use two points, programs use one, and individual cases and routine budget changes use none. Cash still has to cover every action in sequence. New cities use seeded economic events. Replay in classroom mode for fixed economic conditions. Fieldwork still affects outcomes in either mode.

See [the gameplay log](docs/gameplay-v2-progress.md) for measurements and [the playtest guide](docs/playtest-v2.md) for the remaining release gate.

- **General fund.** Property tax (mills × taxable base) plus other revenue plus any housing levy, minus core city services. Bayfield: $10M tax at 10 mills on $1B + $4M other − $12M services. Grandhaven: $40M + $14M − $51M. Both leave the same housing money as before ($2M and $3M).
- **Debt first.** Housing bonds are $8M, 20-year level-payment general obligation bonds priced at the city's current rating. Payments come off the top. Overlapping issues add a dedicated tax. If commitments outgrow revenue, the council raises the tax rate (±1 mill a year) or cuts services (5/10/15%), or the year cannot end. Cuts of 10% or more thin code enforcement, so more buildings close at inspection.
- **Coverage and ratings.** Coverage = (revenue − core services − other recurring program commitments) ÷ debt service. Floors: AA 2.5×, A 1.75×, BBB 1.35×, BB 1.1×. A housing fund below 5% of revenue costs one notch. Downgrades move one notch a year. Upgrades need two strong budgets in a row. Base quotes run from 3.75% (AA) to 8.5% (B). New market quotes can vary by 0.25 percentage points in either direction. Issued rates are fixed. At B the market is closed and a state monitor bars using reserves for recurring bills.
- **Approval.** Starts at 60. Household exposure to overlapping transport, school, water and municipal service problems shares a set of issue weights. Standing conditions include tax and debt strain, cuts, access, housing supply, urgent need and homelessness. Prior conditions carry 25% weight. News affects sentiment immediately and fades by half each year. The budget panel itemizes the result.
- **Elections.** After every fourth year. Below 56% approval the council is voted out and the term ends.

All figures are fictional teaching assumptions.

The cities and numerical outcomes are fictional teaching scenarios. Policy references are linked within the game.

## Campaign design

Each campaign level gives the council a citywide policy or budget decision. A district, building, or household can reveal how that decision affects people. Triggered fieldwork uses a representative project or service problem. Players can finish imperfectly. Give each field visit a distinct interactive scene and a short task tied to the policy decision.

- **Trigger the hearing with city evidence.** Define the condition that opens it and the condition that lets the city bypass it. For example, new residents can push trips above corridor capacity after move-in. Funding a development alone does not create those trips.
- **Give the council a scarce choice.** Competing strategies draw on limited money, staff, time, or borrowing capacity. Show who benefits, who pays, when effects arrive, and what else the city gives up.
- **Keep cases local.** A case decision changes the affected households or building. Extending an approach across the city takes an explicit program vote with a budget and implementation capacity. Investigations and case decisions fit within the current turn.
- **Connect testimony to scale.** Pair a resident's account with district or city data showing how many other households face the problem. At year-end show aggregate results, their distribution, and future commitments.
- **Allow different paths to graduation.** City progression rewards meeting housing goals through different strategies. The annual schedule prioritizes one visit. A completed case stays complete on reload and on repeat hearings in that city.

Field visits affect approval for four years, including the year of the visit. Their combined contribution is capped at six points in either direction. The agenda, recap and council minutes show the individual result. The budget shows the combined effect.

Households displaced by inspections or redevelopment join the urgent list and have temporary housing through the following year's vote. If they still lack a home after that vote, the city tracks them as experiencing homelessness. Actual placements in each district help its longest-displaced households first. A purchase protecting existing tenants creates no vacancies. See [the calibration results](docs/field-calibration.md) for the assumptions and scripted comparisons.

Expansion is paused pending observed playtests of the core game. See the gameplay log for deferred work.
