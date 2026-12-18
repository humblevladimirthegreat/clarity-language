# Edits outside C6's files (topic.md)

## src/grammar/dependents/linkers.ts, row `linkerMidSentence`

Backs the c13 cites under `topic.md#topic` (sentence 7, *Place: …*) and `topic.md#topic-dependents` (sentences 1 and 6).

- `reject`: add `"zazozon vowurol xen xalazun zalen veruvol."` (a topic word after a clause join) and `"zalazun vezuyol darl xazozon zalen vowurol."` (a topic word inside a dependent). Both fail with `linkerMidSentence` (checked with `parse.mjs --rejections`).
- `accept`: add two teaching witnesses, one per new anchor the row cites: `{ text: "xazozon zazozon vowurol.", teach: true }` (an example block in `topic.md#topic`) and `{ text: "xalazun zazozon vezuyol darl zalen vowurol.", teach: true }` (the inline code span in `topic.md#topic-dependents`'s table). Both parse.

## src/grammar/pronouns/pointers.ts, row `pointerUnbound`

Backs the c13 cite under `topic.md#topic-resets` (sentence 2, *Carries on across it: …*). The row's witness `zazozon vowurol. xodozel. zwuzer vehohel.` already proves a pointer reaches across a topic change; the new anchor needs a teaching witness.

- `accept`: add `{ text: "xazozon zalen dalazun vayebel. xodozel zwuder dalen vayebel.", teach: true }` (the example block in `topic.md#topic-resets`; parses, `zwuder` reads Alazun: the solver answers *Alazun sees the dog*).

`reserved.topicOnlyQuestion` (closed) and `word.plural.x` (already cites `topic.md#topic-groups` with a teaching witness there) need no edit beyond their c13 cites.
