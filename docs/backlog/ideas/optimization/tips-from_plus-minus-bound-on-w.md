# Tips from the run of plus-minus-bound-on-w

**Status:** IDEA, 2026-12-17

**Related:** `scripts/english-helper-recall.ts`, [english-helper.md](../../../meta/procedures/english-helper.md#changing-the-helper), `scripts/hooks/procedure-at-edit.mjs`

## Problem

### Time

1. **An unchecked helper-baseline write that was thrown away: 8.9 min on the critical path, plus about 45k weighted tokens.** Phase 1's preflight work map (`b1746a21b`) put `src/generated/english-helper-baseline.json` and `english-helper-baseline-items.json` in cluster C3. Its grep for `gruabal` had matched one checkpoint item's English in the items file, and the phase-1 handoff (`9e0960d06`) said to "regenerate the helper baseline per `english-helper.md`". Phase 2 ran `npm run english-helper-recall -- --write-baseline 2>&1 | tail -30` in the foreground (main a0f51af7, call 15), which left the run's only gap over 2 minutes (8.9 min). It then read the diff and the deferred epic (calls 16 and 17) and restored both files with `git checkout` (call 18). While `--check` is deferred, a write records drift the story did not cause (prompt size 22356 to 27747, `closedRowFirst` 56 to 54.7). The edit-time hook's `english-helper-recall` warning gave the deferral only after the run had started, and it says nothing about `--write-baseline`. The script refuses `--check` at once but runs `--write-baseline` with no check. What it should have cost: nothing. A grammar story that only renames a word in a checkpoint item's English leaves the baseline alone.

## Sketch

1. **Guard `--write-baseline` the way `--check` is guarded.** In `scripts/english-helper-recall.ts`, next to the `--check` deferral (around line 142), make `--write-baseline` exit at once while the check is deferred, with a message: the check is deferred, an unchecked write records drift the change did not cause, and `--write-baseline --unchecked` writes anyway after a helper change you measured. Then add that flag to the `english-helper-recall` text in `WARNINGS` (`scripts/hooks/procedure-at-edit.mjs`) and to the *Changing the helper* line of `english-helper.md`. Confidence: medium.
   **Tier:** needs-user: the user deferred `--check` (it is "the user's word" in the script), so whether a baseline write still needs a gate while it is deferred is their call; it also changes what an existing flag does.
   **Probe:** `bash /english-helper-recall\b.*--write-baseline/`

## Open questions

- **Where the guard goes.** Options: (a) the script refuses as in the sketch; (b) a sentence in the phase-owner agent saying that a grep hit under `src/generated/` names a tool's output, which goes in a cluster only together with the condition its procedure gives for running that tool; (c) a wider `WARNINGS` text. The hook warning arrives with the call's result, so (c) would not have saved this run's 9 minutes, and (b) depends on the owner remembering it at map time. **Recommendation:** (a), medium confidence.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched heredocs and one `$P` grep variable (P1 calls 12, 22, 23, 29, 42, 44, 54)
OPT-051: helped, diagnose-background fired 2 times, once on each owner's `verify --baseline` (P1 call 4, P2 call 4), naming the running verify; both owners went on working, no heredoc call timed out, 0 deny-stdin-read fires
OPT-065: helped, P1's fire after calls 26-28 was followed by parallel lookups (calls 32-33, 34-36, 37-39, 51-53) and chained commands, with no 3-turn one-lookup chain; after P2's fire (call 15), its next 3 turns (16-18, 45k) depended on each other
OPT-071: not exercised, no one-lookup chain of 3 turns after either owner's lookup-chain fire, so the trigger (50k or more) was not met
OPT-080: no effect, P2 ran `english-helper-recall -- --write-baseline` in the foreground under `| tail -30`, an 8.9 min call, not in the background with polls of at most 270 s
OPT-092: not exercised, all 3 `verify --changed` runs (P1 calls 59 and 61, style-editor call 8) ran on a dirty tree
OPT-094: not exercised, its 1 fire (P1, around call 11) was on a grammar page, not a saved tool output, and the owner read a slice (offset 98, limit 184)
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
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
