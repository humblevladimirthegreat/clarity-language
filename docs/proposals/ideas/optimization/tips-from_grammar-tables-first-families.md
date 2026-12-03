# Tips from grammar-tables-first-families: token spend and wall clock

**Status:** IDEA, 2026-12-03.  
**Related:** [proposals.md](../../../meta/procedures/proposals.md#running-with-subagents), [grammar-tables.md](../../../meta/grammar-tables.md), `.claude/agents/phase-executor.md`, `.claude/agents/proposal-worker.md`, `scripts/engine-diff.ts`, `scripts/unit-worktree.ts`, `scripts/lib/wave-active.ts`. The run reviewed is the full run of `grammar-tables-first-families.md`, P1 to P8 on 2026-12-03, in a worktree: 23.8M weighted tokens over eight executor sessions and 33 workers (the runner's share was 0.4M), and 3 h 15 min from 18:23 to 21:38.

Not design authority. Tooling and procedure only.

## Problem

Costs are weighted tokens (cache read 0.1×, 1 h write 2×, 5 min write 1.25×, output 5×), summed per cause over every agent it touched. Call numbers are each transcript's own tool calls. Minutes are on the run's critical path: the executor's own steps plus the slowest worker of each wave.

### Tokens

1. **Executors still build briefs with a scratch script each phase writes from scratch (about 590k; about 150k would do).** This is finding 1 of `tips-from_newcomer-rewrite-leftovers.md`, not yet built, and it happened again: the brief-building calls (`p2-briefs.sh`, `p3-briefs.mjs`, `sources-HK1.txt` and its builder, `build.sh`, `setup.txt`, `p8/e9-probe.md`) cost P1 48k, P2 56k, P3 55k, P4 77k, P5 84k, P6 101k, P7 103k, P8 69k. It is listed here only as more evidence for that idea's sketch 1.

2. **Units too big for the 40-call cap had a fresh worker finish them after the wave (about 690k before the continuations' first edits, about 350k of it avoidable; 16 minutes on the critical path).** P4 HK3 and HK4 reached the cap before their prose pass, so HK3b (37k before its first edit) and HK4b (222k) cold-started at 19:39. HK4b ended at 19:44:40, 4.2 minutes after the wave's last first-round worker (HK2). P5 E6 stopped with item 3 half done, and E6b (163k before its first edit) ran alone from 20:05:26 to 20:17:26, 12 minutes during which the executor had nothing else to do. P8 T1 had four items and stopped after item 1, so T1b (267k before its first edit) cold-started. It ended before E9, so it cost no time. Each continuation reread the brief and the files its predecessor had already read, then rebuilt the predecessor's state from the report and the worktree diff. proposals.md step 1 already says *one item, or two only when they read the same pages*, and `phase-executor.md` (line 41) already says to probe before briefing. T1's brief broke the first rule. HK3 and HK4 got no probe output on the engine sites their rows had to match, because the probe rule covers only a layer the unit may not edit. Briefed as separate parallel units, or with that probe output, the work would have needed one ramp per unit and no serial tail. About 7 of the 16 minutes are E6b's and HK4b's `engine-diff` runs, which are also counted in finding 4.

3. **Write and Edit were refused on files the worker had not opened with Read (about 220k; about 30k would do).** P4 HK2 call 40 wrote `src/grammar/hooks/core.ts` (16.8k characters, a 75k call) over the stub the executor's setup commit made. P6 JN1 call 40 did the same to `src/grammar/joins/lists.ts` (25.3k characters, 68k). Both had to Read the stub and send the whole file again. Four Edits were refused after the worker had read the file only through `sed` or `cat`: P5 E6 (8k), P3 X1 (6k), P3 K1 (8k) and P8 E10 (13k), each followed by an extra Read. `proposal-worker.md` (line 41) and `phase-executor.md` (line 39) have both said this since 2026-12-02, and the rule was in both workers' system prompts, yet it failed in 6 of 33 workers. More wording is unlikely to fix it.

### Time

4. **`engine-diff` takes about 1.7 minutes on one core and ran about 30 times on the critical path (about 50 minutes; about 8 would do).** Every phase from P2 on holds `npm run engine-diff -- --diff` at 0 (the plan's **Engine harness** line), and each worker ran it in its worktree.
   - **Executors (24 minutes), all in the foreground.** Start-of-phase saves: P2 2.0 minutes, P3 1.9, P4 0.4 (waiting on a background save), P5 1.8, P6 1.7 (a start `--diff`), P8 1.8. P3 ran a second save at its end (1.8). From P3 on, each start save recorded the same tree the previous phase's end diff had just checked at 0, unless the merge onto main had changed it. End-of-phase diffs ran before `npm test`, which itself runs before the full verify (`proposals.md` commit steps 7 and 8): P2 1.9, P3 1.8, P4 1.8, P5 1.7, P6 1.8, P7 1.7, P8 1.9. Nothing ran beside them, although `engine-diff` does not take the heavy-build lock.
   - **The slowest worker of each wave (26 minutes).** F2 1.7, E5 1.6, HK4 1.8 and then HK4b 1.7, E6 3.3 (two runs) and then E6b 5.1 (three), JN1 2.3, JN5 1.7, E9 6.9 (four runs, each after an edit). E9 was P8's slowest worker by 7 minutes. Each worker then ran `verify -- --changed` after its diff, one after the other.

   `scripts/engine-diff.ts` runs every doc example and substitution through the parser, reader and solver in one process, on a 12-core machine. Split over worker threads, a run would take well under half a minute. With redundant saves dropped and the executor's diff run beside `npm test` and verify, the run would have spent about 8 minutes on it.

## Sketch

1. **Brief command.** Build sketch 1 of `tips-from_newcomer-rewrite-leftovers.md` (`scripts/brief.ts`). Two additions from this run: it warns when a unit has more than two items (finding 2), and it prints a *Read this stub first* line for each stub on the unit's **May edit** list (finding 3).

2. **Size units before launch, and brief continuations warm.** In `.claude/agents/phase-executor.md` and [proposals.md](../../../meta/procedures/proposals.md#running-with-subagents) step 1, a unit with more than two items, or with items that each need their own engine site, launches as parallel units in the same wave when their **May edit** lists do not overlap. When they overlap, the brief carries the probe output for every engine site its rows must match. The probe rule (line 41) widens from *a layer it may not edit* to *the engine code its rows must agree with*. A continuation brief includes the first worker's **left:** list together with the file ranges it read and the facts it found there. The worker report format gains a line for these, so the continuation can skip its first ramp.

3. **No stub the worker must Write over.** `npm run unit-worktree -- add <ID> --fresh FILE…` (in `scripts/unit-worktree.ts`) deletes the named stubs in that unit's worktree and leaves the deletion uncommitted. The worker's first Write then creates the file, and Write never refuses a new file. The other worktrees and the setup commit keep the stub. `phase-executor.md` line 39 becomes *pass each stub the unit fills to `--fresh`*.

4. **A faster `engine-diff`, run less often and off the critical path.**
   - `scripts/engine-diff.ts` shards its sentences over `worker_threads` with `--jobs N`. The default is all cores but four while a wave is active (`scripts/lib/wave-active.ts`), and all cores otherwise.
   - The saved record holds the HEAD it ran on and whether the tree was clean. `--save --reuse` copies nothing and exits at once when HEAD and the tracked tree match the record. `--diff --save` saves the new run after a 0 diff, so the next phase's start check is free.
   - `phase-executor.md` adds one rule: start a plan's per-phase harness diff (`engine-diff`, `sweep`) in the background before `npm test`, read it after verify, and run a start save in the background while the briefs are written.
   - Workers start their `engine-diff --diff` and `verify -- --changed` in one message. This goes in `proposal-worker.md`.
   - [grammar-tables.md](../../../meta/grammar-tables.md) adds `--jobs` and `--reuse` to its tools row.

## Open questions

1. **How to make `engine-diff` faster:** shard over threads, or let `--only` follow the change (`parse,sub` for a unit that touches only parser rows)? Scoping by kind trusts the worker to judge what its change reaches. Sharding gives the full net every time. **Recommendation:** shard first, then profile which kind dominates before adding any scoping. Confidence **medium**: nobody has profiled a run yet.
2. **Stubs:** delete them per worktree (`--fresh`), or keep them and put *Read FILE* in the Agent call's prompt rather than the brief file? The prompt is what a worker acts on first, but the rule already sits in the system prompt and still failed twice. **Recommendation:** `--fresh`. Confidence **medium**: check first that no step before the worker's Write needs the file to exist (a `tsc` in the worker's first check would fail until it is written, which is the worker's own job).
3. **Overlapping multi-item units:** split them and serialize the merges, or raise the cap for such units, since a continuation pays a ramp anyway? **Recommendation:** split when the **May edit** lists are disjoint. Otherwise keep one worker and include the probe output, and send the continuation's warm brief (sketch 2) only when it still runs out. Confidence **low**: this run had only four continuations.
