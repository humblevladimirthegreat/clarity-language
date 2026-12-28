# The reader reads every part a word holds

**Status:** IDEA, 2026-12-28.

**Related:** [`src/interpret/read.ts`](../../../../src/interpret/read.ts) (`readHook`, `edgeDetails`, `readWReply`), [`src/interpret/read-terms.ts`](../../../../src/interpret/read-terms.ts) (`itemTerm`, `hostedTerm`, `addDetails`), [`src/interpret/coverage.ts`](../../../../src/interpret/coverage.ts), [`src/parse/types.ts`](../../../../src/parse/types.ts) (`Hosted`), [interpreter](../../../meta/interpreter.md).

## Problem

The parser keeps what stands on a word as fields of its unit: the `/w/` words before it, the `/ɡ/` words beside it, a number, the `/b/` it hosts. The reader has a branch for each place a unit can stand in, and each branch picks out by hand the fields it knows of. A field that a branch does not name is lost: the sentence reads as if the word were not there, and the solver answers without it. The coverage check reports each one as `dropped`, and each would take one more line in one more branch.

One phase (`no-silent-word-drops`, phase 1) found seven such places. The items, as they were found, each to be probed again before it is taken:

- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a `/w/` word before a hook, inside a clause (`zazozon vowurol wamezem uom thagom.` leaves `wamezem`; also before a reply's hook, `zogozel vezuvel wal ar.`) and at the front of a sentence (`zazozon vowurol. wur al zalazun vowurol.` leaves `wur`). `readHook` and `edgeDetails` (`src/interpret/read.ts`) never read the hook unit's `modifiers` or the left edge's `hookModifiers`. When no page says what the word grades there, that question comes first.
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a `/ɡ/` word on a cite, after it (`zalazun d[odoze] galam varuyol.` leaves `galam`) or before it with what it hosts (`glegol blabezul z[odoze] gamezem.` leaves `glegol` and `blabezul`). `itemTerm` (`src/interpret/read-terms.ts`) builds their details and gives them to `addDetails`, which keeps none on a quote term.
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` what an asked `har` or `hor` holds: its `/b/` (`yel har blazozon zahelan vowurol.` leaves `blazozon`) and the `/w/` words before it (`yel wer hor zayan vowurol.` leaves `wer`). The branch for a blank restrictor in `src/interpret/read.ts` (`here.ctx.blanks.has(word)`) reads the word alone.
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a number after a join that fills a hinge's or a bar's `/b/`: `zuwen thagom blazurom blual grabal vudurul.` leaves `grabal` (the `amount` of `Hosted`, `src/parse/types.ts`; `hostedTerm` in `src/interpret/read-terms.ts`).
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` the `/ɡ/` words after a join that is some word's `/b/`, with what they host: `zodozel gonumul blar gelazem.` leaves `gelazem`, and `zerulal gebem blur gahum blugalal.` leaves `gahum` and `blugalal` (the `adjs` of `Hosted`, `src/parse/types.ts`; `hostedTerm` in `src/interpret/read-terms.ts`).
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` the `/b/` of a `/ɡ/` word right after a hook: `zodozel gragel oel grazal blazozon vowurol.` leaves `blazozon`.
- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader reports as `dropped` a reply of `/w/` words alone to a question that asks which restrictor: `yel war thubom guzemel zazozon. wal.` leaves `wal` (`readWReply`, `src/interpret/read.ts`).

## Sketch

One function turns everything a unit holds into its details, whatever place the unit stands in, and each branch calls it and adds only what is special to its place. A field added to a unit's type then has one place to be read in, and the type check fails until that place names it. A place that has no meaning for a part says so by name, with a `noRow` that the solver sees, rather than dropping the part.

So `zodozel gonumul blar gelazem.` keeps `gelazem`, and `zuwen thagom blazurom blual grabal vudurul.` keeps `grabal`, by one change to how a hosted word is read, and not by a line for each field of `Hosted`.

## Open questions

1. **What does a `/w/` word before a hook grade?** Of `zazozon vowurol wamezem uom thagom.` no page was found that says. Options: (a) keep it as a detail of the hook and leave its meaning unclassified until a page says; (b) refuse it in the parser; (c) teach a meaning first. **Recommendation:** (a), so the learner is told that the word was not understood, and nothing is settled for the user (medium).
2. **Which open stories would it trim?** None whole. In `engine-follow-ups-2026-12-28`, the item on words placed twice is counted by the same coverage check and may change with it; in `parser-follow-ups-2026-12-28`, the item on a join that ends a hook's phrase asks first whether the parser should take the sentence. **Recommendation:** build this one apart from both (medium).
