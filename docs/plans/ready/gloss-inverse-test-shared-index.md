# Build the bare gloss index once in the gloss-inverse test

**Status:** READY, 2026-12-07; planned by the run queue.
**Epic:** `optimization.md`, the story `gloss-inverse-test-shared-index.md` (all of it): build the bare gloss index once in `src/parse/gloss-inverse.test.ts`, derive the line index from a copy of it, and pass it to `spellDocMisses`. Kind `refactor`, output unchanged (`optimization.md#charter`). Nothing is handed back.
**Related:** `src/parse/gloss-inverse.test.ts`, `src/parse/gloss-doc-misses.ts`, `src/parse/gloss-inverse.ts`.
**Depends on:** none.

## Implementation plan

One phase of one unit: two files, one cluster of edits to a test and the function it calls. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Checked on this worktree's fork of `main`, 2026-12-07:

- `src/parse/gloss-doc-misses.ts` (68 lines): `spellDocMisses(tables: ClassifyTables, dir: string = GRAMMAR_DIR): SpellMiss[]` at line 50 builds `const index = buildGlossIndex(tables);` at line 51. Its only callers are `scripts/spell-docs.ts` line 27 (`spellDocMisses(tables)`) and the test at line 354; neither passes `dir`.
- `src/parse/gloss-inverse.ts` (330 lines): `GlossIndex` (lines 40-49) holds `forms: Map<string, Set<string>>`, `roots: Map<string, Set<string>>`, `sakes?: Map<string, string>`, `ability?: string`. `buildGlossIndex(tables, extraLines = [])` (107-117) fills the bare index and calls `indexLineForms(index, extraLines, tables)` last, at line 115. `indexLineForms` (233-244) is **already exported**, so `gloss-inverse.ts` needs no change. It only adds to `index.forms` (line 237), and only after every bare form, so a copy of the bare index with `indexLineForms` run on it equals `buildGlossIndex(tables, lines)`, in map and set order too, when the copy keeps the bare index's key order and set order.
- `glossToAgeben` (line 326) reads the index only: `assemble` in `src/parse/gloss-assemble.ts` hands it to `leafCandidates` (`src/parse/gloss-leaf.ts` line 38), and neither file adds to it. So the tests that spell with a bare index never mutate it.
- `src/parse/gloss-inverse.test.ts` (393 lines): imports `buildGlossIndex` at line 8; `const tables = loadDefaultTables();` line 12; `const lines = [...new Set(docLines("docs/grammar"))];` line 37; `const index = buildGlossIndex(tables, lines);` line 38. **Eight** tests, not the story's four, build `const bare = buildGlossIndex(tables);`: lines 96, 110, 127, 149, 177, 214, 234 and 296. Each uses `bare` only as the third argument of `glossToAgeben`. The `spellDocMisses` test is lines 352-357 (`spellDocMisses(tables).length` at 354).

### Phases

