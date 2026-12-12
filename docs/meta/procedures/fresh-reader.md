# Fresh-reader test (editors)

For whoever runs the fresh-reader test: a model reads a grammar section as a learner does, predicts sentences the grammar accepts and rejects, and the parser scores the predictions. It is the one check that reaches a rule a section states softly, with no row citing it. The script's `--help` gives its flags.

| Task | Load it with `npm run -s procedure -- fresh-reader <task>` when you |
|------|------|
| `run-test` | run the fresh-reader test on some sections, or read its report |

## Running it
<!-- when: task=run-test; runs=fresh-reader -->

**When.** Only when the user asks for it: after a section's prose is rewritten, or when a section seems to teach more or less than its rows check. Name the sections, `npm run fresh-reader -- clause.md#adjective-detail-w`, or take those changed since a revision with `--changed REV` (the sections `npm run changed-sections` lists). Start with a few sections and widen only when the findings call for it.

**Who pays.** Each section is at least one `claude -p` call on the user's account, so the user decides each run and its size. The command refuses to run inside a run or under `npm run verify`, and nothing in the build or `npm test` calls it; an agent never starts it unasked. `--dry-run` prints each prompt and makes no call: run it first to see what the model reads. Replies are recorded by model and prompt under `tmp/state/fresh-reader/`, so a rerun after a change to the scoring costs nothing; `--fresh` calls again. The report ends with the calls made and what they cost, and the reply to the user gives that cost.

**What the model sees.** The agent summaries of the reading path up to the section, as [`outline --summaries`](../grammar-docs.md#agent-summaries) gives them, then the section's prose, tables and examples. It never sees the section's own summary or row block. A section on a page off the reading path has no such path, so the command refuses a named one and skips a listed one.

**Scoring.** The parser accepts or rejects each predicted sentence. A prediction that uses a word the lexicon lacks is dropped and asked for again, at most `--retries` times. The report, `tmp/state/fresh-reader/report.md`, lists each mismatch with the section sentence it rests on, and prints the English the model expected beside the parser's reading, for a person to compare; that comparison is not scored.

## What a finding means
<!-- when: task=run-test -->

A mismatch is a place to look, not a verdict. The prose is wrong, the engine is wrong, or the model misread; the report does not say which, and the command fixes nothing. Read the section sentence the prediction rests on:

- **The prose says more or less than the engine does.** The section is unclear or wrong: rewrite it under [agent summaries](../grammar-docs.md#agent-summaries) and the section's rows ([changing a family with rows](../grammar-tables.md#changing)), or record the disagreement as a `pending` verdict when the right reading is not settled.
- **The engine disagrees with a rule the page states plainly.** That is an engine bug: fix the engine to match the page, never the page to match the engine.
- **The model misread a clear sentence.** Nothing to fix. Several misreads of one sentence still point at wording a learner may trip on.

A finding that changes what the grammar accepts or rejects is a design question and goes to the user ([open decisions](conducting.md#open-decisions)).
