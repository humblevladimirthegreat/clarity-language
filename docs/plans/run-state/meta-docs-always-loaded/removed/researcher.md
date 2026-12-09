# Removed from `researcher.md`

| Old line | Text | Carrier |
|----------|------|---------|
| `researcher.md:18` | The language is **Ageben**. Report current spellings and English names | rules file `ageben-current-only` |
| `researcher.md:19` | **Agent summaries first.** For a grammar section's rules, read its | rules file `agent-summaries` (the clause *prints each heading's summary with its `form` and `family` lines* deleted: the output shows them) |
| `researcher.md:19` | Read the prose only where the summary leaves a question | rules file `agent-summaries` |
| `researcher.md:20` | List a long file's headings with `npm run -s outline -- FILE` | rules file `outline-long-files` (the `--exports` clause stays under *Research tools*) |
| `researcher.md:20` | A hook refuses a Read of a Markdown file over 150 | rules file `hook-long-md` |
| `researcher.md:20` | Run a repo-wide grep with `-l` or `-c` first | rules file `grep-l-first` |
| `researcher.md:20` | When a result says *Output too large … saved to*, grep | rules file `large-output-saved` |
| `researcher.md:21` | Work out what an Ageben sentence means with `node scripts/parse.mjs --llm-prompt` | rules file `parse-find-not-grep` |
| `researcher.md:21` | Batch: gather every form you will check and run one | rules file `batch-probes` |
| `researcher.md:22` | Grammar pages are the authority on the language; parser code | rules file `docs-are-authority` |
| `researcher.md:23` | Weighing options: dev effort is not a cost; … a second | rules file `weighing-options` (the rest of the line stays as the *Weighing options* role delta) |
| `researcher.md:24` | Run a `.ts` probe that imports `src/` with `npx --no-install tsx` | rules file `tsx-not-node` (the `tmp/scratch/` and relative-import clause stays under *Research tools*) |
| `researcher.md:24` | Write scripts as files and run them, never inline heredocs | rules file `no-inline-scripts` |
| `researcher.md:25` | Never link to a file under `docs/backlog/` or `docs/plans/` | rules file `no-backlog-links` |
| `researcher.md:26` | The shell is zsh: quote every glob you pass to | rules file `zsh-quote-globs` |
| `researcher.md:27` | If a Bash call fails because the auto-mode classifier gave | rules file `classifier-retry` (its last step stays under *Stop and report*) |
