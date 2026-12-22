---
{
  "epic": null,
  "after": [
    "design-search-whole-inventory"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Written on 2026-12-22 from an audit of the design search's use of the inventories (`grammar-tables.md#inventories`), the rest of what the story `design-search-whole-inventory` leaves: the design search spells its own alphabet, and its dossier lands a searched move by a path older than the closed-form retie.

## Problem

**Letters written out.** The design search splits spellings into letters and vowels in three places, two of which hold their own alphabet. `form-space.ts` has `VOWELS = "aeiou"`, `lettersOf` (`/th|./`) and `splitForm`, which takes only `/^[a-z]+$/`; `cost.ts` has its own `"aeiou"` in `syllables` and `clusters`, its own `letters` and a syllabic `l` written as a literal. The alphabet's vowels are `a`, `e`, `o` and `u` (`form.letter`), so both copies already hold a letter the language has not. `program.ts` reads `form.letter`, and tells its vowels by a job name ending in `Vowel`. Nothing reads wrong today, since no spelling holds an `i`, but the three can drift apart and from the table.

**Landing a move.** For a searched move the dossier (`exampleRewrite`, `scripts/design-search.ts`) gives a count from `find.mjs` and one `node scripts/find.mjs … --map … --write` per traded member, for the traded set alone. That rewrites doc examples only: not row witnesses, tests, data or tagged fragments, and not the sets that move with the member through `same`. A closed form lands by the inventory edit, `npm run forms -- --map REV` and `npm run retie-docs -- --forms` (`retie.md#closed-forms`), which walk all of those, and `forms-from-rows.md#what-this-gives-the-design-search` names that path. `buildCandidate` (`build.ts`) already makes the candidate's forms map in memory.

**Reproduction:** `npm run design-search -- --dossier ID` on a searched build that trades a member of `parser.JOIN_SERIES_CONSTRUCTIONS` → one `find.mjs --word series=… --map … --write` line, and no line for `parser.RANK_SERIES` or the other sets the trade moves.

## The change

**One alphabet.** One function, reading `form.letter` through the inventory, gives a spelling's letters (`th` one), says whether a letter is a vowel, and says whether a spelling is written in the alphabet; the form space, the speaker and singability terms and the program's letter facts all use it. What tells a vowel from a consonant is read from the table once, in that function. English syllable counts (`gaps.ts`) are English and stay as they are.

**Landing by the retie.** A searched move's dossier names the edit of each moved member's spelling root (its file, set and job, the old spelling and the new; `spellingRoot`, `src/forms/inventory.ts`), then the two commands of `retie.md#closed-forms`, and counts what that retie would respell. A structural move's lines are unchanged. The count `--moves` prints beside each move is for information only and may keep `find.mjs`.

**Design authority:** none. No spelling, row, reading or page of the grammar changes.

## Definition of Done

- One function reads `form.letter` and gives a spelling's letters, whether a letter is a vowel, and whether a spelling is in the alphabet; `splitForm`, `lettersOf` and the vowel test of `form-space.ts`, `syllables`, `clusters`, `letters` and `oneApart` of `cost.ts`, and `letterFacts` of `program.ts` use it.
- No file under `scripts/lib/design-search/` but tests and `gaps.ts` writes a letter or a class of letters as a literal (`"aeiou"`, `/th|./`, `[a-z]`, a lone `"l"`).
- `npm run design-search -- --cost` and `npm run design-search -- --facts` print the same lines as before the story.
- A searched move's dossier names, for each moved member, the file, set and job of its spelling root with the old spelling and the new, then `npm run forms -- --map REV` and `npm run retie-docs -- --forms` as `retie.md#closed-forms` gives them, and no `find.mjs --map` command.
- The dossier's count of what a searched move respells counts every set the trade moves and every place the closed-form retie walks, not only the traded set's doc examples; the handoff says how it is reached.
- `design-search.md#dossier` says how a searched move lands and what its count counts, and `rewriteCommand` is gone if nothing else calls it.
