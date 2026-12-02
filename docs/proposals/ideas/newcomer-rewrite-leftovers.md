# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. The questions logged since are settled (2026-12-02): a goodbye ends who *you* is, *you* passes into an aside but not into a quote, singular *you* has its reader link (`listener`, `slot:listener`) and is read by the solver as the called person. Also settled and shipped the same day (user accepted all recommendations): plural *you* is its own slot row (`addressees`, `slot:addressees`: a call adds, anyone's goodbye ends it, per speaker, blocks a quote, passes an aside; with no call, everyone else in the conversation, now on collectives.md), the two-person fallback is on the `listener` row and its link names the other speaker, the solver and the matcher read *you* from the links (`linkedYou`), and a question never takes a log turn's left edge (`ownEdge` in `readQuestion`). What is left is below. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [`src/interpret/translate-say.ts`](../../../src/interpret/translate-say.ts), [`src/interpret/translate.ts`](../../../src/interpret/translate.ts) (`term`, `firstMention`), [solver edge](../../meta/solver.md#the-edge).

## Problem

**A new member's details under a wrap.** In `zuwen danal om bawan vanalayebel hwevar blawan.` (permission-consent.md), the say-wrap path writes the not-asserted new member `danal` as its kind name (`ana`), so its `om bawan` relation is never written, the `slot:listener` link on `bawan` is unused, and the reading is left out (`npm run sweep`: kept 4587 → 4586). The drop is wider than *your*: under a say word or a holder (`ctx.asserted` false) every detail of a new member is dropped, and an adjective (`danal gelazem`) or a relation with a named landmark (`om bazozon`) goes with no trace, since only links are accounted.

## Sketch

Two ways, with a trade-off for the user:

- **Write the details into the term** (e.g. `kd(ana, dt(..), ..)` inside the wrap). Questions still match through claims, which compare details as a subset. But ban/permission clashes compare atom text: today *may not read a book* clashes with *may read your book* (both `ana`), and with details in the term it would not, so a ban on any book stops covering a permission for your book unless a rule relates them.
- **Leave such a reading out on purpose** with a named reason (for example `wrappedMemberDetails`), so the drop is visible for adjectives and relations too, not only where a link happens to sit.

## Open questions

1. Which of the two (or another form) for a not-asserted new member's details inside a wrap.
