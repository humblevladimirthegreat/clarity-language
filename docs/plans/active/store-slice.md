# Handoff: store-slice

**Status:** IN PROGRESS, 2026-12-23, phase 1 done.
**Landable cut:** C2: D1, D2, D3, D4 and D5 hold through it.

## Work map

- D1 (core pack of rules): C1, holds
- D2 (epic decision 2, the wizard pack reviewed against the core pack): C1, holds
- D3 (which rule's result feeds which rule's condition): C2, holds
- D4 (the slice, and only the slice goes to the solver's jobs): C2, holds
- D5 (same answers on the slice as on the whole store): C2, holds
- D6 (candidates, no ranking): C3, open
- D7 (worked example with a tool): C3, open
- D8 (`docs/meta/knowledge-store.md` owns it all, with the measure): C4, open; the core pack, the slice, the rule map and the measure are on the page, candidates are not
- D9 (`npm run verify -- --changed`): C4, open

Clusters:

- C1 (D1, D2): landable
- C2 (D3, D4, D5): landable
- C3 (D6, D7): landable
- C4 (D8, D9): landable

## Done items that hold

- D1: `src/knowledge/core-pack.test.ts`
- D2: `src/knowledge/core-pack.test.ts`, the wizard roots by group
- D3: `src/knowledge/slice.test.ts`, *the rule map*
- D4: `src/knowledge/slice.test.ts`, *a goal's slice*
- D5: `src/knowledge/slice.test.ts`, six goals; a one-off run compared 119 more and found no difference

## Closed files

- `data/packs/core/pack.json`
- `data/packs/core/possession.gloss`
- `data/packs/core/transfer.gloss`
- `data/packs/core/place.gloss`
- `data/packs/core/containment.gloss`
- `data/packs/core/telling.gloss`
- `data/packs/core/bridges.gloss`
- `src/knowledge/root-review.ts`
- `src/knowledge/core-pack.test.ts`
- `src/knowledge/store.ts`
- `src/knowledge/rule-map.ts`
- `src/knowledge/slice.ts`
- `src/knowledge/slice.test.ts`
- `src/knowledge/index-roots.ts`
- `src/knowledge/pack.ts`
- `src/knowledge/fixtures/wizard-episodes.gloss`
- `src/knowledge/fixtures/wizard-goals.txt`
- `src/interpret/translate-helpers.ts`

## Clusters left

1. C3 (D6, D7): `src/knowledge/candidates.ts`, `src/knowledge/candidates.test.ts`, `src/knowledge/worked-example.test.ts`. A search over a store that returns each candidate with how specific its match is (exact, or through a compound's head under `widen`) and its standing, in the store's order. Nothing ranks or picks, and counts wait for `store-hash`. Then the worked example as a test, with a tool in place of the method.
2. C4 (D8, D9): `docs/meta/knowledge-store.md`, `AGENTS.md`. The candidates section of the page, the `knowledge-store.md` row of `AGENTS.md` (it names neither the core pack, the slice, the rule map nor candidates), then the landing.

## Open files

- `docs/meta/knowledge-store.md`: a section on candidates, after `## Index` and before `## Slice` (line 104 on), and `candidates` in the **Status:** line.

## Facts

- `joinPacks(packs): Store` (`src/knowledge/store.ts`), `Store = Pick<Pack, "entries" | "log" | "manifests">`; it throws a `PackError` on an id two packs share. `solverLog(store, entries): Log` leaves out withdrawn entries and those whose `owner.kind` is `"told"`.
- `ruleMap(store, tables): RuleMap` (`src/knowledge/rule-map.ts`): `units` (`{ id, entries, gives, needs }`, a tool's `id` its function name), `fedBy` (by unit, for each need the units that can meet it), `givers(shape)`.
- `sliceFor(store, map, goalReadings, tables): Slice` (`src/knowledge/slice.ts`): `entries`, a source's claims and the tools included, and `log` for `follows` and `clashes`. Ask with `{ lexicon: tables, widen: true, asker: STORE_SPEAKER }`.
- `rootIndex(store, tables)` and `narrowLog(store, index, query, { tables, widen })` take a `Store`. The query is Ageben text; `spellGloss(gloss, tables)` spells one from gloss.
- A match's `switches` holds `"widen"` when it went through a compound's head (`Binding` in `src/interpret/match.ts`). Structural search's `search(query, passages, { tables })` always widens and groups its matches by standing, so its order is not the store's.
- The matcher fits no tag to a name, so *tools whose result is Y* is asked with blanks or with the act alone.
- A test's own pack is loaded with `loadPack({ "pack.json": …, "e.gloss": … }, tables)`, a tool file with its `.binding.json` beside it (`TOOL` and `BINDING` in `src/knowledge/pack.test.ts` show one). An entry told by a source: `z-{lion} | [th-REPORTED | bl-{hibiscus}] | d-book | v-hold`, whose `owner` is `{ kind: "told", party }`. *Lee* is no published root's sense, so the test's teller needs a name that is.
- Compounds under the head *book* in `data/lexicon-compounds.csv` include *textbook* and *dictionary*, for the worked example's *report* and *document*.
- The slice's size: 15 to 161 of 229 entries in the test's goals, a median of 161 over the 119 of the one-off run. The rule map ignores a claim's sign, so a rule links to every rule and tool on either side of it; a map that kept signs would make smaller slices, and would have to keep what a clash needs.
- Test budget: 5 s for a test file, not counting loading. `slice.test.ts` takes about 11 s with loading, and its own seconds were not measured.
- No root-cause idea is open.

## Decisions settled

- S1, the form of a core rule (autonomous, following the grammar): each is an *if* or *only if* hinge on a closed `zual` + kind, about one participant, since that is the form the solver runs. A rule about two participants at once waits for a solver row (`follow-ups.md`).
- S2, which way the slice walks (autonomous, code shape): the solver runs a hinge both ways, so a rule both gives and needs each of its claims, whatever their sign. A tool runs one way, from what it needs to what it gives.
- S3, claims told by a source (autonomous, following `knowledge-store.md#finding`): the slice holds them, and `solverLog` keeps them out of what the solver gets.

## Decisions for the user

none
