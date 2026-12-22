# forms-job-role-letters-rows

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (slots name roles by job, a bare letter does not compile, the slot conversion gone): C1, open.
- D2 (classification keys and id keys name the job, in rows, classification table, translation table, fixtures; coverage test passes): C2, open; C3 the reading values and keys built from a role the words story left for this story.
- D3 (`npm run engine-diff -- --diff` reports no reading changed on the untraded tree): every cluster, checked at C2's end and the landing.
- C1 (D1): landable. The row types and their readers flip together with the rows (by script), so no row reads a letter and none half-moved.
- C2 (D2): landable. The ids and keys are renamed by one map, applied to every file that holds them in one commit.
- C3 (D2): landable. Each site and its consumers flip together.

Map of C1, the slots: the types `Letter` and the `letters`, `seats`, `skip`, `part` and `unit` (`h`) fields in `src/grammar/types.ts` (about lines 28, 148-234, 355-400, 835-860); their readers `src/parse/slot-match.ts` (`slotRoles` at 29, `rowUnitKind` at 369, uses at 278 and 315), `src/parse/enforce-rows.ts` (86, 135, 571, 794), `src/grammar/expand.ts` (85, 200-260), `src/grammar/render.ts` (102, 206, 250, 329, 454), `src/grammar/check.ts` (329, 543), `src/forms/drill-sets.ts` (91), `scripts/lib/grammar-rows-impact-cells.ts` (118), `scripts/lib/design-search/count-rows.ts` (121, 214), `src/parse/role-jobs.ts`, `src/parse/types.ts` (29, `RolePartLetter`), `src/parse/tokens.ts`, `src/parse/gloss-inverse.ts`; the rows of the 66 row files under `src/grammar/` (about 600 slot letters, 35 `seats`/`skip` lists, 6 `unit: ["h"]`, 2 `part` lists), by one script; the tests under `src/grammar/` that write slots (`render.test.ts`, `check.test.ts`, `expand.test.ts`, `check-slots.test.ts`, …); the golden `src/grammar/fixtures/expand-rows.jsonl` by `UPDATE_GOLDEN=1`; the section stamps by `npm run grammar-rows -- --render` and `--confirm`. Size by `outline --cluster`: ~99k.

Map of C2, the ids and keys: about 150 row ids that hold a role letter (`overlay.plan.th`, `overlay.clauseHinge.g.because`, `pointer.part.z`, `role.part.h`, `word.plural.d`, `number.pos.v`, `join.plural.v`, `reserved.sameRoleExtraNoun.b`, `reserved.standInRole.v`), built in `src/grammar/registry.ts` (116, from the overlay row's `pos`) and `src/parse/construction-trace.ts` (31, 57, 114-124, 175); about 50 classification and id keys in the rows (`overlay:plan:th`, `slot:th`, `unit:h`), built in `src/interpret/classes.ts` (205-210), `src/parse/scope.ts` (292-448), `src/interpret/read.ts` (308, 467); the overlay row's role read from `data/lexicon-overlays.csv` in `src/parse/classify.ts` (103-107, 510, 531, 1073), with `src/root-tails.ts` (195) and `src/parse/overlay-grade.ts` (38), which test it against `th`; and every file holding one of the old strings (about 155: under `src/grammar/`, `src/interpret/` with its fixtures `src/interpret/fixtures/`, `src/realize/`, `src/parse/`, `src/spec/`, `src/forms/`, `src/round-trip/`, the golden `src/grammar/fixtures/expand-rows.jsonl`, `src/grammar/agent-rulings.tsv`, `data/job-frequency.csv`, `data/design-search-backtest.json`, `data/design-search-pins.json`, `scripts/class-row.ts`, `scripts/lib/class-row.test.ts`, `scripts/lib/backlog-clusters-fixture.txt`, `docs/meta/parser-pipeline.md`, and the rendered row blocks of the grammar pages under `docs/grammar/`, refreshed by `npm run grammar-rows -- --render --write`). Size: one rename script plus the key builders, ~60k, more if tests need more than the map.

Map of C3, the values and keys built from a role (each site carries the comment *forms-job-role-letters-rows removes this*): `src/interpret/read-terms.ts` (61-76, 240, 763, 879), `src/interpret/read-context.ts` (132-133, 179, 203, 227, 466, 490), `src/interpret/read.ts` (381, 521, 558, 594-595, 1167), `src/parse/resolve-pointers.ts` (171), `src/parse/enforce-structure.ts` (366-370, 683, 997, 1083), `src/interpret/reply-clause.ts` (215-221, 410), `src/parse/hook-jobs.ts` (155-156), `src/lint/word-order.ts` (99-100), `src/round-trip/fields.ts` (82-88), the rule names and CST labels of `src/parse/grammar/np-rules.ts` (80-168), `src/parse/grammar/vp-rules.ts` (220), `src/parse/grammar/unit-rules.ts` (209), `src/parse/grammar/package-rules.ts` (119-131), and each consumer of the values they write (`values.part`, `values.pos`, `letter`) under `src/interpret/` and `src/realize/`. Size: ~70k.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1): `src/grammar/types.ts`, `src/parse/slot-match.ts`, `src/parse/enforce-rows.ts`, `src/grammar/expand.ts`, `src/grammar/render.ts`, `src/grammar/check.ts`, `src/forms/drill-sets.ts`, `scripts/lib/grammar-rows-impact-cells.ts`, `scripts/lib/design-search/count-rows.ts`, `src/parse/role-jobs.ts`, `src/parse/types.ts`, `src/parse/tokens.ts`, `src/parse/gloss-inverse.ts`, the row files under `src/grammar/`, `src/grammar/fixtures/expand-rows.jsonl`, the grammar pages' section stamps under `docs/grammar/`.
2. C3 (D2): `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/parse/resolve-pointers.ts`, `src/parse/enforce-structure.ts`, `src/interpret/reply-clause.ts`, `src/parse/hook-jobs.ts`, `src/lint/word-order.ts`, `src/round-trip/fields.ts`, `src/parse/grammar/np-rules.ts`, `src/parse/grammar/vp-rules.ts`, `src/parse/grammar/unit-rules.ts`, `src/parse/grammar/package-rules.ts`, and their consumers under `src/interpret/` and `src/realize/`.
3. C2 (D2, D3): `src/grammar/registry.ts`, `src/parse/construction-trace.ts`, `src/interpret/classes.ts`, `src/parse/scope.ts`, `src/parse/classify.ts`, `src/root-tails.ts`, `src/parse/overlay-grade.ts`, and every file holding an old id or key: `src/grammar/`, `src/interpret/`, `src/realize/`, `src/parse/`, `src/spec/`, `src/forms/`, `src/round-trip/`, `data/job-frequency.csv`, `data/design-search-backtest.json`, `data/design-search-pins.json`, `scripts/class-row.ts`, `scripts/lib/class-row.test.ts`, `scripts/lib/backlog-clusters-fixture.txt`, `docs/meta/parser-pipeline.md`, `docs/grammar/`.

