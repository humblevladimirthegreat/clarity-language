# A count in the `/b/` of RESIDUE and FORMER

**Status:** IDEA (2026-12-21). Written by the follow-ups refill `follow-ups-refill-2026-12-22` from an item of story `rulings-time-on-stance-words` (phase 1).

**Related:** [`src/grammar/knowing/core.ts`](../../../../src/grammar/knowing/core.ts) (row `offsetHost`, line 214), [`src/parse/enforce-structure.ts`](../../../../src/parse/enforce-structure.ts) (line 236), [mood on one adjective](../../../grammar/advanced/mood-on-one-adjective.md#mood-on-one-adjective)

## Problem

RESIDUE `haram` and FORMER `helam` with a count after a noun that is no time unit in their `/b/` now parse with no reading a page teaches: `zazozon danal helam bluberem grazal veham.` glosses `[h-FORMER | [bl-gram | g-five]]`, and `haram` the same (checked 2026-12-21). The old `offsetHost` refused any noun with a signed amount there; its allowlist (`amountOn`, the time units of measures-and-percent.md#stock-units) now refuses only a time measure, so any other measure passes unread.

## Sketch

Either a page says what a measure in the `/b/` of RESIDUE or FORMER means (*formerly five grams' worth*?), with a row and a reading, or a row refuses a counted noun there with a message that names the `/b/`.

## Open questions

1. What does such a `/b/` mean? (a) nothing: refuse it under a rejection that names the counted noun; (b) a reading a page teaches (the amount the residue or the former state held). This is a grammar ruling, so it is the user's. **Recommendation:** (a), since no page uses it and no reading has been asked for. Confidence: medium.
2. Do the other `/h/` and `/th/` words the comment at `core.ts:208` lists (MAY, a speaker attitude, MIRATIVE) take the same count unread? A `parse.mjs` batch would tell before the ruling.
3. Open stories it would trim: none found.
