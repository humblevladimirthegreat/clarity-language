# forms-job-role-letters-words: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

## Work map

The Definition of Done of `forms-job-role-letters-words.md`:

- D1: a word's role typed as its job; `word.peggy` writes the job; one lookup module; the role-letter types of `src/interpret/host.ts` and `src/lexicon-search.ts` that type or a subset. Clusters C1 (the module), C3 (the type and the peggy), C5 (`lexicon-search.ts`), C4 (`host.ts`). Open.
- D2: no engine code reads a word's role by its letters. Clusters C2 (callers through the lookup) and C3 (the flip makes a letter test fail to compile). Open.
- D3: the rows' slots and the keys as they were; one conversion from a slot's letter to its job where a word is matched to a slot, its comment naming `forms-job-role-letters-rows`. Cluster C3. Open.
- D4: a parser message, morph gloss or inspect card shows the same role spelling, spelled through the lookup. Clusters C2 (the string sites) and C3 (the tests). Open.
- D5: `npm run engine-diff -- --diff` reports no reading changed. Cluster C6. Open.

- C1 (D1): landable (a new module that nothing reads yet).
- C2 (D2, D4): landable (callers name `ROLE.<job>` while `ROLE`'s values are still the letters, so no reading moves).
- C3 (D1, D2, D3, D4): not landable (the flip of `Pos`, `ROLE`, the peggy and every producer is one change, landable only once its tests pass).
- C5 (D1): landable.
- C4 (D1): not landable (a claim's role keys flip at once, landable only once its tests pass).
- C6 (D5): landable.

Forecast: C1 ~3k, C2 ~90k (the 247 compile sites at ~70k by `outline --cluster` on their slices, plus the string sites), C3 ~80k, C5 ~15k, C4 ~110k (the 315 compile sites at ~93k, plus string sites), C6 ~30k: about 330k of cluster context, two working contexts after this map, so 3 phases with the map phase; the story's `size` is 3, so no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the lookup** (D1). New `src/parse/role-jobs.ts` and `src/parse/role-jobs.test.ts`, after `src/parse/ending-jobs.ts`. Reads `src/grammar/forms/role-letter.ts` (the table), `src/forms/inventory.ts` (`defaultFormInventory`, `formOfJob`, `jobOfFormIn`).
2. **C2, callers through the lookup** (D2, D4), `Pos` still the letters. The 38 engine files the trial flip of `Pos` failed to compile (the list is `tmp/scratch/c2-files.txt` if this checkout still has it; else flip `Pos` in `src/parse/types.ts:32` to the job names, run `npx --no-install tsc --noEmit -p .`, and restore): most in `src/parse/` (`morph-gloss-labels.ts` 20, `enforce-structure.ts` 19, `tokens.ts` 17, `resolve.ts` 15, `classify.ts` 15, `scope.ts` 14, `sentence-build.ts` 13, `enforce-word.ts` 12, `construction-trace.ts` 10, …) and `src/interpret/` (`read-context.ts` 13, `read.ts` 10, `read-terms.ts` 10, `reply-clause.ts` 6, …), plus `src/tts/plan.ts`, `src/lint/word-bank-docs.ts`, `src/lint/ageben-docs.ts`. Then the sites the compiler does not catch: letter sets and arrays tested against a word's role (`ROLE_FRAME_POS` in `src/parse/resolve.ts:52`, `CLAUSE_ROLE_POS` in `src/parse/classify.ts:1068`, `NUMBER_POS` in `src/parse/construction-trace.ts:95`, `HOST_POS` in `src/lint/ageben-docs.ts:145`, `src/parse/gloss-leaf-sake.ts:31`, `src/parse/morph-gloss.ts:441`, `src/parse/enforce-recast.ts:6`, `src/parse/enforce-word.ts:19`, `src/interpret/read-recast.ts:17`, `POS` of `src/parse/gloss-inverse.ts:38`), and the strings built from a word's role (template literals, `+`, a role passed as a `string` key), about 128 template hits over 50 files, most of them not a word's role.
3. **C3, the flip** (D1, D2, D3, D4). `src/parse/types.ts:32` (`Pos`), `src/parse/role-jobs.ts` (`ROLE` to the jobs, the functions' bodies), `src/grammar/shape-rows.ts` (each `pos: { code: "pos" }` of a `form.roleLetter` part to `pos: { job: "pos" }`, `RolePrefix.1`, `RolePrefix.2` at about lines 607-608, `prefixedWord.*` at about 69-80, and the rest), the hand-written initializer of `src/parse/word.peggy` (`bodyPosOk`, lines 4-8: `pos === "h"`, `pos === "g"`), `npm run generate:word`, every other producer of a word's `pos` (the closed words and pronouns of `src/parse/word.ts`, `src/parse/tokens.ts`, `src/realize/numbers.ts:98` `pos as Pos`), the slot match (`src/parse/slot-match.ts`), and the tests that hold a word's `pos` to a letter.
4. **C5, `lexicon-search.ts`** (D1). `src/lexicon-search.ts:10-14` (`ROLE_LETTERS`, `RoleLetter`) and `:144` (`POS_PREFIXES`), `src/english-helper/lexicon.ts:11-66`, their tests.
5. **C4, a claim's roles** (D1). `src/interpret/host.ts:25` (`RoleLetter`) and `src/interpret/types.ts:78` (`roles: Partial<Record<"z" | "d" | "b", Term>>`) to `Extract<Pos, "subject" | "object" | "extraNoun">`; the 315 compile sites the trial flip found, about half in tests (`read.test.ts` 43, `read-audit.test.ts` 28, `translate.ts` 25, `translate-helpers.ts` 18, `src/game/host.ts` 18, `read-values.test.ts` 14, …), and the uncaught ones: the `["z", "d", "b"] as const` loops (`src/interpret/translate*.ts`, `solve.ts:230`, `solve-questions.ts:55`, `actions.ts:136`, `coverage.ts:196`, `run.ts:173`, `cli.ts:131`, `src/game/host.ts:30`, `src/game/engine.ts:258`, `src/realize/meaning.ts:62`, `src/realize/frames-binder.ts:144`, `src/realize/details-island.ts:15`, `src/english-helper/analyze.ts:509`), and each place a claim's role key becomes a string (the solver's atoms `${r}(…)` in `src/interpret/translate.ts:469`, the reading text of `src/interpret/cli.ts:131`): those keep the letter through `roleCode`.
6. **C6, the close** (D5). `npm run engine-diff -- --diff` (the start record is saved), the full `verify`, the Definition of Done checked, the handoff deleted.

## Open files

none.

## Facts

- The lookup module is `src/parse/role-jobs.ts`, after `src/parse/ending-jobs.ts`: `ROLE_SET = "form.roleLetter"`; `type RoleJob` (`"subject" | "object" | "extraNoun" | "verb" | "adjective" | "nextDescriber" | "adverb" | "stance" | "joiner" | "act"`, the table's order, written out by hand since `grammar-sets` makes no type for a `form.*` table, and held to the table by its test); `ROLE`, each role by its job; `roleJob(pos)`, `isRole(value)`, `roleCode(pos)` (the default inventory's spelling, for a code or key built from parts), `roleOfCode(code)` (the role a code's letters spell; the slot conversion), `roleSpelling(pos, inventory)` (what a learner sees).
- The migration runs in two steps so each commit is green: in C1 and C2 `ROLE`'s values are the letters (`ROLE.subject` is `"z"`, typed as the literal, so a test of it narrows as the letter did) and `Pos` is the letters; in C3 `ROLE`'s values become the jobs, `Pos` becomes `RoleJob`, and every site C2 moved compiles unchanged. A letter test C2 missed then fails to compile.
- The trial flip of `Pos` (phase 1) gave 247 errors: 236 TS2367 (a comparison of a role with a letter), 4 TS2345, 4 TS2322, 3 TS7053. Its column points at the comparison's start, so a script can replace the first role-letter literal at or after it with `ROLE.<job>`. No `case "z":` on a role failed.
- The trial flip of a claim's roles (`src/interpret/types.ts:78` and `host.ts:25`) gave 315 errors, about 155 of them in tests.
- `engine-diff`'s `read` kind records the text `npm run reading` prints, so a claim's role printed by its key must stay the letter (`roleCode`).
- The start record of `engine-diff` is saved (`tmp/state/engine-diff.json`, of `cb0984839`).
- Approach check: preflight: kept, the work list is one set's flip across fields, not three or more cases of one recipe.

## Decisions settled

1. **Where a claim's roles go.** The Definition of Done names `src/interpret/host.ts`'s `RoleLetter`, which is the key type of a claim's roles (`src/interpret/types.ts:78`), so C4 flips a claim's roles to the jobs in this story; where a claim's role meets a key or the solver's atoms, which keep their letters until `forms-job-role-letters-rows`, the letter comes from `roleCode`. Autonomous (following the story).
2. **The two-step migration** (Facts). Autonomous (code shape).
3. **`RoleJob` written out by hand**, held to `form.roleLetter` by the module's test, not generated by `grammar-sets`, which makes no type for a `form.*` table. Autonomous (code shape).
