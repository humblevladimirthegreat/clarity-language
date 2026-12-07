---
{
  "status": "running",
  "epic": null,
  "priority": 0.6,
  "after": [
    "runner-reload-after-story"
  ],
  "related": [
    "split-run-queue",
    "runner-skips-finished-phases"
  ],
  "size": 3,
  "defer_until": null
}
---
**Design authority:** none (runner tooling only; no grammar or output change)

Let the queue runner run up to two stories at once, under a new setting, while keeping merge conflicts between them rare. The change is in the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/lib/runner-lock.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/`), on the always-review list, so the user sets this story's priority by hand. It waits on `runner-reload-after-story`, which waits on `runner-skips-finished-phases` and `split-run-queue`; all of them edit the runner, so plan this one on the code they leave.

## Today

The runner is one loop: it asks `next` for a story, plans it, runs its phases in a run worktree, merges it into `main`, then asks again (`docs/meta/procedures/queues.md#the-loop`). The lock (`RunnerLock` in `scripts/lib/runner-lock.ts`) holds one `story`. Every git write in the main checkout (story and state-file commits, the epic move when a story parks, the merge) comes from that one loop, so they never race. `queues.md#when-to-use-one` assumes one story at a time: each plan is written from the code the story before it left.

## The change

### 1. One process, slots

A new standing key in the settings file, `parallel`: how many stories may be under way at once, `1` (the default; `null` or a missing key reads as `1`) or `2`. Any other value is a bad value, which the parser refuses with its usual message. `--parallel N` sets it, as `--phase-price` does, and the runner UI gets a control for it that writes through the same parser. The runner reads it at each point it would start a new story, so lowering it to `1` mid-run starts no new second story, and the stories under way finish.

The slots are inside one runner process, never two runners: every git write in the main checkout goes through one in-process mutex (story commits, state-file commits, epic moves, the `plans` count, the merge). The lock's `story` becomes a list of the stories under way, one per slot; `--status` and the runner UI's status panel show each slot's story, step and phase. Each slot logs with its story id as prefix, so the shared runner log stays readable.

### 2. Who may take the second slot

When a slot is free and another is busy, the runner asks `next` for a story that passes these checks against every story under way, and passes over one that does not, logging which check held it, as `next --explain` does:

- not in the same epic (an epic's stories build on each other's code);
- no `after` path between them, either way, counting stories reached through others;
- not a refill of a standing epic: a refill and its auditor write backlog files and run only when no other story is under way, and no second story starts while one runs.

A carryover story counts as its parent's epic for the first check; a lone story's carryover is held behind its parent by `after` already.

### 3. The footprint check

The second slot's plan is planned and checked as any plan. Once it passes the plan check, the runner compares its **footprint** with the plan under way in the other slot. A plan's footprint is the union of its units' **May edit** entries (`parsePlan` in `scripts/lib/brief-plan.ts`; the matching is `covers` in `scripts/lib/plan-check.ts`, which this story exports). Two footprints **overlap** when an entry of one covers an entry of the other, a shared folder included (unlike the plan check's within-wave rule), or when both plans touch any path on the **hub list**: paths a tool rewrites across the repo, so two runs touching them conflict even when the plans name different files (see **Open decisions** for the list). The hub list lives in one constant in a new `scripts/lib/run-queue-slots.ts`, beside the slot logic.

- No overlap: the second slot runs its plan.
- Overlap: the plan stays `planned` with its state file's `held` naming the other story and the paths that overlap, and the slot waits for the other story to merge, then rebases the plan's worktree and starts it. `--status` and the UI show the hold.

The planner of a second-slot story gets the plan under way in the other slot and its footprint in its prompt (`scripts/lib/run-queue-prompts.ts`), with the instruction to keep its plan off those paths where the story allows it, and to report `"overlaps": true` with the paths when the story cannot be done without them. On `overlaps`, the runner holds the plan as above without running the comparison.

### 4. The drift check

May edit lines are a forecast. After each phase of either slot, the runner compares the files each run branch has changed since `main` (`git diff --name-only main...run/<id>`), with the hub list applied as in the footprint check. On a new overlap, the slot whose story started later pauses at its next phase boundary, records `held` as above, and waits for the other story to merge; then it rebases (the rebase between phases, with the run merger on a conflict) and goes on. The log names both stories and the paths.

### 5. One merge at a time

Merges take the mutex: a slot whose last phase is done waits while the other merges. After a merge, the other slot's next phase starts with the existing rebase between phases. The retro and the optimize run per story as now, but an optimize does not start while the other slot's optimize runs (see **Open decisions** for whether it should run in the second slot at all).

### 6. The window

- The plan budget check of a second-slot story adds the other slot's remaining forecast phases (its plan's phases not yet done × the phase price) to the current use before comparing with the ceiling.
- The phase budget check adds the forecast of a phase running in the other slot.
- Window readings now overlap: a step's `spent` covers the other slot's work too. Record in the story's state file, beside each `spent` entry taken while both slots were busy, `shared: true`, and have the post-retro total in the log say how much of it was shared. `npm run token-report -- --session <ids>` stays the per-story cost.

### 7. The unit cap

The unit cap (`docs/meta/procedures/planning.md#the-unit-cap`) is how many units of one phase's wave run at once: `MAX_WORKERS` from the environment or the main checkout's `.env`, 4 when unset (`unitCap` in `scripts/lib/unit-cap.ts`, printed by `npm run -s unit-cap`). Today the planner sizes each wave to it, the plan check refuses a wave over it, and the runner stops on a phase planned where the cap was higher (`queues.md#stops`).

