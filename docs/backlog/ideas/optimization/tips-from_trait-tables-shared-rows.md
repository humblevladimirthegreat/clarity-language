# Tips from the run of trait-tables-shared-rows

**Status:** IDEA, 2026-12-18. Retro of `trait-tables-shared-rows.md`: one phase, one phase owner (`aa4fdebc`, effort high) with four workers (L1, L2, L3 for the C2 row folds, C3 for the shared-row check), 249 API calls, 4.02M weighted tokens, $11.51, 52 min.

## Problem

1. **Leaves folded rows that stand apart, and a verify found it** (P1, L1 `a52eb5a2` calls 50 to 66, L2 `afd5d7e1` calls 37 to 49): about 350k weighted tokens (L1 about 220k, L2 about 130k), and about 7 critical-path minutes, since L1 was the phase's slowest leaf (its verify at 21:24:35 to its revert at 21:31:30). Both leaves wrote a `members` row for overlay rows that do not stand together in their file (the likeness pair in `relations/core.ts`, the as-of pairs, the closed hinges of `because.ts`). A `members` row writes its members out in its own place, so the fold moved rows. Section stamps hash a block's rows in file order (`src/grammar/stamp.ts`), so `grammar rows` failed with *Section stamps the rows no longer match* and *no field the block shows differs: a field it leaves out changed*. That message does not say that order counts, so L1 grepped `scripts` and `src` for the message's source (calls 62 to 64) before it reverted, and L2 cut lines from its fold script and ran its fold again. Both then ran the verify again. Nothing in the brief or the edit-time hook said that a fold must keep row order. It should have cost nothing: had they known, both leaves would have left those rows as written, as the owner's C4 sentence in `docs/meta/grammar-tables.md#rows` now does.
2. **The recount was five scratch scripts over `GRAMMAR_FILES` again** (P1, owner `aa4fdebc`, calls 14 to 30): about 320k weighted tokens (about 190k in the calls, 130k carried). The owner wrote `tmp/scratch/dump-shared.ts` and fixed it (calls 14, 15), then `dump-keys.ts` (rows by id regex with chosen fields; calls 16, 18, 19, 24), `overlay-groups.ts` (call 23), `setrows.ts` (call 25) and `row-ranges.ts` (each hand-written row's `file:start-end`, to feed `outline --cluster`; calls 28 to 30, with 29 and 30 the same command run twice for its tail). The phase report's *Inefficient* line names it: about 150k of context on wide row dumps and the overlay grouping run twice. This is the cause `tips-from_trait-tables-word-kinds.md` found in the story before (160k). Its sketch, a `--rows <regex>` mode on `scripts/lib/design-search/count-rows.ts`, has not landed: the script has no such flag and the ledger has no entry for it. With that flag and a ranges mode the recount would have been two or three calls, about 60k.

No other cause reaches 5 critical-path minutes. The owner's 22.4-minute gap was its wait on the four leaves. L1's wait loop (call 59) ran its full 170 s although the verify had ended 2.9 minutes before, since `| tail -25` cut the verdict line from the output (see the OPT-068 watch line). The three leaves' `engine-diff` runs queued on the heavy lock (L3's wait at call 41 took 9.2 min, off the critical path), which cost L1 about 3 minutes: that is the open `unit-engine-diff-queue` opportunity, under its 5-minute line here.

## Sketch

