---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Give row 61 the ability vowel on a `/ɡ/` quality, encoded as the verb's ability is. From the idea `ability-quality-solver-row.md` (2026-12-14), a follow-up of story `ability-solver-row`.

**Design authority:** `can-and-cant.md#ability` (*As a quality, the same word goes on `/ɡ/`*) and `can-and-cant.md#ability-fallback`; `docs/meta/solver.md` (*Adding a row*, *Encoding*). Code: `src/interpret/translate-ability.ts` (row 61: `verbAbility`, `detailAbility`, `abilityOf`), `src/interpret/standing.ts` (`ability.verb`).

**Why `xhigh`:** a solver encoding, whose mistake passes every check unseen.

## Problem

Row 61 reads three ability forms: the vowel in the verb (`zazozon vozuyexal.`), `oda` on `/h/` (`zazozon hodaxol.`), and `oda` on `/w/` before an adjective (`zazozon dogozel wodaxam guzemel vayebel.`). The fourth form the page teaches, the ability vowel on a `/ɡ/` quality (`zazozon gozuyexal.` *Azozon is able to sing*, `zazozon gayebexul.`), has no row: the reader puts the vowel as an `xFamily:ability` detail on the predicate (`pred gozuyexal {adjective xFamily:ability gozuyexal …}`), and `verbAbility` looks only at the claim's verb, so the solver cannot answer *can Azozon sing?* from it.

## Ruling

The idea's question 1, how the row encodes a `/ɡ/` ability, with its recommendation adopted (a, medium): as the verb form does, wrapping the claim, `able(V, isa(Z, K))` with `K` the quality without its vowel, so *Azozon is able to sing* and *Azozon can sing* (`zazozon vozuyexal.`) answer each other. The page calls it the same word as a quality, and a learner who says either would expect the same answers. This is settling rule 7: the row gets a `same` pair across the two forms. The option not taken: as the `/w/` form does, `able(V, Adj)` on the predicate's detail inside the claim, so only a question about the quality matches it.

## Definition of Done

- Row 61 encodes the `/ɡ/` ability vowel as `able(V, isa(Z, K))`, with a `same` pair between `zazozon gozuyexal.` and `zazozon vozuyexal.`, and its ruling is a line of `src/grammar/agent-rulings.tsv`.
- The row's fixture holds `zazozon gozuyexal.` and `zazozon gayebexul.` with a question each, and `npm run reading -- solve` answers *can Azozon sing?* from `zazozon gozuyexal.` as it does from `zazozon vozuyexal.`.
- `npm run sweep -- --diff` shows no move but the row's own.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
