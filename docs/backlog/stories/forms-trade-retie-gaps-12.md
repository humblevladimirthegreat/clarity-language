---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Written on 2026-12-29 by the trial of `forms-tree-trade-trial-12`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the fourteenth run found left. **Nothing that fails is a gap,** as at the thirteenth run. The oracle changed no case (209,767 the same, and 25,134 in its sweep). Two jobs of the build failed, both of the trade alone: `grammar rows` (the witness of `numeric.rootFirst`, fixed by hand before the build) and `test`, with the 2 tests of the trade.

What is left fails nothing: 70 lines keep an old spelling with no `review` line, 20 that the retie changed and 50 it left whole. The thirteenth run counted 10 and 52, and `forms-trade-retie-gaps-11` closed those. 62 of these 70 hold one kind of thing that no run had looked for (gap 1), and the other 8 are the endings that stand alone which the new leftovers list shows. All 70 were there at the thirteenth run. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`. Line numbers are those of the untraded tree.

**1. A name that no Ageben word spells** (62 lines: 19 changed, 43 whole). When the map moves the `named` ending, the retie moves a name everywhere it is written, but only a name that some respelled word spells (`nameMoves`, `scripts/lib/retie-forms.ts`). *Uzozen* and *Olazun* stand in the English sentences of the English helper's tests, and only a comment (`analyze.ts` 787, 848) spells one in Ageben, so they stay beside names that move (`Uzozen is Ahelal's sibling.`). No `review` line and no line of the leftovers list names one.

- `src/english-helper/cases.tsv` (58 lines), `src/english-helper/analyze.test.ts` (134, 201, 216) and `src/english-helper/tag.test.ts` (39).
- It changes what the cases try. On the untraded tree `npm run english-helper -- "Uzozen walks."` reads the name on its root (*name on "sloth" + -n*, `zuzozen`). On the traded tree it finds no root, and only says that the word is a proper name. The tests pass on both.
- A root of the lexicon with the old named ending and a capital is such a name, *Ageben* aside (*the language name* of the procedure page).

**2. A bare ending in the backtest's data** (4 lines). `data/design-search-backtest.json`: the names of two rejected candidates (103, *one of a name on -l*; 124, *`/g/` + -n hosts no `/b/`*), a `why` (119) and the candidate's own trade (106, `"nameInstance": "l"`). The candidate stands for *one of a name takes the concrete ending*, so after the trade its `l` is the named ending, another candidate than the one that was turned down. Line 98 is on a `review` line. The backtest printed the same result on both trees.

**3. A bare ending in bold inside a code span** (1 line, changed). `docs/meta/grammar-docs.md` (451): do not tag `` `(**-m**)` `` or `` `(**-l**)` `` there. In the same line the bold `**-l**` outside a code span moved.

**4. An ending alone in a test or its data** (3 lines).

- `src/english-helper/coverage.test.ts` (43): `spelled.find((w) => w.endsWith("l") …)`, held in a variable `concrete`. On the traded tree it finds a word on the named ending. `lint form literals` reads a test's `/l$/` and `` `${dog}l` ``, and not `endsWith("l")`.
- `src/english-helper/cases.tsv` (88): the note `*in the long term*: -l`, on a line whose form names the ending by its job.
- `src/grammar/render.test.ts` (201, with the `ending:l` it expects): `{ name: "ending", spell: ["l"] }`, a made-up position list. It holds on both trees.

**5. An English name that the retie moves** (1 line, not counted above). `src/plan/look-ahead.test.ts` (31): `["ana", "ben", "bell", "hall"]` are made-up labels of things, and *ben* reads as the hook *en* on `/b/`, so it becomes `"bel"`, with no `review` line. The test passes on both trees.

The leftovers list shows gaps 2 to 4, under *an ending alone*, in a list of 169 lines. The rest of that list is no gap: letters that are no ending (`form.wordMark.hosted`, a part of speech of WordNet, an option of a command, a speaker called `n`), examples in the text of a lint, and past records.

Not gaps either: what `forms-trade-retie-gaps-11` lists as such, and a row's note shown on a page when the row's own line is listed.

## Definition of Done

- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, each line of gap 1 holds the moved name, and the English helper reads it on its root there.
- `retie-docs -- --forms MAP --leftovers` lists a name on the old named ending that no `review` line names, *Ageben* aside, with a test.
- The label of gap 5 stays as it is, or has another name that no grammar reads.
- Each line of gaps 2 to 4 names its ending by its job, or moves, or is on a `review` line, and `lint form literals` fails on `endsWith` with an ending's letter, in a test too, with a test.
- The existing tests of `src/forms/`, `src/retie/`, `src/english-helper/` and `scripts/lib/design-search/` pass with no assertion dropped, `npm run engine-diff -- --forms FILE` with the trade changes no case, and `docs/meta/procedures/retie.md#closed-forms` states what moves now.