With two slots, **each slot gets the whole cap**, the same as a lone story: a phase in one slot may run up to `MAX_WORKERS` units while a phase in the other slot also runs up to `MAX_WORKERS`. Nothing about the cap changes per plan: the planner sizes waves to the full cap whichever slot the story lands in, the plan check and the over-cap stop read the same number, and neither slot waits on the other's units. A plan written for one slot runs unchanged in the other, and a story held for an overlap runs at its planned width when it starts.

What this means for the machine: up to twice `MAX_WORKERS` workers at once, and two phase-end full verifies that do not wait on each other, since each slot's run worktree is its own checkout. The cap is set by memory (one full verify peaks at about 4.8 GB, a scoped check at about 1 GB a unit), so two slots can need about twice a lone run's peak. The runner does not lower the cap on its own. Instead, at launch and whenever `parallel` changes to `2`, it logs the cap and the worst case, for example `run-queue: parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)`, and `--status` and the UI show the same line. Lowering `MAX_WORKERS` in `.env` is the user's lever when the machine is short of memory.

### 8. Stops and parks

A stop in one slot (the window, a failed phase, a merge that needs a choice) stops the whole runner as today, after the other slot's running step finishes, and records the stop on the story that stopped; the other story's state file holds it at its next phase, so `--resume` takes up both. A park in one slot leaves the other running, and the freed slot asks `next` again. A graceful stop with `after-plan` lowers `plans` to the number of stories under way, not to `1`.

## Open decisions

1. **The hub list.** Recommended: `src/**/*.generated.ts`, `docs/grammar/cheat-sheets/` (generated blocks), `data/lexicon-*.csv`, `docs/meta/optimization-ledger.md`, `package.json`, `package-lock.json`, and all of `docs/grammar/` as one hub, since the read-by blocks and retie rewrite pages across it. Treating `docs/grammar/` as one hub keeps two grammar stories from ever running together; the alternative lists only the generated paths and lets two grammar stories with disjoint pages run together, accepting conflicts in read-by blocks that the run merger settles as tool-written.
   **User decision (2026-12-07):** the recommended list, with all of `docs/grammar/` as one hub.
2. **The optimize in the second slot.** Recommended: run the retro in both slots, but the optimize only in the story that merges when no other story is under way (otherwise the retro's idea waits for the next optimize). The alternative is to run it in each slot, one at a time.
   **User decision (2026-12-07):** the retro in both slots; the optimize only for a story that merges when no other story is under way.
3. **Holding vs. picking another.** When the second slot's plan overlaps, recommended: hold it and wait, as above. The alternative is to keep the plan, try the next eligible story with the second slot, and run the held one later. That keeps both slots busy but plans stories that may go stale.
   **User decision (2026-12-07):** hold the overlapping plan and wait for the other story to merge.
4. **The unit cap with two slots.** One cap shared across both slots (a phase waits while the other slot's units plus its own would pass it), half the cap per slot, or the whole cap per slot.
   **User decision (2026-12-07):** the whole cap per slot: both stories may use the same `MAX_WORKERS`, as section 7 says.

## Docs

`docs/meta/procedures/queues.md`: the launch command and flag list (`--parallel N`), the settings file (the `parallel` key and its default), the loop (a new paragraph on slots, the eligibility checks, the footprint and drift checks, the merge mutex), the window (the in-flight forecasts and `shared`), stops (one slot's stop stops both, `after-plan`), the runner UI (the control and the per-slot status), and *When to use one* (two stories at once only when they share no code). `docs/meta/procedures/backlog.md#story-state-files`: `held` and `shared`. `docs/meta/procedures/planning.md#the-unit-cap`: a line that with `parallel` `2` each slot gets the whole cap, so the machine may run twice it. The header comment of `scripts/run-queue.ts`.

## Files

`scripts/run-queue.ts` (or the files `split-run-queue` moves the loop into), a new `scripts/lib/run-queue-slots.ts` (eligibility, footprints, the hub list, the drift check) and its test, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/plan-check.ts` (export `covers`), `scripts/runner-ui.ts`, `scripts/runner-ui/`, `.claude/agents/planner.md` (the `overlaps` report), and the matching tests; `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`.

## Tests

With the existing fake deps in `scripts/run-queue.test.ts`: with `parallel` `2`, two eligible stories with disjoint footprints run at once and merge one at a time; a second story of the same epic, one linked by `after`, and a refill are each passed over; an overlapping footprint holds the second plan until the first merges, then it rebases and runs; a drift overlap after a phase pauses the later story; lowering `parallel` to `1` mid-run starts no new story; a stop in one slot stops the runner with both state files resumable; with `MAX_WORKERS` 4, two phases of 4 units each start together and neither waits on the other, and the launch log carries the `up to 8 workers` line. In `scripts/lib/run-queue-slots.test.ts`: the overlap rule (file vs. folder vs. glob, hub paths). In `scripts/lib/run-queue-settings.test.ts`: `parallel` parses `1`, `2`, `null` and refuses `3` and `"2"`. The runner UI test covers the new control.

**Definition of Done:** `npm test -- scripts/run-queue.test.ts`, `npm test -- scripts/lib/run-queue-slots.test.ts`, `npm test -- scripts/lib/run-queue-settings.test.ts` and `npm test -- scripts/runner-ui.test.ts` pass; `npm run verify -- --changed` passes with no new errors.
