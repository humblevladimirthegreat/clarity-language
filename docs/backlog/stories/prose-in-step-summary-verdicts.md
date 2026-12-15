---
{
  "epic": "prose-in-step.md",
  "after": [
    "prose-in-step-section-stamp"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Verdicts on agent summary sentences, the machinery, as designed in `prose-in-step.md#summary-verdicts`: the split of a summary into sentences, the three verdicts stored in the grammar files beside the prose verdicts, the list of judged pages, and two reports. This story judges no page; the three judging stories do.

Code: `src/lint/grammar-absolutes.ts` or a file beside it (the split and the verdicts), `src/grammar/types.ts` (the stored verdicts and the judged list, literals), `src/grammar/check.ts` (a cite's quote may lie in a summary sentence), `scripts/grammar-rows.ts` (the flags), `scripts/lint-agent-summaries.ts` (read, changed only if the split belongs there).

## Definition of Done

- A summary is split into sentences at a sentence end outside code spans, and a test covers a summary with `→`, `≈`, a semicolon list and a period inside a code span.
- A grammar file can list the pages whose summaries it judges and hold a noise or pending verdict for a summary sentence, as literals, and `npm run grammar-rows -- --lint` passes.
- A row backs a summary sentence when one of its cites quotes it, by the same comparison the prose check uses, and only while the engine rejects each of the row's reject witnesses.
- On a judged page a summary sentence with no verdict fails, and so does a noise or pending quote the summary no longer holds; with no page judged yet, the build is unchanged.
- One flag of `grammar-rows` reports, per page and per band, each summary sentence with its verdict or none, and fails nothing on an unjudged page; the phase report gives the totals per band.
- A second report, never a gate, lists the prose sentences on judged pages that hold a backticked form or letter and one of *before*, *after*, *must*, *cannot*, *instead*, *default* and have no verdict; the phase report gives its count per band.
- A test judges one fixture page: a backed sentence, a noise one, a pending one, and a reworded one that fails.
- `docs/meta/grammar-tables.md` (cites and verdicts) and [agent summaries](../../meta/grammar-docs.md#agent-summaries) state the summary verdicts and that a reworded summary sentence is judged again.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
