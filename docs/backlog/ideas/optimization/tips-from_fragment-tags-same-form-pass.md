# Tips from the run of fragment-tags-same-form-pass

**Status:** IDEA, 2026-12-22

One phase in two launches (it parked for the user's decisions between them), seven leaves: $9.38, 2.8M weighted tokens, 36 minutes, effort `high`. Calls are those of the second launch, `c8681eb0`, and its leaves.

## Problem

1. **Seven leaves each ran a scoped verify that the owner's full verify covered minutes later** (time, and tokens): about 6.5 critical-path minutes and 135k weighted.
   - **What ran:** R1 to R7 changed only `{data-form=…}` tags, through `npm run forms -- --tag-fragments --apply`, which refuses a bad line. The brief's step 5 and `.claude/agents/worker.md` (*Check your work*) both ask each leaf for `verify -- --changed`. All seven started within about a minute of each other, near 19:41.
   - **What it took:** the six first runs whose verdict lines were read took 348 to 366 s each, with 0 test files; several printed *waiting for memory before a scoped check's lints*. The same check took R7 60 s when it ran alone (call 17). So most of the time was the seven runs sharing the machine, not the check.
   - **The critical path:** the reading was done by about 19:41, and the owner had nothing else to do until the first report at 19:46:57 and R7's at 19:48:36. R7, the slowest, corrected one more tag and ran its verify again (calls 17 to 19).
   - **The tokens:** each verify outlived its 175 s timeout, so the leaves polled its output: R1 calls 9 and 10, R2 10 and 11, R3 11 and 12, R4 15, R5 11 and 12, R6 10 and 11, R7 15 to 19.
   - **What it found:** nothing; all eight runs passed. The owner then compared each leaf's pages with the tags stripped (call 51, one second), merged, and ran the full `verify` (call 55, 243 s), which passed.
   - **What it should have cost:** the tags-only comparison in each leaf, a few seconds, then the full verify that ran anyway.

## Sketch

1. **Let leaves with a tool-checked, markup-only change leave the scoped verify to the owner** (`docs/meta/procedures/conducting.md#running-with-subagents`, step 2, *The prompt*). Add about two sentences: when several leaves make only changes that one tool writes and checks (fragment tags by `forms -- --tag-fragments --apply`), the prompt says *no `verify -- --changed`* and names the quick check instead (the diff is empty once the tags are stripped); the owner's next check after the merge covers them all, the full `verify` when it comes next, else one `verify -- --since <the commit before the merge>`. `worker.md` already lets a prompt that names `--changed` skip it, so it needs no edit. Confidence: medium.
   - **Tier:** `needs-user: it skips a check in the leaves. An error would surface only after the merge, where the owner must trace it to a leaf`
   - **Probe:** `worker: bash /tag-fragments --apply/`

## Open questions

1. **How to spare the leaves' scoped verifies?**
   - (a) The prompt drops them for tool-checked markup, as in the sketch.
   - (b) Keep them, but let only a few scoped checks' lints run at once, as `TEST_SLOTS` does for tests. No check is skipped, but the last leaf still waits: seven runs of 60 s one after another take about 7 minutes, no better than this run.
   - (c) Leave it as it is.

   **Recommendation:** (a), medium confidence. It removes the whole wait, and the full verify reads the same pages. (b) would help only if a few side by side stay near 60 s, which this run did not measure.
