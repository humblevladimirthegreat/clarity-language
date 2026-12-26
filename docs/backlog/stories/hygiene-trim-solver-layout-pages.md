---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "workflow",
    "tooling"
  ],
  "kind": "trim",
  "audit": "review"
}
---
Bring six editor pages back under their size records: two are split, two get tighter task loads, and two that never had records get them after a trim. No rule is added and none dropped.

**Why `high`:** a rule that falls out of a task's load in steps 3 and 4 passes every check unseen.

**Findings:**

- `meta-size: docs/meta/code-layout.md:1: file-size: docs/meta/code-layout.md (4939 tokens, past its record of 3750 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/code-layout.md:1: task-size: (core) (493 tokens, past its record of 50 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:7: task-size: split-file (1595 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:8: task-size: split-grammar (686 tokens, past its record of 250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:9: task-size: write-script (1368 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:10: task-size: add-browser-entry (803 tokens, past its record of 350 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/generic-ui.md:1: file-size: docs/meta/generic-ui.md (7392 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/solver.md:1: file-size: docs/meta/solver.md (10217 tokens, past its record of 3950 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:174: section-size: ## Encoding (1984 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/design-search.md:1: file-size: docs/meta/procedures/design-search.md (2753 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/procedures/design-search.md:1: task-size: (core) (180 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:7: task-size: run-audit (758 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:8: task-size: run-feature (849 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:9: task-size: run-dossier (811 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/design-search.md:10: task-size: run-frequency (703 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/design-search.md)`
- `meta-size: docs/meta/procedures/fresh-reader.md:1: file-size: docs/meta/procedures/fresh-reader.md (2126 tokens, past its record of 950 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/fresh-reader.md:1: task-size: (core) (201 tokens, past its record of 100 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/fresh-reader.md:10: task-size: run-test (924 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/fresh-reader.md:11: task-size: run-guess-test (1299 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/fresh-reader.md)`
- `meta-size: docs/meta/procedures/standing-epics.md:1: file-size: docs/meta/procedures/standing-epics.md (3590 tokens, past its record of 2700 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/standing-epics.md:10: task-size: write-refill (1440 tokens, past its record of 950 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/standing-epics.md:11: task-size: write-refill-plan (1793 tokens, past its record of 1600 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/standing-epics.md:12: task-size: audit-story (1161 tokens, past its record of 1050 in scripts/lib/meta-docs-task-sizes.json)`

**The change.** Line ranges and token counts are `npm run -s outline -- PAGE`'s on this refill's commit. For each split: move the section with its headings and ids to the new page, leave a pointer line where it was ([shape](../../meta/meta-docs.md#shape)), and open the new page with a sentence on what it holds. Steps 1 and 2 are one cluster and 3 to 6 another; each ends landable.

1. `docs/meta/solver.md` to `docs/meta/truth-check.md`: *The truth check* with its subsections (45-118, 2493) and *The laws* (119-146, 952). Both are read to change or run a check of the solver's answers, not to add a row. Rewrite the links to `#truth-check`, `#truth-rules`, `#truth-facts`, `#truth-pairs`, `#truth-gaps`, `#truth-run` and `#laws` in `docs/`, `AGENTS.md`, `.claude/` and the comments and messages under `src/` and `scripts/`, about 40 in all, with a script under `tmp/scratch/`. Then divide *Encoding* (174-205, 1984, over the 1500-token section cap) at the seams its bullets have: how a program is written, what each kind of word becomes, and the generic rules. About 6800 tokens stay, over a record of 3950: the rest is content the page owns, so that record rises.
2. `docs/meta/generic-ui.md` to `docs/meta/generic-ui-adapters.md`: *Adapters* with its subsections (196-255, 1784), read only to connect an application. Eight links name its ids (`#adapters`, `#mcp`, `#stubs`, `#filesystem`). Read the rest of the page for restatement before giving it its first record.
3. `docs/meta/code-layout.md`: five of its six findings have one cause. *The hooks' launcher* (63-69) and *One reader for shell text* (70-78) carry no `when:` comment, so every task of the page loads them. Tag both with `<!-- when: edits=scripts/hooks/** -->`. The core falls by about 470 tokens, and each task with it to its record or below. The page itself stays over its record, since it gained the sections on unread results, workarounds and one reader: raise that one, with that reason.
4. `docs/meta/procedures/standing-epics.md`: *How old the last passes are* (58-68, 236) says how a view shows the age of the full check's passes, which nobody writing a refill needs. Give it a `when:` comment of its own, for the code that prints the age (`scripts/lib/check-passes.ts`), so that `write-refill` no longer loads it. Then cut what *The refill* (40-57) restates of [the backlog's own pages](../../meta/procedures/backlog.md) until `write-refill` is near its record, and raise the records of what is left with the reason.
5. `docs/meta/procedures/fresh-reader.md` and `docs/meta/procedures/design-search.md`: the guess test and the design search came after the last records were set. Read each page once for restatement of `--help` and of the reference page it links to, cut that, and record what is left.
6. Print every task of the four tagged pages before and after (`npm run -s procedure -- PAGE TASK`, saved under `tmp/scratch/`), and check that each paragraph a task lost is one that task does not act on. Record the sizes last: `npm run lint:meta-docs -- --record PAGE…` for the six pages and the two new ones, each raised record with its reason in the commit. Give the two new pages their rows in `AGENTS.md`'s editor notes, and take what moved out of the rows of `solver.md` and `generic-ui.md`.

**Files:** `docs/meta/solver.md`, `docs/meta/generic-ui.md`, `docs/meta/code-layout.md`, `docs/meta/procedures/standing-epics.md`, `docs/meta/procedures/fresh-reader.md`, `docs/meta/procedures/design-search.md`, `docs/meta/truth-check.md` and `docs/meta/generic-ui-adapters.md` (new), `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, `AGENTS.md`; elsewhere only links

## Definition of Done

- `npm run -s hygiene -- --check meta-size` lists none of the six pages in the findings and neither new one.
- `npm run lint:meta-docs` passes.
- The report lists each paragraph a task no longer loads, and each record raised with its reason.
- `npm test` passes, since tests and hooks name page sections.
- `npm run verify -- --changed` passes, run once, last.
