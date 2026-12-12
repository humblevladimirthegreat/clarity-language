---
{
  "epic": "prose-in-step.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
The fresh-reader test, as designed in `prose-in-step.md#fresh-reader`: a command that has a model predict, from a section as a learner reads it, sentences the grammar accepts and rejects, and scores the predictions with the parser. It runs on request only and is never part of the build, `npm test`, `npm run verify` or a run.

Extend what exists: `scripts/llm-eval.ts` and its client if they fit, else a new command beside `scripts/english-helper-eval.ts` that shares its client, cache and cost report. Print `npm run -s procedure -- english-helper-eval` first and follow its rules on paid calls: this story makes no paid call, and its tests run from recorded replies.

## Definition of Done

- One command takes sections by `PAGE#ID`, or the sections `npm run changed-sections` lists, and for each builds a prompt from the agent summaries of the reading path up to the section and the section's prose, tables and examples, without the section's row block or its own summary.
- The model's reply is parsed as predictions, each with a sentence, *accept* or *reject*, the section sentence it rests on, and for *accept* the expected English; a malformed reply is an error that names the section.
- Each prediction is scored by the parser; a prediction that fails only for a word the lexicon lacks is dropped and asked again, up to a stated limit.
- The report lists each mismatch with the section sentence it rests on, prints the expected English beside the parser's reading unscored, and ends with the calls made and their cost.
- A dry-run flag prints the prompts and makes no call, and the tests run from recorded replies with no key.
- The command refuses to run inside a run or under `npm run verify`, and nothing in the build or `npm test` calls it.
- A procedure page, or a task of an existing one, says when to run it, what a finding means and who pays, and `AGENTS.md` routes to it within its cap.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes.
