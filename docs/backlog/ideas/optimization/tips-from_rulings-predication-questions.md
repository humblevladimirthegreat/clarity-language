# Tips from the run of rulings-predication-questions

**Status:** IDEA, 2026-12-16. Retro of `rulings-predication-questions.md` (epic `grammar-rulings.md`), run by `npm run run-queue` in four phases: $30.08, 5.6M weighted tokens, 66 min.

## Problem

1. **One sentence set probed by three tools in three turns.** The owners asked about the same sentences with `rejection-of`, then `parse.mjs --check-lexicon --constructions`, then `reading.mjs`, one tool per turn at 75-130k context. This happened in P1 at calls 28-30 (57k, a flagged chain), in P3 at calls 19, 20 and 23 (56k), and in P2 at calls 15 and 23 (30k). That is about 143k in total. One call for each set would have cost about 50k, so about 90k was avoidable. `conducting.md#probe-in-batches` says to write one probe file, but `reading.mjs` prints no rejection key and no construction ids. An owner that needs all three still needs three tools.

The lookup chains in general (flagged chains: 168k in P1, 40k in P2, 62k in P3, 30k in P4) came after each owner's `lookup-chain` fire. They are judged under OPT-071 in the ledger rather than as a new finding. No time finding: no phase waited on the heavy lock (0.0 min over 9 runs), every phase's critical path was its owner alone except P4's 4-min style tail, and the run's one long gap (3.9 min, P4) had the style-editor running. File closure cost 7 calls and 5k. Effort `high` fitted: no phase was redone and no decision was overturned.

## Sketch

1. Add a `--rejection` flag to `scripts/reading.mjs`, for `reading` and `probe` alike. Above each sentence's reading, it prints the rejection key, or `parses` with the construction ids that `parse.mjs --constructions` gives. Output without the flag stays unchanged. Then add a clause to the *One probe file* bullet of `docs/meta/procedures/conducting.md#probe-in-batches` naming the flag, so one call answers what the three tools answered. Confidence medium.
   **Tier:** needs-user: the reading CLI is `src/interpret/cli.ts` (`scripts/reading.mjs` only runs it), and the applier never edits `src/`
   **Probe:** `phase-owner: bash /rejection-of/`

## Open questions

1. **A flag, or a probe-file option?** Sketch 1 could instead be a `# rejection` line in a probe file. **Recommendation:** the flag. It covers both `reading` on the command line and `probe` files, and its test is one fixture (medium confidence).
