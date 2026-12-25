---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-24 by the trial of `forms-tree-trade-trial`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the closed-form retie leaves wrong because it reads the old words with the traded word grammar. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`.

`retie-docs -- --forms` parses each word of a page with the tree's own word grammar (`mapProblems` in `src/forms/retie.ts` says so), and after the trade that grammar already spells the new endings. A word whose shape takes some endings but not `named` is then no word at all, so it stays as written, and a word that still parses can be read as another word:

- **Words left as written, with no line in the log.** On the grammar pages the dry run printed no `review` line for them, though the pages still hold each one: a say word (`hwuval`, `hwuvol`, `dwudel`: *Expected "m", "n", or "r" but "l" found*, `reserved.sayN`), a hooked join (`zexual`, `zemxual`, `huxal`: `reserved.hookedJoin.nEnding`), a name instance (`dazozoln`, `xazozoln`, `zuweln`, which the traded tree spells `dazozonl`). They are most of the parse failures of `lint ageben` and `lint agent summaries` (`hooked-joins.md`, `permission-consent.md`, `proper-names.md`, `hook-compounds.md`, `cheat-sheets/joins-hooks.md`), and the `WordParseError`s of the `test` job in 18 test files (`src/interpret/`, `src/forms/`).
- **Hook compounds at the wrong letter.** `owurolul` (*walk* cited `-l`, then `ul`) becomes `owurolun` on the pages, an unknown root, where its parts give `owuronun`. In `data/lexicon-compounds.csv` the four rows `owurolal`, `owurolel`, `owurolul` and `owurolol` are respelled the same wrong way, each with a `warning` (*the respeller spells the stem owurolan, its parts under the map owuronan*), while their `join` and `right` columns are right.

What reads a word the tree no longer spells is the inventory of `REV`, the commit the map was made from: the map already holds each moved member's old spelling, and `wordParserFor(inventory)` (`src/forms/word-grammar.ts:61`) builds a word parser for an inventory in memory.

## Definition of Done

- `npm run retie-docs -- --forms MAP` reads each old word under the inventory the map moves from, so a say word, a hooked join, a name instance and a tag pointer are respelled by their parts, on the pages, in agent summaries, in fixtures and in source literals. A test holds each of these shapes on a trade of `concrete` and `named`.
- A hook compound is respelled at its cited ending and at its hook, on the pages and in the stem column of `data/lexicon-compounds.csv` (`owurolul` → `owuronun`), and the four warnings are gone.
- A word that holds a moved spelling and that neither grammar reads gets a `review` line, never silence.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
