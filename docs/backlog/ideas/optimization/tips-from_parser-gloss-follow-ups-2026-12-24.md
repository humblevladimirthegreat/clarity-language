# Tips from parser-gloss-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-26 (retro of `parser-gloss-follow-ups-2026-12-24.md`).
**Related:** [the handoff](../../../meta/procedures/conducting.md#phase-end)

Two phases, no subagents: 6.3M weighted tokens, $18.60, 101 minutes in the phases. Calls are the numbers `token-report --show` gives. Savings are estimates.

## Problem

Time:

4. **`test-doc-reads -- --write` run with no file, which records every test** (P2, call 143): **about 10 critical-path minutes and 108k avoidable** (high confidence on the cause).
   - Only the changed tests needed recording. The recording ran into the call's 600 s timeout (12:58:46 to 13:09:41), went on in the background, and was stopped after four calls (154 to 157: 28k, 28k, 26k, 26k). `--since main --write` later recorded the four changed files in one step of call 163.
   - It is the third run to lose time this way, after `forms-number-shapes` (OPT-125) and `summaries-sound-lexicon`.
   - At the end of C2 the same owner named its files (call 82). The context was compacted at 12:48, and the warning that prints `--write FILE…`, shown at 12:36, was not shown again.

Not findings:

- The work past the context warning (P2 calls 82 to 104) finished the open cluster, as the rules ask.
- The handoff drafted in call 103 cost about 35k more than the turn it took anyway, and nobody could foresee the compaction.
- The scoped check of call 165 failed on lint jobs alone, 2.7 minutes, under the bar.

## Sketch

4. **For finding 4:** apply sketch 2 of `tips-from_summaries-sound-lexicon.md`: `scripts/test-doc-reads.ts` refuses a `--write` with no FILE, no `--since` and no new `--all`, and step 1 of *At the phase's end* in `docs/meta/procedures/conducting.md` names `--write --since main`. This run is its second case since OPT-125 tried wording, about 10 minutes each time.
   - **Confidence:** high on the cause, medium-high on the fix
   - **Tier:** `needs-user: it makes a command that works today refuse, which is not on the unattended list`
   - **Probe:** `bash /test-doc-reads -- --write\s*(2>|\||&|;|$)/`
5. **Also for finding 4:** `scripts/hooks/procedure-at-edit.mjs` shows its sections and warnings again after a compaction, which drops them from the context.
   - **Confidence:** low: one run, and the owner may have forgotten the files for another reason
   - **Tier:** `deferred: a later retro finds an owner that, after a compaction, does what a warning shown before it told it not to do`

## Open questions

1. **What should a bare `--write` do?** (a) Refuse and name the choices. (b) Record only the tests changed since `main`. **Recommendation:** (a), medium confidence, as in `tips-from_summaries-sound-lexicon.md`: it costs one quick retry and never does something other than what was asked.
