# Tips from forms-slot-trades

**Status:** IDEA, 2026-12-23 (retro of `forms-slot-trades.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md#quiet-verification), [grammar-tables.md](../../../meta/grammar-tables.md#forms-drill)

One phase, one phase owner (`b9333a01`), no subagents: 40 tool calls, 21 API calls, 760k weighted, $2.50, 28 min. The story's effort (`high`) fitted: the design was settled and the owner chose only how to build it.

## Problem

Tokens:

1. **The owner read code wider than its use while mapping** (calls 6, 8, 9, 11, 12, 16, 19 and 20, all `sed -n` or `cat`): **about 60k weighted avoidable** (medium-low confidence, estimated from the size of each slice).
   - It read `respell.ts` (lines 1 to 260), nearly all of `drill-sets.ts` and `drill.test.ts` (1 to 330) for edits of 16 to 43 changed lines each, and `code-respell.ts` whole (15k characters), which it never edited.
   - These slices carried about 100k; an outline and the named declarations would have cost about 40k.

Time:

2. **A drill save that reads the working tree was queued behind the owner's own baseline**: **about 7 critical-path minutes** (call 22, 02:00:53 to 02:07:51 UTC), few tokens.
   - The story's step 1 saves the forms drill before any edit. The owner started the start baseline first (call 4, 01:59:21) and the drill save 52 s later (call 18). Both are heavy runs of one checkout, so the save waited for the whole baseline (356 s), then 57 s behind another story's `engine-diff`, then ran for 88 s.
   - The baseline builds a snapshot, so it never holds up edits. The drill reads the tree, so the owner held its `src/forms/` edits until it ended, with nothing else to do.
   - Started before the baseline, right after the story was read, the 88 s drill would have ended at about 02:01, as the mapping did, and the baseline at about 02:07, well before the first scoped check (02:13:18). The wait should have been under half a minute.

## Sketch

1. **Outline before a long read of code while mapping.** The cause is already an open opportunity; no new fix. Confidence: low on any one shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 60k weighted tokens`
2. **Start a heavy check of the unedited tree before the start baseline.** In `docs/meta/procedures/conducting.md#quiet-verification`, after the sentence that ends *so the owner may edit and commit at once*, add: "When the story wants a heavy run on the tree before its first edit (`npm run forms -- --drill --save`), the owner starts that run first, in the background, and the baseline after it: edits wait for a run that reads the working tree, and behind the baseline it waits for the whole build." Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /forms -- --drill --save(?!-)/`

## Open questions

1. **Order the two runs, or let the drill run in a snapshot?** (a) The sentence of sketch 2. (b) A `--snapshot` flag on `forms -- --drill --save`, so that edits never wait for it, at the cost of a worktree and more code. **Recommendation:** (a) (medium confidence): the drill takes about 90 s, which the mapping covers.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire in the pack, and no heredoc call reached its timeout
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the slot waits (57 s and 209 s, behind `plan-then-stops`)
OPT-154: harm, by its **Harm:** line: `--changed --lints` passed first time (call 31, 36 s) and the scoped check then passed at once (call 32, 78 s), so the lint round caught nothing
OPT-157: helped, after the full `--drill --compare` (call 33, 77 s) the owner saved with `--save-last` in seconds (call 34), with no refusal and no second full drill
OPT-161: not exercised, trigger not met: the full `verify` after the recording step (call 31) passed
OPT-162: not exercised, the change added no set, and no `--save` ran with `--compare`
OPT-168: not exercised, the one `outline --cluster` call (call 5) printed no `open follow-up` line
OPT-178: no effect, the owner blocked 7 min in `verify -- --wait` (call 22), and its next calls were edits and `npm test` (calls 23 and 24), with the first scoped check 5.4 min after the wait; the drill save queued behind the baseline held the edits (finding 2)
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-175: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-177: not exercised, probe matched nothing