- **P1 Share the bare index.** Units: G1. It is the only phase and the only unit, so no file is shared. Before launching G1, the conductor runs, in its own checkout (the pre-change tree), each in its own Bash call in the foreground: `npm run verify -- --baseline --reuse` (it falls back to a full baseline when it cannot reuse), then the "before" commands of [the checks](#checks). After the merge, the conductor runs the rest of [the checks](#checks) in order. This is the last phase. `npm run brief` warns `split` on G1; it is expected: the test's call needs the new parameter, so the two files are one change and the unit cannot split.

### Units

**G1 Build the bare gloss index once in `src/parse/gloss-inverse.test.ts`.**
Agent `worker`, `model: opus`, effort `medium`. No procedure. Design: `optimization.md#charter` (output never changes), `optimization.md#kinds` (`refactor`).
(1) Before any edit, in your unit worktree, each in its own Bash call in the foreground: `npm run engine-diff -- --save --reuse`; `npm run -s spell-docs > tmp/scratch/spell-docs-before.txt 2>&1`; `time npm test -- src/parse/gloss-inverse.test.ts` (note the wall time).
(2) In `src/parse/gloss-doc-misses.ts`, give `spellDocMisses` a third parameter, the prebuilt bare index: `spellDocMisses(tables: ClassifyTables, dir: string = GRAMMAR_DIR, index: GlossIndex = buildGlossIndex(tables)): SpellMiss[]`, delete the `const index = buildGlossIndex(tables);` line (51), and import `type GlossIndex` from `./gloss-inverse.js`. Add to its doc comment that a caller may pass the bare index it already built; it must be the bare index (no doc lines). `scripts/spell-docs.ts` keeps the default and is not edited.
(3) In `src/parse/gloss-inverse.test.ts`: build `const bare = buildGlossIndex(tables);` once at the top (beside line 38), then build the line index from a copy of it, `const index: GlossIndex = { ...bare, forms: copySets(bare.forms), roots: copySets(bare.roots) };` followed by `indexLineForms(index, lines, tables);`, where a small local helper `copySets` returns `new Map([...map].map(([key, set]) => [key, new Set(set)]))` so the keys and each set keep their order (the line index must equal `buildGlossIndex(tables, lines)` exactly, order included). Import `indexLineForms` and `type GlossIndex` from `./gloss-inverse.js`. Remove the eight `const bare = buildGlossIndex(tables);` lines inside the tests (96, 110, 127, 149, 177, 214, 234, 296) so each uses the shared `bare`; before removing each, confirm the test passes `bare` only to `glossToAgeben` (the survey found no test that mutates it; if one does, leave its own build and say so in the report). In the `spellDocMisses` test (352-357), call `spellDocMisses(tables, undefined, bare)`. Nothing else changes: no test is added, removed or renamed, and no assertion changes.
(4) Each in its own Bash call in the foreground: `time npm test -- src/parse/gloss-inverse.test.ts` (it passes; note the wall time beside the one from (1)); `npm run -s spell-docs > tmp/scratch/spell-docs-after.txt 2>&1`, then `cmp tmp/scratch/spell-docs-before.txt tmp/scratch/spell-docs-after.txt` prints nothing; `npm run verify -- --changed`; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change). Commit the two files together.
**May edit:** `src/parse/gloss-doc-misses.ts`, `src/parse/gloss-inverse.test.ts`.

### Rule digest

> Story `gloss-inverse-test-shared-index` (epic `optimization.md`): build the bare gloss index once in `src/parse/gloss-inverse.test.ts`, derive the line index from a copy of it, and pass it to `spellDocMisses`. No output changes.
>
> - Output never changes: no parse, reading, realization, built page, generated file or script output differs, and `npm run spell-docs` prints byte-identical output. No test is added, removed or renamed, and no assertion changes.
> - Engine checks: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Then `npm run round-trip -- --check`, which says whether the change raised the ratchet and writes nothing.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `docs/grammar/`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Match the surrounding code's formatting by hand; no prettier. Run `.ts` probes with `npx --no-install tsx`, in `tmp/scratch/`.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first. Run each long command (`npm test`, `npm run verify`, `npm run engine-diff`) in its own Bash call, in the foreground.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `docs/backlog/`, `docs/plans/`, `package.json`, and every file not on your **May edit** line.
>
> *Report* (about 100 words): done: one line | files: count | timing: the test file's wall time before and after | check: the `cmp` result, the `verify --changed` line, the `engine-diff --diff` line, the `round-trip --check` line | which of the eight tests kept its own build, if any | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

The story's Definition of Done (`gloss-inverse-test-shared-index.md`), run by the conductor in its own checkout, each in its own Bash call in the foreground.

- **Before G1's merge** (the pre-change tree): `npm run -s spell-docs > tmp/scratch/spell-docs-before.txt 2>&1`, and `npm run engine-diff -- --save --reuse`.
- **G1:** its timing, `cmp`, scoped `npm run verify -- --changed`, `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, per its items.
- **After the merge:**
  1. `npm run -s spell-docs > tmp/scratch/spell-docs-after.txt 2>&1`, then `cmp tmp/scratch/spell-docs-before.txt tmp/scratch/spell-docs-after.txt`: it prints nothing.
  2. `npm run engine-diff -- --diff`: no difference.
  3. `npm run round-trip -- --check`: no change.
  4. One full `npm run verify` against the phase's baseline. It runs the build and `npm test` (the story's last proof command), so it is the final check; don't run `npm test` or `npm run build` again after it.

  A difference in 1 to 3 is a stop: the change altered output. The phase report gives G1's before and after wall times for the test file.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

1. G1's commit, the two files: `gloss-inverse-test-shared-index G1: build the bare gloss index once in the gloss-inverse test [skip-cd]`.
2. The landing commit: the plan's consolidation and removal, and the epic's Status clause.

Expected: 2.
