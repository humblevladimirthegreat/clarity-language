# Tips from the optimization-refill-2026-12-08 run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `optimization-refill-2026-12-08.md` (phase P1 08:24 to 08:40 UTC, stopped until 12:57 UTC, audit 12:57 to 13:02 UTC). The runner wrote the plan from the `## Refill` section of `optimization.md`: no planner and no plan check ran.
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md, consolidate](../../../meta/procedures/conducting.md#consolidate), [backlog.md, the refill](../../../meta/procedures/backlog.md#refill), [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts)

The run cost 2.3M weighted tokens: the conductor and the auditor 0.64M, the four scouts and the synthesizer 1.64M. No check failed (14 runs) and no call ran to a timeout.

## Problem

### 1. Six of the scouts' 11 candidates were dropped by the story cap, and their record was deleted (tokens)

The four scouts may each write up to 5 candidates, and the synthesizer may write 5 stories (the epic's **Standing:** line). The scouts wrote 11 candidates; Y wrote 5 stories and left out 6 that it did not turn down: all 4 of S1's (three splits and `dead-exports-spec-checks`) and 2 of S3's 4 (`line-starts-index`, `witness-parse-memo`).

- **Cost:** S1's whole transcript, 295k weighted tokens, and about half of S3's 509k: about 550k, a quarter of the run.
- **Why it is lost:** the candidates, with their measurements and proof commands, lived only in the run-state files `S1.md` and `S3.md` and on the plan's Status line. The plan and the folder are deleted when the plan lands. The next refill's scouts start from nothing and pay for the same six again, or pass them by.
- **Should have cost:** nothing lost. A kept list would let the next refill check six candidates in a few calls each and spend its scouts on new ground.

The refill of 2026-12-06 wrote 18 stories and dropped none, so this has been seen once.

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

### 1. Keep the candidates the cap leaves out

Y writes the left-out candidates' sections, as the scouts wrote them, to a kept file that the next refill's scouts read first, and removes each one when a story takes it or the user turns it down. The fix has more than one shape (open question 1). Confidence: **medium** that the next refill would otherwise pay for these again.

**Tier:** opportunity: refill-candidates-dropped-by-cap, 550k weighted tokens

### 2. Put the file shape where every scout's brief has it

In the `## Refill` section of `optimization.md`, move the shape sentence of S1's item (2) (*at most 5 candidates, best first … the commands that prove output unchanged*) into the Rule digest, which `npm run brief` copies into every brief, and have all four units say *in the shape the digest gives*. Confidence: **high**.

**Tier:** needs-user: the fix edits the epic's `## Refill` template, and an epic changes only by the user's decision

### 3a. Tell the conductor that a last phase lands the plan

Add to `.claude/agents/conductor.md`, after the bullet *When you consolidate, delete the bullet of every finished phase*:

> When the phase you finish is the plan's last, the plan lands: do not consolidate it to a stub. `git rm` the plan and its run-state folder in the phase's last commit (`conducting.md`, *When a plan lands*), even where the plan's *Commits* section names *the consolidated plan*, and put what a Status line would have held in your report. A plan that still exists after its last phase stops the runner (*the plan was not consolidated away*; `optimization-refill-2026-12-08`, 4 h 17 min).

One file, about 2 lines. It agrees with `conducting.md` line 330. Confidence: **high**.

**Tier:** unattended

### 3b. Fix the template line that asked for the stub

In the `### Commits` of the `## Refill` section of `optimization.md`, replace *Then the consolidated plan* with *Then the plan's removal: P1 is the last phase, so the plan lands (`git rm` the plan and its run-state folder)*. Every refill plan copies this line. Confidence: **high**.

**Tier:** needs-user: the fix edits the epic's `## Refill` template, and an epic changes only by the user's decision

## Open questions

1. **Where do left-out candidates go?**
   - (a) A kept file under `docs/meta/` (or a section of the standing epic) that Y appends to and the scouts read first.
   - (b) Lower each scout's cap from 5 candidates to 2 or 3, so four scouts yield about what the story cap takes. Cheaper scouts, a narrower choice for Y.
   - (c) Leave it: the git log holds the files, and a scout that wants them can read them there.

   **Recommendation:** (a), **medium** confidence. It keeps work already paid for, and Y still chooses among all candidates. (b) changes spending and (a) changes the epic's template, so both are the user's call.

2. **Should the runner land a spent plan itself?** When the last phase reports `DONE` and the plan still exists with no phase left, the runner could `git rm` the plan and its run-state folder in its own commit and go on, instead of stopping.
   - (a) The agent-file sentence of sketch 3a only.
   - (b) (a), and the runner removes a spent plan (`scripts/lib/run-queue-phases.ts`, runner machinery).

   **Recommendation:** (a) now, and (b) if a later retro finds the stop again, **medium** confidence: the stop costs hours when nobody is watching, but a plan the conductor left on purpose (unreviewed *Decided by agent* entries) must not be removed blind.

## Ledger watch

- OPT-003: not exercised, no rows unit and no `probe` warning on the 5 brief lines
- OPT-011: not exercised, no conductor call ran to a timeout (longest 67 s, the full verify); the conductor exited with its last call, 08:40:19
- OPT-016: not exercised, no continuation and no `engine-diff` run
- OPT-017: not exercised, no unit was given a move target or an anchor (0 of 5)
- OPT-018: not exercised, no planner ran; the runner wrote the plan from the epic
- OPT-020: not exercised, no judged page changed; 14 check runs, 0 failed
- OPT-023: not exercised, `brief --phase P1` briefed 5 units and printed no *no units to brief*
- OPT-024: not exercised, no worker edited a file under `data/` (0 of 5)
- OPT-025: not exercised, no `grammar rows` failure
- OPT-026: not exercised, no runner session (`run-queue` ran the plan)
- OPT-027: not exercised, the conductor exited 0
- OPT-029: not exercised, no planner ran and no unit lists over 15 files
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole (largest code read 3k tokens, by range, in S3)
- OPT-031: not exercised, the phase ran no `engine-diff` save; the baseline's build did leave `src/generated/word-parser.js` modified and `unit-worktree add` refused once (main calls 12 and 13), as `follow-ups.md` already lists
- OPT-032: not exercised, no planner ran
