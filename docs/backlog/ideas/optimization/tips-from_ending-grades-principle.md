# Tips from the ending-grades-principle run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `ending-grades-principle.md` (planning 21:26 to 21:33 UTC, phase 1 22:27 to 22:57 UTC, phase 2 22:57 to 23:23 UTC, 2026-12-07), in one slot beside `bounded-evaluator`, `mind-map-view`, `harness-diff-wait` and `split-survey-units`.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [style-editor.md](../../../../.claude/agents/style-editor.md), [grammar-rows.ts](../../../../scripts/grammar-rows.ts), [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [queues.md, slots](../../../meta/procedures/queues.md#slots)

## Problem

The run cost about 3.6M weighted tokens: the planner 0.7M and its four research units 0.38M, the phase 1 conductor 0.5M and its five workers 0.68M, the phase 2 conductor 0.4M and its three workers 0.9M. Planning took 6.6 minutes with no revision and no trim, phase 1 took 29.5 minutes and phase 2 took 26.0. Both phases came back `DONE`. Planning shows no finding.

**Tokens**

1. **An absolute word on a judged page reached the scoped verify twice, on the same sentence (about 100k weighted tokens, about 80k avoidable, and 3.9 critical-path minutes).** On a judged page, `grammar-rows --prose` gives *no verdict* to a new sentence that holds *always*, *never*, *only*, *every* or *no* and that no row cites, and the `grammar rows` job then fails. Both agents learned that from a scoped verify, reworded, and ran the scoped verify again.
   - Phase 1, T1 (calls 25 to 32): the new section `knowing.md#ending-traits` held *only these* and *holds the guess only for now*. The first scoped verify ran 306 s and failed. T1 spent 6 calls reading the log and rewording (about 53k), and the second verify ran 76 s. T1 was the phase's slowest worker, 0.7 minutes behind W1, so 0.7 of its 1.8 minutes held the phase.
   - Phase 2, S9, the style tail (calls 15 to 19): it rewrote the same sentence as *held only for now*. The first scoped verify ran 172 s and failed. S9 spent 4 calls (about 48k), and the second verify ran 149 s. S9 ran alone, so all 3.2 minutes held the phase.

   `npm run -s grammar-rows -- --prose knowing.md` runs in 2 s and prints the same verdict count. Run before the scoped verify, it would have cost each agent one call and one edit, about 10k each, and no second verify.

   The failed job also made the output harder to read: `verify --changed` listed each judged page's summary line as *new since the baseline* (126 of T1's 130 lines), so T1, W1 and S9 each wrote a `grep -v` filter. That is filed as a follow-up.

**Time**

2. **Waits on the one heavy slot (10.2 critical-path minutes of the two phases' 55.5).** Four other stories ran builds through the same slot. `tmp/state/heavy-runs.jsonl` gives each wait:
   - Phase 1, conductor call 17: the `engine-diff --save --reuse` before launch waited 230 s and ran 94 s. The five workers started after it.
   - Phase 1, conductor call 44: the build of the full verify waited 103 s.
   - Phase 2, conductor calls 9 and 18: the baseline's build waited 202 s and ran 110 s, and `unit-worktree add` waited for it, so T2 and T3 started 5.9 minutes after the phase did.
   - Phase 2, conductor call 36: the build of the full verify waited 74 s.

   E1's `engine-diff --diff` waited another 89 s, off the critical path. With a free slot these waits cost nothing. Both baselines had to run in full: each rebase brought in another story's changes. This is the cause `tips-from_who-knows-what.md` (9.9 minutes) and `tips-from_word-shape-leftovers.md` (17.6 minutes) measured.

## Sketch

1. **Workers check a judged page's absolutes before the scoped verify.** Add one bullet to `.claude/agents/worker.md`, beside the one that names `lint:forward-links`: after writing or rewording prose on a page under `docs/grammar/`, run `npm run -s grammar-rows -- --prose <page>.md` (2 s) before the scoped verify. When its line says *(judged)* and counts a sentence *with no verdict*, a new sentence with *always*, *never*, *only*, *every* or *no* fails the `grammar rows` job; reword it or give it a verdict first. Confidence: high.
   **Tier:** unattended

2. **The style editor does the same.** Add the same sentence to step 10 of `.claude/agents/style-editor.md`, before its `verify` line. S9's rerun was the costlier of the two, and a style tail rewrites sentences on every changed page. Confidence: high.
   **Tier:** needs-user: the `style-editor` agent file is outside the unattended kinds

3. **Fit the heavy slots to the stories run at once.** The shapes are the ones under *Open questions* of `tips-from_word-shape-leftovers.md`. Each changes how much runs at once, so it is for the user. Confidence: medium.
   **Tier:** opportunity: heavy-slot-wait, 10.2 critical-path minutes

## Open questions

- **Where should the absolutes check live?**
  - (a) A sentence in the two agent files (sketches 1 and 2). It costs each prose unit one 2 s call.
  - (b) A line that `scripts/brief.ts` adds to the brief of a unit whose *May edit* names a judged page. Only the units that need it see it, but the brief then has to know the judged pages, and a style tail's brief is written by hand.
  - (c) Have `verify --changed` run the `--prose` check on the changed pages first and stop on *no verdict*. It needs no agent to remember, and it changes a check's order.

  **Recommendation:** (a), with **high** confidence. It is the smallest, and `worker.md` already has the same rule for `lint:forward-links`.

- **How should the slots and the stories fit?** The options and the recommendation are in `tips-from_word-shape-leftovers.md`: a second slot gated on free memory, with **medium** confidence. This run adds a third measurement and no new option.

## Ledger watch

- OPT-003: not exercised, neither phase had a rows unit (the 8 units were one parser unit, six page units and the style tail), and no brief summary line carried a `probe` warning
- OPT-011: not exercised, no Bash call of either conductor ran to its timeout (the longest were the `engine-diff` save, 387 s, and `unit-worktree add`, 272 s), and the two processes ended 0.6 s and 0.9 s after their last entry
- OPT-016: not exercised, no unit had a continuation; E1, the one unit that ran `engine-diff`, ran `--diff` once as a first worker
- OPT-017: not exercised, no unit corrected a move target or an anchor; the phase 2 conductor spent 3 calls (26 to 28) after the merge retargeting one link to `consonants.md#ending-exceptions`, under the trigger's 5
- OPT-018: not exercised, the planner wrote only the plan and its state file in 43 calls and applied nothing under `src/`, `data/` or `docs/grammar/`
- OPT-019: helped, 0 refused Edits in 8 workers, against 11 in 5 of 13 in the run that raised it; W1 ran `sed -i` on want-and-decide.md (call 5), read one line of it with Read in the next response (call 7), and its 6 Edits went through
