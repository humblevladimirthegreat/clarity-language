# Phrases that name no word group are listed by their noun

**Status:** IDEA, 2026-12-27.

**Related:** [`src/grammar/word-groups.ts`](../../../../src/grammar/word-groups.ts), [`src/grammar/claim-checks.ts`](../../../../src/grammar/claim-checks.ts), [claims](../../../meta/grammar-tables.md#claims), `prose-claims.md`.

## Problem

`groupPhrases` in `src/grammar/claim-checks.ts` finds each *any*, *every*, *all*, *each*, *no* and *other* of a claimed sentence, and fails when what follows names no word group and `NO_GROUP` in `src/grammar/word-groups.ts` does not list it. That list holds whole phrases, so each new sentence adds its own:

- `claims-match-sentences` C4 made it, and had 39 phrases by the end of the stories after it;
- `claims-not-follow` C1, C2 added *any other particular individual*, and `rulings-claims-hope-should` two for a quoted *no*;
- `claims-beginner` C1 to C12 added 104 for 220 sentences.

The 380 sentences left would add about 180 more. A long list hides a wrong entry: *any first mention* stood in a group's phrases for a while, and *act word* named the wrong group.

Two causes make most of the entries. The same noun is listed once for each word before it (*every time*, *each time*, *other times*). And the English word *no* that a page quotes (*no, at night*, *no leaves*) reads as *no* before a noun, because `readable` drops the italics.

## The general change

- **List nouns.** `NO_GROUP` becomes the nouns that are no group of words (`time`, `turn`, `sentence`, `item`, `reading`), each good after any of the six words. A noun that only one of them makes harmless stays a phrase.
- **Skip a quoted word.** `readable` keeps the italics, and a *no* that is alone in them, or first before a comma, speaks of no group.

The claims of every page must then pass as they do now, with no sentence losing a group that a claim of it is held to: compare `groupPhrases` over all claimed sentences before and after.
