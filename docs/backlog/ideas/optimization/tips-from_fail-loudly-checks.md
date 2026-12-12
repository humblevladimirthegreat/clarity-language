# Tips from the fail-loudly-checks run

**Status:** IDEA, 2026-12-12. Written by the retro after the `npm run run-queue` run of `fail-loudly-checks.md` (one phase, P1, about 02:58 to 03:20 UTC).
**Related:** [verify.ts](../../../../scripts/verify.ts), [test-cost.ts](../../../../scripts/lib/test-cost.ts), [phase-gate.ts](../../../../scripts/lib/phase-gate.ts)

## Problem

The run took 22 minutes and 1.71M weighted tokens ($4.94). It had one phase, whose owner did C1, C2 and C5 itself while two leaves did C3 and C4. No time cause reached 5 critical-path minutes. Each gap over 2 minutes was a verify that was still running, or the owner waiting on C4, the slowest leaf (11 min).

1. **Verify's verdict line scrolls out of a `tail`, and `--last` does not print it** (about 160k weighted tokens, about 135k avoidable, plus about 1 critical-path minute). `verify` prints its verdict line (`verify: PASS|FAIL, … (failed jobs: …; baseline only: …)`) first. The test cost warnings, the key lines and the notes come after it. The verdict is not in `tmp/logs/verify-last.log`, and `verify --last` prints only the closing key list. So an agent whose `| tail -N` drops the verdict cannot learn it again without a search:
   - **Owner, calls 58 to 64.** The full verify (`| tail -6`) ended with 6 test cost warning lines, so the `PASS … baseline only: lint ageben` verdict was cut off. The owner grepped the log and found `build FAILED` and `failed: lint ageben`. `--last` said `new since the baseline (0)`, which did not explain it. The owner then spent three more calls grepping and slicing the log (calls 59 and 61 to 64, about 75k weighted) before its report concluded *baseline-only*. This should have cost nothing: one line of the tail.
   - **C4 (`adf2bddd`), calls 55 to 64.** `verify --changed | tail -25` showed 11 of the 13 expected `lint fallbacks … 0 hits, baseline N` keys (the leaf was told to leave the baseline to C5) and dropped the verdict. That verdict named `failed jobs: lint fallbacks` and `baseline only: lint ageben`. The worker spent calls 56 to 63 grepping the log and running `--last` twice. It then ran `lint:ageben` itself, once on its changes and once on the owner's checkout (call 64: `SAME`), to prove the failure was not its own. That was about 84k weighted and about 1.1 minutes of the critical path, since C4 was the slowest leaf. It should have cost one call to read the verdict.

## Sketch

1. **End verify's output with its verdict, and keep the verdict where `--last` finds it.** In `scripts/verify.ts` (`main`, around lines 604 to 627), when any line followed the verdict on stdout (warnings, key lines, the rerun line, notes), print the verdict line again as the last line. Also append the verdict line to `LAST_LOG` just before the `NEW_KEYS_MARK` list, and have `printLast` print from that line, so `verify --last` opens with `PASS`/`FAIL`, `failed jobs:` and `baseline only:`. `newVerifyKeys` in `scripts/lib/phase-gate.ts` reads only the lines after the mark, so its parse is unchanged. No code reads verify's stdout verdict. Add a test in `scripts/verify.test.ts` (or `scripts/lib/verify.test.ts`) that a pass with warnings ends on the verdict, and that `--last` starts with it. Confidence **medium**: both agents' searches would have ended at the verdict line. **Tier:** unattended (a summary-mode change to an existing script's output, no change to what other code parses; one file and its test). **Probe:** `phase-owner: bash /verify-last\.log|verify -- --last/` or `worker: bash /verify-last\.log|verify -- --last/`

## Open questions

1. **Repeat the verdict last, or shorten the test cost warnings on a pass?** (a) Print the verdict again as the last line, as sketch 1 does. (b) Have `shownWarnings` (`scripts/lib/test-cost.ts`) fold test cost lines into one count line on a pass too, as it already does on a fail. That keeps the verdict near the end, but a full run's owner then has to open `tmp/logs/test-cost.txt` to write its follow-up, and key lines can still push the verdict out. **Recommendation:** (a), medium confidence.
2. **Leaves see the fallback baseline's drops as new keys.** Every leaf that removes a fallback, and is told to leave `scripts/lint-fallbacks-baseline.json` to the owner, gets one `lint fallbacks … 0 hits, baseline N` key per file and rule. In C4 there were 13, which crowded its tail. The options:
   - (a) Leave it; sketch 1's verdict says `failed jobs: lint fallbacks`.
   - (b) The owner's brief names those keys as expected.
   - (c) `lint:fallbacks` stops failing on a count that falls. That weakens a check, so it would need the user.

   **Recommendation:** (a) until a later retro finds a leaf still spending calls on them. Confidence **low**: this run had one such leaf.

## Ledger watch

OPT-025: not exercised, no failed `grammar rows` job; C4's 5 log searches (calls 56 to 60) looked for job verdicts, not a `no verdict` sentence
OPT-026: not exercised, a run-queue run with no runner session transcript
OPT-046: not exercised, no unbaselined note in any verify output (0 in the owner, C3 and C4); C4 searched `verify-last.log` because the verdict line was cut off (finding 1)
OPT-051: not exercised, 0 fires; about 19 heredoc calls (C3, C4 and the owner) ran with 0 timeouts
OPT-070: helped, the owner's `verify --changed` on a clean tree (call 67) printed the clean-tree line, and the owner followed it with `verify -- --since main` (call 70, PASS, 70 s) rather than reading the PASS as the branch's verdict
OPT-076: not exercised, one phase with no HANDOFF gate
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