1. **A row-order warning in the edit-time hook.** Add a `grammar-row-order` entry to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`. It applies to an edit of a hand-written grammar row file: a `.ts` file under `src/grammar/`, not a test and not `*.generated.ts`. Its text: "grammar-row-order: a section stamp hashes its block's rows in file order (`src/grammar/stamp.ts`, docs/meta/grammar-tables.md#stamps), so moving a row changes the stamp. A `members` row writes its members out in its own place: fold only rows that stand together in their file, and leave a group that stands apart as written (grammar-tables.md#rows). When `grammar rows` fails with *no field the block shows differs* after a fold or a move, the order changed; undo the move rather than looking for a changed field." Add a test beside the hook's other warning tests, using a path from this run (`src/grammar/relations/core.ts`). Confidence: medium.
   **Tier:** unattended
   **Probe:** `report /stands? apart|moved the section stamps|row order/i` or `worker: bash /grep[^;&|]*no field the block shows differs/`
2. **Say order in the stamp's message.** In `src/grammar/stamp.ts` (about line 288), when the block's canonical dump holds the same rows in another order, print "the rows are the same, in another order: a fold or a move changed their place" in place of *no field the block shows differs*. This would have ended L1's search at its first read of the log. Confidence: medium.
   **Tier:** needs-user: it changes code under `src/`
   **Probe:** `worker: bash /grep[^;&|]*no field the block shows differs/`
3. **The recount flag, with ranges.** Apply sketch 1 of `tips-from_trait-tables-word-kinds.md` (a `--rows <regex>` mode on `scripts/lib/design-search/count-rows.ts` that prints one line per expanded row whose id matches: file, id, shape, status, rejection, `slotsList`, slots cut to about 140 characters, `set` for a row a set row writes, and `--twins`), and add `--ranges` to it: for the hand-written rows the regex matches, the `file:start-end` ranges, adjacent ones merged per file, ready to pass to `npm run -s outline -- --cluster`. With no flag the audit report stays as it is, and `cost.ts` reads only `familyRuleCounts`. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /import \{ GRAMMAR_FILES \} from "\.\.\/\.\.\/src\/grammar\/index\.js"/` or `phase-owner: bash /row-ranges\.ts/`

## Open questions

1. Should the row-order rule go in the hook or in the owner's leaf brief? The hook reaches every agent that edits a row file, briefed or not. A brief sentence reaches only the leaves whose owner remembers to write it, as this owner said it should have. **Recommendation:** the hook warning (sketch 1), since the next fold story's owner will not have this run's lesson. Confidence: medium.
2. Why did the word-kinds sketch not land? It was labelled `unattended` and has no ledger line. If the applier refused it, the reason belongs in that tips file; if it was never run, sketch 3 stands as written. **Recommendation:** apply sketch 3 here, which covers both sketches, and mark the word-kinds one as done by it. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty variable; the matches were loop and path variables in one-shot commands, and the owner had no process of its own to exit
OPT-025: not exercised, the workers' greps of `verify-last.log` (L1 calls 60 and 61, L2 calls 39 to 41) looked for a verdict line that `tail` had cut and for stamp lines, not for a `no verdict` sentence
OPT-046: not exercised, no unbaselined-jobs note came up; the log greps were for the verdict line `| tail -25` cut
OPT-051: helped, `diagnose-background` fired 8 times (owner 1, L1 2, L2 3, L3 2); after each the agent waited on the running check and started no second copy; `deny-stdin-read` never fired and no heredoc call ran to its timeout
OPT-059: not exercised, the `lint meta docs` key failed in the full verify (call 92), not a scoped one, and the owner's scoped rerun (call 99) was needed for its class-row fix anyway
OPT-065: no effect, `lookup-chain` fired once, at owner call 12 (20:58); the owner kept making one or two small lookups per turn through its mapping (calls 13 to 43, about 20k each at 60k to 140k of context), with the flagged chain at calls 38 to 40 (69k)
OPT-068: no effect, the wait loop ran its full 170 s in L1 (call 59, the verify had ended 2.9 min before) and in L2 (call 38, about 2 min before), because `npm run verify ... | tail -25` cut the `verify --changed: FAIL` line from the output; it ended within a poll in L3 (call 39) and L2's second wait (call 51), where the verdict stayed in the output
OPT-071: promote, the owner's chain at calls 38 to 40 after its `lookup-chain` fire at call 12 cost 69k weighted tokens, over the 50k trigger
OPT-085: not exercised, the owner checked `unit-cap` and started its four workers in one message (calls 77 to 80); no nudge fired and no memory shortfall came up
OPT-101: no effect, the owner `git show`ed the earlier story's handoff (call 9, 3k result, 30k carried) before writing its preflight handoff, and after `handoff-check` on its draft (call 45) rewrote an id range, `D1 to D4`, as ids named one by one (call 46)
OPT-106: helped, L1, L2 and L3 gave each verify and `engine-diff` a Bash timeout parameter (175000 ms), wrapped none in a shell `timeout`, and ran one `engine-diff -- --diff` each, after their last edit
OPT-109: not exercised, `size-before-reading` did not fire; the owner ran `outline --cluster` on its own (calls 29, 30 and 42)
OPT-113: helped, the owner ran `test-doc-reads` and `page-readers` with `--write` before its scoped verify (call 67), ran no scoped verify right before the full one (call 92), and the full verify's first failures were a class-row test and a meta-docs key, not a stale block or stamp
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
