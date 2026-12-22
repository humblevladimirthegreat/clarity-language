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

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire on the owner (call 48) denied `sed -i '…' $f` though the same command had set `f=$B.R5/…/polar-inventory.md`, so the read was never unfed; the script was written again (calls 49 and 50, about 33k). 7 `diagnose-background` fires, one per leaf, on the moved scoped verifies: no second copy was started, and each leaf polled
OPT-065: not exercised, the one `lookup-chain` fire was in a worker (R6, 19:47:13, after its verify polls), no phase owner
OPT-071: not exercised, the one `lookup-chain` fire was in a worker (R6), no phase owner
OPT-085: not exercised, 7 workers ran at once under a leaf cap of 8 and no nudge fired; scoped checks waited for memory, and the memory guard stopped no job
OPT-117: helped, the resumed owner's first procedure call named `apply-user-decision`, and it never pulled `conducting#open-decisions` on its own (call 10 loaded `settle-decision`, which prints that section again)
OPT-120: not exercised, the 7 `diagnose-background` fires were on scoped verifies, and no runner test file ran
OPT-123: not exercised, no phase-owner fire, and the owner made no run of 10 one-search turns past 150k context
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
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-133: not exercised, probe matched nothing
OPT-134: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
