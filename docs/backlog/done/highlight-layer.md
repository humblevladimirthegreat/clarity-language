---
{
  "epic": "syntax-highlighting.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
The annotation layer of `syntax-highlighting.md`: the marks of `syntax-highlighting.md#marks`, built from readings as `syntax-highlighting.md#source` says, with a CLI to check them by eye. No page draws them yet.

## Definition of Done

- Decision 2 of `syntax-highlighting.md#open-decisions` is built as its User decision says: the list walk the mind map's builder uses for its brackets is in a module that the mind map and the highlighter both read, and the mind map's tests pass with no expectation changed.
- A module `src/highlight/` builds a passage's flat annotation list from its readings (`readParse`), each annotation with its word indices, its character range in the source text and its mark, for the four marks of `syntax-highlighting.md#marks`.
- It reads cross-links only from `linkLayer` and topic stretches only from `topicStretches`, and never reads the parse tree.
- A new package script, `npm run highlight -- '<text>'`, prints the annotation list of each passage given, one line per annotation, per `code-layout.md#script-output`.
- Tests: `zazozon zalazun zal vowurol.` gives one closed `a` fence over the two names and its join.
- Tests: `zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.` gives an `xel` fence over the first two clauses stacked inside an `xal` fence over all three.
- Tests: in `thevemem zazozon vowurol xam zalazun veruvol.` the open `xam` fence's first clause segment holds `thevemem`, and the second does not.
- Tests: `zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.` gives no fence across the period and an `xel` fence over the second sentence's two clauses; `xal.` gives no annotation.
- Tests: `zazozon vayebel derl zalazun vowurol xel zahelan veruvol.` gives an `xel` fence over the dependent's two clauses.
- Tests: `xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel.` gives a topic marker on `xazozon` and `xazozor`, with each stretch's sentences, and introducing, changing and returning are told apart.
- Tests: in `zazozon zalazun zal vowurol. zwuzer vehohel.` the role pointer `zwuzer` links to the list `zazozon zalazun zal`.
- Tests: the character ranges hold for a passage with a span (`d[…]` or `d<…>`), for multi-sentence input, and for a `SELF` slot; a passage whose words do not map to the source gives no annotations.
- Nothing reachable from `src/highlight/` imports a `node:` module or a `load*()` helper ([browser entries](../../meta/code-layout.md#browser-entries)), since the Inspect page will load it.
- `docs/meta/structure-highlighting.md` owns the marks and where they come from, as `mind-map.md` owns the map's drawing rules, with a row in `AGENTS.md`'s editor notes table; `mind-map.md` names the module the two now share.
- `npm test` passes.
