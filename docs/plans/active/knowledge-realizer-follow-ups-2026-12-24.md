# knowledge-realizer-follow-ups-2026-12-24: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight done).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (every item of Part 1 fixed or dropped): C1, C2, C3; open
- D2 (a test for each fixed item of Part 1): C1, C2, C3; open
- D3 (`slice.test.ts` within 5 s, or its row): C3; open
- D4 (every item of Part 2 fixed or dropped): C4; open
- D5 (each Part 2 sentence a test, no gap from `realize`): C4; open
- D6 (`engine-diff -- --diff` changes only what a fixed item names): C4; open
- D7 (every item of Part 3 fixed or dropped): C5; open
- D8 (the old names gone from `src/`, `engine-diff` changes ids only): C5; open
- D9 (`round-trip -- --check` and `npm test` pass): C5; open
- D10 (`npm run verify -- --changed`): each cluster, and the full `verify` at the end; open

Clusters:

- C1 (D1, D2): landable. The taxonomy rule: `src/knowledge/taxonomy.ts`, its test, `scripts/taxonomy-pack.ts`, `data/packs/`, `docs/meta/knowledge-store.md#taxonomy`.
- C2 (D1, D2): landable. An entry's standing from its members, and the clause a frame hosts: `src/interpret/read.ts` (`allReadings`), `src/knowledge/entry-type.ts`, `pack.ts`, `rule-map.ts`, `src/plan/read-plan.ts`.
- C3 (D1, D2, D3): landable. Method cycles across packs, a plan in structural search, the slice test's time: `src/knowledge/methods.ts`, `store.ts`, `pack.ts`, `admission.ts`, `slice.test.ts`, `src/search/`.
- C4 (D4, D5, D6): landable. Hooks and resumes: `src/parse/gloss-structure.ts:205-360`, `src/interpret/read.ts:325-500`, `src/interpret/read-terms.ts:810-840`, `src/realize/link-linker.ts`, `src/realize/terms.ts:225-345`.
- C5 (D7, D8, D9): landable. The rename, by one script: about 70 files under `src/`, `scripts/`, `data/` and `docs/grammar/` (row ids in marks).

Forecast: 2 phases, as `size` says; one if C5's script runs clean.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In this order, each with the files its *Work map* line names:

- C1 (D1, D2, D10): the taxonomy.
- C2 (D1, D2, D10): standings and hosted clauses.
- C3 (D1, D2, D3, D10): cycles, plans in search, the slice test.
- C4 (D4, D5, D6, D10): hooks and resumes.
- C5 (D7, D8, D9, D10): the rename.

## Open files

None.

## Facts

- The admission item was settled by `store-hash` (`46e8a3dd6`): `GateReport.unsupported`, and `asks` makes such an entry wait.
- Measured for C1: dropping the senses whose root above is of another lexicon `kind` adds 45 kinds, 43 of them true (false: *galaxy* a herb, *softball* a baseball). Dropping the senses that reach no root as well adds 127 more, about 18 of them false (*stick* a butter, *mushroom* a cloud).
- `slice.test.ts` takes 13.2 s alone.
- Approach check: preflight: kept, the 12 items are different fixes, not cases of one recipe.

## Decisions settled

- **What the taxonomy drops** (autonomous, lexicon detail): a sense whose root above is of another `kind`, as the item proposes; and for a root of the kind `creature` a sense that reaches no root too, since *cat* and *horse* need it and that lexicon kind already says the root is an animal. The pairs WordNet gets wrong are a short list in the code, *police* and *deaf* as groups among them: the root names one officer, so it gets no sentence.
- **A genitive on a kind** (autonomous, combining readings): it is read on the kind. `universals-domains.md#kind-reference` makes the kind one individual, named as a person is, and `social-ties.md#genitive` puts `om` on the nearest noun before it, a named one too (`zazozon om blalazun`).
- **The names of Part 3** (autonomous, code shape): the role's job, as `subjectCoord` has it: `adjectiveCoord`, `adverbCoord`, `adjectiveCoordPart`, `adverbCoordPart`, `adjectiveJoinClose`, `adverbJoinClose`, `verbJoinClose`, `adjectivePackage`; `perLetter` becomes `perWordRole`.
