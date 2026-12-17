# Hand edits outside C6a's files (teaching witnesses for the c13.tsv cites)

Each is a new accept witness marked teaching, a page example of the cited section; `parse.mjs --constructions` shows each one uses its row. Without them `grammar-rows --check` gives exactly these 4 `[teach]` findings once c13.tsv is applied.

- `src/grammar/clause/modifiers.ts`, row `sentence.npPackage.gPackage`: append to `accept`
  `{ text: "zazozon gamahum dodozel vayebel.", teach: true }` (for the cite at `predication.md#property-is-adj`) and
  `{ text: "zazozon dodozel gowurol vayebel.", teach: true }` (for the cite at `predication.md#in-progress`).
- `src/grammar/endings.ts`, row `word.ending.m`: append to `accept`
  `{ text: "zazozon gazabanam.", teach: true }` (for the cite at `predication.md#property-is-adj`).
- `src/grammar/restrictors/core.ts`, row `word.reading.restrictor`: append to `accept`
  `{ text: "zalazun wanurul wal gwozeduyol.", teach: true }` (for the cite at `label-seams.md#reach-vowels`).

`sentence.npPackage.Z` (clause/core.ts) needs none: its teaching witness `zodozel vowurol.` is an example in `predication.md#classification`. `joinlessRun` and `shortReplyNoSentence` are not `allowed`.
