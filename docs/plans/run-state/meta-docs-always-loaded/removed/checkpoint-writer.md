# Removed from `checkpoint-writer.md`

| Old line | Text | Carrier |
|----------|------|---------|
| `checkpoint-writer.md:23` | A hook refuses a Read of a Markdown page over 150 lines | hook `scripts/hooks/guard-long-read.mjs` |
| `checkpoint-writer.md:30` | A new checkpoint: pick a new setting, write `### Practice {#<band>-practice}` | `docs/meta/procedures/drill-generation.md#execute`, lines 87 and 89 (heading at the end of the sitting; new setting; allowlist row's phrase and **exists** on add or replace) |
| `checkpoint-writer.md:32` | New words: set each new root's `core` cell to | `docs/meta/procedures/drill-generation.md#execute`, line 71 |
| `checkpoint-writer.md:34` | `npm run core-vocabulary -- --for <page>:<band>` throws on a page with no | `docs/meta/procedures/drill-generation.md#execute`, line 55 |
| `checkpoint-writer.md:39` | You start without `AGENTS.md`; these are the parts of it | deleted: the generated rules block replaces the hand-written section |
| `checkpoint-writer.md:41` | The language is **Ageben**. Show only the current language | rules file `ageben-current-only` |
| `checkpoint-writer.md:42` | Orthography: `th` is one letter, and there is no `t` | rules file `orthography` |
| `checkpoint-writer.md:43` | Examples carry no leading assertion turn when it is omissible. **`SELF`** | rules file `examples-self-slot` |
| `checkpoint-writer.md:44` | Work out what a sentence means with `node scripts/parse.mjs --llm-prompt` | rules file `parse-find-not-grep` |
| `checkpoint-writer.md:44` | Root spellings come from `npm run convert-word`, never by hand | rules file `never-by-hand` |
| `checkpoint-writer.md:45` | Write `*a* / *b*`, not `*a*/*b*`; in bold text | rules file `slash-spacing-bold` |
| `checkpoint-writer.md:46` | When a result says *Output too large … saved to*, grep | rules file `large-output-saved` |
| `checkpoint-writer.md:47` | If a Bash call fails because the auto-mode classifier gave | rules file `classifier-retry` (its last step stays under *Stop and report*) |
| `checkpoint-writer.md:35` | or repeats in many places, use a script that finds the section by its headings; … (the Write tool, or a quoted `<<'EOF'` heredoc) …; avoid `node -e` and `python -c` for code that edits files | `docs/meta/procedures/conducting.md#running-with-subagents`, lines 255 and 257 (step 10) |
| `checkpoint-writer.md:52` | the conductor runs the one full verify after the merge | `docs/meta/procedures/conducting.md#commits`, line 294 (step 6) |
| `checkpoint-writer.md:52` | A job under baseline only failed before the phase began and has no new error | `docs/meta/procedures/conducting.md#running-with-subagents`, line 248 |
| `checkpoint-writer.md:53` | A hook blocks the chain | hook `scripts/hooks/guard-long-output.mjs` |
| `checkpoint-writer.md:55` | (about 50 s in all) | deleted: a figure the output shows |
