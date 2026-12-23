# The drill baseline fails on every doc example main gains

**Status:** IDEA, 2026-12-22.

**Related:** [`src/forms/drill.ts`](../../../../src/forms/drill.ts), [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill), `forms-from-rows.md#drill`.

## Problem

`npm run forms -- --drill --compare` fails on a set when any field of its saved result moved (`compareLines` in `src/forms/drill.ts` compares the two as JSON), and one field is `texts`, how many doc examples use the set. So the compare fails as soon as `main` gains an example, whatever the engines do, and a story whose Definition of Done asks for it to pass *with the baseline unchanged* cannot meet both halves. Three stories of the epic each proved at the fork from `main` that only the counts had moved, then saved them under a decision of their own:

- `forms-spelling-code-types` (*decide the drill baseline's text counts*, 28 sets);
- `forms-words-as-parts` (the same, 13 sets);
- `forms-opaque-codes` (the same, 20 sets).

Each proof costs a second drill of up to 8 minutes, and each decision waits for the user's review.

## Sketch

`--compare` compares what a story could break: the verdict, `differ`, `madeOf` and `held`. A moved `texts` count is printed as a note and fails nothing, except a count that falls to 0, which already changes the verdict to `unused`. `--save` still writes the counts. The stories of the epic that are still open then need no decision for it.

## Open questions

1. Should a fall in `texts` still fail, since a respeller that stops moving a word would show only there? Recommendation: yes, unless the corpus itself fell by as many texts.
