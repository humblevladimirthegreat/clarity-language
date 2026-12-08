# Tips from the optimization-refill-2026-12-08 run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `optimization-refill-2026-12-08.md` (phase P1 08:24 to 08:40 UTC, stopped until 12:57 UTC, audit 12:57 to 13:02 UTC). The runner wrote the plan from the `## Refill` section of `optimization.md`: no planner and no plan check ran.
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md, consolidate](../../../meta/procedures/conducting.md#consolidate), [backlog.md, the refill](../../../meta/procedures/backlog.md#refill), [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts)

The run cost 2.3M weighted tokens: the conductor and the auditor 0.64M, the four scouts and the synthesizer 1.64M. No check failed (14 runs) and no call ran to a timeout.

## Problem

### 2. S2 and S3 went looking for *S1's file*, which a parallel scout cannot see (tokens)

The units S2, S3 and S4 say to write their file *in the shape of S1's file*. The shape is spelled out only in S1's unit, and a brief holds only its own unit, so the other scouts do not have it. S1 runs beside them in its own worktree, so its file does not exist for them.

- **S2** (calls 2, 5, 6): listed the run-state folders, searched the git log for the earlier refill's folder, and read `S2.md` of `optimization-refill-2026-12-06` from commit `6f4c82ea6` (3k tokens, carried for 51 calls): about 33k.
- **S3** (calls 3, 4, 5): the same search, then read the earlier `S3.md` and the head of `S1.md` (4k tokens, carried for 57 calls): about 41k.
- **Total:** about 70k weighted tokens. **Should have cost:** about 1k, the shape sentence in each brief.

### 3. The conductor left a plan stub after the last phase, and the runner stopped for 4 h 17 min (time)

P1 was the plan's only phase. At its end the conductor read `conducting.md` lines 314 to 333 (main call 32), which include *When a plan lands … deletes the plan*, and then rewrote the plan as a stub with Status `DONE` and *No phases left* (call 33, commit `878a59399`). Two texts told it to consolidate: the plan's *Commits* section, copied from the epic's Refill template, ends *Then the consolidated plan*, and `conductor.md` speaks only of *the consolidated plan's commit* at a phase's end.

- The runner logged `STOPPED at optimization-refill-2026-12-08 (running): phase P1 was the last, but the plan was not consolidated away` at 08:40 UTC (`scripts/lib/run-queue-phases.ts` line 119).
- Nothing ran until a session removed the plan and its run-state folder by hand (commit `62082a448`, 12:53 UTC) and the runner was resumed at 12:57 UTC. The audit, this retro and the two stories queued behind waited with it.
- **Cost:** 257 minutes of stopped queue, plus the repair session. **Should have cost:** 0: one `git rm` in the conductor's last commit.

The rest of the time was needed: the phase took 16.2 min (setup 52 s, scouts 10.4 min with S2 the slowest, Y 2.9 min, full verify 67 s) and the audit 5.1 min.

## Sketch

### 2. Put the file shape where every scout's brief has it

In the `## Refill` section of `optimization.md`, move the shape sentence of S1's item (2) (*at most 5 candidates, best first … the commands that prove output unchanged*) into the Rule digest, which `npm run brief` copies into every brief, and have all four units say *in the shape the digest gives*. Confidence: **high**.

**Tier:** needs-user: the fix edits the epic's `## Refill` template, and an epic changes only by the user's decision

### 3b. Fix the template line that asked for the stub

In the `### Commits` of the `## Refill` section of `optimization.md`, replace *Then the consolidated plan* with *Then the plan's removal: P1 is the last phase, so the plan lands (`git rm` the plan and its run-state folder)*. Every refill plan copies this line. Confidence: **high**.

**Tier:** needs-user: the fix edits the epic's `## Refill` template, and an epic changes only by the user's decision
