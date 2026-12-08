---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "runner-story-stage"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Fix seven small faults in the runner's loop and merge: a resume's rebase that stops loses the park, `--status` loads the backlog twice, `pick` logs busy stories as passed over, a crashed epic deletion is never staged, a leftover plan's *landed* clause depends on its entries, the stories-limit note misnames a stop, and the test world's plan-check count stays 0.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`blockers-on-main.md` P2): "when the rebase in `carryDecision` (`scripts/run-queue.ts`) stops for the user on `--resume`, the next `--resume` sees an ordinary stop, not a parked phase, so it skips the rebase and the Status note and reruns the phase with `--rest` without the user's decision on the run branch; the stop should keep the story parked until the rebase lands."
- 2026-12-07 (`runner-ui.md` P2): "`--status` in `scripts/run-queue.ts` loads the backlog twice, once for `statusLines` and once inside `runnerStatus`; pass the loaded backlog in."
- 2026-12-07 (`runner-parallel-slots.md` P3): "while a slot is busy, `pick` in `scripts/run-queue.ts` logs the busy story itself as passed over (`story one (p1): passed over` / `blocked under way in the other slot`), which is noise in the runner log; leave busy ids out of the passed-over lines it logs."
- 2026-12-08 (`runner-hardening.md` P2): "`closeEpic` (`scripts/lib/run-queue-phases.ts`) removes a finished epic's file before the done commit; a crash between the `rmSync` and that commit leaves the deletion uncommitted, and a resumed merge finds no file (`finishedEpic` answers null), so nothing stages it. Staging the deletion when the epic file is gone but still tracked would close it."
- 2026-12-08 (`last-phase-plan-cleanup.md` P1): "when the runner removes a plan its last phase left behind (`landLeftoverPlan`, `scripts/lib/run-queue-phases.ts`), it adds *plan `x.md` landed <date>* to the epic's Status line only when the plan holds *Decided by agent* entries, while `conducting.md` *Consolidate* says a landing always adds it; add the clause in every case, or say in `queues.md` *The loop* step 5 that the runner adds it only with entries."
- 2026-12-08 (`runner-one-stop.md` P2): "`storiesLimitNote` in `scripts/lib/run-queue-phases.ts` reads a signal's `stories` `0` like a file's, so its `left:` note can say the stories limit ends the run after the current story when a signal stopped it; word the note for a stop on request."
- 2026-12-08 (`runner-one-stop.md` P3): "in `scripts/lib/run-queue-world.ts`, `planCheck` counts `w.checks` only through `w.checkHook?.(w.checks++)`, so with no `checkHook` set the count stays 0 and its comment *How often the plan check ran* is wrong; count it outside the optional call."

**State at the refill (2026-12-08):** all seven stand. `carryDecision` (`scripts/run-queue.ts` line 903) calls `rebaseOntoMain` (`scripts/lib/run-queue-phases.ts` from line 527), whose every failure is a plain `tr.stop`, so the park is lost; `pickNext` (line 848) takes a story back on `--resume` only when `stopOf(r.life)?.parked` and `settled(r)` hold (line 870). `--status` (line 1338) calls `statusLines(loadBacklog(REPO_ROOT))`, and `runnerStatus` (`scripts/lib/runner-status.ts` line 98) loads it again at line 101. `pickNext`'s `held` gives busy stories *under way in another slot* (line 868) and `passedOverLines` (line 246) logs them (line 876). `closeEpic` (`run-queue-phases.ts` line 407) `rmSync`s the file (line 417) for the done commit made after it (called at line 394); `finishedEpic` (`scripts/lib/backlog.ts` line 430) and `epicFile` answer null once the file is gone. `landLeftoverPlan` (line 248) calls `withLandedPlan` (line 280) only when `decidedByAgent` finds entries (line 256), while `queues.md` *The loop* step 5 already words it that way and `conducting.md#consolidate` says a landing always adds the clause. `storiesLimitNote` (line 318) reads `refreshLimits`, which answers `stories: 0` for a signal (`scripts/run-queue.ts` line 529), and words a `0` as the limit. `planCheck` in `scripts/lib/run-queue-world.ts` (line 198) counts only inside `w.checkHook?.(w.checks++)`.

**The change.**

1. **The park survives a resume's rebase.** Give `rebaseOntoMain` a way to record its stop as a park (a `parked` option its stops pass on, or a `park` beside `tr.stop` on `QueueRun`), and have `carryDecision` use it, with the reason it gives now. The story then stays parked, so the next `--resume` takes it back through `pickNext`'s settled-park branch and `carryDecision` rebases again before the Status note and the `--rest` rerun. Add a case to `scripts/run-queue.test.ts`: a parked story whose resume rebase stops is parked after it, and a second `--resume` with the rebase passing runs the rebase, the note and the phase with `--rest`.
2. **One backlog load.** Give `runnerStatus` an optional `backlog` argument (loaded when absent), and in `--status` load it once and pass it to both.
3. **No busy story in the passed-over lines.** In `pickNext`, drop from what `passedOverLines` logs each passed-over story whose id is in `inSlot`, and an epic whose only passed-over stories are such; `noneReady`'s explanation is unchanged. Add a `scripts/run-queue-parallel.test.ts` case: with one slot busy, the log holds no `passed over` line naming the busy story.
4. **Stage a deletion a crash left.** In `closeEpic`, when `epicFile` finds no file for `story.epic` but `git ls-files --error-unmatch` finds the epic tracked in the checkout, return its path in `files` (so the done commit stages the deletion) and a line saying the deletion was carried over from a stopped merge. Add a case: the epic file removed with no commit, then the merge resumed, ends with the deletion in the done commit.
5. **The *landed* clause in every case.** Take the first option, since `conducting.md#consolidate` is the rule the conductor follows and the runner stands in for it: `landLeftoverPlan` adds *plan `x.md` landed <date>* to the epic's Status line whenever the story has an epic, with the entries beside it only when there are any (`withLandedPlan` takes the entries as optional). With no entries, a lone story, or an epic with no Status line, is no stop: the plan is removed and the log says no clause was written. Reword `queues.md` *The loop* step 5's sentence on it to say the clause is always added and the entries move with it.
6. **The note names a stop.** In `storiesLimitNote`, when `stories` is `0` (a signal, or a `--stop`, which writes `0`), word the note `; a stop on request ends this run after <id>`; the limit wording stays for a count of 1 or more.
7. **Count every plan check.** In `run-queue-world.ts`, `planCheck: () => { const count = w.checks++; return { issues: [], notes: [], ...w.checkHook?.(count) }; }`, so `checks` counts with no hook too; check that no test relied on it staying 0.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `docs/meta/procedures/queues.md` (*The loop* step 5).

**Definition of Done:** `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/runner-status.test.ts` passes with the new cases (a resume's rebase stop leaves the story parked, no busy story in the passed-over lines, a carried-over epic deletion staged, a leftover plan with no entries gets its *landed* clause, a signal's note says *a stop on request*); `npm run -s lint:forward-links` passes; `npm run verify -- --changed` passes.
