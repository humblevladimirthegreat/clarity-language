---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Design and write one solver row for the ability frame that serves both its keys, `overlay:ability:h` and `overlay:ability:w`, including what a verbless ability claim says. Split from `engine-small-fixes.md` (its Part 6 step 2) by the user's decision of 2026-12-12.

**Design authority:** `docs/grammar/beginner/can-and-cant.md#ability-fallback` for what the frame claims; `docs/meta/solver.md` (*Adding a row*, *Encoding*) for the row.

**State (2026-12-12):**

- `npm run sweep` lists `noRow overlay:ability:h` 8 times and `xFamily:ability` 44 times (the built-in ability verbs); the solver table has no ability row. After `engine-small-fixes.md`, `oda` on `/w/` before an adjective (`zazozon dogozel wodaxam guzemel vayebel.`) reads `overlay:ability:w`, which has no row either.
- 5 of the 8 `:h` sentences are a bare `hodaxol` with no verb (`zazozon hodaxol.`), for which the solver has no encoding; the other 3 have a verb and need a predicate per ability vowel.
- `src/interpret/standing.ts` (the `ability.fallback` row) records the frame as `does: "possible"`. The four solver files that use `ZONE_INTENTIONS` hold the intention style an ability row may follow.

**The change.**

1. Run `npm run sweep -- --save` before the first edit.
2. Design the row: one encoding for both keys and, where they share it, for the `xFamily:ability` verbs. Settled by the user's decisions of 2026-12-14 (below); anything else the encoding needs follows the anchor.
3. Write the row per `docs/meta/solver.md` (*Adding a row*) and its tests.

**Decisions (the user, 2026-12-14).**

1. **A verbless claim names an unnamed activity.** `zazozon hodaxol.` is a can't over an activity that is new to each reading, `able(o, act(unnamed(Id), z(azozo)))`: it answers no question about a named act and clashes with nothing. It is not *can't do anything*, and it is not left. A verb in the clause (`zazozon hodaxol dodozel vowurol.`) gives the same term as the verb form; on `/w/` the term sits in the adjective's detail.
2. **The predicate and its inferences.** `holds(able(V, T))`, `V` the ability vowel, and no `holds(T)`: the ability claims no act, as row 56's intention does. Clashes, each holding at any time: `u` against `a`, `o` and `e`; `e` against `a`; a stated `T` against `u`. One entailment: a stated `T` gives `able(a, T)`. `o` does not clash with `a` (it says they usually can), and neither `o` nor `e` clashes with a stated `T`. The row is written in its own commit that cites these decisions; since the user made them, it needs no *Decided by agent* entry.

**Files:** the solver row's file (`npm run solve-rows`), the solver files the encoding reaches, their tests.

## Definition of Done

- `npm run sweep -- --diff` lists no `noRow overlay:ability:h` or `noRow overlay:ability:w`, and no move but those the row names.
- The solver's tests have a case for a verbless ability claim and one for an ability verb on each key.
- `npm run verify -- --changed` passes.
