# Leaf C7: edits outside my files

Every witness below was checked with `parse.mjs --check-lexicon --constructions`: each accept parses and its parse uses the row named, each reject fails as stated, and each teaching witness stands as an example in the section named. The cites these edits serve are in `cross.tsv`.

## digitless-exponents.md

1. `src/grammar/numbers/core.ts`, row `number.digitless`, append to `accept`:
   - `{ text: "zogozelx gral vehohel.", teach: true }` (example of `#a-number-with-no-digits`)
   - `"zazozon drar vayebel."`, `"yel drar zazozon vayebel."`, `"zogozelx gram vehohel."`, `"zedudal gral vehohel."`, `"zalazun drul vayebel."`, `"zazozon grol vehohel."`, `"zalazun drel vayebel."`
   - `{ text: "yel dogozelx grar zazozon vayebel.", teach: true }` (example of `#how-many`)
   - `"yel el blror zalazun vehohel."`, `"yel drer zazozon vayebel."`, `"yel dogozelx g=+ zazozon vayebel."`
   - `{ text: "yel hrar zodozel veruvol.", teach: true }` (example of `#how-big`)
   - `"yel wrar gelazem zodozel."`
2. `src/grammar/numbers/core.ts`, row `number.groups`:
   - append to `accept`: `{ text: "zuzohel g#2,3 vuzuvem.", teach: true }` (example of `#group-separator`), `"zuzohel grodothegel vuzuvem."`, `"zogozelx g+5,860 vuzuvem."`, `"zogozelx grazatheluvomol vuzuvem."`, `"zalazun vayebel d-1e9,265e3,4."`, `"zalazun vayebel druwanayabathewageyadovozathehul."`
   - `reject` (now `[]`), with the comment `// A spoken comma with no group before it, and a sign inside the word: the word grammar gives no word.`: `"zogozelx gratheluvomol vuzuvem."`, `"zalazun vayebel d-1e9,-265e3,4."`, `"zalazun vayebel druwanayabatheruwageyadovozathehul."`
   - add `same: [["zuzohel g#2,3 vuzuvem.", "zuzohel grodothegel vuzuvem."]]` (a written comma and its spoken `the`; equal readings hold it, as number.exponent's written/spoken pair does)
3. `src/grammar/questions/core.ts`, row `link.answer`:
   - append to `accept`: `"yel dogozelx grar zazozon vayebel. yal ogozelx gragel."`, `"yel dogozelx grar zazozon vayebel. yal ragel."` (the reader links each reply to `grar`: `link answer answer:answer "grar"`)
   - add `noTeaching: { "digitless-exponents.md#how-many": "The section shows its answers only inline (`yal ragel.`), with no question before them in one example; a question and its reply stand together at questions.md#fill-ask." }`
4. `src/grammar/restrictors/core.ts`, row `restrictor.sometimes`, append to `accept`: `{ text: "yel har zodozel veruvol.", teach: true }` (example of `digitless-exponents.md#how-big`).
5. `src/grammar/numbers/markers.ts`, row `numberResumeUnbound`, add `noTeaching: { "digitless-exponents.md#a-number-with-no-digits": "The section names the resume only in passing (`drager`) and sends the reader to number-markers.md#number-endings, where its examples stand." }`
6. `src/grammar/numbers/measures.ts`, row `number.percent`:
   - append to `accept`: `"zogozelx g-25%* vehohel."` (the `yu` closer)
   - add `noTeaching: { "digitless-exponents.md#exponents": "The section lists `yo` and `yu` in its table of markers only; percent figures and their examples are taught at measures-and-percent.md#percent-and-percentage-points." }`

The teaching witnesses of items 1, 2 and 4 can also be written with `npm run grammar-rows -- --adopt-examples FILE --from TSV` (`ROW<TAB>EXAMPLE` lines), and the `noTeaching` reasons of items 3, 5 and 6 with `ROW<TAB>noTeaching<TAB>ANCHOR<TAB>REASON` lines; the plain witnesses and the `same` pair are hand edits.
