---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
The respeller and the drill, as designed in `forms-from-rows.md#respeller` and `forms-from-rows.md#drill`. This story changes no engine behaviour: it builds the measure the rest of the epic works to, and reports where the tree stands.

The respeller parses a word under one inventory and spells it under another, so it needs a word-level speller that is total. Start from what `npm run spell-docs` already lists as not spelling, and from the realizer's word writers; read `npm run -s outline -- src/realize --exports` before opening a realizer file ([realizer](../../meta/realizer.md)). Until story `forms-inventories` gives every member a job, the drill maps a set's members by their spellings.

The drill's first report will show most sets failing. That is the expected result and the work list for stories `forms-by-id` and `forms-word-grammar`; this story fixes none of it.

## Definition of Done

- A respeller writes a text as a second inventory spells it, word by word, by parsing each word under the first inventory and spelling it under the second.
- A test spells every word of the doc examples and of the row witnesses under the default inventory and requires the same letters back; a word it cannot spell fails by name.
- `npm run forms -- --drill [SET…]` trades the members of a set among themselves, respells the witnesses and doc examples that use the set, and prints one line per set: row-driven, or the count of sentences that differ with the first three.
- The drill holds back a member whose own row gives its spelling a second job, and names the member and the row.
- The drill reports, per set, what its members are made of (whole words, stems, letters, or a part shared with another set), measured from the parse and not assumed.
- The first full run's report is in the handoff as the baseline, and its per-set result is saved where the later stories' runs compare with it.
- `npm run forms -- --help` states the modes, and [grammar tables](../../meta/grammar-tables.md#tools) names the command.
- `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --changed` passes.
