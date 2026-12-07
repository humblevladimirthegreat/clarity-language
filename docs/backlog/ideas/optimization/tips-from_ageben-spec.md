# Tips from the ageben-spec run

**Status:** IDEA, 2026-12-07. Written by the retro after the `npm run run-queue` run of `ageben-spec.md` (planning and phases P1 to P4, 2026-12-07 19:33 to 21:26 UTC).
**Related:** [read-ageben.md](../../../meta/procedures/read-ageben.md), [planning.md](../../../meta/procedures/planning.md), [conducting.md](../../../meta/procedures/conducting.md#resuming), [queues.md](../../../meta/procedures/queues.md#the-settings-file), [run-queue.ts](../../../../scripts/run-queue.ts), [conduct.ts](../../../../scripts/conduct.ts)

## Problem

The run took 113 minutes of wall-clock time and about 7.3M weighted tokens (6.8M in the five sessions the retro was given, 0.5M in a sixth, below). Planning took 8 minutes in one launch, with no revision and no trim. The phases took 18, 14, 10 and 15 minutes. The other 46 minutes went to the two runner restarts in findings 1 and 3.

Tokens:

1. **A runner relaunch cut off the first P3 attempt, and the second conductor rebuilt it by hand (about 0.4M weighted tokens and 19 critical-path minutes, about 14 of them net).**
   - **What happened.** P3 first started at 20:14:20 (session `897f4fbe…`, which the retro's prompt did not list). Its three workers launched at 20:18:55. The runner's log has no line between 20:14 and a new `launch: npm run run-queue -- --ceiling 99` at 20:33, so the retro could not tell whether the runner was stopped by hand or died. The workers' transcripts end at about 20:26:30, with T3 and T4 each waiting on a `verify --changed` that had passed its 300 s timeout. The machine was loaded: four stories were in a phase, and this slot's baseline build ran 215 s against about 100 s in the other phases.
   - **The second attempt.** P3 started again at 20:33:31 with nothing in the conductor's prompt about the first attempt. The conductor found three unit worktrees forked on the pre-rebase commit with uncommitted work, read *Resuming*, saved the files, recreated the worktrees and copied the files back (calls 18 to 27), and relaunched the workers to check their drafts.
   - **Cost.** The first attempt cost 0.5M (conductor 0.2M, workers 0.29M) and the second 0.57M (conductor 0.4M, workers 0.17M). One clean P3 would have cost about 0.65M and 15 minutes. The first attempt wrote no report, so its spend was in no phase report.

2. **Two units ran past the 40-call cap, and S1 needed a continuation (about 200k weighted tokens, and 2 to 3 critical-path minutes in P1).**
   - **S1 (P1).** It used 45 calls and reached 116k of context. Calls 3 to 21 read `read-ageben.md` whole and five cheat sheets in ranges of 126 to 256 lines (`word-shape-clause.md`, `knowing-intending.md`, `restrictors-spans.md`, `talking.md`, `why-allowed.md`): about 23k tokens, carried for 25 to 40 calls, about 100k weighted. The plan pointed S1 at *Parsing* and *Translating* only. S1 used `find-english.mjs` three times and `find.mjs` never.
   - **The continuation.** It cost 416k for the findings page, which was work the unit needed. Its overhead was about 60k: the conductor's 21k-character continuation brief, and that brief carried through the continuation's 39 calls (32k). S1 and its continuation ended 8.6 minutes after T1, so P1 waited on them.
   - **A1 (P2).** It used 53 calls and reached 112k of context, with two `count-calls` nudges. Calls 7 to 28 were survey probes, which an audit needs, so only the context past 80k counts here (about 28k; S1's was about 40k).
   - **What it should have cost.** S1 should have found each form with the search tools (about 5k tokens in place of 23k) and ended under 100k, or been planned as two units.

Time:

3. **P4 waited 27 minutes for a reload (should be under 1 minute).** P3 ended at 20:43:56 with `reload` set in the settings file. The runner logged *reload in the settings file; starting again before ageben-spec phase P4* and held this slot until the other three slots reached a phase boundary, at 20:56, 21:06 and 21:10. P4 started at 21:10:48. The rebase before it took 8 s.

Measured and under the bar: the full verify waited on the heavy-build lock for 57 s in P3 and 110 s in P4 (one slot since `190ce4210`); conductors sat idle for 78 to 109 s on a cold start baseline in P1, P4 and the cut-off P3; P4's scoped verify of its landing edits ran 112 test files in 114 s because 111 have no doc-reads record, which `follow-ups.md` already lists.

## Sketch

1. **Tell a relaunched conductor about a cut-off attempt.** When the phase's last line in `full-runs.jsonl` has a start and no end, `scripts/run-queue.ts` passes `scripts/conduct.ts` that session id, and the conductor's prompt says an earlier attempt was cut off and its unit worktrees may hold uncommitted work. *Resuming* in `conducting.md` gains the steps the P3 conductor worked out: save the files, recreate the worktrees on `HEAD`, copy the files back, and brief each worker to check its draft. The runner also gives the retro the session ids of launches with no end, so their spend is counted. Confidence: medium.
   **Tier:** needs-user: it changes `scripts/run-queue.ts` and `scripts/conduct.ts`, the runner's machinery

2. **Say how to find a form when writing Ageben.** Add a short section to `docs/meta/procedures/read-ageben.md`, after *Finding a form from an English cue*: to write a new sentence, find each form with `find-english.mjs`, then `find.mjs` for its examples; read a cheat sheet section by its heading only when both give nothing, and never a cheat sheet in ranges of 100 lines or more. Confidence: medium. S1 read the whole page, so it would have seen the section.
   **Tier:** unattended

3. **Plan a unit that writes a document in Ageben and a findings page as two units.** A sentence in `planning.md` where units are sized: a unit that writes about 40 sentences of Ageben and then reports on them is two units, in two phases. Confidence: low, from one unit.
   **Tier:** deferred: a later retro finds another unit that writes Ageben text and needs a continuation

4. **Let a runner restart leave running conductors alone.** The reload waits because the one runner process owns every conductor. The fix that removes the wait is for conductors to run detached, with each slot's state file holding the conductor's pid and session, so a new runner takes them over. That would also have kept the first P3 attempt alive. Confidence: low; it is a large change.
   **Tier:** opportunity: reload-waits-on-other-slots, 27 critical-path minutes

## Open questions

1. **Was the 20:26 runner exit a stop by hand or a crash?** `runner.log` shows no stop line and no error. If it was by hand, to pick up `190ce4210`, sketch 1 is enough and `--reload` was the cheaper way to do it. If the runner died, it needs its own fix first. **Recommendation:** the user says which; the retro has no basis to choose.

2. **Sketch 1, sketch 4, or both?** Sketch 1 is small and cuts the cost of a restart to a few minutes. Sketch 4 removes both costs but changes how the runner owns its children. **Recommendation:** sketch 1 now, and sketch 4 only if the reload wait comes back in later retros (medium).

## Ledger watch

- OPT-003: not exercised, no rows unit in the plan
- OPT-011: not exercised, no Bash call hung on stdin; the 4 conductors exited within 1 s of their final report
- OPT-016: not exercised, no unit ran `engine-diff`; S1's continuation brief names none
- OPT-017: not exercised, no unit corrected a move target or an anchor its plan gave it
- OPT-018: not exercised, the planner applied no trial in the worktree; its only edits were the plan and one link fix
- OPT-019: helped, 0 refused Edit calls in 23 workers (the cut-off attempt's 3 included), 5 of which ran a scratch edit script
