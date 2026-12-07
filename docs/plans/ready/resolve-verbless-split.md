# Move the verbless-body classifier out of resolve.ts

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `resolve-verbless-split.md` (all of it): move the 14 declarations of the verbless-body classifier from `src/parse/resolve.ts` to a new `src/parse/verbless.ts` with `npm run move-decl`, and follow the prose through. Kind `move`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/parse/resolve.ts`, `src/parse/verbless.ts` (new), `docs/meta/code-layout.md`.
**Depends on:** none.

## Implementation plan

One phase of one unit: the move is one `move-decl` call plus three one-line prose edits, one cluster, so it cannot split. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`95a8264f1`), 2026-12-07:

- `src/parse/resolve.ts` has 1490 lines. `npm run -s outline` lists the block as `hasVerb` 1328-1336, the types `VerblessKind`, `SentenceAt`, `VerblessContext` 1338-1345, `sentencesOf` 1347-1351, `hasClause` 1353-1358, `sentenceBeforeReply` (exported) 1360-1378, `isEmptyClauseJoin` 1380-1384, `isVerblessClaim` 1386-1429, `isLoneSake` 1431-1438, `isLoneTopic` 1440-1448, `isReactionTarget` 1450-1455, `isIntentionAdverb` 1457-1460, `verblessKind` (exported) 1462-1490, the end of the file. `resolve` ends at 1326.
- `npm run -s deps -- src/parse/resolve.ts --groups "main:1-1327,verbless:1328-1490"`: the rest uses three of the block's names, all from `fillAnswers` (`VerblessContext`, `sentenceBeforeReply`, `verblessKind`), and the block uses nothing of the rest. `npm run -s deps -- --split src/parse/resolve.ts "src/parse/verbless.ts:1328-1490"`: no cycle, no load-time read.
- Five importers name moved names on their `./resolve.js` / `../parse/resolve.js` import line: `src/parse/construction-trace.ts` 9, `src/parse/construction-registry.test.ts` 12, `src/interpret/predicate-fns.ts` 37, `src/interpret/read-reply.ts` 26, `src/parse/enforce-structure.ts` 9. `move-decl` rewrites them.
- Prose naming the file for these functions: `docs/meta/interpreter.md` line 178 (``sentenceBeforeReply` (`resolve.ts`)``) and the comment at `src/grammar/fill-ask.ts` line 28 (``resolve.ts `verblessKind`, `sentenceBeforeReply` ``). `docs/meta/parser-pipeline.md` lists `src/parse/` files in its tree at line 324 (`resolve.ts  # Stage 4`), which gains a line for the new file. These stay: `docs/meta/grammar-tables.md` line 68 (the *resolve stage*, not the file), `src/grammar/fill-ask.ts` line 62 (`fillAnswers`, which stays in `resolve.ts`), and `src/grammar/feelings/core.ts` line 76 (names `isLoneSake` in `verblessKind`, no file).
- The block names no grammar path in code (only in comments), so the new file needs no `scripts/page-readers.ts` entry.

### Phases

