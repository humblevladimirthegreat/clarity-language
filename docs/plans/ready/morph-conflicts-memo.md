# Memoize the morph ambiguity probe by surface

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `morph-conflicts-memo.md` (all of it): a bounded module-level memo of `morphConflicts` by surface in `src/parse/ambiguity.ts`, returning fresh copies, with its test. Kind `refactor`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/parse/ambiguity.ts`, `src/parse/ambiguity.test.ts`, `src/parse/word.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: the change is about 25 lines in one source file and its test, which share one cluster, so it cannot split. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main` (`201298394`), 2026-12-07:

- `src/parse/ambiguity.ts` has 117 lines. Imports 1 to 4 (`AmbiguityConflict` from `./types.js` at 3; `parseWord, probeMorphWord` from `./word.js` at 4). `classifyConflicts(surface, hits)` is 32 to 48. `morphConflicts(surface)` is 50 to 84: it builds a fresh `conflicts` array from `probeMorphWord(surface)` and nothing else. `collectAmbiguity(text, tables)` is 87 to 117 (doc comment 86); it pushes `morphConflicts(surface)`'s objects straight into its own output (98 to 103), so a cached object returned as is would be shared with callers.
- `AmbiguityConflict` (`src/parse/types.ts` 465 to 470) is `{ surface: string; stage: "morph" | "classify"; sources: string[]; detail: string }`: the copy `{ ...c, sources: [...c.sources] }` is a full copy.
- `probeMorphWord` (`src/parse/word.ts` 97 to 123) reads only its input: it lower-cases it (`lowerNative`), then calls `tryStartRule` (66) on the 5 `TOP_PROBES` (55 on) and, for a prefixed word, the 3 `BODY_PROBES`, against the generated word parser. `word.ts` imports only `../generated/word-parser.js`, `./span-scan.js` and types. The result depends on the surface alone.
- Callers of `collectAmbiguity`: `src/parse/parse-core.ts` 76 (`checkAmbiguity`), `src/lint/morph-gloss-docs.ts` 180, `src/find/examples.ts` 228; through `parseWithTables(…, { checkAmbiguity: true })`, `src/game/engine.ts` 144 and `src/interpret/reply.ts` 45.
- **No surface gives a morph conflict today.** An uncached `npm run -s lint:ageben -- --no-cache` prints no ambiguity finding (209 lines, 24 s wall clock on this machine), and a planner probe of `collectAmbiguity` on the 3194 distinct words of the grammar pages' code spans and every string of 1 to 4 letters (248,024 surfaces) found no conflict of either stage. So the test's mutation half cannot use a real surface: it plants an entry in the memo, as item (2) says.
- `src/parse/ambiguity.test.ts` has 61 lines: imports 1 to 10, `rootDir` and `tables` 12 to 17, one `describe("checkAmbiguity", …)` 19 to 61 that calls `parse(…, tables, { checkAmbiguity: true })`.

### Phases

- **P1 The memo and its test.** Units: M1. It is the only phase and the only unit, so no file is shared. Before launching M1, the conductor runs, in its own checkout (still at the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then the "before" commands of [the checks](#checks). After the merge, the conductor runs the rest of [the checks](#checks) in order. This is the last phase.

### Units

**M1 A bounded memo of `morphConflicts` by surface, and its test.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [code layout](../../meta/code-layout.md). Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`refactor`).
(1) Before any edit, in your unit worktree: `npm run engine-diff -- --save --reuse`. In `src/parse/ambiguity.ts`, rename the body of `morphConflicts` (50 to 84) to an unexported `probeMorphConflicts(surface)`, unchanged. Above it, add an exported `const morphConflictMemo = new Map<string, AmbiguityConflict[]>()` with a one-line doc comment (morph conflicts by surface, which is all they depend on; cleared past `MORPH_CONFLICT_MEMO_CAP` entries; exported for its test), and `const MORPH_CONFLICT_MEMO_CAP = 10_000`. Then a new `morphConflicts(surface)`: look up `morphConflictMemo.get(surface)`; on a miss, compute `probeMorphConflicts(surface)`, and if `morphConflictMemo.size >= MORPH_CONFLICT_MEMO_CAP` call `morphConflictMemo.clear()` first, then `set` it. On a hit and on a miss alike, return a fresh copy, `cached.map((c) => ({ ...c, sources: [...c.sources] }))`, never the stored array, since `collectAmbiguity` pushes these objects into its output. Leave `classifyConflicts`, `collectAmbiguity` and `parseWord` as they are, uncached (`morph-conflicts-memo.md`, item 3).
(2) In `src/parse/ambiguity.test.ts`, import `collectAmbiguity` and `morphConflictMemo` from `./ambiguity.js`, and add a `describe("morphConflicts memo", …)` after the existing one, with two cases. (a) Two calls of `collectAmbiguity("zazozon vuwalal.", tables)` give `deepEqual` results. (b) No real surface gives a morph conflict today (see the plan's survey), so plant one: inside `try` / `finally`, set `morphConflictMemo.set("zazozon", [{ surface: "zazozon", stage: "morph", sources: ["a", "b"], detail: "planted" }])`; call `collectAmbiguity("zazozon", tables)`, check it holds that conflict, then mutate the result (push to its `sources`, change its `detail`, push a second conflict onto the array); call again and `deepEqual` the second result against the planted conflict alone; and check the memo's entry is unchanged. In `finally`, `morphConflictMemo.delete("zazozon")`. `zazozon` parses as a word (the first existing case uses it), so `collectAmbiguity` reaches `morphConflicts` for it. Run `npm test -- src/parse/ambiguity.test.ts`, then `npm run verify -- --changed`, `npm run engine-diff -- --diff` (no difference) and `npm run round-trip -- --check` (no change), each in the foreground. Do not run the `lint:ageben` comparison: the conductor runs it on the merge.
**May edit:** `src/parse/ambiguity.ts`, `src/parse/ambiguity.test.ts`.

### Rule digest

> Story `morph-conflicts-memo` (epic `optimization.md`): memoize the morph ambiguity probe of a word by its surface. No output changes.
>
> - Output never changes: no lint line, parse, reading, realization, built page or generated file differs. A memo hit returns a fresh copy equal to what the uncached probe returns; the cap only clears the memo.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand; no prettier. A test file registers `beforeEach` / `afterEach` inside a `describe`, never at its top level. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 100 words): done: one line | files: count | check: the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`morph-conflicts-memo.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before M1's merge** (the pre-change tree):
  1. `npm run engine-diff -- --save --reuse`
  2. `time (npm run -s lint:ageben -- --no-cache > tmp/scratch/amb-lint-before.txt 2>&1)`, the time noted for the phase report

  The lint's exit code is not a check; only the file is compared.
- **M1:** its scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `time (npm run -s lint:ageben -- --no-cache > tmp/scratch/amb-lint-after.txt 2>&1)`, then `cmp tmp/scratch/amb-lint-before.txt tmp/scratch/amb-lint-after.txt`: it prints nothing. A difference is a stop: the change altered output.
  2. `npm run engine-diff -- --diff`: no difference.
  3. `npm run round-trip -- --check`: no change.
  4. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` again after it.

  The two lint timings, and the `src/round-trip/round-trip.test.ts` shard time if verify's log shows it, go in the phase report as information, not a check: the story expects about 5 s off the uncached lint and 4 s off that shard, and M1's own checks may share the machine with the "before" run.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. M1's commit, the two files: `morph-conflicts-memo M1: memoize morphConflicts by surface, bounded, returning copies [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
