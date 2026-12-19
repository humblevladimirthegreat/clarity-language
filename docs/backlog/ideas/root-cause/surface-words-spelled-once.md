# A word built from codes, spelled in one place

**Status:** IDEA, 2026-12-19.

**Related:** [`src/parse/word-codes.ts`](../../../../src/parse/word-codes.ts), [`src/parse/gloss-inverse.ts`](../../../../src/parse/gloss-inverse.ts), [`src/forms/respell.ts`](../../../../src/forms/respell.ts), [grammar-tables.md#code-table](../../../meta/grammar-tables.md#code-table).

## Problem

The realizer and the glosser build each surface word they hand to the word parser from parts named by code (`${pos}${root}${ending}`), and each part a trade can move is written through the code table at the site that builds the word. The same fix has been made once per part, at every such site:

- the endings: `spellCode("parser.WORD_ENDING_CONSTRUCTIONS", …)` at each builder (`forms-code-table` C1, C2; `forms-word-drill` C2);
- the hooks, pronouns and act words: `spellCode(codeSets("hook"), …)`, `spellCode("closed.pronoun", …)`, `spellCode(codeSets("word"), …)` (`forms-code-table`);
- the role letters: `spellFront(pos, inventory)` at about 30 builders over 17 files (`forms-role-letters` C2, C3).

The letters still written by hand inside a word (the role-part letters of say words and role compounds, the `l` of `gl` / `bl`, the seam `th`) are the next cases, and each new builder must remember every part.

## Sketch

A builder writes the whole word in codes, as the default inventory spells it, and one function writes it as the tables' inventory spells it: the respeller's word step (`respell.ts`), which parses the word under the default inventory, gives each part its set and job, and spells it under the other. The builders then call `spellCode` and `spellFront` nowhere; a part that comes to be traded needs no edit at any builder. `engine-diff --diff` should show no change, and the drill of each spelling set should show no realize difference that the builders cause.
