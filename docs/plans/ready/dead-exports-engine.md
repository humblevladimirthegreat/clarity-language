# Delete four dead exports in the engine

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `dead-exports-engine.md` (all of it): delete `hookJobForm`, `CoordNode`, `isAnyRootShape` and `cloneWorld`, which nothing imports or uses. Kind `dead-code`, output unchanged (`optimization.md#charter`). All four files are planned, `cloneWorld` too: four short deletions sit within the kind's *about 3 files*. Nothing is handed back.
**Related:** `src/interpret/inventory-jobs.ts`, `src/parse/ast-walk.ts`, `src/root-shape.ts`, `src/game/world.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: the four deletions are a few lines each, too small to pay four cold starts, and one worker runs the engine checks once for all of them. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`9b57c4887`), 2026-12-07. For each name, `npm run -s deps -- --uses NAME` prints *0 references in 0 files*, and `git grep -nw NAME` finds only the declaring line (and the story's file):

- `src/interpret/inventory-jobs.ts` (23 lines): line 6 imports `HOOK_JOBS, HOOK_JOB_FORMS, HOOK_JOB_GLOSSES, JOIN_RELATION_GLOSSES, JOIN_RELATION_JOBS` from `./inventory-jobs.generated.js`; line 13 is `hookJobForm`'s doc comment, line 14 the declaration, line 15 blank. `HOOK_JOB_FORMS` has no other reader in this file. The helper `own` (line 8) keeps three other readers. `src/interpret/inventory-jobs.generated.ts`, `scripts/inventory-jobs.ts` and `scripts/inventory-jobs.test.ts` keep `HOOK_JOB_FORMS` and do not change.
- `src/parse/ast-walk.ts` (415 lines): `export type CoordNode =` is lines 65-69 (four union arms, no doc comment), line 64 and line 70 blank. `NpCoord`, `GCoord`, `VpCoord` and `ClauseCoord` stay imported: `JoinSite` (lines 72-76) reads them.
- `src/root-shape.ts` (59 lines): `isAnyRootShape` is lines 36-39 (doc comment line 36, function 37-39), line 40 blank. `isAgebenRootShape` and `isPlaceRootShape` have other readers.
- `src/game/world.ts` (117 lines): `cloneWorld` is the file's last lines, 114-117 (doc comment line 114, function 115-117), after the blank line 113. The file then ends at line 112, `}`, with its final newline.

None of the four names appears in any doc under `docs/meta/` or `docs/grammar/`, so no prose changes.

### Phases

- **P1 The deletions.** Units: D1. It is the only phase and the only unit, so no file is shared. Before launching D1, the conductor runs, in its own checkout (the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then `npm run engine-diff -- --save --reuse`. After the merge, the conductor runs [the checks](#checks) in order. This is the last phase.

### Units

**D1 Delete `hookJobForm`, `CoordNode`, `isAnyRootShape` and `cloneWorld`.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`dead-code`).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. Re-check each name: `npm run -s deps -- --uses NAME` prints *0 references in 0 files*, and `git grep -lw NAME` lists only its declaring file (and `docs/backlog/stories/dead-exports-engine.md`); if either finds a reader, stop and report it. Then delete, by Edit calls, each declaration with its doc comment and one of the blank lines around it, as the plan's survey gives the lines (check them with `sed -n` first): in `src/interpret/inventory-jobs.ts`, `hookJobForm` (lines 13-14 and the blank line 15), and `HOOK_JOB_FORMS, ` from the import list on line 6, leaving the other four names in their order; in `src/parse/ast-walk.ts`, `CoordNode` (lines 65-69 and the blank line 70); in `src/root-shape.ts`, `isAnyRootShape` (lines 36-39 and the blank line 40); in `src/game/world.ts`, `cloneWorld` (the blank line 113 and lines 114-117), so the file ends with line 112's `}` and a newline. Change no other line.
(2) Run `npx --no-install tsc --noEmit -p .` (no errors), then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground in its own Bash call. Then report; the conductor commits.
**May edit:** `src/interpret/inventory-jobs.ts`, `src/parse/ast-walk.ts`, `src/root-shape.ts`, `src/game/world.ts`.

### Rule digest

> Story `dead-exports-engine` (epic `optimization.md`): delete four exports nothing imports or uses: `hookJobForm`, `CoordNode`, `isAnyRootShape`, `cloneWorld`. No output changes.
>
> - Output never changes: no parse, reading, realization, built page, generated file or script output differs. Delete only the four declarations, their doc comments, one blank line each, and `HOOK_JOB_FORMS` from one import list; never edit `src/interpret/inventory-jobs.generated.ts` or `scripts/inventory-jobs.ts`, whose table stays as it is.
> - A name that turns out to have a reader is not deleted: stop and report the reader.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Only the conductor commits; a worker never does.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand; no prettier. Edits by Edit calls, never a heredoc, `sed -i` or `-e`.
> - Read slices: `sed -n` the lines named, not whole files. Run each long command (`npm run verify`, `npm run engine-diff`, `npm run round-trip`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines removed in each | check: the `tsc` result, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`dead-exports-engine.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before D1's launch** (the pre-change tree): `npm run verify -- --baseline --reuse`, then `npm run engine-diff -- --save --reuse`.
- **D1:** `tsc`, its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `git diff --stat` against the commit before D1's: four files, deletions only but for one insertion, the rewritten import line 6 of `src/interpret/inventory-jobs.ts`.
  2. `npm run engine-diff -- --diff`: no difference.
  3. `npm run round-trip -- --check`: no change.
  4. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` before or after it.

  A difference in 2 or 3 is a stop: a deletion altered output.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. D1's commit, made by the conductor: `dead-exports-engine D1: delete four dead exports in the engine [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
