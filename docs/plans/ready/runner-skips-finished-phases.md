# The runner skips finished phases

**Status:** READY, 2026-12-07, planned by the run queue.
**Epic:** `optimization.md`, the story `runner-skips-finished-phases.md` (all of it)
**Related:** [queues.md § The loop](../../meta/procedures/queues.md#the-loop), [queues.md § A parked story](../../meta/procedures/queues.md#a-parked-story), [backlog.md § Story state files](../../meta/procedures/backlog.md#story-state-files)

## Plan

At the end of the phase, and if the user says to stop partway, the conductor [consolidates the plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story's body is the spec; its two user decisions (2026-12-07) are settled: both a list of the phases the story finished and a 0-unit skip, and this story edits the files `split-run-queue` made. After that split, the code the story names has moved:

- `runPhases` is in `scripts/lib/run-queue-phases.ts`, lines 22-85. Line 33 stops with `the plan has no phase ${story.phase} any more` when the state file's phase is gone from the plan; line 55 sets `story.rest = true` before the outcome is read; line 72 counts the phases left; line 81 is the bug, `const following = i < 0 ? next[0] : next[i + 1];`.
- `planPhases` is in `scripts/lib/run-queue-state.ts`, lines 187-193. The planner ran it on the plan at commit `838921536` (`git show 838921536:docs/plans/ready/grammar-tables-feelings-topic.md`): it gives `[{ name: "P1", units: 0, wave: 0 }, { name: "P3", units: 2, wave: 2 }]`, for the whole text and for its `### Phases` section alone (lines 73-78 of that file), because the folded bullet `**P1 Surveys** and **P2 The four row files.** Done …` reads as a phase P1 with no units. After P2 ran, `i < 0`, so `next[0]` relaunched P1.
- The state file's type is `StoryState` in `scripts/lib/backlog.ts`, lines 51-61 (`costs` on line 61); `runState` and `storyRun` in `run-queue-state.ts` carry any new field through as is.
- `carryDecision` is in `scripts/run-queue.ts`, lines 402-415, called on line 345 before `advance`. It writes the Status note with `settledStatusLine` (`scripts/lib/run-queue-blocked.ts`, lines 122-134, tested in `scripts/lib/run-queue-blocked.test.ts` lines 50-59) and commits `${id}.md: the user's decisions are recorded, phase ${phase} restarts [skip-cd]`.
- `scripts/lib/run-queue-state.test.ts` does not exist yet: `run-queue-state.ts` is tested in the `run-queue state` block of `scripts/run-queue.test.ts` (line 69). C1 creates the file, since the story's Definition of Done runs it.
- `scripts/run-queue.test.ts` is 1432 lines, under the 1500-line ceiling ([code-layout.md § Limits](../../meta/code-layout.md#limits)). Its fake world is `world()` (lines 248-340): its fake conductor drops a `DONE` phase's own `- **P<n>,` bullet and deletes the plan after the last phase, and its `w.afterPhase(count)` hook runs after each phase, so a test can rewrite the plan file there. The BLOCKED-and-resume test is at line 751.

Carried over from the `split-run-queue` retro: the planner did not apply the change on scratch, and a count it gives is *about N* unless it measured it.

### Phases

One phase, which the conductor carries out in its own checkout with no workers: the change is one rule in four short code slices whose line numbers are above, the helper it adds is used by the other three edits, and a worker's cold start would cost more than the slices.

- **P1, the fix.** No worker units: C1 (*conductor*) is the whole phase. Checks: as under [Checks](#checks). Commits: as under [Commits](#commits).

### Units

**C1 Skip finished phases** (*conductor*).
Agent *conductor*, `model: opus`, effort `high`. No procedure; the rule is [queues.md § The loop](../../meta/procedures/queues.md#the-loop) step 5 and [queues.md § A parked story](../../meta/procedures/queues.md#a-parked-story). It reads the slices named under [Plan](#plan), not the whole files.
(1) **The state.** In `StoryState` (`scripts/lib/backlog.ts`), beside `costs`, add `finished?: string[]` with a doc comment: the phases this story has finished, by the names the plan gives them, so a phase the conductor did not fold away is never run again. It holds a phase whose report said `DONE`, and a phase the plan no longer lists when the runner moves past it (item 3).
(2) **The rule.** In `scripts/lib/run-queue-state.ts`, after `planPhases`, add and export `nextPhase(phases, finished, after?)`: of `phases` (as `planPhases` returns them), the first with `units > 0` whose name is not in `finished`; when `after` is given and the list holds it, only the phases past it, else from the start. `undefined` when none is left. Doc comment cites the story: a folded `Done` bullet reads as a phase with 0 units, and a phase this story finished is never taken again.
(3) **The phase gone from the plan.** In `scripts/lib/run-queue-phases.ts`, add one exported function (for example `skipGonePhase(tr, story, phases)`) that, when `story.phase` is not in `phases`, adds it to `story.finished` (once), sets `story.phase` to `nextPhase(phases, story.finished)`'s name and `story.rest = false`, saves the state, logs `run-queue: <id> phase <old> is no longer in the plan; next is <new>, as a fresh phase`, and returns the new phase; when `nextPhase` finds none it stops with a clear line, `the plan has no phase <old> any more, and none with units that <id> has not finished (finished: <list>)`. `runPhases` calls it in place of line 33's stop. Every name in the log and stop lines comes from the plan or the state file.
(4) **After a phase.** In `runPhases`, when the outcome is `DONE`, add `phase.name` to `story.finished` (once) before the phases left are counted. Line 81 becomes `nextPhase(next, story.finished, phase.name)`, and line 72's `left` counts the phases of `next` with `units > 0` not in `story.finished` (with a `PARTIAL` phase still counted, as now). The stop on no next phase keeps its sense: the last phase was run, but the plan was not consolidated away.
(5) **The Status note on `--resume`.** In `carryDecision` (`scripts/run-queue.ts`), after the rebase, read the plan's phases and call item 3's function, so a parked phase the conductor folded away (`shared-interpretation`'s P1, the story's second trigger) resumes at the next phase, fresh. `settledStatusLine` (`scripts/lib/run-queue-blocked.ts`) takes whether the phase is a rest: a rest keeps today's clause word for word; a fresh phase says `…, and phase <new> starts, since the plan no longer lists <old>`. The commit message says `phase <new> starts` for a fresh phase and keeps `restarts` for a rest. Update the function's doc comment and the comment above `carryDecision`.
(6) **Tests.**
    - New `scripts/lib/run-queue-state.test.ts`, its tests inside one `describe` ([code-layout.md § Test hooks](../../meta/code-layout.md#test-hooks)): a const holding the `### Phases` section at commit `838921536` (lines 73-78 of that plan, as [Plan](#plan) says how to show it; trim the long P3 bullet to its first sentence and its `Units: E1, E2.`, and check `planPhases` still gives P1 with 0 units and P3 with 2). Then `nextPhase` on it gives P3 with `finished` `["P1", "P2"]` (the first trigger), P3 with `["P2"]` (the 0-unit skip alone), and `undefined` with `["P1", "P2", "P3"]`; and with `after: "P1"` on a plain three-phase plan it gives P2.
    - `scripts/run-queue.test.ts`, in the `run-queue loop` block: a story with `planPhases: 3`, whose `w.afterPhase(2)` writes the same P2 plan text (a `**Status:**` line, the P1 *Done* bullet, a P3 bullet in the `- **P3,` shape the fake conductor drops) over the plan file. `w.phases` is `["alpha:P1", "alpha:P2", "alpha:P3"]` and the story merges: no second P1. Then the second trigger, beside the test at line 751: P1 `BLOCKED`, with `w.afterPhase(1)` dropping P1's bullet from the plan; settle the decision and `--resume`: `w.phases` goes on with `alpha:P2` (no `:rest`), the Status note says `phase P2 starts, since the plan no longer lists P1`, and the commit message says `phase P2 starts`. Keep both tests short: the file stays under 1500 lines.
    - `scripts/lib/run-queue-blocked.test.ts` (lines 50-59): one case for the fresh clause.
(7) **The pages.** One sentence each, in step with the code ([queues.md § Keeping in step](../../meta/procedures/queues.md#keeping-in-step)): `docs/meta/procedures/queues.md` line 77 (`DONE` goes on to the next phase with units that the story has not finished, so a phase the conductor did not fold away is not run again) and line 160 (when the plan no longer lists the parked phase, the runner notes and starts the next unfinished phase fresh, with no `--rest`); `docs/meta/procedures/backlog.md` line 57, the state file's list, adds the phases the story finished.
**May edit:** `scripts/lib/backlog.ts` (the `StoryState` type only), `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-state.test.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-blocked.ts`, `scripts/lib/run-queue-blocked.test.ts`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`

### Rule digest

> The fix is the story's rule and no more: when the phase just run, or the parked phase, is missing from the plan's phase list, the runner takes the first phase with `units > 0` that this story has not finished, as a fresh phase, not a rest; a phase still listed runs as today, and a `PARTIAL` phase still reruns with `--rest`. The state file gains one field, `finished`, beside `costs`; no other field changes meaning. No phase report, plan or state file under `docs/plans/` or `docs/backlog/` is edited by hand. Edits to the runner's code take effect in a running queue only after a reload ([queues.md § Starting, stopping, resuming](../../meta/procedures/queues.md#starting-stopping-resuming)), so nothing here assumes the running runner has the change.
>
> **Reserved:** `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/` (the story file is the runner's), every other export of `scripts/lib/backlog.ts`.

### Checks

- At the phase's start: `npm run verify -- --baseline --reuse`, in the background.
- After C1: `npm test -- scripts/run-queue.test.ts` and `npm test -- scripts/lib/run-queue-state.test.ts` (the story's Definition of Done), then `npm test -- scripts/lib/run-queue-blocked.test.ts`, then `npm run verify -- --changed`: no new errors (also the Definition of Done).
- The final check: one full `npm run verify` against the phase's baseline, which runs the build and the tests: PASS, 0 new.

### Commits

Two commits, each `[skip-cd]` with the run's trailer:

1. `run-queue: skip phases this story finished, and folded 0-unit bullets` (items 1 to 6)
2. `queues.md, backlog.md: the runner skips finished phases` (item 7)

Then the plan's consolidation and landing commit, as for any plan.
