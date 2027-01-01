---
{
  "epic": "hygiene.md",
  "after": [
    "ageben-marked-in-tests"
  ],
  "related": [],
  "effort": "medium",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language",
    "tooling"
  ],
  "kind": "trim",
  "audit": "review"
}
---
Bring eleven meta pages back within their size records: move one long section of three pages to a page of its own, shorten two sections, and set or raise the record of the pages whose size is content they own, page by page as below. It waits on `ageben-marked-in-tests`, which edits `retie.md` and `testing.md`.

**Findings:**

- `meta-size: docs/meta/ageben-plan.md:1: file-size: docs/meta/ageben-plan.md (3306 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/agent-permissions.md:1: file-size: docs/meta/agent-permissions.md (5156 tokens, past its record of 4050 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/argument-map.md:1: file-size: docs/meta/argument-map.md (3958 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/interpreter.md:1: file-size: docs/meta/interpreter.md (12190 tokens, past its record of 10100 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:44: section-size: ## Reader rules (1858 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/knowledge-store.md:1: file-size: docs/meta/knowledge-store.md (6564 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/plan-executor.md:1: file-size: docs/meta/plan-executor.md (6549 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/procedures/cheat-sheets.md:1: file-size: docs/meta/procedures/cheat-sheets.md (2320 tokens, past its record of 2200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/cheat-sheets.md:7: task-size: add-sheet (1439 tokens, past its record of 1250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/cheat-sheets.md:8: task-size: change-sheet (1380 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/retie.md:1: file-size: docs/meta/procedures/retie.md (7566 tokens, past its record of 2700 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/retie.md:9: task-size: retie (7432 tokens, past its record of 2550 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/retie.md:21: section-size: ## Closed forms {#closed-forms} (4998 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver-jobs.md:1: file-size: docs/meta/solver-jobs.md (2408 tokens, past its record of 2050 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver-jobs.md:23: section-size: ## How a question is answered (1506 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:1: file-size: docs/meta/solver.md (9525 tokens, past its record of 8050 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:1: file-size: docs/meta/testing.md (3503 tokens, past its record of 3200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:7: task-size: write-test (3392 tokens, past its record of 3100 in scripts/lib/meta-docs-task-sizes.json)`

**The change.** No rule is added and none dropped. Sizes and lines are this refill's commit. List the links into a section with `npm run page-refs -- PAGE --id ID` before it moves, and repoint each one, those in code comments too. A row of `AGENTS.md` that names a moved topic gets the new page's name in place of some of its words, so that the file does not grow.

*First cluster, the splits:*

1. `docs/meta/procedures/retie.md` (7566 tokens, record 2700): move *Closed forms* (21-47, 4998 tokens) to `docs/meta/procedures/retie-forms.md`. A root retie, the page's usual task, needs none of it. The new page gets its own task table and `when:` tags ([meta-docs policy](../../meta/meta-docs.md)), and headings that keep each section under the cap of 1500, such as what the retie respells, what blocks it, what `--write` runs, and what is left by hand. The old page keeps a pointer row, and its task `retie` no longer loads the section. Seven references point at it, in `AGENTS.md`, `design-search.md`, `lexicon.md`, `retie.md` itself and three scripts.
2. `docs/meta/interpreter.md` (12190, record 10100): move *Equal readings* with *The comparison* (242-277, 1951 tokens) to `docs/meta/equal-readings.md`. It is the rule of when two readings say the same, which a reader of the classification table or the reader rules skips. `page-refs` counts 19 references. Then shorten *Reader rules* (44-56, 1858 tokens, over the cap of 1500) by moving a walk-through of code to the header of the file it describes, or give its later rules a heading of their own. The two together put the page under its record.
3. `docs/meta/solver.md` (9525, record 8050): move *Encoding* (76-133, 3929 tokens) to `docs/meta/solver-encoding.md`, its five H3s as H2s. Someone who adds a row reads the steps and the translation table, and the encoding only when a term is new. `page-refs` counts 9 references.

*Second cluster, the records:*

4. `docs/meta/solver-jobs.md` (2408, record 2050): shorten *How a question is answered* (23-42) by the few words it is over the cap, then raise the file's record. The growth is in that section, the contract of the solver's question jobs, which the page owns.
5. `docs/meta/testing.md` (3503, record 3200; its task `write-test` 3392, record 3100): raise both. The growth is *Full check cases* (38-53), which says how a test file leaves its slow cases to the full check.
6. `docs/meta/agent-permissions.md` (5156, record 4050): raise. It is the one spec of `src/agent/permissions/`, and the growth is the cases the check has learned to read since.
7. `docs/meta/argument-map.md`, `docs/meta/ageben-plan.md`, `docs/meta/knowledge-store.md` and `docs/meta/plan-executor.md` have no record: set one each. Each is the one spec of its code, with a row of its own in `AGENTS.md`, and no section of one is over the cap.
8. `docs/meta/procedures/cheat-sheets.md` (2320, record 2200; `add-sheet` 1439, record 1250; `change-sheet` 1380, record 1150): raise the three. The growth is the rule on tables between `<!-- generated -->` markers, which both tasks need.

Set or raise each with `npm run lint:meta-docs -- --record FILE…`, last, once the page's text is final; the three pages made in the first cluster need a record too. Before raising one, reread the growth named here (`git log -p -- FILE`): when it is a figure, a tool's output or a walk-through of code, cut it instead.

**Files:** `docs/meta/procedures/retie.md`, `docs/meta/procedures/retie-forms.md` (new), `docs/meta/interpreter.md`, `docs/meta/equal-readings.md` (new), `docs/meta/solver.md`, `docs/meta/solver-encoding.md` (new), `docs/meta/solver-jobs.md`, `docs/meta/testing.md`, `docs/meta/agent-permissions.md`, `docs/meta/procedures/cheat-sheets.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`; elsewhere only the links to a moved section. The four pages of step 7 change only in their record

## Definition of Done

- `npm run -s hygiene -- --check meta-size` lists none of the pages of the story's findings, and none of the three new pages.
- `npm run lint:meta-docs` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
