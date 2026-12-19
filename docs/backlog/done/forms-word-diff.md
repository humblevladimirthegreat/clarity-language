---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null
}
---
Split from `forms-word-shapes` on 2026-12-19 at the user's word: the differential harness that proves each generated part of the word grammar (`forms-from-rows.md#word-shapes`, *The proof is two checks*). Stories `forms-word-gen-compounds`, `forms-word-gen-words` and `forms-number-shapes` each freeze the parser as they found it and run it beside the generated one through this harness. It needs no shape rows: the longer strings are drawn from the grammar's own alternatives, which the rows mirror one to one.

Effort is `xhigh` because the harness is the only check that sees a generated grammar differ on a string no example holds; a weak corpus would pass a wrong generator.

**What phase 1 of `forms-word-shapes` measured** (2026-12-19, `peggy` 5.1.1):

- **The word alphabet:** the 18 letters `a e o u b d g h l m n r v w x y z th` (`th` one symbol), the digits, and the 19 glyphs `+ - # _ % * . , ~ @ ^ = ' [ ] ( ) < > |`: 47 symbols.
- **Run time:** 149 µs a string through `parse` (a rejection builds peggy's error and its message), 7.9 µs through `parse(text, { peg$library: true })`, which builds none. Compare accepts and rejects in library mode, and build the message only where both reject.
- **The budget** (5 s a file, half a second a test, [test cost](../../meta/testing.md#test-cost)): every string of length 3 or less over the 47 symbols (106,079) and of length 4 or less over the 18 letters (111,150) is about 3.5 s for two parsers.
- **The exhaustive strings are not enough.** An order probe reordered every pair of alternatives of each ordered choice and parsed 2.3M strings (the pages' words and every short string): 49 pairs in 19 choices changed a string (`WritingNumberStem`, `WritingMarker`, `WritingCodeField`, `WritingNumberBody`, `WritingMantissa`, `WritingPercent`, `WritingDigitlessExp`, `SpeechNumberStem`, `SpeechDigitGroups`, `SpeechCodeBody`, `SpeechCodeField`, `SpeechDigitGroup`, `SpeechMantissa`, `PoslessNumberStem`, `PrefixedBody`, `xWord`, `citation`, `RolePrefix`, `NounEnding`). But `(ClusterRoot / ContentRoot)` in `plainContent` changes only on longer words (`zabalbbal`, `zuvaldazon` parse as cluster roots only with `ClusterRoot` first), which no short string reaches.
- **What is compared:** the start rule and each `probe_*` rule (`probeMorphWord` and `src/parse/ambiguity.ts` read the probes); on an accept the analysis as `JSON.stringify` writes it (an alternative may leave `plural` undefined where another sets it); on a reject the peggy message, which `inspectErrorFrom` (`src/parse/inspect.ts`) shows with its expected list. The epic's **Design authority** line allows no message change.

## Definition of Done

- A helper runs two word parsers over every string of the word alphabet up to a length, and over a sample of longer strings drawn from each alternative of a grammar's rules by a walk of its parts with a fixed seed, for the start rule and every probe rule, and reports each string whose analysis, acceptance or rejection message differs.
- Its self-test compiles the grammar in memory with one choice reordered and finds a difference, for each of the 19 order-dependent choices above and for `(ClusterRoot / ContentRoot)` in `plainContent`.
- The exhaustive length and the sample's size are set from the measured run time within the test cost budget, or the file has a row in `scripts/lib/test-cost-allow.tsv` naming what it covers.
- `npm run verify -- --changed` passes.
