---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
**Why `xhigh`:** the bound moves to a new role, a grammar row change with its parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, and a wrong reach or percent reading passes every check unseen.

**Design authority:** the grammar pages, [stacked markers](../../grammar/advanced/stacked-markers.md#stacked-markers) for the bound and [grading a quality](../../grammar/beginner/very-and-slightly.md) and [clause.md](../../grammar/beginner/clause.md) for what a `/w/` word grades; how a row holds a rule is [grammar-tables.md](../../meta/grammar-tables.md#changing)'s.

## Problem

A learner who wants *give or take two percent* (a poll's margin, a part's tolerance) has no form. The error bound `rua` (written `+-`, `gruagel` *±3*) is taught as a second `/ɡ/` word after the figure (`dogozelx grazal gruabal`, *five cats, give or take one*), and `g+-2%` is refused under row `number.percentMarker`:

- `node scripts/parse.mjs --rejections "zogozelx g+40% g+-2%* vehohel."` → `ERROR [percentMarker] g+-2%*: only a ra or ru number takes yo or yu`.

The `/ɡ/` placement also leaves what the bound reaches unsaid. The parser takes it anywhere among the noun's `/ɡ/` words, and no page reads these:

- `zogozelx gruabal grazal vehohel.` (bound first), `zogozelx grazal gruabal gruabal vehohel.` (two bounds), `zogozelx gruabal vehohel.` (no figure): each parses with no reading.
- `zogozelx grazal gruabal.` parses as *the five cats are ±1*, since the last `/ɡ/` word before a period is the predicate ([predication](../../grammar/beginner/predication.md)).
- `zogozelx g+40% gruadol vehohel.` parses, with no page saying whether the bound is ±2 cats or ±2 percent.

## Goals

The bound is a `/w/` word right before the number word it bounds, so the grammar that already says what a `/w/` word grades also says what the bound reaches, and the bound takes `%` and `%*`.

## Design

- **The form.** `w+-N` (spelled `wru…`) right before the number word it bounds: a `/ɡ/` count or amount on a noun or a measure's unit, or an `/h/` number. It grades exactly the word after it, as any `/w/` word does ([clause.md](../../grammar/beginner/clause.md#adjective-detail-w)). Examples to check and use:
  - `zazozon dogozelx wruabal grazal vayebel.` *Azozon sees five cats, give or take one.*
  - `zazozon bozerom wruabal gradol vowurol.` *Azozon walks two meters, give or take one.*
  - `zogozelx wruadoyul g+40% vehohel.` *40% of the cats sit, give or take two points.*
- **What it reaches.** Only the next word, so a bound with no number word after it has no reading. Before an adjective, an adverb or any other word, `rua` on `/w/` keeps the open reservation of row `number.reserved.degreeCount` (`zazozon zol wruawal gelazem.`). Before a `/z/`, `/d/` or `/b/` number the parser already refuses any `/w/` word (`wNoHost`); a bare subject number takes no bound, and the learner counts a noun instead.
- **Endings** as on any number: `-m` about the bound, `-n` named, `-r` resume of an earlier bound with the same digits.
- **Percent.** User decision 2026-12-16: the bound takes `yo` and `yu`. What each reads is decision 2. The percent page says *Only a `ra` or `ru` number takes `yo` or `yu`*; the bound is an exception to that rule, stated on the stacked-markers section and held by a row, never taught on the earlier percent page.
- **The `/ɡ/` bound** that the page teaches today: decision 1.

## Not in scope

- A value for the bound in the interpreter: an error bound has no value there ([`src/interpret/value.ts`](../../../src/interpret/value.ts), header), and the story does not add one.
- `wruwul grazal` and `wrawul grazal` (*almost five*, *barely five*), which parse today with no page reading before a number.
- Digitless `wrual` (*give or take, by some amount*): stays rejected under `number.reserved.degreeCount`.
- A bound on a whole range.

## Measured breakage

`node scripts/find.mjs --word 'marker=rua|\+-' --count` gives 5 examples in 2 files: `stacked-markers.md` 4 (lines 139 and 171 cite `gruagel` / `gruabal` alone, line 165 is the teaching example, line 224 is Practice item 3) and `cheat-sheets/numbers.md` 1 (a generated cell). Five or fewer, so the three sentences are rewritten by hand, the citations checked, and the cheat sheet regenerated. Code that cites the forms: `src/grammar/numbers/roles.ts`, `src/grammar/numbers/measures.ts`, `src/parse/invalid-forms.test.ts`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet-ok.txt`, `src/generated/english-helper-baseline-items.json`.

## Open decisions

1. **The `/ɡ/` bound after the figure.** With the bound on `/w/`, `grazal gruabal` can stay as a second way to say it or become a reserved form. Kept, it still needs its own rules for what it reaches and for the predicate reading, and its `%` would read apart from the `/w/` bound's.
   - (a) Retire it: `rua` on `/ɡ/` becomes a closed reserved row whose advice names the `/w/` form, with a `design-decisions.md` entry giving the reach and predicate costs.
   - (b) Keep it as a second way: it bounds the number word right before it, a bound first, doubled or with no figure gets no reading, and a bound before a period is no predicate.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). One placement whose reach the `/w/` rule already fixes; (b) teaches a learner two placements with different rules for the same bound.

   **User decision (2026-12-17):** (a). One placement whose reach the `/w/` rule already fixes; (b) teaches a learner two placements with different rules for the same bound.

2. **What `%` and `%*` read on the bound.**
   - (a) Bare `w+-N` is in the figure's own units; `w+-N%` is N percent of the figure it grades (a relative tolerance: `wruazayol` before a count of 100 is ±5); `w+-N%*` is N percentage points, only before a figure in percent or points, and before any other figure has no reading.
   - (b) As on a `/ɡ/` count: `%` is a portion of the noun's whole and `%*` is points, so on a share of a whole the two name the same band.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). A `/w/` word grades the figure, so a percent of that figure is the reading a learner expects; it gives a relative margin a form, which (b) leaves out.

   **User decision (2026-12-17):** (a). A `/w/` word grades the figure, so a percent of that figure is the reading a learner expects; it gives a relative margin a form, which (b) leaves out.

## Definition of Done

- Row `number.marker.errorBound` allows `rua` on `/w/` right before a `/ɡ/` or `/h/` number word, with the three Design examples among its accepts, and the parser accepts them.
- `rua` on `/w/` before any word that is not a number word, and digitless `wrual`, are still rejected under `number.reserved.degreeCount`, with a witness for each.
- Decision 1 is built as its User decision says.
- Decision 2 is built as its User decision says: `w+-N%` and `w+-N%*` parse where it gives them a reading and are rejected where it gives none, and a row holds the exception to *Only a `ra` or `ru` number takes `yo` or `yu`* with a cite on the stacked-markers section.
- The stacked-markers section teaches the `/w/` bound: its prose, its agent summary, the rewritten example, a percent example, and its Practice item 3; `npm run grammar-rows -- --render --write` has re-stamped it.
- `unassigned-reserved.md` lists each newly rejected spelling, and `design-decisions.md` gains the entry decision 1 calls for, if any.
- The grammar row of each new or changed construction states its classification key ([classification table](../../meta/interpreter.md#classification-table)), and the coverage test passes.
- `npm run cheat-sheet-blocks -- --write` has regenerated the numbers cheat sheet.
- `npm run grammar-rows -- --check`, `npm test` and `npm run build` pass.
- `npm run engine-diff -- --diff` shows changes only for the forms the items above name.
