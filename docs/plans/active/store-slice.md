# Handoff: store-slice

**Status:** IN PROGRESS, 2026-12-23, phase 1 at preflight.
**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (core pack of rules): C1, open
- D2 (epic decision 2, the wizard pack reviewed against the core pack): C1, open
- D3 (which rule's result feeds which rule's condition): C2, open
- D4 (the slice, and only the slice goes to the solver's jobs): C2, open
- D5 (same answers on the slice as on the whole store): C2, open
- D6 (candidates, no ranking): C3, open
- D7 (worked example with a tool): C3, open
- D8 (`docs/meta/knowledge-store.md` owns it all, with the measure): C4, open
- D9 (`npm run verify -- --changed`): C4, open

Clusters:

- C1 (D1, D2): landable
- C2 (D3, D4, D5): landable
- C3 (D6, D7): landable
- C4 (D8, D9): landable

Forecast: about 20k for C1, 45k for C2, 25k for C3 and 20k for C4 on a map of about 170k, so one or two phases; the story's size of 2 stands.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2): `data/packs/core/pack.json`, `data/packs/core/*.gloss`, `src/knowledge/root-review.ts`, `src/knowledge/core-pack.test.ts`.
2. C2 (D3, D4, D5): `src/knowledge/store.ts` (packs joined as one store, the log the solver gets), `src/knowledge/rule-map.ts`, `src/knowledge/slice.ts`, and their tests, with the goal set and its episodic log as a fixture.
3. C3 (D6, D7): `src/knowledge/candidates.ts`, `src/knowledge/candidates.test.ts`, `src/knowledge/worked-example.test.ts`.
4. C4 (D8, D9): `docs/meta/knowledge-store.md`, the `knowledge-store.md` row of `AGENTS.md`, `docs/backlog/follow-ups.md`, the landing.

## Open files

none

## Facts

- The whole wizard pack (202 entries, 107 KB of program) solves in 200 to 400 ms, so a test can compare a slice with the whole store.
- A tool line's roles are tags. The solver writes a tag as a constant of its own reading, which fits no named thing, so no tool line decides an answer about the world.
- A hinge over several bound tags (`zual zwal dual dwol … thohem blarl …`) has no solver row (`noRow joinSeries:everythingBut`). A hinge on one closed `zual` + kind has (row 22 with rows 5 and 6).
- On a universal, a verbless place outcome has no row, and `vuzuvem al` has one. As a condition, `vuzuvem al` is not met by a fact stated without the verb.
- A question's *I* is the store's only with `asker: "store"`.
- REPORTED with a source (`thebam bl-NAME`) gives the entry `commitment: "no"` and `owner.kind: "told"`, but the solver claims it plainly (row 30).

## Decisions settled

- S1, the form of a core rule (autonomous, following the grammar): each is an *if* or *only if* hinge on a closed `zual` + kind, about one participant, since that is the form the solver runs. A rule about two participants at once waits for a solver row, logged as a follow-up.
- S2, which way the slice walks (autonomous, code shape): the solver runs a hinge both ways, so a rule both gives and needs each of its claims, whatever their sign. A tool runs one way, from what it needs to what it gives.
- S3, claims told by a source (autonomous, following `knowledge-store.md#finding`): the slice holds them, and they stay out of the log the solver gets as the store's own claims.

## Decisions for the user

none
