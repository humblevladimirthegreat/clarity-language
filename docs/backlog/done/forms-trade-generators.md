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
    "tooling"
  ]
}
---
Written on 2026-12-24 by the trial of `forms-tree-trade-trial`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: the generated files that the trade's steps leave stale or can't write. `retie-docs -- --forms MAP --write` ends with the scripts of `FORMS_REGENERATE` (`scripts/lib/retie-forms.ts:42`): `grammar-sets`, `grammar-exceptions`, `grammar-rows --render`, `cheat-sheet-blocks`.

- **`grammar-sets --write` stops before it writes the sets.** The retie respells `data/closed-words.csv` and `data/lexicon-overlays.csv`, so the first pass writes `src/grammar/data-forms.generated.ts` and starts a second process. That one imports the row registry (`ROW_REJECTIONS`), which expands the rows at load against the member lists of the still old `src/grammar/sets.generated.ts`: *Error: ael spells no member of closed.discourseHook* (`src/forms/set-jobs.ts:56`, from `memberKey` in `src/grammar/expand.ts`). Every later run fails the same way, so the retie exits 1 with its other three generators not run. The trial went on by respelling the old members of the 20 data-backed sets in `sets.generated.ts` with a script; `grammar-sets --write` then settled in two passes and wrote `src/forms/word.peggy` too, which `npm run generate:word` must follow.
- **Generators the retie doesn't run.** `npm run unassigned-rows -- --write` (`docs/meta/unassigned-reserved.md`) and `npm run page-readers -- --write` (four read-by blocks, whose heading ids moved: `#superlatives-zol-one-name`, `#rather-ol`) each fail a build job until run by hand, and both pass after.
- **Goldens.** 13 solver goldens under `src/interpret/fixtures/*.lp` and the row golden of `src/grammar/expand-rows.test.ts` (1,042 rows) differ. A lexicon retie rebuilds the solver goldens of the fixtures it respelled (`rebuildGoldens`, `scripts/lib/retie-steps.ts`); the closed-form retie does not.

`grammar-rows --render --write` also stops the retie on the sections whose stamps moved (265 here), by design: someone reads and confirms them (`docs/meta/procedures/retie.md#closed-forms`, *Section stamps*). `cheat-sheet-blocks`, after it in the list, then doesn't run.

## Definition of Done

- After a trade of `concrete` and `named` is committed, `npm run retie-docs -- --forms MAP --write` runs `grammar-sets -- --write` to its end with no hand edit of a generated file, and `generate:word` after it. A test holds that `grammar-sets --write` settles from data files whose spellings moved.
- The retie writes `unassigned-rows` and `page-readers`, and rebuilds the solver goldens of the fixtures it respelled and the row golden, or names each command left to run on its last lines; the stop on section stamps comes after every generator that doesn't wait for it.
- `docs/meta/procedures/retie.md#closed-forms` lists what `--write` runs and what is left to run.
