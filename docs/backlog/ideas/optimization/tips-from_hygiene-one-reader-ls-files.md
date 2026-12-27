# Tips from hygiene-one-reader-ls-files

**Status:** IDEA, 2026-12-27 (retro of `hygiene-one-reader-ls-files.md`).
**Related:** [quiet verification](../../../meta/procedures/conducting.md#quiet-verification), [lean tests](../../../meta/testing.md#lean-tests)

One phase, no subagents: 1.21M weighted tokens, $3.93, 23 minutes. The effort (`xhigh`) fitted: the story changed how `commitFiles` and `commitChanges` undo a refused commit, where a mistake could lose a conflict unseen. Savings are estimates.

## Problem

Token findings:

1. **A new `git commit` call under `scripts/` failed only in the full `verify`** (high confidence on the cause). About 95k weighted tokens and 2.3 critical-path minutes avoidable; it should have cost about 5k and a few seconds.
   - P1 call 27 moved the conflict helper `leaveConflict`, which called `git("commit", …)`, from a scene file into `scripts/lib/git-scene.ts`. `scripts/lib/main-commit-scan.test.ts` lets only the files in its `COMMITTERS` list do that, and passes over scene and test files, so the move is what broke it.
   - The owner ran 20 test files it picked by hand (call 36) and `verify -- --changed --lints` (call 38), which runs no tests, then committed both clusters and ran the full `verify` (call 42, 292 s). That failed on this test alone.
   - Calls 44 to 46 read the test, fixed the helper, recorded three modules again, and ran the scoped check (80 s) and the full `npm test` (about 25 s): 101k weighted at 240k of context. The 292 s are not counted, since the phase owed one full `verify` anyway.
   - The scoped check selects this test for any changed file under `scripts/`, because the test lists that folder recursively. The owner was right to skip that check: a last cluster takes none before the full `verify`.

Not findings:

- `record-git -- --all --check` (call 30, at most 3.4 minutes) and then recording 17 modules (call 34) ran some scenes twice. The check named the stale modules, and the owner changed scenes before recording, so the avoidable part is well under 5 minutes.
- The runs waited 4.7 minutes in all for the heavy lock, under the limit, and the start baseline's share of that ran beside other work.
- The probe that imported `scripts/flashcards.ts` (call 18) built every pack; no long gap follows it.

## Sketch

1. **For finding 1:** a warning in `scripts/hooks/procedure-at-edit.mjs`, once per agent, when a Bash command or an edit writes code that passes `"commit"` or `"add"` to a git call (such as `git("commit", "-q", "-am", "theirs")`). Suggested text: "git-commit: under `scripts/`, outside test files and `scripts/lib/git-scenes/`, only the files in `COMMITTERS` (`scripts/lib/main-commit-scan.test.ts`) may run git's `commit` or `add`; a scene helper uses its setup's own `commit`. Run `npm test -- scripts/lib/main-commit-scan.test.ts` (about 1 s) before the commit."
   - Its test uses call 27's command, and checks that a plain `git add … && git commit …` in the shell does not fire it.
   - **Confidence:** medium. The warning fits the cause, but it has been seen in one run.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /\bgit\w*\([^)\n]*["'](?:commit|add)["']/` or `worker: bash /\bgit\w*\([^)\n]*["'](?:commit|add)["']/`

## Open questions

1. **Warn about this one test, or have `verify -- --changed --lints` cover every test that scans a folder?**
   - (a) The warning above: small, and it names the right fix, but it holds one test only.
   - (b) `--lints` also runs, or names, the tests that list a changed file's folder (`folderTestsOf` in `scripts/verify.ts`). This holds every scan test, but adds time to each lint round, and how many tests it would select is not measured.
   - **Recommendation:** (a) now, and (b) if a later retro finds another scan test failing only in the full `verify` (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 11 heredoc calls by the owner, none hung or timed out
OPT-110: not exercised, the store version was not raised; the matched `record-git -- --all --check` (call 30) was for changed git calls
OPT-152: not exercised, the pack has no *Machine stops* section, and both gaps over 2 minutes were a running check
OPT-154: harm, by its **Harm:** line: `--changed --lints` (call 38) passed first time and caught nothing, both clusters were committed on it and on hand-picked tests, and the full `verify` (call 42, 292 s) then failed on `main-commit-scan.test.ts`, which the scoped check selects (about 95k weighted, 2.3 min); skipping the scoped check was the last-cluster rule's doing, not this flag's
OPT-161: not exercised, trigger not met: the full `verify` failed on `main-commit-scan.test.ts`, which no recording step (calls 27 and 38) had named
OPT-195: not exercised, trigger not met: the owner sorted no list of over 100 examples; the probe matched its edit and comparison scripts
OPT-196: not exercised, trigger not met: the full `verify` went out in one message with the commit (calls 41 and 42), but the commit passed
OPT-219: helped, the owner ran the check once (call 30), read its result before going on (call 31), recorded the 17 modules (call 34) and only then ran the full `verify`, which failed on no recording
OPT-241: not exercised, no failure came from a reworded message; the probe matched the text of scripts
OPT-245: not exercised, the owner recorded its changed tests (calls 27 and 38) before its one full scoped check (call 45), which printed no warning
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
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
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
