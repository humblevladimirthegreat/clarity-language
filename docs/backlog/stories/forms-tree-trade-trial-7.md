---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-retie-gaps-6"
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
Written on 2026-12-27 by `forms-tree-trade-trial-6`, whose trial ended in the gap story this one waits on (the user's word, 2026-12-24: a gap ends in stories, not in a stop). It runs the trial again once that has landed.

The trial proves that fragment tags carry a trade of two members: the design is `forms-from-rows.md#fragments`, the set is `parser.WORD_ENDING_CONSTRUCTIONS`, whose sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`. It runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with symlinks to the main checkout's `node_modules` and `.venv`: without `.venv` the jobs `flashcards` and `docs:publish` fail on an untraded tree too), and nothing of it is merged. Its steps:

1. Trade `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, run `npm run grammar-sets -- --write` and `npm run generate:word`, and commit.
2. `npm run forms -- --map HEAD~1`, then `npm run retie-docs -- --forms <map> --write`, then confirm the section stamps (269 at the eighth run) and the claim stamps (`npm run grammar-rows -- --confirm-claims`, 533 sentences and word groups under 248 ids, listed in `tmp/logs/grammar-rows.txt`), run the generators the retie names and `npm run build`.
3. `npm run engine-diff -- --forms FILE`, on the untraded tree, with the candidate file `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`.

At the eighth run, on 2026-12-27, the oracle passed with no case changed, as at the seventh. Every step of the retie's `--write` ran to the section stamps with no hand edit. The build failed in 4 jobs, where the seventh run had 2: `grammar rows` and `test` of the trade alone (2 failing tests, where the seventh run had 4), and `claims` and `claims for the solver` of the first gap in `forms-trade-retie-gaps-6` (22 claims). With 37 claim frames and the witness below fixed by hand, a second build failed only in the 2 tests of the trade. The gap was in claims that `claims-intermediate-first` wrote on the day of the seventh run, so expect new ones from what has landed since. Name the commit that wrote each failing literal (`git log -S`).

**Read what fails nothing, too.** The eighth run took each pair *old → new* that the retie's own log prints as a dictionary, and looked on every line of the retie's commit for an old word that stood in both the line before and the line after, with no `review` line for that file and line that names it. Leave out *on*, *an*, *then*, *than*, comments, variable names, and a word that another word of the line has moved onto. It found 37 lines: 21 literals in `src/` (the seventh run found 7, with a narrower search) and 16 lines of pages and sheets, all in `forms-trade-retie-gaps-6`. A second pass read the lines that the retie left whole. Do both after the retie.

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
- The phase report gives the counts of build jobs that failed, of oracle cases that changed and of failing tests, beside the eighth run's 4, 0 and 2, and names each failure as of the trade itself or as a gap.
- The lines the retie changed were scanned for words it left without a `review` line, and the report gives their count beside the eighth run's 37 lines (21 literals, 16 lines of pages).
- Every gap is in a story of `forms-from-rows.md`, and a next trial waits on those stories; or there is no gap, and the report says so.
- Nothing of the trade is merged, and the scratch worktree is removed.
- `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.
