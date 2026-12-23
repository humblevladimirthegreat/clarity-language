# Tips from resume-antecedent-label

**Status:** IDEA, 2026-12-23 (retro of `resume-antecedent-label.md`).
**Related:** `scripts/lib/cluster-size.ts`, [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`2b5ab0ae`), no subagents: 41 tool calls, 27 API calls, 1.05M weighted, $3.34, 18 min. The story's effort (`high`) fitted: its design was settled, and the owner chose only how to build it.

## Problem

Both findings are close to the 50k bar, since every turn cost 23k to 36k at 165k to 220k of context.

1. **Old branches were probed with instrumented code before they were deleted** (P1, calls 23 and 24, and the restore in call 25): **about 59k weighted, about 55k of it avoidable** (medium confidence), and under 1 minute.
   - The owner copied four files aside, wrote `appendFileSync` calls into the old resume branches of `terms.ts` and `terms-pronoun.ts`, and ran `round-trip -- --check` (call 23, 36k). It then changed the probe and ran the realizer tests (call 24, 23k), and put the files back (call 25).
   - It then deleted the branches (call 27) and ran the same tests (call 28), as it had to in any case. `src/round-trip/round-trip.test.ts` failed there on a holder's resume (`theyomazozor`), which the probe had not shown.
   - Should have cost: nothing beyond calls 27 and 28. The realizer ends a missing case in a named `noRule` gap, so deleting a branch and running the tests names each case that still needs it.
2. **An open follow-up on the same code was found only after the full `verify`** (P1, calls 39 and 40): **about 63k weighted, about 55k of it avoidable, and about 1.5 critical-path minutes** (medium confidence).
   - `docs/backlog/follow-ups.md` already held an item on `linkerLink` in `src/interpret/read.ts`: a second resume of a linker in a row loses its gloss. C1 rewrote that code and fixed the fault without the owner knowing of the item.
   - The owner met it after the full `verify` had passed (call 37), while adding items of its own (call 38). It then looked up the test file (call 39, 31k), and added the pair with a test run, `test-doc-reads -- --write` and a second `verify -- --changed` (call 40, 32k, 83 s).
   - Should have cost: about 5k to 8k, for the item at mapping and two more lines in C1's test edits, which the checks already due would have covered.

Not counted: `src/realize/meaning.ts` and `src/round-trip/fields.ts` read in long slices while mapping (calls 11 and 15, about 45k of carry together), of which less than 50k was avoidable; and the 3.2 min of the scoped `verify` with `engine-diff` (calls 33 and 34) and the full `verify` (3.2 min), each of which the change needed.

## Sketch

1. **Record the cause; add no text yet.** One run, close to the bar. If it comes back, the fix is a sentence in `.claude/agents/phase-owner.md`: to learn whether a branch is dead, delete it and run the tests that cover it, rather than instrument it first. Confidence: medium on the cause, low that it recurs.
   **Tier:** `opportunity: dead-branch-probed-before-delete, about 55k weighted tokens per run`
2. **`outline --cluster` names the open follow-ups on the cluster's files.** In `scripts/lib/cluster-size.ts`, `clusterMain` prints, after `clusterLines`, one line for each item under `## Items` of `docs/backlog/follow-ups.md` that names one of the given paths: the item's line number and about its first 200 characters, at most 5 items, then a count of the rest. It prints nothing when no item matches. An owner already runs `--cluster` while mapping: here call 5 listed `src/interpret/read.ts`, which the item names. `token-report` imports the module's functions and does not read this printed output, so leave `clusterLines` as it is. Test it in `scripts/lib/cluster-size.test.ts`, and say it in the flag's help in `scripts/outline.ts`. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /outline -- --cluster/`

## Open questions

1. How should `--cluster` match an item to a file?
   - (a) by the repo-relative path in the item's text
   - (b) by the path, and also by the names the file declares

   (b) finds an item that names only a function, but common names would match items on other files. The file's own format asks each item for its source file. **Recommendation:** (a), medium.

## Ledger watch

OPT-051: not exercised, about 12 heredoc calls, none ran to a timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, the pack names no machine stop, and the heavy lock was waited on for 0.0 min
OPT-154: no effect, C1 edited `docs/meta/realizer.md` and the owner ran no `--changed --lints`; its scoped checks (calls 33 and 40) passed first time, so none failed on a lint job
OPT-161: not exercised, trigger not met: `test-doc-reads -- --write` (calls 32 and 40) named no failing test, and the full `verify` passed
OPT-164: helped, `pinned-lines` was shown at the realizer edits, and the owner ran both pinned tests before C1's commit (calls 24, 28 and 30); `round-trip.test.ts` failed at call 28, was fixed before the commit, and the full `verify` passed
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
