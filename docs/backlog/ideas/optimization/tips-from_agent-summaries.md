# Tips from the agent-summaries run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `agent-summaries.md` (a blocked planning at 06:53, then planning and phases 1 to 3, 2026-12-07 15:40 to 16:51 UTC).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [worker.md](../../../../.claude/agents/worker.md), [conductor.md](../../../../.claude/agents/conductor.md)

## Problem

The run cost about 6.1M weighted tokens: the two planners 1.1M and their twelve research units 0.9M, the four conductors 1.5M, and the 12 workers 2.6M (phase 1 0.6M, phase 2 1.5M, phase 3 0.4M). It took 70 minutes from the second planner's start: planning 6.3, phase 1 12.4, phase 2 33.7 (two processes and a 9.4 minute stop between them), phase 3 17.2. The first planner took 3 more minutes nine hours earlier.

1. **The second planner ran the first planner's research again (about 480k weighted tokens and 1.2 minutes, about 400k avoidable).** The first planner (session `658d15e1`, 06:53 to 06:56) started six research units, found from them that the paid check's plain side was not stored, and stopped `blocked` on that decision, as it should. Its units cost 441k. Their six reports stayed only in its transcript. After the user settled the decision, the runner started a new planner (session `2e660614`, 15:40). It asked the same six questions of six new units (the descriptions match one for one: the `outline --summaries` dump, the published agent files, the English helper prompt and paid check, retie, the summary forms check, the lines that tell agents), for 484k and 1.2 minutes (15:41:48 to 15:43:03). `main` had moved in between only in the runner's scripts, which none of the six questions read. With the first reports on disk, the second planner would have needed at most a unit or two for what the decision changed.

2. **A worker ended its turn on a call that had passed its Bash timeout, and the conductor's process exited with no report (about 20 critical-path minutes, about 300k weighted tokens).** The plan's digest told each unit that edits `src/english-helper/` to run `npm run english-helper-recall -- --check`. S5 ran it in the foreground with a 600000 ms timeout (worker call 38, 16:05:00). It ran beside the conductor's own start check and five workers' scoped verifies, passed the timeout at 16:15:32 and was moved to the background. S5 then ended its turn to wait (call 40). The conductor got the notice that S5 *is waiting on its own background work*, wrote *I'll wait for its report*, and ended its turn (after main call 36, 16:15:42). Its `claude -p` process exited 0 six seconds later. The runner stopped the story with `phase 2 failed: conduct: FAIL report missing`. The minutes:
   - 6.4 waiting on S5 after the other five units and S6's continuation had finished (16:09:17 to 16:15:42)
   - 9.4 stopped, until the user paused the recall check and cleared the stop (16:15:48 to 16:25:09)
   - 4.1 for the second process to start, read the procedure again and run a continuation worker on S5 (16:25:09 to 16:29:17)

   Without them the phase would have ended about 16:14, in 14 minutes. The tokens: the second conductor's 21 calls before it launched the continuation (about 200k), the continuation worker (93k), and S5's whole context written again after the 10.5 minute call (57k, call 39). The killed conductor also meant to file S4's follow-up at consolidation; the retro has filed it. The user has since paused the recall check in runs (commit `b53a2910e`) and written the epic `recall-check-in-runs.md`, whose problem 3 is this failure. The pause removes this trigger, but not the cause: any worker call that passes its Bash timeout can end a phase the same way.

Below the bar, and not findings: S10 spent 6 calls (11 to 16, about 46k and 2 minutes on phase 3's slowest worker) mapping the 20 stale `page.md:line` ids its plan gave it (the phase report's *Inefficient* line; see OPT-017 below); the phase 2 conductor launched one stray `fork` agent (14k). Phase 1 and phase 3 show no time finding: the workers of each phase started in one message, each final `verify` took 1.9 to 3.3 minutes, and the longest gaps (5.1 to 6.8 minutes) were conductors waiting on their slowest worker. S10's 9.6 minutes were mostly the two paid runs the story asked for.

## Sketch

