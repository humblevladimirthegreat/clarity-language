PARKED
- Incidents: the fixture run with an `--out` file that did not exist yet crashed after its 5 paid calls and wrote no rows. The call log was already complete, so I fixed the crash in `job-frequency.ts` and did not run the fixture again. The fixture spent $0.0911, more than the story's $0.06.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 161s)
- Inefficient: the fixture's crash cost one paid run's rows. Checking `--out` before the calls would have caught it.
- Same fix again: none
- Approach check: none
- Resized: none (preflight forecast one phase, size 1; the park adds a short phase)

## Open decisions

1. **How to fit the estimator past the fixture.** The fixture's 5 calls all have the same size, so its log can only fit the call overhead and the characters per token together. With the fit it gives, the full run's dry run estimates $2.22 against the $3.02 that run spent (it was $1.23 before). The fixture's own estimate went from $0.05 to $0.10, against $0.09 spent.
   - (a) Spend about $3.50 on a logged full run (`--out` a tmp file) and fit from its 30 calls.
   - (b) Fit from the fixture plus the 2026-12-17 run's recorded $3.02, with no spend.
   - (c) Land at $2.22 and drop D2.
   - (d) Spend about $0.50 on a logged 40-key fixture (5 calls of 40 keys) and fit from both call sizes.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (d). It measures a call as large as the full run's for a seventh of (a)'s cost. (b) fits to the very number the check measures against, and (c) leaves the guard's estimate below what the run spends.