- **P1 The move.** Units: V1. It is the only phase and the only unit, so no file is shared. Before launching V1, the conductor runs, in its own checkout (the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then the "before" commands of [the checks](#checks), and notes `git rev-parse HEAD` as BASE. After the merge, the conductor runs the rest of [the checks](#checks) in order. This is the last phase. `npm run brief` warns `split` and `realize` on V1; both are expected: one `move-decl` call writes every importer, so the unit cannot split, and `src/interpret/read-reply.ts` changes only its import line, so nothing the realizer is handed changes (V1 still ends with `npm run round-trip -- --check`).

### Units

**V1 Move the verbless classifier to `src/parse/verbless.ts`, and follow the prose through.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [code layout](../../meta/code-layout.md) (*Splitting a file*). Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`move`).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. Check the block with `npm run -s outline -- src/parse/resolve.ts` (the plan's survey lists the 14 names at 1328-1490; take the list from the outline if lines moved), then run `npm run -s move-decl -- src/parse/resolve.ts hasVerb,VerblessKind,SentenceAt,VerblessContext,sentencesOf,hasClause,sentenceBeforeReply,isEmptyClauseJoin,isVerblessClaim,isLoneSake,isLoneTopic,isReactionTarget,isIntentionAdverb,verblessKind src/parse/verbless.ts`. A pure move prints nothing; if it refuses, stop and report its message, and never move the code by hand. Then `git diff --stat`: `resolve.ts` now imports `sentenceBeforeReply`, `verblessKind` and `type VerblessContext` from `./verbless.js` and re-exports nothing; each of the five importers changed only its import line. Give `src/parse/verbless.ts` a one- or two-line header comment at the top: what a body with no verb reads as (a claim, kept, or a short reply), and that the resolve stage's `fillAnswers` calls it. Leave a type-only import as `move-decl` wrote it.
(2) Before you commit: `npm run -s deps -- --check-move HEAD:src/parse/resolve.ts src/parse/resolve.ts src/parse/verbless.ts` prints nothing.
(3) Prose, no output: in `docs/meta/interpreter.md` line 178, change ``sentenceBeforeReply` (`resolve.ts`)`` to name `verbless.ts`; in `src/grammar/fill-ask.ts` line 28, change the comment's `resolve.ts` before `` `verblessKind`, `sentenceBeforeReply` `` to `verbless.ts`; in `docs/meta/parser-pipeline.md`, add a line `verbless.ts` under `resolve.ts  # Stage 4` (line 324) in the same column style, its comment `# Stage 4: what a body with no verb reads as (claim, kept, short reply)`. Leave `docs/meta/grammar-tables.md` line 68, `src/grammar/fill-ask.ts` line 62 and `src/grammar/feelings/core.ts` line 76 as they are.
(4) Run `npm test -- src/parse/construction-registry.test.ts`, then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground in its own Bash call. Commit the move and the prose together.
**May edit:** `src/parse/resolve.ts`, `src/parse/verbless.ts`, `src/parse/construction-trace.ts`, `src/parse/construction-registry.test.ts`, `src/interpret/predicate-fns.ts`, `src/interpret/read-reply.ts`, `src/parse/enforce-structure.ts`, `src/grammar/fill-ask.ts`, `docs/meta/interpreter.md`, `docs/meta/parser-pipeline.md`.

### Rule digest

> Story `resolve-verbless-split` (epic `optimization.md`): move the verbless-body classifier out of `src/parse/resolve.ts` into `src/parse/verbless.ts`. No output changes.
>
> - Output never changes: no parse, reading, realization, built page or generated file differs. The moved text is copied verbatim by `npm run move-decl`; importers change only their import lines, and `resolve.ts` re-exports nothing.
> - Move declarations only with `npm run -s move-decl`, never by hand ([code layout](../../meta/code-layout.md#splitting-a-file)). If it refuses, stop and report its message.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand; no prettier. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 100 words): done: one line | files: count, and `wc -l` of `resolve.ts` and `verbless.ts` | check: the `check-move` result, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`resolve-verbless-split.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before V1's merge** (the pre-change tree): `npm run engine-diff -- --save --reuse`; note `git rev-parse HEAD` as BASE.
- **V1:** `check-move` before its commit, its test file, its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `npm run -s deps -- --check-move BASE:src/parse/resolve.ts src/parse/resolve.ts src/parse/verbless.ts`: it prints nothing (BASE as noted, since `HEAD` is now the merge).
  2. `npm run engine-diff -- --diff`: no difference.
  3. `npm run round-trip -- --check`: no change.
  4. `npm run grammar-check` (a parser-stage file moved): it passes (exit 0).
  5. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` again after it.

  A difference in 1 to 4 is a stop: the move altered output.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. V1's commit, the move and its three prose lines: `resolve-verbless-split V1: move the verbless classifier to src/parse/verbless.ts [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