1. **A planner that stops `blocked` keeps its research, and the next planner of that story reads it.** In `.claude/agents/planner.md`:
   - Where it describes the `blocked` result: before writing the result, write each research unit's report as it came to `tmp/state/queues/<story>-research.md`, one `##` section per question, headed by the date and `git rev-parse --short HEAD`.
   - Under *Research*: when that file exists, list its headings and read its sections first. Start a unit only for a question the file does not answer, or one whose named paths `git diff --stat <sha> -- <paths>` shows changed.

   Both planners ran in the same worktree, and both wrote `tmp/state/queues/agent-summaries-planner.json` there, so the file would have been in place. Confidence: **medium** that it saves most of the 480k when it applies, **low** on how often a planner blocks after its research (this is the first retro to see it).
   **Tier:** opportunity: blocked-planner-research-rerun, about 400k weighted tokens and 1 critical-path minute

2. **No agent in a run ends its turn on its own background call.** This is part 3 of `recall-check-in-runs.md`, which already words both sentences:
   - `.claude/agents/worker.md`: never end your turn while a call of yours runs in the background. When a Bash call passes its timeout and is moved to the background, block on it in the foreground or stop it and report what did not finish.
   - `.claude/agents/conductor.md`, beside its rule on its own background Bash call: a unit whose notice says it is *waiting on its own background work* counts as no running worker. Do not end your turn on it.

   Confidence: **high** that the two sentences stop this failure. They fit the unattended envelope by kind and size, but the user wrote the epic for them today, and it is in `refining`.
   **Tier:** needs-user: the fix is part 3 of the user's epic `recall-check-in-runs.md`; applying it ahead of the epic is the user's call

## Open questions

- **Should part 3's two agent-file sentences land now, ahead of the epic?** The options are: (a) apply the two sentences now and leave the rest of the epic (speed, who runs the check, the launcher's side, the end of the pause) as it is; (b) wait for the epic. The sentences depend on none of the epic's open decisions. Until they land, a worker's `verify --changed` at its 300000 ms timeout, or a long paid run like S10's, can stop a phase as S5 did, at about 20 minutes and a stop that waits for the user. **Recommendation:** (a), **medium** confidence: the risk is small and the epic's part 3 then only has to check that the sentences are there.
- **Where should a blocked planner's research live (sketch 1)?** The options are: (a) `tmp/state/queues/<story>-research.md` in the run's worktree, written by the planner; (b) the runner copies the units' reports out of the planner's transcript; (c) the runner resumes the blocked planner's session, as it does for a revision. (b) and (c) change the runner's machinery, and (c) writes the whole context to the cache again after a long stop. **Recommendation:** (a), **medium** confidence, with the staleness check by commit in the sketch.

## Ledger watch

- OPT-003: not exercised, no rows unit: 7 code units and 3 units (S6 to S8) that edited only agent-summary lines
- OPT-011: not exercised, no conductor Bash call ran to its timeout (the longest was a full verify, 3.3 minutes), and the 3 conductors that reported exited within 1 s of their last entry; the call that timed out was worker S5's, which this entry does not cover (finding 2)
- OPT-016: not exercised, the 2 continuations (S6, S5) belong to units that run no `engine-diff`: 0 `engine-diff` calls in the 12 workers
- OPT-017: promote, S10 (phase 3) spent 6 calls (11 to 16, about 46k weighted tokens and 2 minutes) correcting the 20 `page.md:line` item ids its plan gave it from the 2026-12-01 `--only` list, none of which resolved; they are a tool's item ids, not heading anchors, so the wording applied should cover a list of ids a tool takes, checked with the tool's dry run
- OPT-018: not exercised, the first planner wrote only the epic's open decision and its result file, the second only the plan and its result file; the plan's count of 91 forms came from a research probe, and no phase report names a call spent on it
- OPT-019: helped, 2 refused Edits (*has not been read yet*: S2 call 11, S5 call 33, one extra Read each) in 2 of 12 workers, against 11 in 5 of 13; 0 *modified since read*, though about 9 of the 12 ran a `sed -i` or a scratch-script edit
