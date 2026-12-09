# Removed from `worker.md`

| Old line | Text | Carrier |
|----------|------|---------|
| `worker.md:12` | You start without `AGENTS.md`; these are the parts of it a unit uses | `rules file agents-md-grep` |
| `worker.md:12` | To find which page owns a subject the brief does not name, grep | `rules file agents-md-grep` |
| `worker.md:14` | The language is **Ageben**. | `rules file ageben-current-only` |
| `worker.md:14` | Pages show only the current language: current spellings and English names | `rules file ageben-current-only` |
| `worker.md:15` | Run any `.ts` script or probe that imports `src/` with `npx --no-install tsx` | `rules file tsx-not-node` |
| `worker.md:15` | Tests: `npm test` (one file `npm test -- FILE`, one test `--test-name-pattern=NAME`) | `rules file npm-test-only` |
| `worker.md:15` | Run one file as `timeout 90 npm test -- FILE`, since a test file | `brief rule npm-test-file` (the figure *the slowest about 30 s* deleted: the run shows it) |
| `worker.md:15` | A run that reaches the limit, or that Bash moves to the background | `brief rule npm-test-file` |
| `worker.md:15` | `npm test` and `npm run build` end with a failure footer | `brief rule npm-test-file` |
| `worker.md:15` | `npm run round-trip` names its saved log on its last line | `brief rule round-trip` |
| `worker.md:16` | After editing Markdown under `docs/grammar/`, the build checks it | `brief rule grammar-markdown` (the clause *other Markdown edits need no build* deleted: the rule binds only units that edit grammar Markdown) |
| `worker.md:16` | Write `*a* / *b*`, not `*a*/*b*`; in bold text put forms in backticks only | `brief rule grammar-markdown` |
| `worker.md:17` | After adding or moving a link on a stage page, run `npm run -s lint:forward-links` | `brief rule forward-links` (the figure *under a second* deleted) |
| `worker.md:18` | After writing or rewording prose on a page under `docs/grammar/`, run | `brief rule grammar-rows-prose` (the figure *about 2 s* deleted) |
| `worker.md:18` | When its line says *(judged)* and counts a sentence *with no verdict* | `brief rule grammar-rows-prose` |
| `worker.md:18` | A reworded sentence also breaks the noise entry that quotes it | `brief rule grammar-rows-prose` |
| `worker.md:18` | When verify fails on `grammar rows`, grep its log with `-A5` | `brief rule grammar-rows-prose` |
| `worker.md:19` | Never by hand: root spellings come from `npm run convert-word` | `rules file never-by-hand` |
| `worker.md:19` | The realizer tables (`*.generated.ts`) come from `npm run realizer-tables -- --write` | `brief rule realizer-tables` |
| `worker.md:19` | Work out what a sentence means with `node scripts/parse.mjs --llm-prompt` | `rules file parse-find-not-grep` |
| `worker.md:19` | Each run parses every doc example (several seconds): for more than a few queries, `--batch` | `brief rule ageben-forms` |
| `worker.md:20` | Orthography: `th` is one letter, and there is no `t` | `rules file orthography` |
| `worker.md:20` | No hyphen after the PoS letter | `rules file orthography` |
| `worker.md:20` | Native text is lowercase; capitals only inside foreign payloads | `rules file orthography` |
| `worker.md:20` | Prefer published lexicon roots when the gloss matches | `rules file orthography` |
| `worker.md:21` | Examples carry no leading assertion turn when it is omissible | `rules file examples-self-slot` |
| `worker.md:21` | **`SELF`** is the reader's name, only where the name is the form | `rules file examples-self-slot` |
| `worker.md:22` | A parser change lands with the grammar-doc edit that teaches it | `brief rule parser-with-grammar` |
| `worker.md:22` | A new construction's grammar row states its classification key | `brief rule parser-with-grammar` |
| `worker.md:23` | Hand-written `.ts` and `.mjs` under `src/` and `scripts/` have a soft target | `brief rule source-size` |
| `worker.md:23` | `npm run -s deps -- --over 1500` lists the files past it | `brief rule source-size` |
| `worker.md:24` | The site bundles `src/parse/browser.ts`, `src/interpret/browser.ts` and the other browser entries | `brief rule browser-entries` |
| `worker.md:24` | `src/browser-entries.test.ts` checks it | `brief rule browser-entries` |
| `worker.md:25` | Never run prettier (a hook denies it): the repo has no prettier config | `rules file no-prettier` |
| `worker.md:25` | Match the surrounding code's formatting by hand | `rules file no-prettier` |
| `worker.md:26` | JSON in `data/`: load and save it, never splice lines | `brief rule data-json` |
| `worker.md:26` | Move a tracked file with `git mv` and fix every link to it | `rules file git-mv` |
| `worker.md:26` | Split code with `npm run deps` and `npm run move-decl`, never by hand | `brief rule split-code` |
| `worker.md:26` | For the solver, use `npm run sweep` and `npm run class-row` | `brief rule sweep` |
| `worker.md:26` | When your checks name `npm run sweep -- --diff`, run `npm run sweep -- --save` | `brief rule sweep` |
| `worker.md:26` | The saved counts carry no commit and are often from an older tree | `brief rule sweep` |
| `worker.md:27` | Never link to a page under `docs/backlog/` or `docs/plans/` | `rules file no-backlog-links` |
| `worker.md:28` | Files under `tmp/` go in a tier folder; scratch scripts and probes | `rules file scratch-tmp-tiers` |
| `worker.md:28` | When a result says *Output too large … saved to*, grep or slice | `rules file large-output-saved` |
| `worker.md:28` | List a long file's headings with `npm run -s outline -- <file>` | `rules file outline-long-files` |
| `worker.md:29` | Weighing options: dev effort is not a cost | `rules file weighing-options` |
| `worker.md:30` | The shell is zsh: an unquoted glob that matches nothing fails | `rules file zsh-quote-globs` |
| `worker.md:31` | If a Bash call fails because the auto-mode classifier gave no verdict | `rules file classifier-retry` (the last step, stop and report, stays in *Stop and report*) |
| `worker.md:41` | List headings first (`npm run -s outline -- <file>`), then read only the line ranges | `rules file outline-long-files` (the procedure-page part stays in *Read first*) |
| `worker.md:41` | A hook refuses a Read of a Markdown file over 150 lines | `hook scripts/hooks/guard-long-read.mjs` |
| `worker.md:45` | When your prompt or brief opens with *Read `<wt>/FILE` now* lines | `brief rule stub` |
| `worker.md:47` | Check that Ageben forms parse with one batched call | `brief rule ageben-forms` |
| `worker.md:47` | Use `--llm-prompt` only to work out what a sentence means | `brief rule ageben-forms` |
| `worker.md:48` | Probe in batches | `brief rule reading-probe` |
| `worker.md:48` | When the unit tests many sentences, write them all into one probe file | `brief rule reading-probe` |
| `worker.md:48` | Never add `--program` to a batch | `brief rule reading-probe` |
| `worker.md:49` | It runs no test for a changed file under `data/` while unit worktrees exist | `brief rule data-tests` |
| `worker.md:50` | Run each long check in its own Bash call, never chained | `hook scripts/hooks/guard-long-output.mjs` |
| `worker.md:50` | Your prompt cache lasts five minutes, and a call that runs past | `hook scripts/hooks/guard-long-output.mjs` |
| `worker.md:50` | A hook blocks the chain | `hook scripts/hooks/guard-long-output.mjs` |
| `worker.md:50` | When your brief names `npm run engine-diff`, run `--save --reuse` | `brief rule engine-diff` |
| `worker.md:50` | For the check, run `npm run verify -- --changed`, then `engine-diff -- --diff` | `brief rule engine-diff` (the figure *about a minute* deleted) |
| `worker.md:50` | Run `engine-diff` and `sweep` in the foreground, never in the background | `brief rule engine-diff` |
| `worker.md:50` | If `--diff` refuses the record as a stale copy | `brief rule engine-diff` |
| `worker.md:51` | When a check fails and then passes on a rerun with no edit | `brief rule flaky` |
| `worker.md:51` | When your item is to fix a test that failed once | `brief rule flaky` |
| `worker.md:51` | Give a reproduction at most 3 runs or 3 minutes | `brief rule flaky` |
| `worker.md:51` | Then fix the cause you can show from the code | `brief rule flaky` |
