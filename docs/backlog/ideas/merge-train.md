# Merge train: land every waiting story with one full verify

**Status:** IDEA (2026-12-21). Written at the user's request beside the `max-cloud.md` epic, which leaves batched landings out. Build it only once landings are measured queuing behind each other (open question 5).

**Related:** [cloud-runs.md](../../../.runner/node_modules/story-runner/docs/cloud-runs.md#the-watcher-and-the-landing) (*The watcher and the landing*, *The merge lock*), [queues.md](../../../.runner/node_modules/story-runner/docs/queues.md#the-merge) (*The merge*, *The run merger*), [runs.md](../../../.runner/node_modules/story-runner/docs/runs.md#merging-the-run-branch) (*Merging the run branch*), [`.runner/node_modules/story-runner/src/lib/run-story-land.ts`](../../../.runner/node_modules/story-runner/src/lib/run-story-land.ts), [`.runner/node_modules/story-runner/src/lib/run-queue-phases.ts`](../../../.runner/node_modules/story-runner/src/lib/run-queue-phases.ts), [`.runner/node_modules/story-runner/src/lib/backlog-commands.ts`](../../../.runner/node_modules/story-runner/src/lib/backlog-commands.ts) (`mergeWaitMs`), [`scripts/verify.ts`](../../../scripts/verify.ts). Idea `check-admission-queue.md` (when a check may run; this idea is how many full verifies the landings need).

## Problem

Every merge, the runner's and a cloud landing's, holds `tmp/state/queues/merge.lock` for its whole length: rebase onto `main`, a full verify, the `--no-ff` merge. Merges go one at a time, and each pays for its own full verify, the heaviest check the machine runs (about 12 GB).

With one or two stories under way this costs little. With many stories in the cloud at once (`max-cloud.md`), stories finish faster than one full verify each can land them. The finished branches then queue for the lock while the machine runs the same verify again and again, each time on a `main` that differs from the last one by a single merge.

## Sketch

**A train lands every story waiting for the lock with one full verify.** With one story waiting it is the merge of today.

1. The merger takes the merge lock and makes a train worktree at `main`.
2. It takes the waiting stories in the order they finished, up to a cap (`k`). It rebases each onto the train's tip and merges it there as the commit `<id>: merge run/<id>`, so each story keeps its own merge commit. A conflict goes to the [run merger](../../../.runner/node_modules/story-runner/docs/queues.md#the-run-merger) as today. A story the merger cannot settle leaves the train with a stop, and the train goes on without it.
3. It runs one full verify on the train's tip.
4. **Green:** `main` moves forward to the tip, it pushes `main` once, and each story is set `done`, its branch deleted and its cloud part removed, as one landing does now.
5. **Red:** it bisects. It verifies the train's first half; a green prefix lands, and the half that holds the failure splits again, until one story is found whose merge turns the train red. That story gets the run merger's one fix, as a failed verify after a rebase gets it now. The stories after it go back to the queue for the next train.

**Example.** Stories A, B, C and D finish within 20 minutes of each other, and a full verify takes about 10. Today they land in about 40 minutes of verifies, and D waits about 30 of them. A green train lands all four in about 10. If C breaks the build, the train verifies A+B (green, lands), then C (red: C gets its fix or a stop), then D in the next train: three verifies in place of four, and a red story found in log₂ k steps.

**One new risk.** Two stories can each pass alone and fail together. Bisecting catches it: the first failing prefix is the one that adds the second of the pair, and that story gets the fix.

**It fits with `check-admission-queue.md`.** That idea makes each verify start sooner. A train makes fewer of them. In its priority question (its open question 3), a train's verify comes first, since every finished story waits on it.

## Open questions

1. **The cap `k`.** (a) A fixed constant, such as 4; (b) a setting; (c) no cap, every story waiting. A larger train saves more verifies when green, and costs more bisect steps when red. **Recommendation:** (a) at 4, until the red rate is known (confidence: medium).
2. **On red: bisect, or fall back.** (a) Bisect as sketched; (b) land the train's stories one at a time, as today, once a train is red. (b) is simpler and costs up to `k` verifies on a red train. **Recommendation:** (a), because verify's reuse makes a prefix's verify cheap when it matches a commit verified before (confidence: low: reuse across worktrees is unmeasured).
3. **Who runs it.** The runner's merge and a cloud watcher's landing both merge today, under one lock. (a) Whoever holds the lock takes every waiting story, its own and the others; (b) one merger process (the runner while it runs) lands for all, and a watcher only queues its story. **Recommendation:** (b) while the runner runs, and (a) when it does not, so a cloud story still lands with the runner stopped (confidence: low).
4. **The retro and optimize.** A local story runs its retro and optimize before its merge, in the run worktree. A story in a train must have finished both before it joins. **Recommendation:** a story joins only once its own end steps are recorded, as a cloud landing requires now (confidence: medium).
5. **When to build it.** The store already records `mergeWaitMs`, each merge's wait for the lock. **Recommendation:** build it when, with `max-cloud.md` landed, finished stories wait for the lock longer than a full verify takes on a typical day (confidence: medium).
