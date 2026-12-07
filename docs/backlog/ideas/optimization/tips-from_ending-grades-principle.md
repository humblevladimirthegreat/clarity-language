# Tips from the ending-grades-principle run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `ending-grades-principle.md` (planning 21:26 to 21:33 UTC, phase 1 22:27 to 22:57 UTC, phase 2 22:57 to 23:23 UTC, 2026-12-07), in one slot beside `bounded-evaluator`, `mind-map-view`, `harness-diff-wait` and `split-survey-units`.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [style-editor.md](../../../../.claude/agents/style-editor.md), [grammar-rows.ts](../../../../scripts/grammar-rows.ts)

## Problem

The run cost about 3.6M weighted tokens: the planner 0.7M and its four research units 0.38M, the phase 1 conductor 0.5M and its five workers 0.68M, the phase 2 conductor 0.4M and its three workers 0.9M. Planning took 6.6 minutes with no revision and no trim, phase 1 took 29.5 minutes and phase 2 took 26.0. Both phases came back `DONE`. Planning shows no finding.

**Tokens**

1. **An absolute word on a judged page reached the scoped verify twice, on the same sentence (about 100k weighted tokens, about 80k avoidable, and 3.9 critical-path minutes).** On a judged page, `grammar-rows --prose` gives *no verdict* to a new sentence that holds *always*, *never*, *only*, *every* or *no* and that no row cites, and the `grammar rows` job then fails. Both agents learned that from a scoped verify, reworded, and ran the scoped verify again.
   - Phase 1, T1 (calls 25 to 32): the new section `knowing.md#ending-traits` held *only these* and *holds the guess only for now*. The first scoped verify ran 306 s and failed. T1 spent 6 calls reading the log and rewording (about 53k), and the second verify ran 76 s. T1 was the phase's slowest worker, 0.7 minutes behind W1, so 0.7 of its 1.8 minutes held the phase.
   - Phase 2, S9, the style tail (calls 15 to 19): it rewrote the same sentence as *held only for now*. The first scoped verify ran 172 s and failed. S9 spent 4 calls (about 48k), and the second verify ran 149 s. S9 ran alone, so all 3.2 minutes held the phase.

   `npm run -s grammar-rows -- --prose knowing.md` runs in 2 s and prints the same verdict count. Run before the scoped verify, it would have cost each agent one call and one edit, about 10k each, and no second verify.

   The failed job also made the output harder to read: `verify --changed` listed each judged page's summary line as *new since the baseline* (126 of T1's 130 lines), so T1, W1 and S9 each wrote a `grep -v` filter. That is filed as a follow-up.

## Sketch

1. **The style editor checks a judged page's absolutes too.** Add to step 10 of `.claude/agents/style-editor.md`, before its `verify` line, the sentence OPT-020 added to `.claude/agents/worker.md`: run `npm run -s grammar-rows -- --prose <page>.md` (2 s) before the scoped verify, and reword or give a verdict to a new sentence it counts *with no verdict*. S9's rerun was the costlier of the two, and a style tail rewrites sentences on every changed page. Confidence: high.
   **Tier:** needs-user: the `style-editor` agent file is outside the unattended kinds

## Open questions

- **Where should the absolutes check live?**
  - (a) A sentence in the two agent files (`worker.md` has it as OPT-020; sketch 1 adds it to `style-editor.md`). It costs each prose unit one 2 s call.
  - (b) A line that `scripts/brief.ts` adds to the brief of a unit whose *May edit* names a judged page. Only the units that need it see it, but the brief then has to know the judged pages, and a style tail's brief is written by hand.
  - (c) Have `verify --changed` run the `--prose` check on the changed pages first and stop on *no verdict*. It needs no agent to remember, and it changes a check's order.

  **Recommendation:** (a), with **high** confidence. It is the smallest, and `worker.md` already has the same rule for `lint:forward-links`.
