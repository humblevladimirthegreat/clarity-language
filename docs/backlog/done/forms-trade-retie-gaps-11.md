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
    "learner",
    "tooling"
  ]
}
---
Written on 2026-12-29 by the trial of `forms-tree-trade-trial-11`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: what the thirteenth run found left. **Nothing that fails is a gap any more.** The oracle changed no case (209,577 the same, and 25,134 in its sweep). Two jobs of the build failed, both of the trade alone: `grammar rows` (the witness of `numeric.rootFirst`, fixed by hand before the build) and `test`, with the 2 tests of the trade. Both claims jobs passed.

What is left fails nothing: 62 lines keep an old ending with no `review` line, 10 that the retie changed and 52 it left whole. The twelfth run counted 3 and 3. The difference is the scan, not the tree: all 62 were there before the twelfth run, and this scan also looked for an ending written alone (`-l`, `"l"`, `"lx"`) and for one after a template's gap, on every line. The design is `forms-from-rows.md#retie`; the steps are `docs/meta/procedures/retie.md#closed-forms`. Line numbers are those of the untraded tree.

**1. The site builds a name with a letter** (3 lines). A learner would read a wrong word.

- `docs/grammar/.vitepress/components/LexiconSearch.vue` (159, 160): `` `Use ${row.root}n as my name` ``, the title and the label of the button, in the component's template.
- `docs/grammar/.vitepress/components/WizardSandbox.vue` (189): `` `${e.name ?? e.root}${e.name ? 'n' : 'l'}` ``, the citation on each thing's chip, in its script.
- `lint form literals` misses both: it reads a `.vue` file's script only (`scriptText`), and an ending only as a template's text, not as what a gap chooses.

**2. A bare ending in a page's English** (3 lines). The heading `### A new one (-l)` (`docs/grammar/beginner/pronouns.md` 455), an elided word in bold (`**…ul** denies the box`, `docs/grammar/advanced/join-limits.md` 198), and a `said` in an example of `docs/meta/grammar-tables.md` (275).

**3. A bare ending in a message or a title in code** (22 lines). The retie moves one in a row's `message`, `advice` and `summary`, and in a test's title when the file holds Ageben. It neither moves nor lists these:

