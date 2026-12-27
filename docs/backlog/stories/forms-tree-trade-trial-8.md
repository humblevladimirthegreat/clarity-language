---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-retie-gaps-7"
  ],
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
Written on 2026-12-27 by `forms-tree-trade-trial-7`, whose trial ended in the gap story this one waits on (the user's word, 2026-12-24: a gap ends in stories, not in a stop). It runs the trial again once that has landed.

The trial proves that fragment tags carry a trade of two members: the design is `forms-from-rows.md#fragments`, the set is `parser.WORD_ENDING_CONSTRUCTIONS`, whose sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`. It runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with symlinks to the main checkout's `node_modules` and `.venv`: without `.venv` the jobs `flashcards` and `docs:publish` fail on an untraded tree too), and nothing of it is merged. Its steps:

1. Trade `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, run `npm run grammar-sets -- --write` and `npm run generate:word`, and commit.
2. `npm run forms -- --map HEAD~1`, then `npm run retie-docs -- --forms <map> --leftovers` (its list, `tmp/logs/retie-leftovers.txt`, can't be made after `--write`), then the same with `--write`, its output kept in a file, then confirm the section stamps (269 at the ninth run, the `confirm (N):` line of `grammar-rows -- --render --write`) and the claim stamps (`npm run grammar-rows -- --confirm-claims` with every id on one line, 532 sentences and word groups under 248 ids, listed in `tmp/logs/grammar-rows.txt`), run the generators the retie names and `npm run build`.
3. `npm run engine-diff -- --forms FILE`, on the untraded tree, with the candidate file `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`.

At the ninth run, on 2026-12-27, the oracle passed with no case changed, as at the eighth. Every step of the retie's `--write` ran to the section stamps with no hand edit. The build failed in 2 jobs, where the eighth run had 4: `grammar rows` of the trade alone, and `test` with 4 failing tests, where the eighth run had 2: 2 of the trade, and 2 of the retie's own tests (the first gap in `forms-trade-retie-gaps-7`), both written after the eighth run began. So expect new ones from what has landed since, the gap story's own tests among them. Name the commit that wrote each failing literal (`git log -S`).

**Read what fails nothing, too.** Do three passes, each less the lines that a `review` line names by file, line and word, less *on*, *an*, *then*, *than*, comments, ids, links and variable names:

1. The leftovers list, its lines *spelled as English* included. It is made before the generators run, so check a cheat sheet's line on the retied tree.
2. Each pair *old → new* that the retie's own log prints, as a dictionary, on every line of the retie's commit: an old word that stands both before and after, where no other word of the line has moved onto it.
3. Each name the log moves (`Azozon`), over the whole retied tree. The leftovers list does not show one inside a gloss label (`z-Azozon`).

The ninth run found 37 changed lines, as many as the eighth, but not the same ones: 34 hold a name's gloss label, which no earlier run looked for, and 3 a wrong form. 7 are in code and 30 on editor pages, none on a grammar page or a sheet. The lines it left whole are in the gap story too.

Three failures were of the trade itself. They stay, and don't count against the tags:

- `src/root-tails.test.ts` finds three roots that start with a respelled holder host (`evunu` and `evuno` with `evun`, `ahuno` with `ahun`), so their compounds would read as a holder seam on `/th/`. It stays unless the lexicon moves.
- `src/lexicon-compounds.test.ts` (and `npm run check-compounds`) finds two stems that split two ways, `ahunoraho` and `urononona`. The retie names both on a `warning` line.
- `grammar rows` finds that the witness of `numeric.rootFirst` (`zolamalrawal`) no longer shows its fault: with `-n` its letters spell a root (`olamanrawa`), so the retie leaves it, with a `review` line. `zolamamrawan` shows the fault on the traded tree; after that hand edit, run `npm run unassigned-rows -- --write`.

The scratch worktree needs every package of `package.json` (`npm ls --depth=0` in the main checkout names a missing one). Take the failing tests from the build's footer, and run no `npm test` after it.

A failure can hide another one behind it. A build that throws in one place, or a test hook that stops a shard, is lifted by hand in the scratch tree and the build run again. When a row's witness is wrong, fix it by hand and run `npm run grammar-rows -- --check` again: at the fourth run that showed two rows whose word shapes had traded meanings.

A fragment respelled wrongly because its tag names the wrong one of two members spelled alike is named as such, not counted against the tags.

**What the trial finds.** Each failure is one of two kinds. It is *of the trade itself* when the new spelling breaks a rule of the language, as [closed forms](../../meta/procedures/retie.md#closed-forms) lists under *What the trade itself breaks* (an ending's grade, the learning order), or when a check holds the old spelling on purpose. Otherwise it is a **gap**: the engines, the generators or the retie did not carry the trade. A gap ends in stories, not in a stop. The trial fixes no gap and does not park on one. It writes them up for the stories below, so that a trade still has to build in the end (decisions 1 and 3 of `forms-fragment-trial.md#open-decisions`):

- **The gap stories:** `npm run backlog -- new <id> --epic forms-from-rows.md`, one for the gaps that share a cause or files, each gap with the failure's text, the file it comes from and the step that shows it. None gets a priority: the user sets it.
- **The next trial:** one more story of the epic, with this story's steps and this section, and `after` naming every gap story.

Both go in the epic's table of stories. With no gap, neither is written, and the report says that the trade came through clean.

## Definition of Done

- The trial ran in a scratch worktree through its three steps, trading `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural), with `npm run retie-docs -- --forms MAP --write`, `npm run build` and `npm run engine-diff -- --forms FILE`.
- The phase report gives the counts of build jobs that failed, of oracle cases that changed and of failing tests, beside the ninth run's 2, 0 and 4, and names each failure as of the trade itself or as a gap.
- The lines the retie changed were scanned for words it left without a `review` line, and the report gives their count beside the ninth run's 37 lines (7 in code, 30 of editor pages).
- Every gap is in a story of `forms-from-rows.md`, and a next trial waits on those stories; or there is no gap, and the report says so.
- Nothing of the trade is merged, and the scratch worktree is removed.
- `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.
