**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (`hygiene --check source-size` lists none of the story's files): C1, C2; open.
- D2 (`engine-diff --save --reuse` before the first edit, `--diff` clean after the last): C1, C2; the start save is `--harness` on the phase's start baseline; open.
- D3 (`round-trip -- --check` passes): C3; open.
- D4 (`grammar-check` passes): C1, C3; open.
- D5 (`npm test` passes): C1, C2, C3; open.
- D6 (`verify -- --changed` passes, run once, last): C3; open.

- C1 (D1, D2, D4, D5): landable.
- C2 (D1, D5): landable.
- C3 (D2, D3, D4, D5, D6): landable.

Forecast: one phase (C1 and C2 are mechanical moves of about 350 and 510 lines; C3 is checks only), matching the story's size 1.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. **C1, split `src/parse/resolve.ts` (D1, D2, D4, D5).** Move the *Role pointers (pronouns.md#role-pointers)* banner group (`src/parse/resolve.ts:528-875`, 348 lines) to a new `src/parse/resolve-pointers.ts` with `npm run move-decl`, the banner by hand, a leading doc comment. Files: `src/parse/resolve.ts`, `src/parse/resolve-pointers.ts`, `scripts/grammar-sets.ts` (reads `RESOLVE_TIME_HINGES` through a dynamic `import("../src/parse/resolve.js")`, line 70 and 114), `src/grammar/sets.generated.ts` if it records the source module. Check with `deps --check-move`, `grammar-check`, `npm test -- src/parse/…`.
2. **C2, split `src/interpret/read.test.ts` (D1, D5).** Move the two doc-example audit `describe` blocks, *reader audit (R4)* (`src/interpret/read.test.ts:173-610`) and *reader audit (R8)* (`src/interpret/read.test.ts:933-1001`), about 507 lines, to a new `src/interpret/read-audit.test.ts` by a range-copy script (they are calls, not declarations, so `move-decl` cannot take them); move the shared helpers (`src/interpret/read.test.ts:14-24`, `160-171`: `tables`, `index`, `read`, `families`, `orders`, `frame`, `one`, `ListTerm`, `stanceList`, `asList`) to a new `src/interpret/read-test-helpers.ts` with `move-decl`, which both test files import. Record with `npm run test-doc-reads -- --write`.
3. **C3, checks (D2, D3, D4, D5, D6).** `engine-diff --diff`, `round-trip --check`, `grammar-check`, `hygiene --check source-size`, the full `verify` once, last.

## Open files

none

## Facts

- `npm run -s deps -- --split src/parse/resolve.ts "src/parse/resolve-pointers.ts:528-875"`: no load-time read across files; the new file imports `isNounSlot`, `nameKey`, `wholeStem` and the types `Anchor`, `Ctx`, `Filler`, `OpenClause` from `resolve.ts`, which imports back `RESOLVE_TIME_HINGES`, `anchorOf`, `bindNamedGroup`, `bindPointer`, `fillerKey`, `fillerWord`, `isConsequenceLinker`, `referentKey` (a function-only cycle, as `resolve-anaphor.ts` has).
- Of the Role pointers names only `RESOLVE_TIME_HINGES` has an importer outside `resolve.ts`: `scripts/grammar-sets.ts`.

## Decisions settled

- **Which group leaves `resolve.ts`** (autonomous, *Code shape*). The story's step 2 names the last two groups (1092-1561) for `src/parse/resolve-landmarks.ts`, and lets the owner take another group when `deps` shows them too tied to the head. They are: the *As-of resume* group holds the stage's driver (`considerWord`, `resolveVisitor`, `buildResolve`, `fillAnswers`, `resolve` itself), so the new file would import 33 names back from `resolve.ts`, and the public `resolve` and `resolveVisitor` would live in a file named for landmarks. The *Role pointers* group is self-contained instead: the head reads nothing from it, it reads three functions and four types from the head, and an earlier refill measured the same split (`resolve-role-pointers-split`). `resolve.ts` drops to about 1215 lines; the new file is `src/parse/resolve-pointers.ts`, in place of `resolve-landmarks.ts`.
- **Which tests leave `read.test.ts`** (autonomous, *Code shape*). The story's `^test(` account does not reproduce (the tests sit in `describe` blocks). The one topic of about a third of the file is the two doc-example audits, R4 and R8; the new file is `src/interpret/read-audit.test.ts`, and the shared helpers go to `src/interpret/read-test-helpers.ts`.
