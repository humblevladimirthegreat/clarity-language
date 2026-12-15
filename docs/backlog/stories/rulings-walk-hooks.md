---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "learner"
  ]
}
---
Respell the twelve fused *walk* + hook verbs so their hooks follow the hook rule, and make `english.md`'s lookup labels agree with their own example words. From the idea `walk-hook-compounds-and-english-labels.md` (2026-12-06), written by the `follow-ups-refill-2026-12-06` refill from two `follow-ups.md` items (`grammar-newcomer-rewrite.md` P26, A27 and E1).

**Design authority:** the spellings of the twelve `owurol` + hook rows of `data/lexicon-compounds.csv`, their senses kept; the labels of `english.md`'s rows named below. Pages: `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` (the hook rule), `hook-compounds.md`, `english.md`, `cheat-sheets/joins-hooks.md`, `label-seams.md`, `list-structure.md`.

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it. It also respells lexicon rows, through `docs/meta/procedures/lexicon.md` and `retie.md`.

## Problem

The twelve fused *walk* + hook verbs in `data/lexicon-compounds.csv` disagree with the hook rule the beginner pages teach, so `hook-compounds.md` disagrees with itself, and `english.md`'s lookup tables carry labels that disagree with their own example words. A learner who applies the rule to `owurolaol` gets *walk using*, and the lexicon says *mount*.

## Items

1. **The twelve verbs** (2026-12-03, `grammar-newcomer-rewrite.md` P26, A27). `data/lexicon-compounds.csv`'s twelve `owurol` + hook rows (`owurolaol` *mount* to `owuroluem` *defy*) have the hook's `e` and `o` swapped against `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` (`ael` is *on*, `aol` *using*; `uel` *through*, `uol` *against*), since commit 728c3230, so `owurolaol` is *mount* where the hook rule gives *walk using*. Respelling them also respells `hook-compounds.md`'s fused-verb table Citation column (12 cells) and its blocks `zazozon dabowum vowuroluol.` and `zalazun dedudal vowurolel.`, 6 lines of `cheat-sheets/joins-hooks.md`, and 8 lines of `english.md`. `hook-compounds.md`'s prefix tables already follow the rule, and its line *The table shows each hook fused onto walk* above the Citation column reads wrong until then. Ruling: the idea's recommendation (a, medium), settling rule 10 (a form built from a row follows the row): keep the senses and respell each word so its hook follows the rule (*mount* becomes the word with *on*, `ael`), since the senses were chosen for what the hook means, so the spellings carry the error, and a learner who knows the hook rule then predicts each verb. Where two rows swap spellings, the respelling goes through an unused spelling first. The option not taken: keep the spellings and swap the senses. Breakage: by `grep -rcE 'owurol(a|u)(e|o)[lmn]|owurol(a|u)[lmn]' docs/grammar`, the twelve words stand on 31 lines of 4 pages (`hook-compounds.md` 22, `cheat-sheets/joins-hooks.md` 7, `terminology.md` 1, `review-advanced.md` 1), all rewritten by `retie-docs`, never by hand.
2. **`english.md`'s labels** (2026-12-03, `grammar-newcomer-rewrite.md` E1). Its tables carry labels that disagree with their own words: the *as* table's "not in that role" row labels reach `ue` on `hwuozeduyol` (the parser and the participles table say `uo`); the participles row "as myself / off duty" labels `thue` on `vezuyothuol` (parser: `thuo`; `label-seams.md` has both); the relation-prefix rows' labels (`…uex…`, `…uemx…`, `…omx…`) disagree with `guoxuvuvul`, `guomxonam`, `gemxobevam` and the rest (likely item 1's swap); `guoxuvuvul` is *anti-war* there and *anti-fighting* on `hook-compounds.md`; and the matched-lists row puts `wubam` before the second join where `list-structure.md` allows either. Ruling: each label is settled on the page that owns its form, and `english.md` follows (settling rule 8: where two pages state two rules for one slot, the row takes one and the other page is reworded). For `thue` / `thuo` on `vezuyothuol` the owner first settles on `label-seams.md` whether one is wrong or both are in use with different readings (`meaning`, settling rule 2); for `guoxuvuvul` the owner page's gloss wins. The idea had no basis to choose here, so each is *flagged*.

## Definition of Done

- The twelve `owurol` + hook rows of `data/lexicon-compounds.csv` are spelled with the hook the rule gives for their sense, respelled through the lexicon procedure (`npm run -s procedure -- lexicon`, with `retie.md`), never by hand, and `hook-compounds.md`'s Citation column, blocks and the line above them agree.
- `cheat-sheets/joins-hooks.md`'s generated rows are regenerated with `npm run cheat-sheet-blocks -- --write`.
- Each `english.md` label of item 2 agrees with the parser and with the page that owns its form, and `label-seams.md` states the `thue` / `thuo` reading it settles.
- Each ruling is a line of `src/grammar/agent-rulings.tsv`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.
