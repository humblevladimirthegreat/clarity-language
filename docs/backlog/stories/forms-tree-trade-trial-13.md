---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-retie-gaps-12"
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
Written on 2026-12-29 by `forms-tree-trade-trial-12`, whose trial ended in the gap story this one waits on (the user's word, 2026-12-24: a gap ends in stories, not in a stop). It runs the trial again once that has landed.

The trial proves that fragment tags carry a trade of two members: the design is `forms-from-rows.md#fragments`, the set is `parser.WORD_ENDING_CONSTRUCTIONS`, whose sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`. It runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with symlinks to the main checkout's `node_modules` and `.venv`: without `.venv` the jobs `flashcards` and `docs:publish` fail on an untraded tree too), and nothing of it is merged. Its steps:

1. Trade `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, run `npm run grammar-sets -- --write` and `npm run generate:word`, and commit.
2. `npm run forms -- --map HEAD~1`, then `npm run retie-docs -- --forms <map> --leftovers` (its list, `tmp/logs/retie-leftovers.txt`, can't be made after `--write`), then the same with `--write`, its output kept in a file, then confirm the section stamps (271 at the fourteenth run, the `confirm (N):` line of `grammar-rows -- --render --write`) and the claim stamps (`npm run grammar-rows -- --confirm-claims` with every id on one line, 783 sentences and word groups under 329 ids, listed in `tmp/logs/grammar-rows.txt`), run the generators the retie names and `npm run build`.
3. `npm run engine-diff -- --forms FILE`, on the untraded tree, with the candidate file `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`.

At the fourteenth run, on 2026-12-29, nothing that failed was a gap, as at the thirteenth. The oracle changed no case. Every step of the retie's `--write` ran to the section stamps with no hand edit. Two jobs failed, both of the trade alone: `grammar rows` (counted though the witness is fixed by hand before the build) and `test`, with 2 tests. Both claims jobs passed. A new failure can come from what has landed since, the gap story's own tests among them. Name the commit that wrote each failing literal (`git log -S`), and rerun each failing test file once its literal is fixed by hand, since a second one may stand behind it. The claims jobs' failures are in `tmp/logs/build-last.log`, since the footer cuts them; after a hand fix, `npm run claims` and `npm run claims -- --solver` rerun them alone in about 2 to 5 minutes each.

**On a small machine.** `npm run build` holds more memory than the memory guard allows on a machine of 16 GB (a cloud session): at the eleventh run the guard stopped it twice at 9.5 GB, with the tests and without (`BUILD_SKIP_TEST=1`). Leave the guard on, and run `BUILD_JOBS_AT_ONCE=3 npm run build`, which holds at most three jobs at once and then runs `test` alone; no run has measured which number fits, so go down to 2 when the guard stops it again. On a machine of 32 GB the fourteenth run's build ran whole, in 9 minutes. The eleventh run, before that variable, took the rows of `BUILD_JOBS` (`scripts/lib/build-jobs.ts`) that had not passed and ran them one at a time, `test` last, each with its row's `command`, `args` and `env`, in about 22 minutes. Two tests of `.runner/node_modules/story-runner/src/hooks/diagnose-background.test.ts` failed there on the untraded tree as well: before you count a failure that has nothing to do with spelling, run its file on the untraded tree.

**Read what fails nothing, too.** Do four passes, each less the lines that a `review` line names by file, line and word, less *on*, *an*, *then*, *than*, comments, ids, links and variable names:

1. The leftovers list, its lines *spelled as English* included. It is made before the generators run, so check a cheat sheet's line on the retied tree.
2. Each pair *old → new* that the retie's own log prints, as a dictionary, on every line of the retie's commit: an old word that stands both before and after, where no other word of the line has moved onto it.
3. Each name the log moves (`Azozon`), over the whole retied tree. The leftovers list does not show one inside a gloss label (`z-Azozon`).
4. Each word round a gap (`vowurolx…`, `zvowurol…`) that is the same before and after the retie's commit and holds a moved ending beside its gap. Neither the leftovers list nor the log shows one that no grammar reads.

The fourteenth run found 20 changed lines and 50 left whole, where the thirteenth had 10 and 52. The thirteenth's lines were all gone. 62 of the 70 are the English helper's names that no Ageben word spells (*Uzozen*, *Olazun*), which no run before had looked for, and the leftovers list shows the other 8 as endings that stand alone. `forms-trade-retie-gaps-12` has the list show such a name too, so read that list first, its part *spelled as English* last. What follows is for the words. Compare the retie's commit line by line and word by word: a word is left when the same place of the line holds it before and after, it is on the old side of a pair the log prints, and no `review` line names it. That does pass 2 without counting a word that another one moved onto. For the lines the retie left whole, look on the retied tree for each old word that is no pair's new side. A row's note is listed at the row's own line, not at the page that shows it. Leave out `src/round-trip/`, `src/retie/`, `src/forms/`, each file with a `retie: skip` line, and the word *Ageben*, which is the name of the language and stands on thousands of lines. Have the scan write to a file and print counts first.

Look for these kinds as well: a cell of a CSV that is not a form, IPA and a syllable hint, a bare ending with `x` (`-nx`), an ending after a payload or a gloss label, and in a test a pattern (`/ln$/`) or a template (`${stem}l`). `on` and `an` are left out of the passes, so a test line that holds one as a form shows only when the test fails.

Three failures were of the trade itself. They stay, and don't count against the tags:

- `src/root-tails.test.ts` finds three roots that start with a respelled holder host (`evunu` and `evuno` with `evun`, `ahuno` with `ahun`), so their compounds would read as a holder seam on `/th/`. It stays unless the lexicon moves.
- `src/lexicon-compounds.test.ts` (and `npm run check-compounds`) finds two stems that split two ways, `ahunoraho` and `urononona`. The retie names both on a `warning` line.
- `grammar rows` finds that the witness of `numeric.rootFirst` (`zolamalrawal`) no longer shows its fault: with `-n` its letters spell a root (`olamanrawa`), so the retie leaves it, with a `review` line. `zolamamrawan` shows the fault on the traded tree; after that hand edit, run `npm run unassigned-rows -- --write`.

The scratch worktree needs a symlink to the main checkout's `.runner/node_modules` too, at the same place, and every package of `package.json` (`npm ls --depth=0` in the main checkout names a missing one). Take the failing tests from the build's footer, and run no `npm test` after it.

A failure can hide another one behind it. A build that throws in one place, or a test hook that stops a shard, is lifted by hand in the scratch tree and the build run again. When a row's witness is wrong, fix it by hand and run `npm run grammar-rows -- --check` again: at the fourth run that showed two rows whose word shapes had traded meanings.

A fragment respelled wrongly because its tag names the wrong one of two members spelled alike is named as such, not counted against the tags.

**What the trial finds.** Each failure is one of two kinds. It is *of the trade itself* when the new spelling breaks a rule of the language, as [closed forms](../../meta/procedures/retie.md#closed-forms) lists under *What the trade itself breaks* (an ending's grade, the learning order), or when a check holds the old spelling on purpose. Otherwise it is a **gap**: the engines, the generators or the retie did not carry the trade. A gap ends in stories, not in a stop. The trial fixes no gap and does not park on one. It writes them up for the stories below, so that a trade still has to build in the end (decisions 1 and 3 of `forms-fragment-trial.md#open-decisions`):

- **The gap stories:** `npm run backlog -- new <id> --epic forms-from-rows.md`, one for the gaps that share a cause or files, each gap with the failure's text, the file it comes from and the step that shows it. None gets a priority: the user sets it.
- **The next trial:** one more story of the epic, with this story's steps and this section, and `after` naming every gap story.

Both go in the epic's table of stories. With no gap, neither is written, and the report says that the trade came through clean.

## Definition of Done

- The trial ran in a scratch worktree through its three steps, trading `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural), with `npm run retie-docs -- --forms MAP --write`, `npm run build` and `npm run engine-diff -- --forms FILE`.
- The phase report gives the counts of build jobs that failed, of oracle cases that changed and of failing tests, beside the fourteenth run's 2, 0 and 2 (both of the trade), and names each failure as of the trade itself or as a gap.
- The lines the retie changed were scanned for words it left without a `review` line, and the report gives their count beside the fourteenth run's 20 lines, and 50 left whole.
- Every gap is in a story of `forms-from-rows.md`, and a next trial waits on those stories; or there is no gap, and the report says so.
- Nothing of the trade is merged, and the scratch worktree is removed.
- `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts` and `npm run verify -- --since main` pass after the last edit.
