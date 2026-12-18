---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "trim",
  "audit": "review"
}
---
Bring six editor pages back under their size records: split the four that grew by whole topics most of their readers skip, and trim the two that are a few dozen tokens over, adding no rule and dropping none.

**Findings:**

- `meta-size: docs/meta/code-layout.md:1: file-size: docs/meta/code-layout.md (3785 tokens, past its record of 3750 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/code-layout.md:7: task-size: split-file (1209 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/code-layout.md:9: task-size: write-script (998 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/hygiene-checks.md:1: file-size: docs/meta/hygiene-checks.md (1251 tokens, past its record of 1250 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:1: file-size: docs/meta/interpreter.md (9874 tokens, past its record of 6750 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:44: section-size: ## Reader rules (1520 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:232: section-size: ### Equal readings (1556 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/realizer.md:1: file-size: docs/meta/realizer.md (4942 tokens, past its record of 4300 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:1: file-size: docs/meta/solver.md (4708 tokens, past its record of 3950 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver.md:100: section-size: ## Jobs (1589 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:1: file-size: docs/meta/testing.md (4613 tokens, past its record of 3450 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/testing.md:7: task-size: write-test (2766 tokens, past its record of 2600 in scripts/lib/meta-docs-task-sizes.json)`

**The change.** Page by page, the treatment and why; a section moves with `npm run move-heading`, which rewrites every `page.md#id` link and writes the `movedFrom` entries, and leaves a pointer row where it was ([shape](../../meta/meta-docs.md#shape)). Check each new page's inbound links with `npm run page-refs`.

1. **`docs/meta/interpreter.md`** (9874 tokens, record 6750): split. Move `## The host`, `## Writing a host` and `## Knowledge views` (lines 167-225, about 1870 tokens) to a page of their own, `docs/meta/interpreter-hosts.md`: they are read by whoever writes a host (the game, the spec, the mind map), and skipped by whoever changes a reader rule or the classification table. Then trim `## Reader rules` (44-55, 1520 tokens) and `### Equal readings` (232-262, 1556 tokens) under the 1500-token section cap, by cutting restatement within each.
2. **`docs/meta/testing.md`** (4613, record 3450; task `write-test` 2766, record 2600): split. Move `## Result cache` and `## Build job cache` (50-76, about 1750 tokens) to `docs/meta/test-caches.md`: they are read by whoever changes the cache machinery, not by whoever writes a test, so the `write-test` task stops loading them.
3. **`docs/meta/realizer.md`** (4942, record 4300): split. Move `## Round trip` (47-97, about 1850 tokens) to `docs/meta/round-trip.md`: it is read by whoever runs or changes `npm run round-trip`, and skipped by whoever changes the realizer's tables.
4. **`docs/meta/solver.md`** (4708, record 3950; `## Jobs` 1589 tokens, over the section cap): split. Move `## Jobs` (100-130) to `docs/meta/solver-jobs.md`: it is read by whoever adds a solver job, and skipped by whoever adds a translation row.
5. **`docs/meta/code-layout.md`** (3785, record 3750; tasks `split-file` 1209, record 1150, and `write-script` 998, record 900): trim. Cut restatement in `## Splitting a file` (67-90) and `## Script arguments` (42-53) until both tasks are under their records.
6. **`docs/meta/hygiene-checks.md`** (1251, record 1250): trim a few words from the checks table (lines 20-35).

Each new page gets its record with `npm run lint:meta-docs -- --record PAGE` (its tokens times 1.1). Where a page cannot get under its record by these moves without dropping a rule, raise the record with the same command and say why in the commit.

**Files:** `docs/meta/interpreter.md`, `docs/meta/testing.md`, `docs/meta/realizer.md`, `docs/meta/solver.md`, `docs/meta/code-layout.md`, `docs/meta/hygiene-checks.md`, `docs/meta/interpreter-hosts.md`, `docs/meta/test-caches.md`, `docs/meta/round-trip.md`, `docs/meta/solver-jobs.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, plus the links `move-heading` rewrites.

## Definition of Done

- `npm run -s hygiene -- --check meta-size` lists none of the story's pages.
- `npm run lint:meta-docs` passes.
- `npm run verify -- --changed` passes, run once, last.
