# No reload on a code change at parallel above 1

**Status:** READY, 2026-12-07; planned in a session, for a full run. P1 done 2026-12-08 (R1, M1 merged; full verify green); next: P2.
**Story:** `runner-no-auto-reload-parallel.md` (all of it).
**Related:** `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-deps.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui/page.ts`, [queues.md](../../meta/procedures/queues.md), [backlog.md](../../meta/procedures/backlog.md).
**Depends on:** none.

## Implementation plan

One phase is left, P2: it shows the stale-code note that P1 writes in the lock (`--status`, the UI's status column) and the `reload` badge on slot cards, and writes the docs now that the wording in the code is final. It leaves the tree green. At its end, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

A unit finds each function by name with `npm run -s outline -- FILE`; the line numbers below are only a guide.

- **From P1.** `scripts/lib/run-queue-reload.ts` exports `reloadDecision(flag, changed, code, parallel)`, `skipLine(id, files, parallel)` (the merge-time log line) and `staleLine(by, files)` (the note: `runner code changed since launch (by <id>: <files>); reload to pick it up`). `reloadCheck` (`scripts/lib/run-queue-phases.ts`) calls `reloadDecision` with `tr.settings.parallel`, logs `skipLine` and calls `tr.deps.staleCode(id, skipped)`. The lock (`scripts/lib/runner-lock.ts`) has `stale?: { by: string; files: string[] }` on `RunnerLock`, held as the text line `stale <id> <file> …`, read by `readLock`; `HeldLock.staleCode` keeps the first id and the sorted union of files, and `takeLock` drops it, so any reload clears it. Its tests are in `scripts/lib/runner-lock.test.ts`. `BacklogStoryView` (`scripts/lib/run-queue-status.ts`, mirrored in `page.ts`) has `reload: boolean`. `scripts/runner-ui/story-marks.ts` exports `reloadMark({ reload, status })` (a `StoryMark` `{ text, title }`, or null for an unflagged or `done` story); `page.ts` imports it and builds the backlog row's badge with its helper `markBadge(mark)`, which sets the title. P1's tests, for P2's Definition of Done check: `scripts/lib/run-queue-reload.test.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/run-queue-parallel.test.ts` (the skip at parallel 2, the flag's reload, the moved hold-line test), `scripts/lib/run-queue-status.test.ts` and the `runner-ui page` block of `scripts/runner-ui.test.ts`.
- **Status.** `RunnerSlot` is `scripts/lib/runner-status.ts` 29-39, `RunnerStatus` 52-67, `runnerStatus` 82-129 (reads the lock only while running), `runnerLine` 148-152, `lockLine` 159-166. Tests: `scripts/lib/runner-status.test.ts` (writes a lock at 50 and 102).
- **The page.** `scripts/runner-ui/page.ts` mirrors the shapes near its top (`RunnerSlot`, `RunnerStatus`, `BacklogStoryView`); `renderStatus` builds the status rows (`["load", loadEntry(...)]`); `storyCard` builds a slot card's head with `badge(step, tone)`; `renderBacklog` adds the `reload` badge with `markBadge`. The page is bundled by esbuild and type-checked by `tsc -p scripts/runner-ui`; no test touches its DOM code. Its DOM-free helpers (`cloud-view.ts`, `story-marks.ts`) are tested in the `runner-ui page` block of `scripts/runner-ui.test.ts`.

### Phases

- **P2 The note, the slot badge and the docs.** Units: S2, D2. S2 owns the status module and the page; D2 owns the two procedure pages and the doc comments in `run-queue.ts`, `run-queue-phases.ts` and `run-queue-reload.ts`. No file is shared: S2 touches no runner code but `runner-status.ts`, and D2 only comments.

### Units

**S2 The stale-code note in `--status` and the UI, and the badge on slot cards.**
Agent `worker`, `model: opus`, effort `high`. No procedure. Design: `runner-no-auto-reload-parallel.md#the-change` (point 3, the status half; point 4, the slot half).
(1) In `scripts/lib/runner-status.ts`, add `staleCode: { by: string; files: string[]; line: string } | null` to `RunnerStatus`, from the lock's `stale` while the runner runs (null otherwise), with `line` from `staleLine` (`scripts/lib/run-queue-reload.ts`, added in P1). `runnerLine` prints `line` on its own line right after the lock line, before the load line. Add `reload: boolean` to `RunnerSlot`, from the story's frontmatter (`spec?.reload === true`), for slots and held-off stories alike. Update the type comments and `runnerLine`'s comment.
(2) Tests in `scripts/lib/runner-status.test.ts`: a lock with a `stale` line puts the note in `runnerStatus` and its line in `runnerLine`'s text; a lock without one gives null and no line; a slot whose story has `"reload": true` reads `reload: true`.
(3) In `scripts/runner-ui/page.ts`, mirror both fields. In `renderStatus`, after the `load` row, add a `code` row holding `staleCode.line` in amber (the page's `warn` style, as `storyCard` uses for a stop) when it is not null, and no row when it is null. In `storyCard`, add the `reloadMark` badge (`scripts/runner-ui/story-marks.ts`, from P1) after the step badge, built with `markBadge` as `renderBacklog` does. Then `npx --no-install tsc -p scripts/runner-ui --noEmit`.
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

- One commit per unit, `runner-no-auto-reload-parallel <ID>: <what it did>`, made by the unit in its worktree and merged by the conductor (2 left).
- Each phase's merge fixes, if any, in one commit, `runner-no-auto-reload-parallel P<N>: fixes after the merge`.
- Each phase's end: the plan's consolidation. The last phase's also deletes the plan and its run state; the story is lone, so no epic Status line changes.

Expected: about 3 more.

## Open decisions

- **Where the note's text is made.** The story wants the same line in `--status` and the UI. **Recommendation:** `staleLine` in the reload module makes it once, `runnerStatus` carries it as `staleCode.line`, and the page shows that string, so the page needs no import from `scripts/lib/`. Autonomous.
- **The docs come in P2.** The story asks for the docs in the same commit as the code. Units commit one at a time, and the docs quote the code's final wording, so D2 writes them in P2; the run lands on `main` as one merge commit, so `main` never holds the code without its docs. Autonomous.
