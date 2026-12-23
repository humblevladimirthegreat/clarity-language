# Read which set spells a word's slot from the shape rows

**Status:** IDEA, 2026-12-23.

**Related:** [`src/forms/respell.ts`](../../../../src/forms/respell.ts), [`src/forms/parts.ts`](../../../../src/forms/parts.ts), [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill).

## Problem

The respeller lays a word out in slots (`horizon`, `part`, `stance`), and `SPELLED_AS` in `src/forms/respell.ts` says by hand which slots another slot's map trades. It gained a case each time a set was first traded and some of its words kept their old letters:

- a feeling word's `horizon` trades with the endings (`forms-word-grammar` C7);
- a `part` consonant trades with the role letters (`forms-role-letter-readers` C1);
- a hook compound's `leftEnding` trades with the endings (`forms-trade-retie-gaps` C3);
- the `stance`, `reach`, `pointer`, `locus`, `answer` and `tag` trade with the vowel series (`forms-vowel-series-codes` C3).

A slot that is left out fails no type and no check under the default inventory. It shows only in a drill of its set.

## The general change

The shape rows already say which set each part of a word reads (`{ name: "stance", set: "form.vowelSeries" }`, `src/grammar/shape-rows.ts`), and which field the part fills. Take a slot's set from there, and trade every slot by its set's code table row, so that `SPELLED_AS` goes and a new field of a word is traded with no edit. A hook compound's citation is found by a function and not by a row, so its slots would still be named by hand.