## Open files

none

## Facts

- The lookup is `src/parse/role-jobs.ts`: `RoleJob`, `ROLE` (`ROLE.stance`), `roleJob`, `isRole`, `roleCode(pos)` (the default inventory's spelling, for a code or key), `roleOfCode(code)`, `roleOfCodeIn(code)`, `roleSpelling(pos, inventory)`. A word's role `Pos` is a `RoleJob`. The jobs: z `subject`, d `object`, b `extraNoun`, v `verb`, g `adjective`, w `nextDescriber`, h `adverb`, th `stance`, x `joiner`, y `act` (`src/grammar/forms/role-letter.ts`).
- The precedent is `forms-fixed-codes` (endings): `endingSpellings` in `src/grammar/render.ts` spells a slot's endings for the page, so a slot's rendered text did not move; ids and class keys that held an ending took its job (ledger line `forms-fixed-codes-2`).
- `data/lexicon-overlays.csv`'s `pos` column also holds `gl`, `bl` and `cite`, which are not roles; `data/lexicon-published.csv`'s `english_by_pos` holds `v:die`-style keys (30 rows), read by `src/lexicon-search.ts` (`parseEnglishByPos`).
- The `letters` of a shape atom or a shape value (`letters: "digit"`) are not role letters and stay.
- The readings' formatted text (`formatReadings`, `src/interpret/cli.ts`) prints frame keys and values, so the `read` kind of `engine-diff` changes wherever a renamed key or value appears.

## Decisions settled

1. **Slot field names** (review later, high): a slot's `letters` becomes `roles` (and a word rule's `letters` too), holding `RoleJob`s; `seats`, `skip` and `part` keep their names and hold `RoleJob`s; the unit kind `h` becomes `adverb`, the parser's own. A field named `letters` holding `stance` would read wrong, and the shape atoms keep a `letters` field of their own. Ledger `forms-job-role-letters-rows-1`.
2. **Ids and keys** (review later, high): every row id, `classKey`, `idKey` and other key that holds a role letter takes the job in its place (`overlay.plan.stance`, `overlay:plan:stance`, `pointer.part.subject`, `slot:stance`, `unit:adverb`), as `forms-fixed-codes-2` did for the endings; the close story's trade test holds every row key and classification key across a trade, which a key built with `roleCode` would fail. Ledger `forms-job-role-letters-rows-2`.
3. **The overlay CSV's `pos`** (review later, medium): `data/lexicon-overlays.csv` keeps its letters, which spell the overlay's form with its sense form (`th` + `unam`) and which retie respells; the loader (`src/parse/classify.ts`) reads them through `roleOfCodeIn` once, and the ids and keys built from an overlay row name its role by job. The same for `english_by_pos` keys in `src/lexicon-search.ts`. Ledger `forms-job-role-letters-rows-3`.
4. **Rendering a slot** (autonomous, code shape): `slotString` spells a slot's roles with `roleSpelling(role, defaultFormInventory())`, as it spells endings, so a page's rendered slot text does not move.
5. **The engine-diff check** (autonomous, following the Done item): the diff's differences must all be renamed ids, keys and values: the owner applies the rename map to the base side of `tmp/logs/engine-diff.txt` and every pair must then match.
