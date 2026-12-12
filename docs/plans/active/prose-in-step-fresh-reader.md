# prose-in-step-fresh-reader

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none.

Story `prose-in-step-fresh-reader.md`, design `prose-in-step.md#fresh-reader`.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 sections by `PAGE#ID` or `changed-sections`; prompt from summaries up to the section plus its prose, without its row block or summary | C1 | open |
| D2 reply parsed as predictions; malformed reply an error naming the section | C1 | open |
| D3 parser scoring; a lexicon-only miss dropped and asked again up to a limit | C1 | open |
| D4 report: mismatches with their section sentence, expected English beside the parser's reading, calls and cost | C1 | open |
| D5 dry-run flag; tests from recorded replies, no key | C1 | open |
| D6 refuses inside a run or under `verify`; nothing in the build or `npm test` calls it | C1 | open |
| D7 procedure page; `AGENTS.md` routes to it within its cap | C2 | open |
| D8 `npm run lint:meta-docs` passes | C2 | open |
| D9 `npm run verify -- --changed` passes | C2 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 code:** new `scripts/lib/fresh-reader.ts` (sections, prompt, reply parsing, scoring, report, refusal), new `scripts/lib/fresh-reader.test.ts` with its recorded replies, new `scripts/fresh-reader.ts` (the command), `package.json` (`fresh-reader` script), `scripts/verify.ts` (an env marker on its jobs, near line 362). Reads: `scripts/lib/claude-cli.ts`, `scripts/outline.ts` (`throughPages`, `outlineMarkdown`), `src/lint/sections.ts` (`pageSections`), `src/english-helper/verify.ts` (`verifyDraft`), `scripts/changed-sections.ts` (`--json`). Settles D1 to D6.
2. **C2 docs:** new `docs/meta/procedures/fresh-reader.md`, `AGENTS.md` (one row in the procedures table; about 490 tokens under its 7650 cap). Settles D7 to D9.

## Open files

None.

## Facts

- In a run the environment holds `RUN_QUEUE_CHILD=1` and `PHASE_OWNER_CONTEXT`; `verify` job env is built in `scripts/verify.ts` `exec(job.cmd, job.args, { BUILD_VERBOSE: "", ...job.env }, cwd)`.
- `claude(cwd, model, system, prompt, schema?)` in `scripts/lib/claude-cli.ts` returns `{ text, structured, models, cost, tokens }`; `withRetry` wraps it.

## Decisions settled

All autonomous (code shape), settled at preflight:

1. **A new command, not `llm-eval.ts`.** Neither eval's sampling fits; `scripts/fresh-reader.ts` shares `scripts/lib/claude-cli.ts` and keeps its cache (`tmp/state/fresh-reader/results.jsonl`, keyed by model and prompt hash) and cost line in the evals' shape, leaving `english-helper-eval.ts` untouched.
2. **What the model sees.** Every page of the reading path before the section's page as `outline --summaries` dumps it, then the section's own page cut before the section's heading, then the section (H2 or H3 down to the next H2 or H3, as `changed-sections` counts it) with every HTML comment (summary, row blocks, read-by blocks) removed. A section on a page off the reading path is an error when named, and skipped with a note when `changed-sections` lists it.
3. **Lexicon miss.** A prediction is dropped when `verifyDraft`'s lexicon check names a word, whatever the parse says, and the section is asked again for that many replacements, at most `--retries` rounds (default 2).
4. **Reading shown.** The parser's reading beside the expected English is the morph gloss line.
5. **Run refusal.** The command refuses when `RUN_QUEUE_CHILD`, `PHASE_OWNER_CONTEXT` or a new marker `VERIFY_JOB=1`, which `verify` sets on its jobs, is in the environment.
6. **Procedure.** A new page `docs/meta/procedures/fresh-reader.md` with one task, routed by one `AGENTS.md` row.
