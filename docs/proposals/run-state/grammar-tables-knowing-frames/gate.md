# Gate numbers

## (1) After P3: rows per family (`grammar-rows --check FILE`, expanded)

| Family | File | Rows written in P3 | Rows expanded |
|---|---|---|---|
| knowing | `knowing/channels.ts` (KN2) | 9 | 28 |
| knowing | `knowing/moods.ts` (KN3) | 5 | 29 |
| knowing | `knowing/holder.ts` (KN4) | 2 | 29 (file total) |
| knowing | `knowing/say.ts` (KN4) | 6 | 9 (file total) |
| knowing | `knowing/core.ts`, `knowing/may.ts` (KN1, P2) | | 11, 5 |
| **knowing** | 6 files | 22 in P3 | **111** |
| **residue** | `residue/core.ts`, `contrary.ts`, `phase.ts` (P2) | 0 in P3 | **51** (7, 18, 26) |

All 23 grammar files: 486 rows, 0 findings; `--lint` 0; `--rulings` 5 lines, 0 problems.

## (2) Agent spend per unit (`npm run token-report -- --agent <ID>`)

| Unit | API calls | Weighted tokens | Peak context |
|---|---|---|---|
| KN2 | 53 | 0.6M | ~101k |
| KN3 | 41 | 0.4M | ~71k |
| KN4 | 53 | 0.5M | ~93k |

## After P4: the knowing engines

E1 moved 4 parser rules to rows and kept 9 predicates; E2 moved the `stance` profile, 5 frame keys and 2 classes, and kept the `say` profile and the `contrary-stance` exception; E3 moved nothing (no `solve` field). Spend from the completion notices: E1 47 calls, 89k subagent tokens, 6.1 min; E2 27 calls, 49k, 4.1 min; E3 5 calls, 20k, 0.3 min. `grammar-rows --check`: 23 files, 486 rows, 0 findings.
