# Split `scripts/run-queue.ts`

**Status:** READY, 2026-12-07, planned by the run queue.
**Story:** `split-run-queue.md`
**Related:** [code-layout.md § Splitting a file](../../meta/code-layout.md#splitting-a-file), [`scripts/run-queue.ts`](../../../scripts/run-queue.ts), [queues.md § Keeping in step](../../meta/procedures/queues.md#keeping-in-step)

## Plan

At the end of the phase, and if the user says to stop partway, the conductor [consolidates the plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is `split-run-queue.md#change`, with its **Definition of Done** under `split-run-queue.md#files`. `blockers-on-main` has landed: `scripts/run-queue.ts` is 1384 lines, its `QueueRun` class runs from line 217 to 1152, and the command line from line 1154 to 1384.

The planner tried the three moves below on a scratch copy (after dropping `private` as C1 item 1 says) and restored the tree. Each `move-decl` run exited 0 and printed only the three rename lines named in item 2; `tsc` was clean; `scripts/run-queue.ts` came to **774** lines, `scripts/lib/run-queue-planning.ts` to 282, `scripts/lib/run-queue-phases.ts` to 272 and `scripts/lib/run-queue-args.ts` to 66. The only importer edit was one import line in `scripts/run-queue.test.ts` (`parseArgs` now from `./lib/run-queue-args.ts`). `scripts/lib/backlog-refine.ts` imports `opportunitySummary` through the existing `export { opportunitySummary, statusLines };` line, which stays.

### Phases

One phase, which the conductor carries out in its own checkout with no workers: every step is a tool run on one file, in an order (each move edits `scripts/run-queue.ts`, so no two of them can run in parallel units), and its output is a few lines.

- **P1, the split.** No worker units: C1 (*conductor*) is the whole phase. Checks: as under [Checks](#checks). Commits: as under [Commits](#commits).

### Units

**C1 Split `scripts/run-queue.ts`** (*conductor*).
Agent *conductor*, `model: opus`, effort `high`. No procedure; the rule is [code-layout.md § Splitting a file](../../meta/code-layout.md#splitting-a-file), steps 1 to 6 and *Methods to functions*. It reads no source slice: only the tools' output, and the first lines of each new file to add its doc comment.
(1) Drop the `private` modifier from every `QueueRun` member: `move-decl --method` refuses a class with private members (*Refusals* in [code-layout.md § Methods to functions](../../meta/code-layout.md#methods-to-functions)). All 59 sit at two-space indentation inside the class (lines 217 to 1152), and no other line of the file says `private`, so `sed -i 's/^  private /  /' scripts/run-queue.ts`, then `grep -c private scripts/run-queue.ts` prints 0. Commit it alone (commit 1); its hash is `<rev>` below. Behavior is unchanged: `private` is a compile-time check.
(2) Move the planning steps: `npm run -s move-decl -- scripts/run-queue.ts planText,PlannerResult --method QueueRun.planner,QueueRun.capIssues,QueueRun.session,QueueRun.planned,QueueRun.plan,QueueRun.refiningOnMain,QueueRun.decisionOnMain,QueueRun.checkReady,QueueRun.planRefill,QueueRun.checked,QueueRun.planCheck,QueueRun.accept,QueueRun.checkPlanBudget,QueueRun.earlierCosts scripts/lib/run-queue-planning.ts`. It prints three rename lines and nothing else: `session`, `planned` and `checked` become `queueRunSession`, `queueRunPlanned` and `queueRunChecked`, because those names are taken where they move. Any other line is a stop. Commit (commit 2).
(3) Move the phase loop and the end of a story (merge, rebases, audit, retro, optimize): `npm run -s move-decl -- scripts/run-queue.ts MergerResult --method QueueRun.runPhases,QueueRun.countMerge,QueueRun.plansLimitNote,QueueRun.merge,QueueRun.mainMoved,QueueRun.rebaseOntoMain,QueueRun.rebaseBeforePhase,QueueRun.stepDone,QueueRun.audit,QueueRun.retro,QueueRun.optimize scripts/lib/run-queue-phases.ts`. It prints nothing. Commit (commit 3).
(4) Move the argument parsing out of the command line: `npm run -s move-decl -- scripts/run-queue.ts STAMP_PARTS,logStamp,QueueArgs,parseArgs scripts/lib/run-queue-args.ts`. It prints nothing, and repoints the `parseArgs` import of `scripts/run-queue.test.ts`. `main`, `launchCeiling`, the two `QUEUE_*_ENV` consts, the `export { opportunitySummary, statusLines };` line and the `// ── Command line ──` banner stay in `scripts/run-queue.ts`, which keeps its path as the entry point. Commit (commit 4).
(5) Give each new file a leading doc comment of one or two lines, in the style of `scripts/lib/run-queue-standing.ts` (what it holds; that `scripts/run-queue.ts` calls it, with `QueueRun` passed as `tr`), and add the three files to the sentence of `docs/meta/procedures/queues.md` (line 172) that says where the runner's code lives: the planning steps and the plan checks in `scripts/lib/run-queue-planning.ts`; the phase loop, the merge, the rebases, the audit, the retro and the optimize step in `scripts/lib/run-queue-phases.ts`; the command line's arguments in `scripts/lib/run-queue-args.ts`. Commit (commit 5).
(6) Check the move: `npm run -s deps -- --check-move <rev>:scripts/run-queue.ts scripts/run-queue.ts scripts/lib/run-queue-planning.ts scripts/lib/run-queue-phases.ts scripts/lib/run-queue-args.ts > tmp/scratch/split-run-queue-check.txt` (about 500 lines; never read it whole). It prints only the lines the methods-to-functions change makes, as [Open decisions](#open-decisions) 2 says: then `grep -v -E '\btr\b|\bthis\b' tmp/scratch/split-run-queue-check.txt` leaves exactly 25 lines, each a `- <rev>:scripts/run-queue.ts:N` line holding the old signature of one of the 25 moved methods (14 in item 2, 11 in item 3). Any other line is a stop. Then `wc -l scripts/run-queue.ts scripts/lib/run-queue-planning.ts scripts/lib/run-queue-phases.ts scripts/lib/run-queue-args.ts`: each under 800.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts` (its import lines only, by the tool), `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-args.ts`, `docs/meta/procedures/queues.md` (the one sentence of item 5)

### Rule digest

> A pure move ([code-layout.md § Splitting a file](../../meta/code-layout.md#splitting-a-file)): bodies move only by `npm run move-decl`, never by hand, and no moved line is edited; the only hand edits are C1 item 1's modifier drop, the new files' doc comments and the one sentence of `queues.md`. Never re-export a moved name from `scripts/run-queue.ts`. A move that `move-decl` refuses, or one that prints a line the item does not name, is a stop: record it in the phase report as `BLOCKED` with the tool's output, rather than falling back to a hand copy. Behavior is unchanged, so no test is edited beyond the import line the tool writes.
>
> **Reserved:** `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `scripts/lib/backlog-refine.ts` (its `opportunitySummary` import stays as it is).

### Checks

- At the phase's start: `npm run verify -- --baseline --reuse`, in the background.
- After commit 5: `npm test -- scripts/run-queue.test.ts`, then each of `scripts/lib/run-queue-blocked.test.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-standing.test.ts` and `scripts/lib/run-queue-status.test.ts`, then `npm run verify -- --changed`: no new errors.
- C1 item 6's `--check-move` and `wc -l` results, which are the story's Definition of Done (`split-run-queue.md#files`) as [Open decisions](#open-decisions) 2 reads it.
- The final check: one full `npm run verify` against the phase's baseline, which runs the build and the tests: PASS, 0 new.

### Commits

Five commits, each `[skip-cd]` with the run's trailer, so each tool rewrite stands alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)):

1. `run-queue.ts: drop private from QueueRun members, for move-decl --method`
2. `run-queue.ts: move the planning steps to lib/run-queue-planning.ts`
3. `run-queue.ts: move the phase loop and the merge steps to lib/run-queue-phases.ts`
4. `run-queue.ts: move the argument parsing to lib/run-queue-args.ts`
5. `run-queue split: doc comments on the new files; queues.md names them`

Then the plan's consolidation and landing commit, as for any plan.

## Open decisions

1. **Dropping `private` before the move** (autonomous, planner). `move-decl --method` refuses any class with private members, and the moved functions must reach the members the methods used (`settings`, `limits`, `deps`, `stop`, `checkStop`, `begin`, `spend`, `save` and the rest). **Recommendation:** drop the modifier from all 59 members in a commit of its own and use that commit as the `--check-move` revision, so the check compares the move alone. Keeping `private` on the members no moved body reaches would mean a hand-picked list for no runtime gain.
2. **What `--check-move` prints** (autonomous, planner). The story's Definition of Done says `--check-move` prints nothing, but a methods-to-functions move changes each moved method's signature, every `this` in its body to `tr`, and each call site, and `--check-move` ignores only indentation, so it prints those lines (about 500 in the trial). `move-decl`'s own comparison, which knows the change, printed nothing but the rename lines. **Recommendation:** read the Definition of Done as C1 item 6 states it: after the `this`/`tr` lines are filtered out, only the 25 old method signatures remain.
