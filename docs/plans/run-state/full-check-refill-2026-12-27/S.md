# full-check-refill-2026-12-27: S

## Run

On `574ba4c85`, the tip of `main`, 2026-12-28. 8 of 11 checks passed, and none was left not run.

| Check | Verdict | Time |
|---|---|---|
| `truth-check` | failed, 66 questions on 40 sentences | 17 min |
| `solver-laws` | passed, for the first time | 4 min |
| `claims-every-word` | passed | 41 s |
| `grammar-check` | passed | 2 min |
| `cheat-sheet-print` | passed | 29 s |
| `no-cache-build` | passed | 7 min |
| `read-records` | failed, 5 files in 2 tests; 80 tests with no key not compared | 32 min |
| `forms-drill` | passed | 57 s |
| `round-trip-variants` | failed, 3 counts rose | 27 s |
| `goal-slices` | passed | 14 s |
| `word-diff` | passed | 11 s |

`--blame` laid all 66 cases of `truth-check` at `6a18a5f94` (`rulings-lists-before-instead`) and the three of `round-trip-variants` at `3a64efa27` (`every-day-and-per-day`). `read-records` has no pass on record, so it had no range to search.

## Written

### truth-check-count-lists-and-same-role

Kind `fault`. All 66 cases of `truth-check`, in six shapes: a denial of who acts or in a later sentence beside a same-role word, more than one word beside *not yet*, the same beside *instead*, a channel inside a closed list of acts, a closed list to the right of *instead*, and `zuwen varn` after *instead*. The pages give the solver's answer in each, so the fault is in how the check counts.

### cache-unread-marks

Kind `cache`. `src/forms/moved-inventory.test.ts` reads `data/lexicon-compounds.csv` and `data/lexicon-published.csv`, which its record marks as named and not read.

### cache-folders-listed-by-git

Kind `cache`. `scripts/hooks/procedure-at-edit.test.ts` reads `docs/meta/generic-ui-adapters.md`, `docs/meta/run-recordings.md` and `docs/meta/truth-check.md`, added since its record was made, through a list that git gives.

### variant-ratchet-every-day

Kind `baseline`. `lexReading:restrictor` 20 to 24, `overlay:former_climate:adverb` 7 to 8 and `shared:ordinary` 52 to 55: eight trips, each a denied variant of an example that `every-day-and-per-day` added. It also locks in the ten counts that fell.

## Left

None.
