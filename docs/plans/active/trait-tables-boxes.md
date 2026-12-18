# trait-tables-boxes: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).

## Work map

- D1: `seat`, `order`, `remark`, `escapes.holder`, `asks` and the channel's member cases derived from `traits`, written fields gone. C1.
- D2: each nested kind has a `box` trait, each traveler column its traits. C2.
- D3: `BOUNDARIES` derived with cited overrides, the written table the test's fixture. C2.
- D4: decision 1 of `trait-tables.md#open-decisions` (a), a cite map beside the overrides. C2 (box cells), C1 (profile cites on the trait fields).
- D5: `docs/meta/interpreter.md` (*Boundaries*, *Pair table*) describes the derivation. C3.
- D6: `npm run engine-diff -- --diff` shows no difference. End of phase.
- D7: `npm run grammar-rows -- --check` passes. End of phase.
- D8: `npm run unassigned-rows -- --check` passes. End of phase.
- D9: the `expandRows` snapshot test passes. End of phase (family rows are not in it).
- D10: the pair test (`src/parse/scope-profiles.test.ts`) passes. C1.
- D11: the derived-equals-written boundary test passes. C2.
- D12: `npm run verify -- --changed` passes. Each cluster.
- D13: `npm run build` is clean. End of phase.

Forecast: C2 ~10k, C1 ~57k, C3 ~14k (`outline --cluster`), one work phase plus the close; size 3 stands.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. **C2, boxes** (D2, D3, D4, D11): `src/parse/boundaries.ts`, `src/parse/boundaries.test.ts`.
2. **C1, profiles** (D1, D4, D10): `src/grammar/traits.ts`, `src/grammar/traits.test.ts`, `src/grammar/types.ts:883-994`, `src/parse/scope-rows.ts`, `src/parse/scope-rows.test.ts`, `src/parse/scope-profiles.ts:1-20`, `src/grammar/check.ts:580-605`, `src/grammar/check.ts:855-870`, `src/grammar/render.ts:418-470`, `src/grammar/stamp.ts:20-45`, `scripts/grammar-exceptions.ts:75-95`, `scripts/lib/grammar-rows-impact.ts:350-360`, `scripts/lib/design-search/count-rows.ts:155-168`, and the 21 family rows in `src/grammar/feelings/more.ts`, `src/grammar/hinge.ts`, `src/grammar/intention/ability.ts`, `src/grammar/intention/core.ts`, `src/grammar/joins/universals.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/knowing/say.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/residue/core.ts`, `src/grammar/residue/phase.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/sakes/core.ts`, `src/grammar/spans/core.ts`, `src/grammar/speech/frames.ts`.
3. **C3, docs** (D5): `docs/meta/interpreter.md:69-103`, `docs/meta/grammar-tables.md:20-24`, `docs/meta/grammar-tables.md:160-165`, `src/grammar/word-reach.ts` (the missing-field note and the two noise lines that name `remark` / `escapes.holder`).
4. **C4, checks** (D6, D7, D8, D9, D12, D13): no file of its own; `engine-diff -- --diff` against the start record (saved by the baseline's `--harness`), `grammar-rows -- --check`, `unassigned-rows -- --check`, `npm test -- src/grammar/expand-rows.test.ts`, the full `verify`, `npm run build`.

## Open files

none

## Facts

- The family rows' written `seat`, `order`, `remark`, `escapes`, `asks` are read by `src/parse/scope-rows.ts`, `src/grammar/render.ts`, `src/grammar/stamp.ts` (the stamp hash, through `canon`), `src/grammar/check.ts`, `scripts/grammar-exceptions.ts`, `scripts/lib/grammar-rows-impact.ts`, `scripts/lib/design-search/count-rows.ts`; member `cases` also by `scripts/cheat-sheet-blocks.ts` through the profiles.
- The section stamps hash the families a block shows, every field but `WORDS_ONLY` (stamp.ts): the derived row view must canon to the same dump, so no stamp and no block changes.
- 51 of the 56 box cells follow the box rule; the 5 overrides are the `grounds` row's unstated cells (`outerFrames`, `carryStart`, `carryEnd`, `carried`, `tone`).

## Decisions settled

1. **Ground cases are a member's (autonomous, following the grammar).** The commute-with-each-remark and cover-the-hinge cases derive on a member that states `layer: ground` in its own traits (the channel in `stance`), against each remark family that does not take the member's family as its operand (so not `contrary`), in family-name order, then the hinge. A family's own order trait orders a ground family (holder `covers`, NOTIONAL `text`), so NOTIONAL keeps text order with no override. The page states the rule for the channel only (`evidentiality.md#evidence-clause`; the ground row of `word-reach.md#layer` names no order), and the audit says so (traits-scope §4 row 6: "ground's covers hinge is a channel-member value, not a layer rule"); a family-level rule would need overrides for both holder and NOTIONAL.
2. **`asks` from `layer: ground` alone (autonomous, following the grammar).** The act word makes a question rather than changing what one asks; `ground` or `act` would make force and call overrides with nothing to cite.
3. **`escapes.holder` from `owner: speaker` on a body seat (autonomous, code shape).** An edge seat is outside the body, so no holder owns it; deriving it on force and call would add cheat sheet rows.
4. **Cites on the trait fields (autonomous, code shape).** `orderCite` stays; `remark` becomes `layerCite`, `escapes.holder` becomes `ownerCite`, and the channel's `cases` become `caseCites` keyed by family, each in `WORDS_ONLY`. One function gives the row with its derived fields as written before, for the scope stage, the blocks, the stamps and the tools; `check.ts` fails a cite with no derived cell and a derived cell with no cite.
