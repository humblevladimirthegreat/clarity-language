---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-subsets-as-job-lists"
  ],
  "related": [
    "forms-vowel-series-codes"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-22, split from `forms-composed-members`: once a member names its parts, the drill can move what a trade moves by one rule. Split again on 2026-12-23: `forms-no-copied-tables` and then `forms-subsets-as-job-lists` first take out the form tables that spell nothing, so this story holds the drill's rule alone and its proof is a baseline that does not change. It builds toward `forms-from-rows.md#drill` and the idea `drill-trade-moves-one-word.md`.

## Problem

**The drill moves a part one rule a case.** A trade moves the traded set's members. Every other word that holds a moved part needs a rule of its own, and the idea `drill-trade-moves-one-word.md` expects one more with the next set.

- In `src/forms/drill-sets.ts`: `closedWordMoves` moves closed words by `word.startsWith(letter)`, and `composedMembers` finds composed endings by `member.startsWith(other)` and holds them out of the cycle, by their spelling and not by their parts.
- In `src/forms/drill.ts`: `hookWordMoves` moves the same hook in another set, `closedHookMoves` the closed hooks made of a moved part, and `recomposedPlaced`, with `contentWordSet`, the sets placed after role letters, the act, stance and polar words, and the whole content words.

## The change

A trade of a set moves every member made of its parts, in every set, and every closed word whose parse holds a traded part. The trade still cycles only members that differ in the one job (`forms-from-rows.md#drill`). A member made of parts of its own set follows them and is never itself in that set's cycle: `ln` is **-l** and **-n**, both word endings. A member made only of other sets' parts still trades within its own set, as those of `parser.JOIN_SERIES`, `parser.HOOK_EXTRA_NOUN`, `parser.TIME_JOINS` and `parser.DEGREE_WORDS` do today.

**What it builds on.** `partsOfMember` (`src/forms/tables.ts`) gives a member's parts by job, `partsOf` and `stemParts` (`src/forms/series-parts.ts`) a closed word's by its parse, and `movedFormInventory` spells each member again from its parts, so the one rule has its lookups.

**One case to watch.** `recomposedPlaced` moves `parser.TIME_JOINS` under a trade of `parser.JOIN_SERIES`, which the time joins do not name as a part: they name `form.vowelSeries`.

**Design authority:** none. No spelling, reading, rejection or message changes.

**Why `xhigh`:** the drill is the check every other story of the epic leans on. A move rule that misses a word makes the drill pass on a trade that changes readings, and nothing else would show it.

## Definition of Done

- The drill moves every member made of a traded set's parts, and every closed word whose parse holds one, by one rule.
- A member made of parts of its own set is kept out of that set's cycle by its parts, never by comparing spellings, and a member made only of other sets' parts still trades.
- `composedMembers`, `closedWordMoves`, `hookWordMoves`, `closedHookMoves`, `recomposedPlaced` and `contentWordSet` are gone.
- The idea `drill-trade-moves-one-word.md` is deleted.
- `docs/meta/grammar-tables.md` states what the drill moves along with a traded set.
- `npm run forms -- --drill --compare` passes with `src/forms/drill-baseline.json` unchanged.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
