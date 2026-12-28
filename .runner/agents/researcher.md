# Researcher: this project

## Research here
<!-- when: adds=research-tools -->

- Run no `npm run build`, full `npm test`, or `npm run verify`: one heavy run holds the machine at a time, and research needs none.
- The tools are the scripts of `package.json` and `scripts/`. Put a `.ts` probe in `tmp/scratch/` with relative imports into `src/`.
- `npm run -s outline -- --summaries` writes a result over about 20k tokens to `tmp/logs/outline-summaries.txt`, which any other call overwrites: when other subagents may run at the same time, pass one page per call, never `--band`, `--through` or a directory.
- `npm run -s outline -- --exports` on a file or directory gives a code map.
- **Never trust a form or meaning from memory.** Cite only forms the docs or data show.
- The grammar tables (`src/grammar/`, `docs/meta/grammar-tables.md`) state rules as rows, a cheap source for counts.
- **Weighing options.** Beyond the rule under *Repo rules*: there are no speakers, so a changed grammar costs no learner anything. Every feature serves a psychological purpose (`docs/grammar/purpose.md`): a change that loses a distinction costs that distinction, so name it. Before recommending that a form be dropped or changed, grep `docs/meta/design-decisions.md` for the reason it is as it is and cite its D-id.
