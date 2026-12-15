# Tips from the run of story-effort-required

**Status:** IDEA, 2026-12-14. Retro of the run-queue run of `story-effort-required.md` (3 phases plus a P1 gate fix, $12.65, 4.5M weighted tokens).

## Problem

1. **Phase owners kept making one-lookup chains after their `lookup-chain` nudge fired** (about 100k weighted tokens avoidable). The nudge fires once per session, and the chains below came after it, with no second nudge:
   - P1 owner `ec2e4552`: fired at 03:28:24. Calls 26 to 28 (a grep for standing epics, then two `outline --cluster` runs that one command could hold) cost 41k. A 4-turn chain before the fire (calls 16 to 19, 27k) is the one that set it off.
   - P2 owner `260c1257`: fired at 03:43:44. Calls 14 to 20 traced where the runner reads a story's spec (`run-queue-phases.ts`, then `run-queue-life.ts`, `run-queue.ts`, `run-queue-store.ts`), one grep a turn, at 9k to 17k each: about 76k. Its own report names this as its *Inefficient* line.
   - Total: about 117k after the fires. Batched, each chain would have taken one or two turns, about 35k, so about 80k could have been saved after the fires and about 100k counting P1's first chain. P2 alone is over OPT-071's 50k trigger.

No other cause reached 50k tokens or 5 minutes on the critical path. P3's baseline on a docs-only phase ran in the background and its `--since main` took 1.1 min. P2's 2.7-minute wait on its foreground C6 leaf is under the bar. The P1 gate fix ($0.34, 98k, about 3 min) updated a test to match main's commit `b25d92889`, which changed it while the run was going: work the run needed, not waste.

## Sketch

1. Make OPT-071's change: in `scripts/hooks/context-threshold.mjs` `chainDue`, allow a second `lookup-chain` fire per session, at least 15 calls after the first. The *Ledger watch* line below promotes it. Confidence medium: a third run now shows the same cost after a single fire (it was 159k in `simplify-hooks-relations-landmarks`).
   **Tier:** needs-user: a second fire per agent is outside the *Unattended* envelope (a nudge fires at most once per agent); this is OPT-071's change, not a new entry
   **Probe:** `hook lookup-chain`

## Open questions

- Should the second fire wait 15 calls, or come at any later chain of three one-lookup turns? In P2 the chain began about 2 calls after the fire, so a call gap would not have caught it. **Recommendation:** let the second fire come at the next qualifying chain whenever it starts. Confidence low, because P2's chain started so soon after the fire that the agent may simply have ignored the first nudge.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout on an empty variable, and no owner held on after its report
OPT-051: helped, `diagnose-background` fired 4 times (P1 ×2, P2, P3) on verify runs moved to the background; each owner kept working and collected the result later (P1 call 88 `tail --pid`); no heredoc timeout, 0 `deny-stdin-read` fires
OPT-059: no effect, P3's `verify --since main` failed a meta-docs `restated` key (call 36); after the fix the owner reran the whole `verify --changed` (call 39, about 0.9 min, 13k) and did not use the `lint:meta-docs` rerun line
OPT-060: not exercised, no follow-ups refill phase; P3 only read the head of `follow-ups.md` to append an item
OPT-061: no effect, P1 read slices of the files of clusters it handed to P2 during its preflight (calls 8 and 16 to 21: `run-queue-settings.ts`, `run-story.ts`, `run-story-deps.ts`, about 70k carry) and had 102k of context before its first edit; P2 read them again (calls 7 to 31)
OPT-064: no effect, mean ratio 8.55 over 4 spans in 3 phases against `CLUSTER_FACTOR` 2.5; spans ranged from 2.3 (C4) to 20.7 (C2+C3). C2+C3 is inflated because P1 read its files in the mapping span (1k counted as read)
OPT-065: no effect, `lookup-chain` fired once in each of the 4 owners; P1 (calls 26 to 28, 41k) and P2 (calls 14 to 20, about 76k) still made one-lookup chains after it
OPT-071: promote, P2's one-lookup chain after its 03:43 fire cost about 76k weighted (calls 14 to 20), over the 50k trigger; P1 added 41k (calls 26 to 28)
OPT-076: helped, P2's gate skipped the full `npm test` by reusing the owner's full verify and finished within its minute (22:57); P3 hit no failure that the skipped run would have caught
OPT-085: not exercised, each phase ran at most one worker at a time
OPT-091: helped, the C6 brief named both `backlog-refine.ts` and its git scene, the leaf edited both, and neither leaf (C1, C6) reported work blocked behind a file its brief kept out
OPT-092: not exercised, every `verify --changed` (P1 calls 73 and 93, P2 call 62, P3 call 39, the C6 leaf) ran on a dirty tree
OPT-093: not exercised, no `full-runs.jsonl` line was corrected in the main checkout during the run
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
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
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
