# C11b hand edits outside fill-ask.ts

Each is a teaching witness the `c13.tsv` cite needs (the row cites no `fill-ask-jobs.md` section yet), plus a plain witness or `differ` pair where noted. Every text was checked with `parse.mjs --check-lexicon` (all parse; each `differ` pair's two sides read differently: `b-wh` vs `[at | bl-wh]`, `b-wh` vs `bl-wh`). Each teaching text stands in the cited section: as a run of an example block, or filling an inline code span.

| File | Row | Edit (append to the row's `accept` unless said) | For the cite under |
|------|-----|------|------|
| `src/grammar/restrictors/core.ts` | `restrictor.sometimes` | `{ text: "yel har zahelan vowurol.", teach: true }` | `fill-ask-jobs.md#when` (2 cites) |
| `src/grammar/restrictors/core.ts` | `word.reading.restrictor` | `{ text: "yel war guzemel zahelan.", teach: true }` | `fill-ask-jobs.md#when` |
| `src/grammar/hooks/core.ts` | `token.hookHosting` | `{ text: "yel el blar zahelan vowurol.", teach: true }` | `fill-ask-jobs.md#where` |
| `src/grammar/joins/lists.ts` | `sentence.bCoordPart.standaloneJoin` | `{ text: "yel el blar zahelan vowurol.", teach: true }`, `"yel el blur zahelan vowurol."`, `"yel el bler zahelan vowurol."` | `fill-ask-jobs.md#where` |
| `src/grammar/hooks/core.ts` | `sentence.hookUnit.ExtraNoun` | `{ text: "yel el blar zahelan vowurol.", teach: true }`, `{ text: "yel aol blar zazozon varuyol.", teach: true }`; append the pair `["yel bar zahelan vowurol.", "yel el blar zahelan vowurol."]` to its existing `differ` list (a bare `bar` is the recipient, not *where?*) | `fill-ask-jobs.md#where`, `fill-ask-jobs.md#how` |
| `src/grammar/relations/core.ts` | `genitiveHost` | `{ text: "yel zodozel om blar vowurol.", teach: true }` | `fill-ask-jobs.md#whose` |
| `src/grammar/clause/core.ts` | `overlay.ewem.h` | `{ text: "yel hewem blar zazozon vowurol.", teach: true }` | `fill-ask-jobs.md#how` |
| `src/grammar/clause/core.ts` | `word.bl` | `{ text: "yel hewem blar zazozon vowurol.", teach: true }`; add `differ: [["yel hewem bar zazozon vowurol.", "yel hewem blar zazozon vowurol."]]` (`bar` after `hewem` is the recipient) | `fill-ask-jobs.md#how` |
| `src/grammar/dependents/hinges.ts` | `overlay.ahum.th` | `{ text: "yel thahum blar zazozon vowurol.", teach: true }` | `fill-ask-jobs.md#why` |
| `src/grammar/dependents/hinges.ts` | `overlay.ovam.th` | `{ text: "yel thovam blar zawan vowurol.", teach: true }`, `{ text: "yel thovam blar zazozon vowurol.", teach: true }` | `fill-ask-jobs.md#why` (2 cites) |

`link.answer` (questions/core.ts) and `genitiveHost`'s `#short-replies` cite need no hand edit: each row already cites that section.

Applied with the `c13.tsv` cites, `grammar-rows --teaching fill-ask-jobs.md` listed exactly these 13 cites before the edits.
