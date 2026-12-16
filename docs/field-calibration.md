# Following a goal through election one

Run `node scripts/calibrate-agenda.cjs --holdout --seeds`. Each city has eight strategy families, three tax choices and eight seeds. Each combination runs with the original no-visit baseline and two scripted field profiles. Excluding repeated borrowing leaves 168 terms per city per profile. The results below compare those same strategies. They describe scripted behavior and cannot estimate teen win rates.

At commit a700681, 16 Bayfield and 57 Grandhaven plans lost the first vote. Four more Grandhaven plans lost the second vote, giving 61 total. A term win requires both surviving elections and meeting a goal.

## Candidate outcomes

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
