# Newcomer rewrite leftovers

**Status:** IDEA, 2026-12-02. The plan of the same name shipped 2026-12-02 (phases P1 to P6): the user settled its 72 write-ups in one sitting, and each settled reading is now on the grammar page its write-up named, with the parser and reader changes it needed (their rows in [interpreter.md](../../meta/interpreter.md)). NL1 of `grammar-newcomer-rewrite.md` reviews that plan's prose from `6aab6909`, the commit before its first. The questions logged since are settled (2026-12-02): a goodbye ends who *you* is, *you* passes into an aside but not into a quote, and singular *you* now has its reader link (`listener`, `slot:listener`) and is read by the solver as the called person. What is left is below. Items of the same kinds that later phases of `grammar-newcomer-rewrite.md` log go here as open questions.

**Related:** [`src/parse/discourse-slots.ts`](../../../src/parse/discourse-slots.ts), [`src/interpret/read.ts`](../../../src/interpret/read.ts) (`pointBackLinks`), [`src/interpret/translate-links.ts`](../../../src/interpret/translate-links.ts) (`linkedListener`), [discourse slots](../../meta/interpreter.md#discourse-slots).

## Problem

Three pieces of *you* are still not read through the slot table:

1. **Plural *you* (`awanx`).** collectives.md "Addressing several people" says it is everyone the turn's calls named plus anyone you were already addressing. That is a set that grows with each call, not one call a new call replaces, so it is a slot of its own with its own cells (does a goodbye end it? does a quote or an aside take it?). The link points to one call, so `awanx` gets no link today and the solver keeps the turn's listener.
2. **The two-person fallback.** speech-moves.md `#vocative`: with no call and two people talking, *you* is the other one. That points at a speaker, not a reading, so the link has no `to` for it; only the solver's log (`addressees.by === "otherSpeaker"`) covers it, and the slot row does not state it.
3. **A dropped *your* in a say-wrapped reading.** In `zuwen danal om bawan vanalayebel hwevar blawan.` (permission-consent.md), the say-wrap path (`translate-say.ts`) writes the not-asserted new member `danal` as its kind name, so its `om bawan` relation is never written. The solver dropped it before the link too; now the unused `slot:listener` link leaves the reading out (`npm run sweep`: kept 4587 → 4586).

## Sketch

(1) a new slot row and link for the address set, after the user settles its cells. (2) state it in the `listener` row (a fallback cell, or a note on `kept`), and decide whether the link carries the other speaker. (3) write a new member's relation details on the say-wrap path, or leave the reading out on purpose and say so.

**Separate bug noticed on the way (not *you*-specific):** when the last log turn starts with or ends on a call, `readQuestion` parses the question into that turn's utterance, so the question picks up the call (`q:0.1 noRow edge:vocative`) and answers `beyond`; `Bo: yalazun. zawan vowurol. yazozon.` answers unknown for the same reason. It lives in the transcript joining in `log.ts` (`absorbsCall`).

## Open questions

None yet.
