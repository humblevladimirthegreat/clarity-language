# Tips from the run of forms-drill

**Status:** IDEA, 2026-12-17.

The run took two phases, $8.11, 2.7M weighted tokens and 37 min of owner time. The 57-minute gap between the two phases was a user hold: a reload the UI asked for, then the run stopped on request. That cost is not counted here. One cause reaches 50k weighted tokens. No cause costs 5 critical-path minutes: P1's 9.1-minute wait on its one leaf was the leaf doing work that had to be done somewhere. File closure cost 2 calls and 3k. Shared reads came to 5 calls and 49k carry, all first read by the owner. Cluster growth averaged 1.94 over 3 spans in 2 phases, against `CLUSTER_FACTOR` 3.25. Effort `high` fitted.

## Problem

1. **An owner weighed a leaf's design from the leaf's own files, then started the leaf, which read them all again.** In P1 (`a56d92fa`), calls 7 to 23 cost about 380k weighted and took the owner's context from 44k to 112k. In them the owner read the realizer and gloss outlines, `src/find/rewrite.ts` (310 lines, call 19), slices of `src/parse/types.ts` and `src/grammar/types.ts`, and the whole epic file (call 6), all to weigh the respeller's design. It then settled the decision (calls 30 to 34) and handed the phase's only cluster, C1, to a `worker` (call 35). It had little context left by then: `context-threshold` had fired 6 times. Before its first Write (call 25), the worker (`a2e84636`) spent 22 calls and about 240k weighted mapping the same ground. It reread 5 of the owner's files (*Shared reads*: 49k carry), and the brief gave it no slices. The owner also lost the chance to reach C2 in P1, so the story took a second phase, whose start cost about 70k (P2 calls 1 to 5). With the design weighed in a subagent and its summary passed in the brief, the leaf should have mapped for about 90k. **Avoidable: about 150k weighted**, and part of a phase start. `phase-owner.md` already says *A slice you have already read goes into the leaf's brief, or you keep the cluster*. This owner did neither, because deciding the design pulled the leaf's bodies into its own context.

## Sketch

1. In `.claude/agents/phase-owner.md`, *Hand off leaves*, tighten the sentence *A slice you have already read goes into the leaf's brief, or you keep the cluster* so that it also names this failure: "When a decision you must settle blocks a cluster you mean to hand to a leaf, weigh it from an `Explore` subagent's summary of the cluster's files, not from reading them yourself, and put that summary in the leaf's brief. Reading them yourself and then starting the leaf pays for them twice." No hook can carry this. A nudge at the `Agent` call comes after the brief has gone, and changing the brief would take a deny. Confidence: medium.
   **Tier:** unattended
   **Probe:** `agent worker`

## Open questions

1. **Keep the cluster, or summarize for the leaf?** An owner that has already read a cluster's bodies could do the cluster itself. Here, though, the owner was past the context threshold, so the cluster would not have fit. **Recommendation:** weigh the design through an `Explore` summary and hand the leaf the summary (medium confidence). Keeping the cluster only helps when context is left, and the rule already covers that case.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in either owner; the 5 matches are heredoc edit scripts whose `$`-names are set in the same command
OPT-051: helped, diagnose-background fired once per owner; neither owner killed, polled or reran the moved call, 0 deny-stdin-read fires, and none of the 20+ heredoc calls (owners and leaf C1) ran to a timeout
OPT-059: helped, P1's landing verify (call 39) failed 3 `lint meta docs` cite-backlog lines; the owner rechecked its fix with `lint:meta-docs` on the two files (call 41, 17k), not a second verify
OPT-065: helped, lookup-chain fired once per owner (P1 after calls 23-25, 47k; P2 near call 20); after it, P2's lookups came as chained commands (calls 22-23, 26-27), and P1 made only two one-lookup turns (calls 29-30, about 35k)
OPT-071: no effect, one-lookup chains after the fires were two turns at most (P1 calls 29-30 about 35k, P2 calls 43-44 about 32k), under the 50k trigger
OPT-085: not exercised, one worker (C1) ran alone, none over the leaf cap
OPT-092: not exercised, all 3 `verify --changed` calls (P2 calls 55 and 57, leaf C1 call 41) ran with uncommitted changes
OPT-094: not exercised, its one fire was on P1's owner, not on a subagent reading a saved tool output
OPT-105: no effect, mean ratio 1.94 over 3 spans in 2 phases, under 3.25 (C2 read 47k and grew 108k, 2.3); no cluster was split or handed off for its size: P1 handed off after C1 at 154k context, from its mapping
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
