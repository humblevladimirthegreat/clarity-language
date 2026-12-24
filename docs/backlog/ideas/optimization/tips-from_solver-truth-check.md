# Tips from solver-truth-check

**Status:** IDEA, 2026-12-24 (retro of `solver-truth-check.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#phases), `scripts/hooks/procedure-at-edit.mjs`

Two phases in three sessions, with no subagents: $12.06, 3.8M weighted tokens, 49 min. Phase 1 ran twice: `dd55cb78` (P1a, preflight only) parked on two decisions, and `2dac20c2` (P1b) built C1 and C2 once the user had settled them. `fa1e1232` (P2) did C3 and C4. Effort `xhigh` fitted: a truth rule that says what the solver does, and not what the page says, passes every check. The 62.8 min between P1a and P1b was the wait for the user.

## Problem

Tokens:

1. **Code read before the park, then read again wide after it** (P1a and P1b): about 200k of carry, where about 90k would do, so about **110k weighted avoidable** (medium confidence).
   - P1a read the code of C1 and C2 by `cat` and `sed -n` (calls 9, 12, 13, 15, 17, 18 and 23, about 95k), the claims machinery whole among it. It then parked with no cluster started. Both decisions came from the grammar pages and belonged to C3, so none of this code raised them. Outlines and the line ranges the handoff needed would have cost about 30k.
   - P1b read most of the same code again (calls 7, 8, 10 and 14, about 107k). The handoff gave `check.ts:101-205` and `848-988` and `types.ts:854-1011`; it read `check.ts` 1-210 and 840-1000 (40k with nothing else in the call) and `types.ts` 780-1020. About 60k would do. The phase report names these slices.
2. **Wide listings and greps while mapping** (P1a calls 7, 8, 11, 36 and 40; P1b call 15; P2 calls 14 and 36): about 94k of carry, where about 35k would do, so about **60k weighted avoidable** (medium confidence on the cause, low on the amount). The largest are four outlines in one call (25k) and two listings of whole folders (21k). P2's report names its grep for exception wording.
3. **The row-edit warning never reached P1b** (calls 56 and 57): about **59k weighted avoidable**, where the right cost is about none (high confidence on the cause).
   - Calls 46 and 47 edited `src/grammar/clause/core.ts` with inline Python that ends in `p.write_text(t)`. `INLINE_WRITE` in `scripts/hooks/procedure-at-edit.mjs` knows only `writeFileSync` and `open(…, 'w')`, so the hook saw no edit. Checked: `bashEdits` returns nothing for a `write_text` script, and the path for the same script with `open(p,'w')`.
   - So the `grammar-row-edit` warning, which says to run `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` before the scoped verify, was not shown. The scoped verify (call 55, 187 s) failed on that golden alone. Finding the cause and updating it took two API calls at 257k context.
   - P2 wrote with `open(…, 'w')` and `writeFileSync`, got the warning, and updated the golden first (call 18).
   - Every other edit-time warning and tagged section is lost the same way. `write_text(` is in 51 of this machine's transcripts.

No time finding: the run waited 4.4 min on the heavy lock in all, and its long gaps are checks that were needed.

## Sketch

1. **Look for the user's decisions before reading code.** In the *Preflight* paragraph of `docs/meta/procedures/conducting.md`, add beside *When one is the user's, it parks then*: look for those decisions first, in the story, the epic and the pages they name; until they are settled, map code with `grep` and `outline`, and read a body only where a decision turns on it.
   - This is the change OPT-126 deferred, and its trigger is met in substance: a phase 1 that ended with the map alone after reading implementation files whole. Its probe (`report /map alone|no cluster (was )?started/i`) missed this report. The new entry replaces OPT-126.
   - The re-read in P1b already has its rule (`#resuming`: read the ranges, not a wide span), so it needs no new sentence.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: report /^PARKED/`
2. **One more case of wide searches.** P1a's outlines and folder listings, P1b's and P2's greps.
   - **Confidence:** medium on the cause, low on the shape of the fix
   - **Tier:** opportunity: wide-greps-while-mapping, about 60k weighted tokens per run
3. **Have the edit-time hook see pathlib writes.** In `scripts/hooks/procedure-at-edit.mjs`, add `\.write_text\(` and `\.write_bytes\(` to `INLINE_WRITE` and to the comment above it. In `scripts/hooks/procedure-at-edit.test.ts`, test `bashEdits` on P1b's call 47: `python3 - <<'EOF'` with `p=pathlib.Path("src/grammar/clause/core.ts")` and `p.write_text(t)`.
   - The hook already counts every path such a script names, so a script that only reads one of them may show a warning early. That is the present behavior for `open(…, 'w')`.
   - **Confidence:** high
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /\.write_(?:text|bytes)\(/` or `worker: bash /\.write_(?:text|bytes)\(/`

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call hung
OPT-065: helped, weakly: 1 fire (P1b, before call 47), then no chain of three lone lookups; little lookup work was left
OPT-071: not exercised, 1 fire in the run and no later chain
OPT-123: not exercised, its trigger was not met: no owner made 10 one-search turns past 150k; P1a's lookups there came three to a turn
OPT-152: not exercised, the pack has no *Machine stops* section
OPT-154: helped, P1b ran `--changed --lints` first (call 48), fixed what it found, ran it again until it passed (call 54), and its full scoped check (call 55) then failed on a test and on no lint job
OPT-161: not exercised, its trigger was not met: both full verifies passed
OPT-188: not exercised, no owner fixed a solver answer; the probes asked what the solver answers, to write rules
OPT-190: not exercised, its trigger was not met: the one timed run asked all 7,532 questions in 48 s, once
OPT-191: not exercised, the `--wait` call (P2 call 39) was on the full `verify` at the phase's end, with no cluster left to draft
OPT-193: no effect, P1b printed 13 sections whole to quote from (calls 24 and 25, 34k of carry) and wrote its own sentence printer, `tmp/scratch/sentences.ts` (call 28); the one `--grep` (P1a call 31) searched for no quote
OPT-195: not exercised, its trigger was not met: scripts grouped the 875 differences, and none was sorted by hand
OPT-196: not exercised, its trigger was not met: P2's commit (call 33) had returned before its full `verify` (call 37)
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
OPT-066: not exercised, probe matched nothing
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
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
