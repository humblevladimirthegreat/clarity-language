---
{
  "epic": "summaries-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Step 1's machinery, as designed in `summaries-from-rows.md#step-1-the-grammar-files-own-the-text`, proven on one page: the grammar files own each agent summary sentence, `grammar-rows --render --write` writes the summary line from them, and on a page so rendered no row cites a summary. It also builds the report and the cite field that the rehoming stories use for decision 5 of `summaries-from-rows.md#open-decisions`.

Code: `src/grammar/types.ts` (the owned text, the order list, the bare cite's reason, literals only), `src/grammar/render.ts` (`placeBlocks`, the summary line), `src/grammar/stamp.ts`, `src/grammar/check.ts`, `src/lint/grammar-absolutes.ts` and `src/lint/summary-verdicts.ts` (backing on a rendered page), `src/lint/agent-summaries.ts` and `src/lint/section-rules.ts` (they read the rendered line as before), `scripts/grammar-rows.ts` (the flags), the retie's string-literal pass (`src/retie/`). Proof page: `causation.md`, which has backed, noise and pending summary sentences and no row-section pair backed only by its summary; pick another page with all three if that no longer holds.

## Definition of Done

- A row, a family row and a pair exception can own agent summary text per section, `{ anchor, says }`, as literals that `npm run grammar-rows -- --lint` passes; a member row of a `members` group can own its own; a sentence that several rows quote today is owned by one, and the others name it. The phase owner names the fields and records the names in the handoff.
- A `summaries.noise` or `summaries.pending` entry can be an owned sentence with its kind and its `why`, as `summaries-from-rows.md#step-1-the-grammar-files-own-the-text` says.
- A grammar file states the order of the owned sentences of each section it owns sentences in, and a section whose sentences two or more files own is ordered by one list that names them all; a test covers a section owned by two files.
- A grammar file lists the pages whose summaries are rendered; on a listed page `npm run grammar-rows -- --render --write` writes each heading's `<!-- Agent summary: … -->` line from the owned sentences in their order, where the line sits today, with each fragment's `{data-form=…}` tag as the owned text holds it.
- `npm run grammar-rows -- --render` with no `--write` fails a listed page whose summary line differs from its render, and shows the difference, as it does for a row block.
- One `grammar-rows` flag writes the owned text, the order lists and the owner of each shared sentence from a page's present summaries into the grammar files (`--write`), and with no `--write` prints the coverage report of `summaries-from-rows.md#the-coverage-report-decision-4`: for each section, each sentence at the base commit beside the sentence the render gives, and each sentence with no counterpart. The report is written under `tmp/` by `tmpPath()`, and stdout names it and its counts.
- On a listed page, the build fails a cite whose quote lies in an agent summary, and each summary sentence counts as backed by its owner, so no `summaries.noise` or `summaries.pending` entry and no summary verdict is read there.
- A section stamp on a listed page leaves the summary line out of its prose hash, as it leaves out row blocks, and takes the owned text of the rows it shows into its rows hash; a test covers both, and a stamp on an unlisted page is unchanged.
- `npm run retie-docs` and its `--forms` mode respell owned text as they respell the page it came from; a test covers owned text holding a lexicon root and a tagged fragment.
- `npm run lint:agent-summaries` and its `--forms` check pass on a listed page as they do on a hand-written one; `npm run -s outline -- --summaries`, the published agent files and the English helper prompt read a rendered summary unchanged, and their tests pass.
- A cite can carry an anchor and no quote with a reason, for a row whose section neither a prose sentence, an example nor a table row teaches (decision 5 of `summaries-from-rows.md#open-decisions`); the row check fails such a cite with no reason, and a reason on a cite that has a quote.
- One `grammar-rows` report, never a failure, lists for a page or a band each row-section pair whose only quotes into the section lie in its summary, each with its candidates: the section's prose sentences that hold one of the row's forms, the section's examples that are the row's witnesses, and the section's table rows that hold one of its forms. It prints the count per page and per band.
- `causation.md` (or the page picked above) is listed and rendered: the coverage report shows no difference apart from whitespace, its summary quotes are dropped where the row quotes the section's prose too, and `npm run engine-diff -- --diff` gives zero differences.
- [Cites and verdicts](../../meta/grammar-tables.md#verdicts), [what a row holds](../../meta/grammar-tables.md#rows) and [section stamps](../../meta/grammar-tables.md#stamps) state the owned text, the listed pages, the bare cite's reason and the new stamp rule; [agent summaries](../../meta/grammar-docs.md#agent-summaries) says a listed page's summary is edited by editing its owner.
- `npm run verify -- --since origin/main` passes.
