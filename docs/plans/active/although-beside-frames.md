# although-beside-frames: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`npm test` on the three translate test files): C1, open.
- D2 (`engine-diff -- --diff` changes only sentences with a say word before *although* or *even if*): C1, open.
- D3 (`round-trip -- --check`): C1, open.
- D4 (`npm test`): C1, open.
- D5 (`verify -- --changed`): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one phase, C1 at about 53k by `outline --cluster`, which matches the story's `size` of 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): the guard asks the pair table, and a say word before *although* or *even if* is one `say` term. Files: `src/interpret/translate-although.ts`, `src/interpret/translate-although.test.ts`, `src/interpret/translate-steps.ts`, `src/interpret/translate-say.ts` (`sayData` writes the term; the story's file list leaves it out), `src/interpret/translate-helpers.ts` (`RESERVED`), `src/interpret/translate.test.ts`, `src/grammar/dependents/hinges.ts` (row 59's text says a say word stays left), `src/spec/fixtures/lending.findings.md`, `docs/meta/solver.md`.

## Open files

None.

## Facts

- `sayData` runs before `frameCombinationWhy`, so a say word over *although* never reaches `althoughAlone`.
- `pairFrame` throws on a universal (`joinSeries:everythingBut`, `joinSeries:not:kind`) and on a `standalone` frame (`joinSeries:not:standalone`).

## Decisions settled

- **The term for *even if* under a say word** (autonomous, combining readings; medium): `evenif(C, O)`, beside `although(C, O)` for plain *although*. Outside a say word the two share the marker `although(C, O)` and differ in whether `holds(C)` is claimed. Under a say word no part holds, so one shared term would lose the difference `because-and-iff.md#unless-and-even-if` states.
