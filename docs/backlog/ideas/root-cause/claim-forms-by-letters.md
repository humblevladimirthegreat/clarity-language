# A form in a sentence told by its letters

**Status:** IDEA, 2026-12-27.

**Related:** [`src/grammar/claim-checks.ts`](../../../../src/grammar/claim-checks.ts) (`formsNamed`, `PART`, `holds`, `writtenNumbers`, `writesForm`), [`src/forms/fragments.ts`](../../../../src/forms/fragments.ts), [what a claim must hold](../../../meta/grammar-tables.md#claims), `prose-claims.md`.

## Problem

The build checks that a sentence's claims try each form the sentence names in backticks. A page names forms in several ways: a word (`zazozon`), a part of one (`bl`, `-thom`), or a pattern (`w#N`, `A xel B`). The check compares letters, so each way it had not met failed on right claims, and each got one more case:

- `edb7bfb44` (`claims-beginner` C1): the capitals of a pattern (`A xel B`) name no form;
- `a54de1283` (`claims-intermediate-first` C10): `…thom` is an ending, as `-thom` is;
- `claims-intermediate-rest` C12: `bl` and `gl` are parts of a word, as `th` is, and a number has its role letter (`w#N`);
- `claims-advanced` C2: `xROOT` after a number body is any root (`+exROOT` by `zrawaxolamal`), and a role letter comes off before the `r` of a number body (`rawa` in `zrawaxazulam`).

The user had to rule on two of the first three, and a phase owner decided the fourth the same way (`claims-advanced-1` in the agent decisions ledger), since each makes a check take more. Before the fourth, three claims held such a form as text that is no word, which passed the check and said nothing of the sentence. A pattern with a capital in its number too (`_NxROOT`, `#NxROOT`) is still held by no word. A part is still found anywhere in a word: a sentence about the role letter `h` passes on any word with an `h` in it.

## The general change

A form is read as what it is, and a word tried is asked whether it holds that, not those letters:

- **A part** by the member it is of. Most parts on a page have a form tag (`{data-form=…}`), which names the set and the member, and `formsNamed` throws it away. The parse of a tried word says which members it holds (its role, its ending, its seam vowel).
- **A pattern** by the reader of what it is a pattern of: a number with a capital by the number reader, with its role.
- **A word** as now, by its root and ending.

`PART`, the prefixes of `bareOf` and the pattern text of `writesForm` go. A part with no tag fails the check, which asks for one.

`npm run claims` then fails on each sentence that passes today only because a letter stands somewhere in a word. Each needs a claim, or shows a reading the change got wrong.

## Open questions

1. **How many sentences that would open.** Unknown until it is tried: count them first, on the pages claimed by then.
