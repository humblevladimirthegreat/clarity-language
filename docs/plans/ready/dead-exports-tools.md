# Delete three dead exports in the tool code

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `dead-exports-tools.md` (all of it): delete `spareCores`, `markerSurface` and `isTerminal`, which nothing imports or calls. Kind `dead-code`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/find/pool.ts`, `src/find/rewrite.ts`, `src/grammar-check/bnf.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: the three deletions are a few lines each, too small to pay three cold starts, and one worker runs the engine checks once for all of them. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`6e26124af`), 2026-12-07. For each name, `npm run -s deps -- --uses NAME` lists only its declaring line, and `git grep -nw NAME` finds only that line (and the story's file):

- `src/find/pool.ts` (170 lines): line 10 is `import { availableParallelism } from "node:os";`. `spareCores` is lines 66-69 (doc comment line 66, function 67-69), with line 65 blank before it and line 70 blank after it. Once it is gone, `availableParallelism` appears only in the comment on line 60 (`DEFAULT_JOBS`'s doc), which stays. `tsconfig.json` sets no `noUnusedLocals`, so `tsc` will not report the import unused; see [Open decisions](#open-decisions): the import goes.
- `src/find/rewrite.ts` (476 lines): `markerSurface` is lines 337-340 (doc comment line 337, function 338-340), with line 336 blank before it and line 341 blank after it. The private `surfaceMarkerOf` (line 151) keeps its other callers (lines 286, 294, 464), and `LexWord` (import line 8) keeps other readers.
- `src/grammar-check/bnf.ts` (192 lines): `isTerminal` is lines 49-51 (no doc comment), with line 48 blank before it and line 52 blank after it. The `Bnf` type's `terminals` field stays: the builder fills it and other code reads it.

None of the three names appears in any doc under `docs/meta/` or `docs/grammar/`, so no prose changes.

### Phases

- **P1 The deletions.** Units: D1. It is the only phase and the only unit, so no file is shared. Before launching D1, the conductor runs, in its own checkout (the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then `npm run engine-diff -- --save --reuse`. After the merge, the conductor runs [the checks](#checks) in order. This is the last phase.

### Units

**D1 Delete `spareCores`, `markerSurface` and `isTerminal`.**
Agent `worker`, `model: sonnet`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`dead-code`).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. Re-check each name: `npm run -s deps -- --uses NAME` lists only its declaring line, and `git grep -lw NAME` lists only its declaring file (and `docs/backlog/stories/dead-exports-tools.md`); if either finds a reader, stop and report it. Then Read each slice below with the Read tool (offset and limit), since an Edit on an unread file fails, and delete, by Edit calls, each declaration with its doc comment and the blank line after it: in `src/find/pool.ts`, `spareCores` (lines 66-69 and the blank line 70), and the whole import line 10, `import { availableParallelism } from "node:os";`, keeping the comment on line 60 as it is; in `src/find/rewrite.ts`, `markerSurface` (lines 337-340 and the blank line 341), keeping `surfaceMarkerOf`; in `src/grammar-check/bnf.ts`, `isTerminal` (lines 49-51 and the blank line 52). Change no other line, then read `git diff` once: three files, deletions only, one blank line left between each pair of declarations that met.
(2) Run `npx --no-install tsc --noEmit -p .` (no errors), then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground in its own Bash call. Then report; the conductor commits.
**May edit:** `src/find/pool.ts`, `src/find/rewrite.ts`, `src/grammar-check/bnf.ts`.

### Rule digest

> Story `dead-exports-tools` (epic `optimization.md`): delete three exports nothing imports or calls: `spareCores`, `markerSurface`, `isTerminal`. No output changes.
>
> - Output never changes: no parse, reading, realization, built page, generated file or script output differs. Delete only the three declarations, their doc comments, one blank line each, and the `availableParallelism` import line of `src/find/pool.ts`; keep the private `surfaceMarkerOf` and the comment that names `availableParallelism`.
> - A name that turns out to have a reader is not deleted: stop and report the reader.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Only the conductor commits; a worker never does.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Match the surrounding code's formatting by hand; no prettier. Edits by Edit calls, never a heredoc, `sed -i` or `-e`.
> - Read slices, not whole files. Run each long command (`npm run verify`, `npm run engine-diff`, `npm run round-trip`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines removed in each | check: the `tsc` result, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`dead-exports-tools.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before D1's launch** (the pre-change tree): `npm run verify -- --baseline --reuse`, then `npm run engine-diff -- --save --reuse`.
- **D1:** `tsc`, its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `git diff --stat` against the commit before D1's: three files, deletions only.
  2. `npm run engine-diff -- --diff`: no difference.
  3. `npm run round-trip -- --check`: no change.
  4. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` before or after it.

  A difference in 2 or 3 is a stop: a deletion altered output.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. D1's commit, made by the conductor: `dead-exports-tools D1: delete three dead exports in the tool code [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.

## Open decisions

**The `availableParallelism` import of `src/find/pool.ts`** (autonomous). The story says to drop line 10's import *if `tsc` reports it unused*. `tsconfig.json` sets no `noUnusedLocals`, so `tsc` never reports an unused import, yet once `spareCores` is gone nothing reads it: only the comment on line 60 names it. Options: keep the import, an unused line the story's condition was meant to catch; or drop it, as D1's items say. Removing an unused import changes no output. **Recommendation:** (high) drop it: the story's condition stands for *unused*, which the survey confirms, and a dead-code story should not leave a dead import behind.
