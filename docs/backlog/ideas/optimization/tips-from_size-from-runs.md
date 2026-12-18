# Tips from the run of size-from-runs

**Status:** IDEA, 2026-12-17.

The run used two phases, $10.68, 4.0M weighted tokens and 35 min (P1 23 min, P2 12 min). One cause reaches 50k weighted tokens; none reaches 5 critical-path minutes.

## Problem

1. **A store-version raise left hardcoded versions in the startup test, found one failure at a time** (P1, owner a4a21489, calls 99-107, about 229k weighted, all at 229k-233k context). C1 raised the store version from 10 to 11. `scripts/lib/backlog-store-startup.test.ts` held the old number in three places (an `assert.equal(STORE_VERSION, 10, …)`, a `[null, 10, 5]` tuple and a `/from version 4 to 10$/` regex). Each test run stopped at the first one, so the owner ran the test, edited, and ran it again three times (calls 99-105 are flagged `rerun` twice). Only at call 106 did it grep for the literal. With a grep for the old number when the version was raised, this costs about 3 calls (one grep, one edit, one test run), about 75k, so about 150k was avoidable. The edit-time hook's `store` warning in `scripts/hooks/procedure-at-edit.mjs` fires on the schema edit. It names the version file and `backlog-store.ts` but not the tests that pin the number. The test still pins it: line 64 asserts `STORE_VERSION` is 11, and line 66 holds `this code is at version 11`. The next raise will fail the same way.

## Sketch

1. Make the `store` warning in `scripts/hooks/procedure-at-edit.mjs` end with the tests too: *"…and grep the tests for the old version number (`grep -rnw <old> scripts/lib/backlog-store*.test.ts`), since `backlog-store-startup.test.ts` pins it; fix every hit before the first test run."* One sentence added to an existing advisory path warning, and its test's expected text. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /backlog-store-version\.json|STORE_VERSION/` or `edit scripts/lib/backlog-store-version.json`

2. Make lines 64 and 66 of `scripts/lib/backlog-store-startup.test.ts` take the number from `STORE_VERSION`, as lines 69 and 74 now do, so that a raise no longer fails the test at all. Confidence: medium (see the open question).
   **Tier:** needs-user: a test change outside the unattended kinds; line 64 may be a deliberate tripwire
   **Probe:** `bash /backlog-store-startup\.test/`

## Open questions

1. Is line 64's `assert.equal(STORE_VERSION, 11, "the move is the checkout step from version 4")` a deliberate tripwire? Its job would be to make whoever raises the version look at the epics' move step again. If it is, keep it and rely on sketch 1's grep. If not, derive it as sketch 2 does. **Recommendation:** derive line 66 in any case, and keep line 64 only if the move step really depends on the version. Medium confidence: the P1 owner bumped it without other changes, which suggests it does not.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in either phase. The probe matched 13 commands that set a file variable or a heredoc in the same command.
OPT-051: helped, diagnose-background fired twice (P1 call 7, P2 call 6), each on the start baseline `verify` moved to the background. Both owners went on working and did not kill, rerun or poll it. There were 0 deny-stdin-read fires, and no heredoc call ran to a timeout.
OPT-059: helped, P2's `verify --changed` (call 75) failed the meta-docs key on `phase-owner.md`. The owner rechecked with `lint:meta-docs` on the two named files (call 76), fixed the draft (call 77), and needed only one more `verify --changed` (call 78), which passed.
OPT-065: no effect, lookup-chain fired once per phase (P1 about call 19, P2 about call 50). In P1, a three-turn one-lookup chain still came after the fire (calls 83-85, 49k). P2 had no flagged chain after its fire.
OPT-071: no effect, the trigger was not met: P1's one-lookup chain after its fire (calls 83-85) cost 49k, under the 50k trigger.
OPT-085: not exercised, P2 started one worker leaf (C3) and no other ran beside it.
OPT-092: helped, P1's `verify --changed` at call 97 ran right after a commit and printed "nothing uncommitted … `--since main` checks them". The owner did not rerun `--changed` or read the FAIL as a broken change, and it ran the full verify at call 110. The other three `--changed` runs had uncommitted changes.
OPT-094: no effect, guard-long-read refused P2's whole Read of its saved start output (call 4). The owner then read the rest of the file with `limit: 207` (call 5, 9k tokens), one extra turn and no saving.
OPT-101: not exercised, neither phase wrote a parked preflight handoff. P1 wrote a phase handoff after C1, though it read an old handoff from `git show` once to model it.
OPT-105: no effect, the mean ratio was 2.72 over 4 spans in 2 phases, against 3.25. P1's C1 ran at 3.7 and past the 200k threshold inside the cluster. P2 fit C2-C4 at 157k, though the map forecast three phases.
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
