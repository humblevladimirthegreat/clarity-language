# Tips from the run of `solver-say-contrary.md`

**Status:** IDEA, 2026-12-26

**Related:** [`verify.ts`](../../../../scripts/lib/verify.ts), [`conducting.md`](../../../meta/procedures/conducting.md#docs-only)

The run took one phase with no subagents: $1.39, 418k weighted tokens, 13 minutes. `solver-every-order` had already fixed the story's case, so the phase changed no code. The effort was `high`; `medium` would have done for the proof runs left, but nobody could know that when the story was written. All savings below are estimates.

## Problem

Token finding:

1. **The missing `xstate` package, whose hint the owner never saw: about 95k and 1.5 minutes avoidable** (high confidence on the cause, medium on the amount).
   - The start baseline (call 4) stopped at `tsc`, and its output file named the package and the repair. The owner read the result with `npm run verify -- --wait` (call 18), which printed only `BASELINE saved …, 22 error key(s)`.
   - It then ran the full `verify` (call 20), which failed. Its lines name neither the package nor the repair.
   - Calls 21 to 25 (82k) found the package, read the procedures and `scripts/npm-ci.mjs`, tried a plain `npm ci`, which failed, and installed with `node scripts/npm-ci.mjs`. Call 26 (14k) was the turn for the second `verify`.
   - It should have cost one install in the background after call 18, a few thousand tokens.
   - The cause of the missing package itself is known: `lock-drift-checks-folders.md` holds the fix, and this is one more run that paid for it. The main checkout has had the `xstate` folder again since 17:57 on 2026-12-26.

Time finding:

2. **Full verifies in a phase that changed only Markdown: about 5 critical-path minutes avoidable** (medium confidence, at the bar).
   - By call 10 the owner knew that the fix and its test were on `main`. From then on the story was docs-only as `conducting.md#docs-only` defines it: it changed the story file and the handoff.
   - It still ran the full `verify` twice: call 20 (2.8 minutes, of which about 0.9 after `engine-diff` and `round-trip` had ended) and call 26 (5.2 minutes). `npm run verify -- --since main` should take about 1 minute.
   - The Definition of Done names `npm test`, and the docs-only section does not say what becomes of such an item when the code is `main`'s own.

## Sketch

1. **Have `verify -- --wait` print the missing-package hint.** In `scripts/lib/verify.ts`, beside `baselineLine`: when the saved baseline never ran `test` and its keys hold `Cannot find module '<name>'` for a package that `package.json` lists, print the line of `missingPackageHint` (`scripts/verify.ts`) after the baseline's line. The saved keys already hold the name, so the record does not change. Share the text and the pattern with `missingPackageHint`. Leave `baselineLine`'s own line as it is, since tests match it. It still helps once `lock-drift-checks-folders.md` lands, for a fault that story's check does not see. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
2. **Say that a story whose fix is already on `main` is docs-only.** In `docs/meta/procedures/conducting.md#docs-only`, one sentence: when the map shows that `main` already holds the fix and its test, the story becomes docs-only; the owner proves the items about behavior with their own commands, and `npm run verify -- --since main` stands for its `npm test` and full `verify` items. Confidence: medium.
   - **Tier:** needs-user: it lets a phase skip a full check that its Definition of Done names
   - **Probe:** `phase-owner: report /^No code changed/`

## Open questions

- **What proves an `npm test` item in such a story?** Either `verify -- --since main` alone, or the one full run as now. **Recommendation:** `verify -- --since main` alone (medium confidence), since the code is the same as `main`'s, and the runner's gate and merge checks still follow.

## Ledger watch

OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 5 heredoc calls, none hung or timed out
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-152: not exercised, the pack has no *Machine stops* section, and the lock waits were 0; both long gaps were a running `verify`
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-195: not exercised, probe matched nothing
OPT-196: not exercised, trigger not met: no commit went out beside a full `verify` (calls 20 and 26)
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, trigger not met: calls 11 and 16 cut the summaries of one and two pages to 20 to 40 lines
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, trigger not met: call 8 tried one pair and found 0 breaks
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, no `same` or `differ` pair of a row was added or changed; call 8 ran the law as a Done item
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, call 12 only read `src/solver-laws/lists.ts`
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-243: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, the start baseline did stop at `tsc`, but the owner started no leaf, so the hook had no call to fire on
OPT-252: no effect, the baseline printed the hint to its background output file, but the owner read the result with `verify -- --wait` (call 18), which leaves the hint out; it met the fault in the full `verify` (call 20) and searched in calls 21 to 24
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
