# Hand edits outside C3's files (each meets the teaching-witness rule for a `c13.tsv` cite)

All witnesses checked with `parse.mjs --check-lexicon --constructions` (each parse uses the row) and `reading.mjs` (pairs read alike / differ as stated).

1. `src/grammar/speech/turns.ts`, row `turnMidSentence`: add to `noTeaching`
   `"more-turn-words.md#doubled-act": "The row only forbids a /y/ word after a turn's body; more-turn-words.md#doubled-act states it in prose for a repeated act word, with no example of a /y/ word after the body.",`
   (`yul vozuyul yul.` fails with `turnMidSentence`; the existing rejects already prove the rule, so no new witness.)

2. `src/grammar/clause/core.ts`, row `sentence.unit.dCoord` (cite on `tone-marks.md#emphasis-and-clefts`):
   - `accept`: add `{ text: "zazozon dogozel vayebel.", teach: true }, { text: "dogozel zazozon vayebel.", teach: true }` (the section's table cell and its closing inline example).
   - `same`: add `["zazozon dogozel vayebel.", "dogozel zazozon vayebel."]`.

3. `src/grammar/clause/modifiers.ts`, row `sentence.hUnitRule.H` (two cites on `tone-marks.md#speech-manner`):
   - `accept`: add `{ text: "thagebem zazozon vowurol.", teach: true }, { text: "zazozon vowurol hagebem.", teach: true }` (the section's two example blocks).
   - `differ`: add `["thagebem zazozon vowurol.", "zazozon vowurol hagebem."]` (`slot:th` frame vs `unit:h` detail).

4. `src/grammar/clause/modifiers.ts`, row `sentence.unit.hCoord` (cite on `tone-marks.md#speech-manner`):
   - `accept`: add `{ text: "thagebem zazozon vowurol.", teach: true }, { text: "zazozon thagebem vowurol.", teach: true }` (example block and inline example).
   - `same`: add `["thagebem zazozon vowurol.", "zazozon thagebem vowurol."]`.

Rows 2-4 gain witnesses: their stamps change (`clause.md#...` blocks), so the owner confirms the sections that hold those blocks (see `confirm.txt`).
