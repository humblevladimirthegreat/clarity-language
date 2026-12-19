**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster built yet).

## Work map

- D1 (the `structural-search.md#numbers` rule in `src/interpret/match.ts` under `infer`, naming `infer`): C1, open.
- D2 (tests: *more than*, *at most*, a range; another unit, another number kind, a vague amount; `infer` off): C1, open.
- D3 (the comparison follows the teaching sections, cited by anchor in the code's comment): C1, open.
- D4 ([matching](../../meta/interpreter.md#matching) states the rule under its `infer` bullet): C2, open.
- D5 (`npm run verify -- --changed` passes): C1 and C2, open.

- C1 (D1, D2, D3, D5): landable.
- C2 (D4, D5): landable.

Forecast: one phase (C1 about 8k, C2 under 1k by `outline --cluster`), as the story's `size` of 1 says; no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D1, D2, D3, D5): move the range helpers into `src/interpret/value.ts`, then the rule and its tests.
   - `src/interpret/translate-helpers.ts:84-140`: `infinity`, `stemInfinity`, `Range`, `End`, `against`, `inRange` move to `value.ts` with `npm run move-decl`; `detailRange` stays (it writes the solver's `rng(…)` text) and builds on a new `numberRange` in `value.ts`.
   - `src/interpret/value.ts`: gains the moved helpers and `numberRange(detail)` (the ends and the `Range` of a number detail's nested `range` detail).
   - `src/interpret/match.ts:171-206`: `detailMatch` gains the `infer` rule (a query number detail carrying a range fits a target number detail with no range whose value lies in it), the switch pushed as `infer`; header and `Switch` comments name it.
   - `src/interpret/match.test.ts`: one `describe` block, its sentences checked in one `parse.mjs` call.
2. C2 (D4, D5): `docs/meta/interpreter.md:145` (the `infer` bullet of Matching) states the rule.

## Open files

none.

## Facts

- The reader puts a range on a number detail: the first end is the detail's number word, and a nested detail `kind: "range"` (`key: "hookJob:span"`, its one word the hook, `oel` / `uel` / `uol` / `ual` / `aol` with an ending) hosts the second end as a `number` term. A measure's number detail sits on the unit noun (`b-meter`), so the term match has matched the unit by root before the details are compared.
- `inRange(value, range)` (now in `translate-helpers.ts`) already decides a value against a range for the solver's `within` and `fitsQuestion` (`src/interpret/solve-questions.ts`); a fuzzy or question ending reads as its hook. ±∞ is a digitless `e` on `+` / `-` (`grawal`, `gruwal`).
- `numberMarkerIdentity` gives `+` and `-` different identities, so the kind check is on the values (`compareValues` orders scalars of one percent kind and ranks), not `sameNumberKind`.
- Probed forms (one `parse.mjs` call, all parse): stated `zazozon bozerom grarel vowurol.` (7 m), `… gragel …` (3 m), `… grahul …` (4 m); *more than 5 m* `zazozon bozerom grawal uel grazal vowurol.`; *at most 5 m* `zazozon bozerom gruwal oel grazal vowurol.`; *3 to 5 m* `zazozon bozerom gragel oel grazal vowurol.`; another unit `zazozon bugorum grarel vowurol.`; another kind `zazozon bozerom grorel vowurol.` (7th); a count `zogozelx grazal oel grawal vuzuvem.` against `zogozelx grarel vuzuvem.`; a vague amount `zogozelx thubom zol gral vuzuvem.`; an about value `zazozon bozerom grazam vowurol.`.

## Decisions settled

- **Which sections the code cites** (autonomous, Following the grammar): the forms that compare against a value are taught in [rays](/open-ranges#rays) and [ranges of numbers](/ranges#number-ranges), the vague amount in [vague amounts](/vague-amounts#vague-amounts); [comparatives](/comparatives) teaches ranking between named things, never against a stated value, so the code cites the sections that teach each form, as D3 asks.
- **An *about* value** (autonomous, Following the grammar): a stated value with `-m` (`grazam`) fits no comparison, since it states no exact value and a wrong fit would look exact; a query's fuzzy ends read as their hook, as `inRange` reads them for the solver.
- **Where the range helpers live** (autonomous, Code shape): `value.ts`, which the matcher and the translator both import, so the matcher takes no import from the translator's helpers.
