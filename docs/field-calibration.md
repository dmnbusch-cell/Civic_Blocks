# Following a goal through election one

Run `node scripts/calibrate-agenda.cjs --holdout --seeds`. Each city has eight strategy families, three tax choices and eight seeds. Each combination runs with the original no-visit baseline and two scripted field profiles. Excluding repeated borrowing leaves 168 terms per city per profile. The results below compare those same strategies. They describe scripted behavior and cannot estimate teen win rates.

## Four-year field results and housing loss

| City | Visits | Lost year 4 | Lost either vote | Term wins | Lost either vote at 10 mills (of 56) |
|---|---|---:|---:|---:|---:|
| Bayfield | Baseline | 32 | 32 | 120 | 6 |
| Bayfield | Careful | 18 | 18 | 131 | 2 |
| Bayfield | Partial | 66 | 68 | 88 | 14 |
| Grandhaven | Baseline | 87 | 87 | 57 | 16 |
| Grandhaven | Careful | 52 | 55 | 87 | 9 |
| Grandhaven | Partial | 96 | 111 | 40 | 21 |

Changing only the field profile at the start changed the term outcome in 43 Bayfield and 47 Grandhaven pairs. Strategies react to available choices, so later agendas can differ. The partial profile deliberately minimizes outcomes and represents a stress test. None of these terms triggered an accessibility visit.

Each submitted visit counts for its year and the next three. Scores reflect matching, appointments, inspection results, service relief and dispatch. Rae needs a warm place if her heating plan leaves the bedroom cold, or a bill credit if electric heat puts her over budget. The combined effect is limited to ±6 points. Other news still fades by half each year.

A displaced household gets one more vote to find a home before temporary support runs out. The count stays within urgent need. Residents paying higher rent still have homes. For each household experiencing homelessness, the additional approval cost is 42 divided by the starting urgent list, capped at 12 points citywide before the usual 25% weight for prior conditions. These are fictional game assumptions. Older saves start tracking displacement with the next vote.

In a classroom simulation at 10 mills, carrying funds forward leaves 11 households in temporary housing after year two. With no placements they experience homelessness after year three, and the council loses year four at 45%. With a voucher search in each district in year three, all 11 find homes and the council survives at 56%. This comparison omits visits to isolate the housing choices.

## Earlier calibration

At commit a700681, 16 Bayfield and 57 Grandhaven plans lost the first vote. Four more Grandhaven plans lost the second vote, giving 61 total. A term win requires both surviving elections and meeting a goal.

## Prior results at 6f86d88

| City | Visits | Lost year 4 | Lost either vote | Term wins |
|---|---|---:|---:|---:|
| Bayfield | Baseline | 16 | 16 | 129 |
| Bayfield | Careful | 14 | 14 | 131 |
| Bayfield | Partial | 18 | 18 | 121 |
| Grandhaven | Baseline | 50 | 54 | 78 |
| Grandhaven | Careful | 44 | 48 | 79 |
| Grandhaven | Partial | 50 | 54 | 78 |

The profiles use the annual visit priority. Careful passes inspection, prioritizes timely repairs and maximizes matches, appointments, dispatch coverage or raw service units. Partial misses inspection and minimizes those outcomes with valid submissions. Heating uses the same insulation choice with different immediate help. The policies respond to the resulting state. Matched runs changed the first vote in 4 Bayfield and 6 Grandhaven pairs and the term result in 10 and 1 respectively. These are whole strategy comparisons. No access visit arose in these families.

Grandhaven dedicates half of property tax revenue above the starting rate to rental outreach, capped at $1M annually. Each $250,000 supports up to one placement after ordinary agenda actions and before vacancy replenishment. The team serves the largest eligible district list first. Unused capacity expires. These costs and limits are fictional.

Across 56 no-visit terms per tax choice, at 10.5 mills mean year-four need fell from 237.6 to 226.6. At 10 mills it remained 230.5. The higher rate lost 25 first votes and won 31 terms. The steady rate lost 9 first votes and won 39 terms. Higher taxes still carry a substantial political cost.
