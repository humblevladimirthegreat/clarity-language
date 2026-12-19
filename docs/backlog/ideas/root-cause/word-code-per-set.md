# Read every set's words by code from one table

**Status:** IDEA, 2026-12-18.

**Related:** [`src/parse/word-codes.ts`](../../../../src/parse/word-codes.ts), [`src/parse/classify.ts`](../../../../src/parse/classify.ts) (`classifiedShapeIn`), [`src/parse/slot-match.ts`](../../../../src/parse/slot-match.ts) (`SET_PARTS`), [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill).

## Problem

Each set whose words the engines read by their job's code gets the same three pieces written again: a code function and a spelling function in `word-codes.ts`, a shape in `classify.ts` that puts the code on the word, and a spelling call at each realizer site that writes the word, with a slot reader in `SET_PARTS` that spells the code back:

- the overlay words (`overlayWordCode`, `overlayCodeSpelling`; `90d756bf8`, `forms-word-codes` C2);
- the act words, the pronouns and the discourse and point-back hooks (`actWordCode`, `pronounWordCode`, `hookWordCode` with their spellings; `440f7da5b`, `forms-word-codes` C3);
- the bare restrictors on `/h/` (`timeJoinCode`, `timeJoinCodeSpelling`, `restrictorShape`; `1cfd2705f`, `forms-word-grammar` C6), whose realizer sites (`restrictorLeaf`, `blankTerm`) were found only by the forms drill.
- the word endings (`endingCodeSpelling`, `endingWrittenForm`; `efd0909e0`, `forms-word-grammar` C7): every gloss leaf family that writes an ending (numbers, digitless and scale words, names, tags, resumes, greetings, ability, sake and holder words, say words) and the gloss index's pronoun, overlay, same-role and say forms wrote the code's letter, each found only by the ending drill.
- the word endings again (`1bf7f7e6e`, `forms-word-grammar` C7): a resume's whole stem (`wholeStem`, which cut the code's letter off the written word), the realizer's ability glosses (three sites), the fraction leaf, a listed hook compound's last letter, the hooked joins of the gloss index and a hook prefix's `m` before the seam, each again found only by the ending drill.

A realizer site that builds a word from its code and forgets the spelling call is found only when a drill trade moves that set.

## The general change

One table of the sets read by code, each with the part of the word that spells a member (whole word, series and ending, root and ending, a hook's form) and the role letters it sits after. From it come the classify shape, the `SET_PARTS` reader, and one `spellCode(set, code, inventory)` the realizer calls wherever it writes a word's parts. A new set read by code is then a row in that table.
