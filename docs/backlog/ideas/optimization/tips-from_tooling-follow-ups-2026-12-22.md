# Tips from the run of tooling-follow-ups-2026-12-22

**Status:** IDEA, 2026-12-22

**Related:** `.claude/agents/worker.md`, `scripts/hooks/diagnose-background.mjs`

The run took one phase. It cost $5.50 and 1.8M weighted tokens, with a 31-minute critical path: the owner's 17 minutes plus leaf C1's 13. The owner started its five leaves in one message, under a leaf cap of 8. Nothing waited on the heavy lock. Four leaves ran their scoped verifies at the same moment, each for about 6 minutes against about 2.5 minutes alone. Each waited only 21 to 41 s for memory and a few seconds for a test slot. The rest of the 6 minutes was the runs slowing each other down, and they were off the critical path because C1 ran longest.

Some costs fell below the threshold. C1's first scoped verify, a 229 s run, failed only on a `lint:meta-docs` cite-number check that takes seconds alone (call 41, about 4 critical-path minutes). Five leaves read the story again after the owner had read it (31k carry). The owner's four one-lookup turns 53-56 cost about 86k, of which about 40k could have been saved.

## Problem

1. **A leaf built a story step on an assumption about the OS that it had not tested** (P1, leaf C1 `a4266119`, calls 30-39). Steps 7-8 of item 39 said to find a stdin's writer by matching its pipe link on any fd. C1 built that fix and its test, found that the fix cannot see a Node-spawned child's writer (its stdin is a socketpair, not a pipe), reverted both files (call 39) and reported the item as stopped. The owner then probed the fd type first (call 34, `tmp/scratch/c1-ss-probe.mjs`) and built it correctly. Cost: about 93k weighted in C1 calls 30-39, plus a few of C1's minutes on the critical path. It should have cost one probe of about 10-15k before the build, about 80k less. The worker file says to stop when a premise of the story no longer holds. Nothing in it says to test a premise about runtime behavior (fd types, process trees, signals) before building on it, and the story's sketch had not tested it either.

## Sketch

1. In `.claude/agents/worker.md` *Working*, add one sentence after the *Scope* stop rule's pointer, or tighten the bullet on checking: "When a step rests on how the OS or a runtime behaves (an fd's type, which process holds a pipe, a signal's delivery), probe that with a short script in `tmp/scratch/` before you build the step; when the probe contradicts the step, stop and report it." Confidence: medium.
   **Tier:** unattended
   **Probe:** `worker: bash /git checkout -- scripts\//`

## Open questions

1. Should the fix go in the worker file or in refinement, where the story's sketch named the untested fd shape? **Recommendation:** the worker file. The leaf is the first agent that can run the probe cheaply, and a refinement rule would not cover a step a phase owner writes into a brief. Confidence: medium.

## Ledger watch

- OPT-011: not exercised. No phase-owner Bash call ran to its timeout, and the owner's report came at its exit. The probe matched only 9 `$VAR` uses.
- OPT-051: helped. `diagnose-background` fired 3 times (C2, C4, C5) on scoped verifies moved to the background. Each leaf then waited in two `timeout 170` polls and read its PASS line, and no call ran to its timeout. `deny-stdin-read` fired 0 times, and C1's heredoc scripts ran without a hang.
- OPT-065: no effect. `lookup-chain` fired for 5 workers and twice for the owner (14:03, 14:10). The owner's turns 53-56 after the second fire were still one lookup each, about 86k weighted.
- OPT-071: no effect. The re-armed fire came at owner call 52 (14:10). A four-turn one-lookup chain followed (calls 53-56, about 86k weighted, about 40k of it avoidable).
- OPT-080: not exercised. No recall run took place. The owner (call 52) and C3 (call 15) each ran only the new `--write-baseline` gate's refusal under `timeout 30`, which exits at once.
- OPT-083: not exercised. The memory guard stopped no job. The report's "stopped" is leaf C1's halt on item 39.
- OPT-085: not exercised. The owner started 5 workers under a leaf cap of 8. Memory waits were 21-41 s, with no guard stop.
- OPT-090: not exercised. C2's 5 edits to `scripts/test.mjs` changed the per-test timeout, not the shard packer.
- OPT-097: not exercised. All 5 leaves started in one wave under the cap of 8.
- OPT-118: not exercised. The run edited 9 test files and no fixture named a real epic or story. No cite-backlog or `epic-folders` failure came up in 8 scoped verifies, and there was no `sed -i` rename.
- OPT-120: not exercised. Neither the owner nor a leaf ran a runner test file. The probe matched only `diagnose-background` fires on verifies.
- OPT-123: not exercised. The owner passed 150k context only at its last call (60), so the trigger was not met.
- OPT-127: helped. Each leaf ran its own `verify --changed`. The owner ran `verify --changed` before its item-39 commit (call 45, 177 s) and one `verify --since main` at the end (93 s). It ran no full verify and committed nothing red.
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-115: not exercised, probe matched nothing
- OPT-117: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-126: not exercised, probe matched nothing
- OPT-128: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-130: not exercised, probe matched nothing
