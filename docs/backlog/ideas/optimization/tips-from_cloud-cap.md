# Tips from the run of cloud-cap

**Status:** IDEA, 2026-12-21

**Related:** `.claude/agents/phase-owner.md`, `scripts/hooks/context-threshold.mjs`

The run took two phases: $19.61, 6.8M weighted tokens. P1 took 28 minutes and ran with no subagent. It waited 1.7 minutes on the heavy lock. P2 took 52 minutes, with a 42-minute critical path: the owner's 24 minutes plus the C3b leaf's 18. P2's two long gaps (18.8 and 10.0 minutes) came while two leaves ran each time, so they cost nothing. P1's 5.5-minute gap came before it wrote the handoff. No time cause reaches the threshold on its own.

## Problem

1. **Two parallel leaves each wrote their own cloud count, and the owner reconciled them at 140k to 170k context.** P2 started C3b (the runner's cloud fill) and C4a (`--status` and `next --explain`) in one message, calls 38 and 39. Neither brief named how the cloud is counted against `cloudCap`. Each leaf wrote its own rule. After the merges the owner moved `cloudCounted` into `run-story-cloud.ts` (`move-decl`, call 61) and rewired `runner-status.ts`, `backlog-views.ts` and their tests (calls 60 to 92). That work cost about 440k weighted, since each call carried 145k to 170k of context, and took about 5 critical-path minutes. P2's report names this cost. If the owner had landed the count function in C3a, as it did for the lock's `cloud-launched` and `cloud-stop` lines (calls 18 to 35), and named it in both briefs, the leaves would have used it at their own small context: about 80k. **Avoidable: about 360k weighted, about 5 minutes.**
2. **Workers made one small lookup per turn** (the open opportunity `worker-lookup-chains`). The pack flags these chains: C3b, 5 chains, 247k (calls 14-16, 17-21, 27-29, 43-46 at 108k, 65-68); C4a, 36k (calls 8-10); C4b, 21k (calls 19-22); C5, 25k (calls 13-16). That is 329k in total. Batched into parallel calls or one chained command, they would have cost about 110k. **Avoidable: about 220k weighted.**
3. **P1 read the bodies of C3, a cluster it handed off, only to design it.** These were call 20, `run-story-launch.ts` lines 1-345 (6k, carried 50k), and call 25, `run-queue.ts` lines 542-786 (4k, carried 29k). P2's C3b leaf read both again (calls 8 and 11). `phase-owner.md` already says *Size a cluster you may not finish this phase from `grep` and `outline --cluster` alone*. P1's report says the same about these reads. A grep for the signatures it designed against would have cost about 10k. **Avoidable: about 70k weighted.**

## Sketch

1. In `.claude/agents/phase-owner.md`, *Hand off leaves*, after *change that file yourself before you start the leaf*, add one sentence: "When two leaves that run at once compute the same value (a count, a key, a rule), land the one function that computes it in your own commit first, and name it in both briefs; a rule each leaf writes for itself becomes a reconciliation in your context." It names a failure in the phase-owner agent file and is within one sentence. Confidence: medium (one run, but the owner's own C3a already shows the shape that worked).
   **Tier:** unattended
   **Probe:** `report /shared count rule|reconcil|same rule/i`
2. The queued `worker-lookup-chain-nudge` fix already carries this: `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript, keyed by agent id. This run adds one more retro to its evidence. Confidence: high.
   **Tier:** opportunity: worker-lookup-chains, about 220k weighted tokens per run
3. The rule is already in `phase-owner.md`, so another sentence would repeat it. A carrier that would hold is a once-per-agent nudge in `scripts/hooks/context-threshold.mjs` for a phase owner that has made no commit yet and Reads more than about 150 lines of a file. Build it only if this recurs. Confidence: low.
   **Tier:** deferred: a later retro finds a phase 1 owner reading, before its first commit, the bodies of a cluster it hands off, at 50k weighted or more
   **Probe:** `report /read only to (design|map)/i`

## Open questions

1. **Where the shared-rule sentence goes in finding 1.** (a) `phase-owner.md`, *Hand off leaves*. (b) `conducting.md#running-with-subagents`, rule 2 (*The prompt*). Rule 2 already says the prompt carries "the facts it needs from the owner's context", but there the owner did not yet have the fact to give. **Recommendation (medium):** (a). It is about the order of work before the briefs, which is the agent file's *Choosing your work* and *Hand off leaves*.

## Ledger watch

OPT-011: not exercised, the three matched `$w`/`$spec` loops ran at once and no owner Bash call ran to a timeout
OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; the 11 worker heredocs (C3b, C4a) finished with no timeout
OPT-065: no effect, `lookup-chain` fired twice in each owner (P1 21:43 and 21:47, P2 22:12 and 22:15), and one-lookup chains after it still cost P1 53k (calls 29-31) and P2 72k (calls 101-104)
OPT-071: no effect, the re-armed second fire in each owner (P1 21:47, P2 22:15) came before the same later chains, P1 53k and P2 72k
OPT-085: not exercised, P2 never ran more than two leaves at once (C3b with C4a, then C4b with C5), and no nudge fired
OPT-110: not exercised, no session raised the store version; P1's `record-git -- --all --check` followed a settings-key edit (judged under OPT-119)
OPT-111: not exercised, `runner-ui.test.ts` was edited 8 times (the C4b leaf and the P2 owner), and no test replaced a global or broke its shard
OPT-118: helped, test files were edited across P1, P2 and the C3b, C4a and C4b leaves (26 `procedure-at-edit` fires); no scoped verify failed the cite-backlog lint or `epic-folders.test.ts`, and no `sed -i` rename ran
OPT-119: helped, P1 edited `run-queue-settings.ts` 8 times, ran `record-git -- --all --check` and recorded `backlog-store-backup` and `run-queue-cloud` before its verify; P2's full verify (call 118) passed on its first run
OPT-120: helped, P2's three runs over runner test files (calls 76, 91, 113) carried `--test-timeout=20000` and none sat until its Bash timeout
OPT-123: not exercised, the trigger was not met: P2, past 150k context, made at most 8 one-lookup turns in a row (calls 80-87, about 160k), under 10 turns and 200k
OPT-024: not exercised, probe matched nothing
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
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
