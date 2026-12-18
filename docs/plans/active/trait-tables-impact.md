# trait-tables-impact: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster is on the branch yet).

Forecast: one phase. The clusters read about 27k tokens (`outline --cluster`, about 88k with edits and checks); no fixed phase applies (no grammar row changes, one engine read). The story's `size` of 1 stands.

## Work map

- D1 (cells from rows in view, each with its cite or marked override): C2, open.
- D2 (`--trait KEY=VALUE` derives again and prints what moves, writes nothing): C1, C2, open.
- D3 (`--trait` errors: a value the trait does not take, no row in view that states traits): C2, open.
- D4 (`wrap`, `composesWith` still marked *hand-written*): C2, open.
- D5 (a test holds one `--trait` report on one family to the cells that move): C2, open.
- D6 (the `--impact` bullet in `grammar-tables.md` *Tools*): C3, open.
- D7 (`npm run verify -- --changed` passes): every cluster, open.

- C1 (D2): landable (an internal parameter, no caller changes shape).
- C2 (D1, D2, D3, D4, D5): landable (the report and its test land together).
- C3 (D6): landable (docs only).

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D2, D7), the pair table over given family rows: `src/parse/scope-profiles.ts` (`derivePairRows`, `deriveAll`, `derive`'s use of `PROFILES` at 280, `PROFILE` at 187), `src/parse/scope-rows.ts` (`fillProfiles`, `familyProfile`, which read the registry's family rows). `derivePairRows` takes optional family rows, so the impact report derives the table again with a trait set; with none it is today's table.
2. C2 (D1, D2, D3, D4, D5, D7), the report: `scripts/lib/grammar-rows-impact.ts` (`engineLines` at 416-437, `ENGINE_TABLES`, `ImpactDeps`), a new `scripts/lib/grammar-rows-impact-cells.ts` for the derived cells and the trait trial if the file passes its size limit, `scripts/lib/grammar-rows-impact.test.ts`, `scripts/grammar-rows.ts` (the `impact` flag at 192-206, args at 233-257, `runImpact` at 994-1024). Reads `src/grammar/traits.ts`, `src/parse/boundaries.ts`, `src/parse/discourse-slots.ts`, `src/grammar/expand.ts` (`writeTraitRows`) without editing them.
3. C3 (D6, D7), the docs: `docs/meta/grammar-tables.md:149` (the `--impact` bullet).

## Open files

none.

## Facts

- The box table derives from `BOXES` (each nested kind's box) and `TRAVELERS` (each column's traveler) in `src/parse/boundaries.ts`, with `BOUNDARY_CITES` and `BOUNDARY_OVERRIDES`; the carry table from `SLOTS[id].carry` in `src/parse/discourse-slots.ts`, with `SLOT_CITES` and `SLOT_OVERRIDES`. Neither reads a grammar row's `traits`. A family row reaches the box table through its `boundaryColumn` (and its stated `boundaryCells`), and the carry table through `carries.slot` (`carriesOf`, traits.ts).
- A family row's traits derive, in `deriveFamilyRow` (traits.ts): `seat` (reach), `order` (order, `orderCite`), `remark` (layer, `layerCite`), `escapes.holder` (owner, `ownerCite`), `asks` (layer), each member's ground cases (member layer, `caseCites`), `carries` (layer and carry, `carryCite`; override `carrySlot`), `inShortReply` (layer; override `shortReply`). A missing cite throws.
- `GRAMMAR_FILES` has the word-kind and shared traits written out (`writeTraitFiles`); the traits themselves are on `GRAMMAR_SOURCES` rows (`seats`, `endings`, `complementOf`, `retired`, `members`, `anaphor`, `sharedAfter`, a partner's `offset`).

## Decisions settled

1. **Which box and carry cells a family reaches** (review later, medium). The box and carry tables derive from the traits of their own rows (the nested kinds' boxes, the columns' travelers, the slots' classes), which the epic put in the parse files, not on grammar rows. Options: (a) the report lists, for a family in view, the cells of its `boundaryColumn` and of its carried slot, each with its cite or marked override, and names the traits they read; `--trait` sets a trait on the named family rows only, so a box or slot cell moves only through what the family derives (its `carries` slot), and the report says the box table reads no row trait; (b) NAMEs also select `box.<kind>`, `traveler.<column>` and `slot.<id>`, and `--trait` sets their traits too; (c) a family's own traveler derives from its traits, an engine change the epic's *no reading change* rules out. Recommendation (medium): (a), since it reports what the engine would do, and a box or slot trait is a change to the parse file whose own tests show its cells. Recorded in the agent decisions ledger.
2. **What an override that disagrees is** (autonomous, code shape). Under a trait change an override disagrees when the rule would now give its value (it is redundant) or the row no longer derives the field it overrides (`carrySlot` with no `carries`); a field the change derives with no cite on the row (`needCite`) prints as a cite the change needs. Reason: each is an edit the author would have to make with the change.
3. **The keys `--trait` takes** (autonomous, script flags). `reach`, `order`, `layer`, `owner`, `carry` and `doubling`, each with its `TRAIT_*` values; it applies to the family rows in view, and is an error when none is in view. Reason: these are the traits a row states (`Traits`, traits.ts).
