# Leaf C7: edits rows outside its files need (for the `c13.tsv` cites)

Each witness was checked with `node scripts/parse.mjs --check-lexicon` (all parse). A `teach: true` witness fills the
example block or inline code span named, in the section the new cite names.

- `src/grammar/joins/clauses.ts`, row `joinSeries.ua`: add the plain accept witness `"zuam gogozel guzemel."` (the open
  every-kind claim the `universals-domains.md#not-every` cite quotes; its `teach: "zual"` already stands in the
  #universals-domains-generics and #not-every example blocks).
- `src/grammar/plurality.ts`, row `word.plural.v`: add `{ text: "zual gogozel vehohelx.", teach: true }` (inline code in
  `universals-domains.md#universals-domains-generics`).
- `src/grammar/hooks/core.ts`, row `sentence.hookUnit.ExtraNoun`: add
  `{ text: "zual gogozel el blohahal vehohel.", teach: true }` (example block in #universals-domains-generics).
- `src/grammar/joins/lists.ts`, row `joinSeries.u`: add `{ text: "zodozel zul", teach: true }` (inline code in
  #universals-domains-generics) and `{ text: "zual gogozel zul vezuvel.", teach: true }` (example block in #not-every).
- `src/grammar/pronouns/resume.ts`, row `word.ending.r`: add `{ text: "zogozel vowurol. zogozer guzemel.", teach: true }`
  (example block in `universals-domains.md#not-every`).
- `src/grammar/causation/core.ts`, row `overlay.ohem.th`: add
  `{ text: "zual gogozel vezuvel thohem blarl zogozer guzemel.", teach: true }` (inline code in #not-every). The row
  check raised no teaching finding for this cite with `c13.tsv` applied, so this witness is not required; it adds the
  per-member reading's own example to the row's witnesses.
- `src/grammar/predication/core.ts`, row `overlay.orel.g`: add
  `{ text: "zazozon zalazun zal danal gorel varuyol.", teach: true }` (example block in #not-every).
- `src/grammar/joins/lists.ts`, row `sentence.npJoinClose.sharedAfterJoin`: add
  `{ text: "zal gwedanam blayan", teach: true }` (inline code in the `universals-domains.md#kind-domains` table) and the
  plain accepts `"zarx gwedanam blayan vezuvel."`, `"zuam gwedanam blayan vezuvel."`.
- `src/grammar/topic.ts`, row `resolve.topic.bound`: add the plain accept `"xeyen zalen vezuvel."` and a `noTeaching`
  entry `"universals-domains.md#generic-neighbors": "universals-domains.md#generic-neighbors names \`xeyen\` in one
  sentence with no example; the topic pronoun is taught at topic.md#topic-pronoun, whose examples are the row's
  witnesses."` (the section shows no `xeyen` sentence a witness could fill; a bare `xeyen` parses only as a linker).
- `src/grammar/topic.ts`, row `topicOfTopic`: no edit (an `open` rejection row; its accept `xazozon zalenx vowurol.` and
  its reject of `zaler` already prove the quoted clause).
