# Civic Blocks

An educational city policy game about affordable housing, local budgets, and the consequences that follow policy decisions.

## Run locally

Open `dist/index.html` in a browser or serve the `dist` directory with a static file server. The game uses browser local storage for its city save.

## Project structure

- `dist/` contains the playable game, illustrated assets, campaign lattice, and interview audio.
- `scripts/build-lattice.py` validates the challenge graph and regenerates its SVG view.
- `scripts/check-art.py` fails if any image in `dist/art` is truncated or is not really an image.
- `scripts/check-balance.js` plays scripted strategies through the rules and prints approval, elections, ratings and goals. Run it after changing `dist/budget.js`.

## City budget model (`dist/budget.js`)

Each year the council adopts next year's budget alongside its policy vote.

- **General fund.** Property tax (mills × taxable base) plus other revenue plus any housing levy, minus core city services. Bayfield: $10M tax at 10 mills on $1B + $4M other − $12M services. Grandhaven: $40M + $14M − $51M. Both leave the same housing money as before ($2M and $3M).
- **Debt first.** Housing bonds are $8M, 20-year level-payment general obligation bonds priced at the city's current rating. Payments come off the top. There is no automatic surcharge: if commitments outgrow revenue, the council raises the tax rate (±1 mill a year) or cuts services (5/10/15%), or the year cannot end. Cuts of 10% or more thin code enforcement, so more buildings close at inspection.
- **Coverage and ratings.** Coverage = (revenue − core services) ÷ debt service. Floors: AA 2.5×, A 1.75×, BBB 1.35×, BB 1.1×. A housing fund below 5% of revenue costs one notch. Downgrades move one notch a year. Upgrades need two strong budgets in a row. New bonds cost 3.75% (AA) up to 8.5% (B). At B the market is closed and a state monitor bars using reserves for recurring bills.
- **Approval.** Starts at 60. Penalties: −0.4 per 1% council tax increase on bills (the voter-approved levy counts half); −0.9 per 1% service cut; −0.2 per rush-hour trip over capacity (max −12); −0.5 per delivery without a curb slot; renters squeezed at renewal; −4/−8 standing distress at BB/B. The urgent waiting list adds or subtracts up to 12. Events fade by half each year: displacement, closures, ribbon cuttings, downgrades, upgrades and emergency taxes.
- **Elections.** After every fourth year. Below 51% the council is voted out and the term ends.

All figures are fictional teaching assumptions.

The cities and numerical outcomes are fictional teaching scenarios. Policy references are linked within the game.
