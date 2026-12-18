# Cross-file edits for leaf C5 (witnesses for the `cross.tsv` cites)

Every witness below was checked with `node scripts/parse.mjs --check-lexicon`; each reject fails with the row's own rejection message.

## src/grammar/pronouns/pointers.ts

- `pointer.new` (cite under `spans-as-words.md#span-noun`, an `allowed` row new to that section, so it needs the teaching witness):
  - `accept`: add `{ text: "zazozon d<kimchi> vayebel. zalazun dwudel vayebel.", teach: true }` (the section's example block; parses `d-←episode-patient.same.new`).
  - `differ`: add `["zazozon d<kimchi> vayebel. zalazun dwudel vayebel.", "zazozon d<kimchi> vayebel. zalazun dwuder vayebel."]` (a new one of what the span holds against the same one); create the field if the row has none.
- `pointerUnbound` (three cites under `spans-as-words.md#span-noun`, new to that section, so it needs the teaching witness):
  - `accept`: add `{ text: "zalazun d[azozon] vezuyol. zahelan dwuder varuyol.", teach: true }` (the section's first example: the pointer reaches the span as a whole) and `"zazozon d[zalazun dodozel vayebel] vezuyol. zahelan dwuder vayebel."` (the pointer binds the cite, not the dog inside it).
  - `reject`: add `"zazozon vowurol th(zalazun dodozel vayebel). zahelan dwuder vayebel."` (an aside fills no role and its words are unreached) and `"zazozon d[zalazun bahelan dodozel vezuyol] vezuyol. zalazun dwuber vayebel."` (a pointer outside never reaches a word inside a cite).

## src/grammar/pronouns/tags.ts

- `tagUnbound` (cite under `spans-as-words.md#span-noun`, an `allowed` row new to that section):
  - `reject`: add `"zazozon d[zodozel zwal vowurol] vezuyol. zwar veruvol."` (a tag assigned inside a cite) and `"zazozon vowurol th(zodozel zwal vezuvel). zwar veruvol."` (a tag assigned inside an aside).
  - `noTeaching`: add `"spans-as-words.md#span-noun": "The section states in prose that a tag assigned inside a cite or an aside does not hold outside it, with no tag among its examples; tag-pronouns.md#naming-with-a-tag shows the row's witnesses."` (the section shows no tag, so no accept witness of the row stands there).

## src/grammar/clause/modifiers.ts

- `word.gl` (three cites under `spans-as-words.md#gl-spans`, an `allowed` row new to that section; the parser names a `gl` span with this id, `node scripts/parse.mjs --constructions 'gl<rouge> zodozel vowurol.'`):
  - `accept`: add `{ text: "gl<rouge> zodozel vowurol.", teach: true }` (a loan adjective before its noun), `"gl[odoze] zodozel vowurol."` (a cite) and `{ text: "gl(gerulol) zodozel gamezem vowurol.", teach: true }` (a noun aside, with the plain adjective after the noun); the two teaching witnesses are the section's example blocks.
  - No `same` pair with `zodozel g<rouge> vowurol.`: the reader marks the span before its noun `side: "gl"` (the `quote` family's form), and the page claims the same adjective, not the same reading.
- `glNoNoun` (cite under `spans-as-words.md#gl-spans`; `open`, so no teaching witness):
  - `reject`: add `"zodozel gl<rouge>."` and `"zazozon vowurol gl<rouge>."` (a `gl` span with no noun after it fails as a `gl-` word does; rule 4 of settling: the rejection keeps this row's id).

## src/grammar/dependents/linkers.ts

- `choiceJoinOpens`: no edit; its `reject` witnesses (`zazozon vowurol. xel zalazun veruvol.` …) already prove the cite's clause.
