# A signed offset on a word that is no channel

**Status:** IDEA (2026-12-17). Left over from story `rulings-knowing-frames.md`, which rejected a signed offset on MAY, NOTIONAL, RESIDUE and FORMER (the row `offsetHost`, `src/grammar/knowing/core.ts`) and named only those four words.

**Related:** [counting from now](../../../grammar/intermediate/dated-channel.md#counting-from-now), [forecast](../../../grammar/intermediate/evidentiality.md#forecast), D-10 in [design decisions](../../../meta/design-decisions.md), [unassigned and reserved spellings](../../../meta/unassigned-reserved.md).

## Problem

`dated-channel.md#counting-from-now` says a dated claim always says how you know it, and D-10 puts every offset from now on an evidential, a forecast or a PLAN. The parser still takes a signed time measure in the `/b/` of other `/h/` and `/th/` words that are no channel, and gives it no reading a page teaches:

| Sentence | Word | Parse |
|----------|------|-------|
| `zazozon themem blugorum grugel vowurol.` | MIRATIVE | `z-Azozon \| [th-MIRATIVE \| [bl-hour \| g-minus-three]] \| v-walk` |
| `zazozon havem blugorum grugel vowurol.` | a phase word | `z-Azozon \| [h-already \| [bl-hour \| g-minus-three]] \| v-walk` |
| `zazozon theguyom blugorum grugel vowurol.` | a speaker attitude | `z-Azozon \| [th-hope \| [bl-hour \| g-minus-three]] \| v-walk` |
| `zazozon vowurol thudathum blugorum grugel.` | a sake word | `z-Azozon \| v-walk \| [th-sake-unmet-modifiable \| [bl-hour \| g-minus-three]]` |
| `zazozon hwuvam blugorum grugel vowurol.` | a say word | `z-Azozon \| [h-episode-event-ALLOW-said \| [bl-hour \| g-minus-three]] \| v-walk` |
| `zazozon thahum blugorum grugel vowurol.` | *because* | `z-Azozon \| [th-because \| [bl-hour \| g-minus-three]] \| v-walk` |
| `zazozon th+70 blugorum grugel vowurol.` | a numeric-prefix `/th/` word (keyed `slot:th`, outside `offsetHost`'s speaker-attitude slot) | `z-Azozon \| [th-70-percent-likely \| [bl-hour \| g-minus-three]] \| v-walk` |

A learner who writes one of these gets no error and no dated claim.

## Sketch

Widen `offsetHost` from its four slots to every `/h/` and `/th/` word whose `/b/` names no time, or state the rule the other way round: a signed measure in `/b/` is read only after a channel word, a forecast or a PLAN, and is a rejection anywhere else. Each word's page then says where its offset goes, as `dated-channel.md` now does for MAY (*put the offset on a channel word beside it*). An unsigned measure and a date stay as they are.

## Open questions

1. **Which words keep a signed measure in `/b/`.** A sake word's `/b/` names whose stake it is (`thudathum blalazun`), and a say word's or a phase word's `/b/` may have a job on its own page, so a measure there may already have a reading; nobody has surveyed them.
   - (a) Reject it on every word but a channel, a forecast and a PLAN.
   - (b) Reject it only where no page gives the `/b/` a time reading, word by word.

   **Recommendation (medium):** (b). The page's sentence is about a claim's date, and a word whose `/b/` already has a job is a different case; a survey of each word's `/b/` (`npm run -s outline -- --summaries` on the owning sections, then one `find.mjs` count per word) settles which words (a) would break.
2. **Whether zero and the digitless forms count**, as they do on the four words now (`blral`, `blrul`). **Recommendation (high):** yes, by the same rule: the page gives *now* as an offset of zero.
