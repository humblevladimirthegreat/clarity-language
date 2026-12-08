# No reload on a code change at parallel above 1

**Status:** READY, 2026-12-07; planned in a session, for a full run.
**Story:** `runner-no-auto-reload-parallel.md` (all of it).
**Related:** `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui/page.ts`, [queues.md](../../meta/procedures/queues.md), [backlog.md](../../meta/procedures/backlog.md).
**Depends on:** none.

## Implementation plan

Two phases. The first changes the merge-time check and records the stale-code note in the lock, and, beside it, puts the `reload` mark on the backlog view and its badge on backlog rows. The second shows the note (`--status`, the UI's status column) and the badge on slot cards, both of which read what the first phase wrote, and writes the docs once the wording in the code is final. Each phase leaves the tree green. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`12435081c`), 2026-12-07. A unit finds each function by name with `npm run -s outline -- FILE` and uses the line numbers only as a guide.

- **The reload check.** `reloadCheck` is `scripts/lib/run-queue-phases.ts` 326-339, called from `merge` at 301: it reads the merge commit's diff, calls `reloadReason(story.spec.reload === true, files, tr.runnerFiles)` and sets `tr.reloadAfter` and `tr.reloadSlots`. `reloadReason` is `scripts/lib/run-queue-reload.ts` 38-47, with `NAMED_FILES` (5) at 33. The runner's `parallel` at the merge is `tr.settings.parallel` (`get settings()`, `scripts/run-queue.ts` 421). `reloadAfter` and `reloadSlots` are declared at `run-queue.ts` 247-249 and read at 514-536 (`fill`) and 959 (`reloadSlots`); `heldReason` is `scripts/lib/run-queue-slots.ts` 277.
- **The lock.** `RunnerLock` is `scripts/lib/runner-lock.ts` 15 (text lines `started`, `merged`, `story`, `step`), `readLock` 142-159, `lockText` 161-169, `writeLock` 171-176, `HeldLock` 178-189, `takeLock` 191-220 (a reload's child keeps only `started` and `merged`, so any new key is cleared by a reload). The runner's lock hooks reach `QueueRun` as `Deps` members `merged`, `stories`, `step` (`run-queue.ts` 155-160), through `QueueDepsOptions` (`scripts/lib/run-queue-deps.ts` 16-26) and the `queueDeps(...)` call in `main()` (`run-queue.ts` 1157); the fake world's hooks are `scripts/lib/run-queue-world.ts` 218-220. The only lock tests today sit in `scripts/run-queue.test.ts` (1396 lines, near the 1500-line ceiling, [limits](../../meta/code-layout.md#limits)).
- **Status.** `RunnerSlot` is `scripts/lib/runner-status.ts` 29-39, `RunnerStatus` 52-67, `runnerStatus` 82-129 (reads the lock only while running), `runnerLine` 148-152, `lockLine` 159-166. Tests: `scripts/lib/runner-status.test.ts` (writes a lock at 50 and 102).
- **Backlog view.** `BacklogStoryView` is `scripts/lib/run-queue-status.ts` 76-103, filled by `storyView` 127-148 (`cloudSafe: story.cloud === true` at 143). Tests: `scripts/lib/run-queue-status.test.ts`.
- **The page.** `scripts/runner-ui/page.ts` mirrors the shapes at 33-91 (`RunnerSlot` 33, `RunnerStatus` 45, `BacklogStoryView` 62); `renderStatus` 215-232 builds the status rows (`["load", loadEntry(...)]` at 224); `storyCard` 332-345 builds a slot card's head with `badge(step, tone)`; `badge` 484; `renderBacklog` 503-598 builds each story row from 556. The page is bundled by esbuild and type-checked by `tsc -p scripts/runner-ui`; no test touches its DOM code. The DOM-free helpers it uses live in `scripts/runner-ui/cloud-view.ts` and are tested in the `runner-ui page` block of `scripts/runner-ui.test.ts` (387 on); new helpers follow that pattern.
- **Tests that change meaning.** `scripts/run-queue-parallel.test.ts` 285-299 (*logs once why a free slot starts no story while a merge's reload waits*) drives the reload by a code change at parallel 2, which no longer reloads; it moves to the story flag. `scripts/run-queue.test.ts` 601-616 (*a merge that changes the runner's code reloads*) runs at parallel 1 and must pass unchanged.

### Phases

- **P1 The check and the backlog mark.** Units: R1, M1. R1 owns the reload module, the merge check, the lock and its hooks, `run-queue.ts` and the fake world; M1 owns the backlog view, a new DOM-free helper module and its use on backlog rows. Their **May edit** lines share no file, and neither needs the other's output. Cut: P2 reads the lock key R1 adds and the helper M1 adds.
- **P2 The note, the slot badge and the docs.** Units: S2, D2. S2 owns the status module and the page; D2 owns the two procedure pages and the doc comments in `run-queue.ts`, `run-queue-phases.ts` and `run-queue-reload.ts`. No file is shared: S2 touches no runner code but `runner-status.ts`, and D2 only comments.

### Units

**R1 The merge-time check, the skip line and the stale-code note in the lock.**
Agent `worker`, `model: opus`, effort `high`. No procedure. Design: `runner-no-auto-reload-parallel.md#the-change` (points 1 to 3, the lock half of 3), `runner-no-auto-reload-parallel.md#definition-of-done`.
(1) In `scripts/lib/run-queue-reload.ts`, add `reloadDecision(flag: boolean, changed: string[], code: ReadonlySet<string>, parallel: number): { reason: string | null; skipped: string[] }`. At `parallel` 1, or with `flag`, `reason` is `reloadReason(flag, changed, code)` and `skipped` is empty. At `parallel` above 1 without `flag`, `reason` is null and `skipped` is the runner files the merge changed, sorted. Keep `reloadReason` as it is. Add `skipLine(id: string, files: string[], parallel: number): string`, the log line `run-queue: <id> changed the runner's code (<files>); no reload at parallel <N>, so the runner goes on with its launch code until a reload (--reload or the runner UI)`, and `staleLine(by: string, files: string[]): string`, `runner code changed since launch (by <id>: <files>); reload to pick it up`. Both name files as `reloadReason` does (five, then `, and N more`): factor that naming out of `reloadReason` into one function the three share. Tests in `scripts/lib/run-queue-reload.test.ts`: `reloadDecision` for each pair of (flag, code changed) × (`parallel` 1, `parallel` 3), and both lines with seven files.
(2) In `reloadCheck` (`scripts/lib/run-queue-phases.ts`), call `reloadDecision` with `tr.settings.parallel`. With `skipped` not empty, log `skipLine(...)` and tell the new lock hook `tr.deps.staleCode(story.id, skipped)`. With a `reason`, set `reloadAfter` and `reloadSlots` as now.
(3) The lock. In `scripts/lib/runner-lock.ts`, add `stale?: { by: string; files: string[] }` to `RunnerLock`, held as one text line `stale <id> <file> <file> …`: `readLock` reads it, `lockText` writes it. Add `staleCode(id: string, files: string[]): void` to `HeldLock`: the first call sets `by`; every call adds its files to `files` (no duplicates, sorted); it writes the lock. `takeLock` starts with no `stale`, as now, so any reload clears it. Update the comments of `RunnerLock` and `HeldLock`. Tests in a new `scripts/lib/runner-lock.test.ts`: the line's round trip through `lockText` and `readLock`, two `staleCode` calls keeping the first id and the union of files, and a reload's `takeLock` dropping it.
(4) Wire the hook: `staleCode(id, files)` on `Deps` (`scripts/run-queue.ts`, beside `step`), on `QueueDepsOptions` and in `queueDeps` (`scripts/lib/run-queue-deps.ts`), and `staleCode: held.staleCode` at the `queueDeps(...)` call in `main()`. In the fake world (`scripts/lib/run-queue-world.ts`), record each call in a new `staleMarks: string[]` field (`<id> <files joined by ,>`).
(5) Tests in `scripts/run-queue-parallel.test.ts`, at `parallel` 2 with the fake world: a merge whose diff touches a runner file, from a story without the flag, gives no `RELOAD_EXIT`; the other slot runs on, a free slot takes the next story, the log has the skip line, and `staleMarks` has the call. The same merge from a story with `"reload": true` gives `RELOAD_EXIT`, as today. Move the test at 285-299 from a code change to the story flag (`writeStory(... reload: true)`), keeping what it asserts; its hold line then names `story flag; the merge changed scripts/lib/runner-lock.ts`. Write each new test first and see it fail on the unchanged code. `scripts/run-queue.test.ts` is not on this unit's line: its parallel-1 reload test must pass unchanged.
**May edit:** `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-reload.test.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue-parallel.test.ts`

**M1 The `reload` mark on the backlog view and its badge on backlog rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure. Design: `runner-no-auto-reload-parallel.md#the-change` (point 4, the backlog half).
(1) In `scripts/lib/run-queue-status.ts`, add `reload: boolean` to `BacklogStoryView`, beside `cloudSafe`, with a comment, set in `storyView` from `story.reload === true` (the frontmatter's `"reload": true`, `Story.reload` in `scripts/lib/backlog.ts` 39). Mirror the field in `BacklogStoryView` of `scripts/runner-ui/page.ts`. Test in `scripts/lib/run-queue-status.test.ts`: a story with `"reload": true` reads `reload: true`, one without reads `false`.
(2) A new DOM-free module `scripts/runner-ui/story-marks.ts`, header comment first, exporting `reloadMark(story: { reload: boolean; status: string | null }): { text: string; title: string } | null`: `{ text: "reload", title: "Reloads the runner after it merges" }` for a flagged story whose status is not `done`, else null. P2 uses it on slot cards too.
(3) In `renderBacklog` (`scripts/runner-ui/page.ts`), add the badge to each story row whose `reloadMark` is not null, built with `badge(...)` and the mark's `title` set on the element; place it with the row's other status marks, in the row's existing style. Add a `.badge` tone in `scripts/runner-ui/style.css` only if no existing tone fits.
(4) Tests in the `runner-ui page` block of `scripts/runner-ui.test.ts`: `reloadMark` gives the badge for a flagged open story and none for an unflagged one or a flagged `done` one. Then `npx --no-install tsc -p scripts/runner-ui --noEmit`.
**May edit:** `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/runner-ui/story-marks.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/style.css`, `scripts/runner-ui.test.ts`

**S2 The stale-code note in `--status` and the UI, and the badge on slot cards.**
Agent `worker`, `model: opus`, effort `high`. No procedure. Design: `runner-no-auto-reload-parallel.md#the-change` (point 3, the status half; point 4, the slot half).
(1) In `scripts/lib/runner-status.ts`, add `staleCode: { by: string; files: string[]; line: string } | null` to `RunnerStatus`, from the lock's `stale` while the runner runs (null otherwise), with `line` from `staleLine` (`scripts/lib/run-queue-reload.ts`, added in P1). `runnerLine` prints `line` on its own line right after the lock line, before the load line. Add `reload: boolean` to `RunnerSlot`, from the story's frontmatter (`spec?.reload === true`), for slots and held-off stories alike. Update the type comments and `runnerLine`'s comment.
(2) Tests in `scripts/lib/runner-status.test.ts`: a lock with a `stale` line puts the note in `runnerStatus` and its line in `runnerLine`'s text; a lock without one gives null and no line; a slot whose story has `"reload": true` reads `reload: true`.
(3) In `scripts/runner-ui/page.ts`, mirror both fields. In `renderStatus`, after the `load` row, add a `code` row holding `staleCode.line` in amber (the page's `warn` style, as `storyCard` uses for a stop) when it is not null, and no row when it is null. In `storyCard`, add the `reloadMark` badge (`scripts/runner-ui/story-marks.ts`, from P1) after the step badge, with its title. Then `npx --no-install tsc -p scripts/runner-ui --noEmit`.
(4) Test in the `runner-ui page` block of `scripts/runner-ui.test.ts`: `reloadMark` on a slot shape (`{ reload: true, status: "running" }`) gives the badge.
**May edit:** `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`

**D2 The docs and the doc comments.**
Agent `worker`, `model: opus`, effort `high`. No procedure. Design: `runner-no-auto-reload-parallel.md#docs`, `runner-no-auto-reload-parallel.md#the-change`.
(1) Read the code as P1 left it: `reloadDecision`, `skipLine` and `staleLine` in `scripts/lib/run-queue-reload.ts`, `reloadCheck` in `scripts/lib/run-queue-phases.ts`, the `stale` lock line in `scripts/lib/runner-lock.ts`, and `reloadMark` in `scripts/runner-ui/story-marks.ts`. Quote the log line and the note as the code words them.
(2) `docs/meta/procedures/queues.md`, each place `runner-no-auto-reload-parallel.md#docs` names: the **Reload** bullet in *Starting, stopping, resuming* and the settings file's `reload` bullet (a merge that changes the runner's code reloads only at `parallel` `1`; a story's `"reload": true` reloads at any `parallel`; the skip line; the stale-code note in the lock, `--status` and the UI, cleared by any reload); the [slots](../../meta/procedures/queues.md#slots) paragraph (*a merge's reload* means the flag only whenever `parallel` is above `1`); [the runner UI](../../meta/procedures/queues.md#the-runner-ui) paragraph (the `code` row in amber after the `load` row, and the `reload` badge on backlog rows and slot cards with its title). Also the lock's description in the paragraph after the command block, which lists what the lock holds: add the stale-code note.
(3) `docs/meta/procedures/backlog.md`, the `reload` bullet under *Stories*: the flag is how a story forces a reload when `parallel` is above `1`, where a code change alone does not.
(4) The *Reload:* paragraph of the header comment of `scripts/run-queue.ts`, and the doc comments of `reloadCheck` and `reloadReason`: say the same, in their words. Comments only; change no code in these files.
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, `scripts/run-queue.ts` (the header comment only), `scripts/lib/run-queue-phases.ts` (doc comments only), `scripts/lib/run-queue-reload.ts` (doc comments only)

### Rule digest

> Story `runner-no-auto-reload-parallel` (lone story, design authority *none*): at `parallel` above `1`, a merge that changes the runner's code no longer reloads it; only a story's `"reload": true` does. The runner logs the skip and keeps a stale-code note in its lock, which `--status` and the runner UI show; the UI marks reload stories. Everything else behaves as [queues.md](../../meta/procedures/queues.md) describes it; at `parallel` `1` nothing changes.
>
> - **A test per change, failing first.** Write each test the unit names, run it once on the unchanged code and see it fail, then change the code. Say in the report which tests failed before and pass after. A test that drives the runner uses the fake world (`scripts/lib/run-queue-world.ts`); edit the world only when it is on your **May edit** line.
> - **Never touch the live runner.** Do not run `npm run run-queue`, `run-story` or `runner-ui` for real, and never write under `docs/backlog/` or into `tmp/state/queues/`. Tests build their repos in temp folders.
> - **Files.** Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/` or `docs/plans/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - **Code.** Match the surrounding formatting by hand; no prettier. Every new source file opens with a header comment saying what it holds. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`. Edits with Edit calls; never a heredoc or `-e` script.
> - **Checks.** `npm test -- FILE …` for your test files, `npx --no-install tsc --noEmit` when you change a type (and `npx --no-install tsc -p scripts/runner-ui --noEmit` when you touch `scripts/runner-ui/`), then `npm run verify -- --changed`, each in its own Bash call in the foreground. A test that fails in a file you do not own: report it, do not fix it.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green on a commit and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, `package-lock.json`, and every file not on your **May edit** line.
>
> *Report* (about 120 words): done: one line per item | tests: which failed before the change and pass after | files: count and `wc -l` of each source file you grew | check: the `npm test` and `verify --changed` lines | decisions you made, with your confidence | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

Run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Every phase, before the units:** `npm run verify -- --baseline --reuse`.
- **Each unit:** its tests and its scoped `npm run verify -- --changed`, per its items.
- **After each phase's merge:** one full `npm run verify` against the phase's baseline. It runs the build (both `tsc` runs and the lints) and `npm test`, so do not run them again after it.
- **P2, the story's Definition of Done** (`runner-no-auto-reload-parallel.md#definition-of-done`): the conductor checks each item against the tests P1 and P2 wrote and names each test in its report; P2's full verify is the last item.
- No style tail, recall check or engine check: nothing under `docs/grammar/`, `src/` or `say-*.md` changes.

### Commits

- One commit per unit, `runner-no-auto-reload-parallel <ID>: <what it did>`, made by the unit in its worktree and merged by the conductor (4 in all).
- Each phase's merge fixes, if any, in one commit, `runner-no-auto-reload-parallel P<N>: fixes after the merge`.
- Each phase's end: the plan's consolidation. The last phase's also deletes the plan and its run state; the story is lone, so no epic Status line changes.

Expected: about 7.

## Open decisions

- **Where the note's text is made.** The story wants the same line in `--status` and the UI. **Recommendation:** `staleLine` in the reload module makes it once, `runnerStatus` carries it as `staleCode.line`, and the page shows that string, so the page needs no import from `scripts/lib/`. Autonomous.
- **Lock tests in a new file.** `scripts/run-queue.test.ts` is near the 1500-line ceiling, so the lock's tests go into a new `scripts/lib/runner-lock.test.ts`. Autonomous.
- **The docs come in P2.** The story asks for the docs in the same commit as the code. Units commit one at a time, and the docs quote the code's final wording, so D2 writes them in P2; the run lands on `main` as one merge commit, so `main` never holds the code without its docs. Autonomous.