- **Shown to a user:** `src/game/verbs.ts` (404, *a new one ends in -l*, to the player) and `src/spec/check-frames.ts` (65, *or close the list (-l)*, to a spec's author; its test, `check-frames.test.ts` 28, quotes it).
- **Shown to a developer:** `src/flashcards-endings.ts` (77), `src/flashcards-claritish.test.ts` (74), `scripts/lib/claims-brief.ts` (204, 205), and in `src/realize/`: `claim.ts` (384, 509), `details-range.ts` (37, 38), `link-linker.ts` (42), `realize-fns.ts` (59, 70, 100), `terms-list.ts` (77).
- **Titles of tests whose file holds no Ageben:** `src/realize/details-place.test.ts` (36, 41), `details-range.test.ts` (33, 40, 45), `link-linker.test.ts` (43).

**4. A row's `feature`** (6 lines): `src/grammar/endings.ts` (21, *name instance -ln*), `compounds.ts` (17), `hooks/joined.ts` (17, 52, 196) and `numeric-prefixes.ts` (94). The same row's `summary` and `message` move.

**5. A seam named by its letters** (16 lines).

- `numeric.seamLx` and `numeric.seamNxRx` (`src/grammar/numeric-prefixes.ts` 123, 144) state their fault as `glyph: ["lx"]` and `glyph: ["nx", "rx"]`. After the trade the two rows have swapped meanings: `nx` is then the concrete ending and `x`, but its row still says *a named or resumed number*, and `lx`, then the named one, *an exact number*. Neither spelling is a word on either tree, so no check sees it.
- The slot value `seam: "lx"` (`src/grammar/hooks/joined.ts` 482, 554, 693, 808, 809, 812, 816, 842, 843, 845; `src/parse/slot-match.ts` 195, 204; `slot-match.test.ts` 52, 54) stands for the concrete ending and `x`. It works on both trees as a label, and spells the wrong letters on the traded one.

**6. An ending alone in a test, with no word beside it to read it by** (12 lines).

- `src/parse/enforce-rows.test.ts` (113): `` word(`${pos}uoxuvuvul`, pos, "l", …) ``. The template moves and its `"l"` stays, so the word and its ending disagree.
- `src/parse/classify.test.ts` (159, 162): `` `v${CLOSED.map}lul` `` and `` `z${vcv}lol` ``, a seam and a hook after a gap.
- `ending: "l"` in a word or a reading made by hand: `src/parse/morph-gloss-labels.test.ts` (73, 85), and in `src/realize/`: `details-aside.test.ts` (22), `details-island.test.ts` (11, 28), `frames-span.test.ts` (19, 23, 24, 29, as `frame("l")`).

**7. The leftovers list shows none of these.** `retie-docs -- --leftovers` looks for old words, so it leaves out an ending that stands alone, and every trial has written its own scan by hand. The scan that found the 62 compares each line before and after the retie and keeps an ending that stands at the same place on both, when it follows a hyphen, stands alone between quote marks or backticks, or follows a template's gap; it leaves out one tagged `none`, one in a comment, an id or a link, and one that a `review` line of that line names.

**Not counted: endings in bold with no backticks.** 60 lines of the grammar pages hold one (`Choose **-l** (new concrete), **-m** (new abstract), or **-n** (named)`, `word-endings.md` 262). The gap stories since `forms-trade-retie-gaps-6.md` name them *left on purpose*, with no reason, so the retie neither moves nor lists them. But a learner would read the wrong ending there after a trade, so this story asks (decision 1).

Not gaps either: comments (the `#` lines of `src/interpret/fixtures/*.txt` and of a `.spec.ab` file included), a page with a `retie: skip` line or a test with one, a row's note shown on a page when the row's own line is listed, the records of past text (`src/grammar/agent-rulings.tsv`, the optimization ledger), generated files, Markdown outside the walked folders (`src/spec/fixtures/*.md`), ids and links, names of variables and of noise entries, an example of a letter in the text of a lint or its page (`` `${root}n` ``), and the letters *l* and *n* as sounds.

## Open decisions

1. **Endings in bold on the grammar pages.** They carry no tag, so a trade leaves 60 lines of the pages wrong and says nothing of them.
   - (a) The retie moves them as it moves a bare ending in a link's text, with the word endings.
   - (b) The retie lists each on a `review` line.
   - (c) They stay as they are, and the procedure page says so.

   **Class:** review later.
   **Recommendation (medium):** (a). A bold `-l` on a grammar page is always the word ending, as one in a link's text is, and a learner then reads the right letter.

   **User decision (2026-12-29):** (a). A bold `-l` on a grammar page is always the word ending, as one in a link's text is, and a learner then reads the right letter.

## Definition of Done

- The three lines of gap 1 build the word from its job (`onEnding`, `src/forms/word-endings.ts`), and `lint form literals` fails on an ending written after a root in a `.vue` template, and on one that a template's gap chooses (`${named ? 'n' : 'l'}`), each with a test.
- On a tree where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree, each line of gaps 2 to 4 moves or is on a `review` line.
- The two rows of gap 5 keep their meanings on that tree, and the slot value `seam` names its endings by their jobs.
- Each line of gap 6 names its ending by its job, or moves, or is on a `review` line.
- `retie-docs -- --forms MAP --leftovers` lists a bare ending that no `review` line names, with a test, and on the scratch tree its list holds none of the lines of gaps 1 to 6.
- Decision 1 is carried out.
- The existing tests of `src/forms/`, `src/retie/`, `src/parse/` and `src/realize/` pass with no assertion dropped, `npm run engine-diff -- --forms FILE` with the trade changes no case, and `docs/meta/procedures/retie.md#closed-forms` states what moves now.
