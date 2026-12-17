# C4a (dependents.md): hand edits outside the leaf's files

Each goes with its `c13.tsv` cite; the teaching-witness rule needs it for the cite's anchor.

1. `src/grammar/clause/modifiers.ts`, row `sentence.npPackage.gPackage` (cite on `dependents.md#which-noun`): append to `accept` the section's example as a teaching witness:
   `{ text: "zazozon vezuyol bagayul gonumul.", teach: true }`
2. `src/grammar/speech/turns.ts`, row `turnMidSentence` (cite on `dependents.md#dependent-clauses`, *Inner sentence: no `/y/`*; settling rule 4):
   - append to `reject`: `"zazozon vezuyol balazun darl yel zodozel veruvol."` (the engine raises `turnMidSentence`)
   - add to `noTeaching`: `"dependents.md#dependent-clauses": "The row only forbids a /y/ word opening a dependent clause; dependents.md#dependent-clauses states it in prose and shows no /y/ word."`
3. `src/grammar/speech/tone.ts`, row `sentenceEndMark` (cite on `dependents.md#dependent-clauses`, *Outer sentence stays a statement → period, also after `derl`*; settling rule 4):
   - append to `accept`: `{ text: "zazozon vayebel derl zalazun vowurol.", teach: true }` (the section's `derl` example, ending in a period)
   - append to `reject`: `"zazozon vayebel derl zalazun vowurol?"` (the engine raises `sentenceEndMark`)
