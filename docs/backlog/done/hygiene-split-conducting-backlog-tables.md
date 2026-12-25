---
{
  "epic": "hygiene.md",
  "after": [
    "tooling-notes-follow-ups-2026-12-24"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "trim",
  "audit": "review"
}
---
Split the three editor pages furthest over their size records, so that a phase owner loads less: `conducting.md` (19168 tokens, record 13400), `backlog.md` (13991, record 10150) and `grammar-tables.md` (21392, record 3200). No rule is added and none dropped.

**Why `high`:** every phase owner loads `conducting.md`, and a rule that falls out of a task's load in the split passes every check unseen (steps 2 and 3).

**Findings:**

- `meta-size: docs/meta/grammar-tables.md:1: file-size: docs/meta/grammar-tables.md (21392 tokens, past its record of 3200 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/grammar-tables.md:7: section-size: ## What a row holds (2840 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/grammar-tables.md:102: section-size: ### The shape rows (1714 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/grammar-tables.md:201: section-size: ### The code table (3378 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/grammar-tables.md:277: section-size: ## Tools (1545 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/grammar-tables.md:300: section-size: ### The forms drill (2580 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:1: file-size: docs/meta/procedures/backlog.md (13991 tokens, past its record of 10150 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:7: task-size: write-story (5886 tokens, past its record of 3800 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:8: task-size: set-priority (1407 tokens, past its record of 1100 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:9: task-size: ask-next (2363 tokens, past its record of 1950 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:10: task-size: refine (8113 tokens, past its record of 5500 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:11: task-size: turn-down (681 tokens, past its record of 550 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:13: task-size: add-follow-up (844 tokens, past its record of 700 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:14: task-size: plan-story (4555 tokens, past its record of 3250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:15: task-size: audit-story (4555 tokens, past its record of 3250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:16: task-size: close-epic (1165 tokens, past its record of 950 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/backlog.md:17: task-size: review (834 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/backlog.md)`
- `meta-size: docs/meta/procedures/backlog.md:43: section-size: ### Frontmatter fields (1688 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:1: file-size: docs/meta/procedures/conducting.md (19168 tokens, past its record of 13400 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:7: task-size: own-phase (8861 tokens, past its record of 4800 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:8: task-size: run-leaf (4703 tokens, past its record of 4150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:9: task-size: settle-decision (5032 tokens, past its record of 4100 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:10: task-size: apply-user-decision (2644 tokens, past its record of 2250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:11: task-size: log-decision (2420 tokens, past its record of 2000 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:12: task-size: audited-epic (4010 tokens, past its record of 3550 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:14: task-size: rebase (1744 tokens, past its record of 1650 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:15: task-size: hand-off (3378 tokens, past its record of 2150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:16: task-size: land-story (3418 tokens, past its record of 1700 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:17: task-size: cap-cut (2776 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/conducting.md)`
- `meta-size: docs/meta/procedures/conducting.md:18: task-size: resume (3444 tokens, past its record of 2300 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/conducting.md:19: task-size: in-session (2584 tokens, past its record of 1650 in scripts/lib/meta-docs-task-sizes.json)`

**The change.** Line ranges and token counts are `npm run -s outline -- PAGE`'s on this refill's commit. For each split: move the section with its headings, ids and `when:` tags to the new page, leave a pointer line where it was ([shape](../../meta/meta-docs.md#shape)), and open the new page with a sentence on what it holds and its own task table. Steps 1 to 6 are one cluster and 7 to 9 another; each ends landable.

### The two procedure pages

1. `docs/meta/procedures/conducting.md` to `docs/meta/procedures/decisions.md`: *Open decisions* with all its subsections (139-315, 5267). The tasks `settle-decision`, `apply-user-decision`, `log-decision` and `audited-epic` go with it. `own-phase` does not load the section today, so an owner with no decision open never reads it.
2. `conducting.md` to `docs/meta/procedures/final-phase.md`: *The cut at the phase cap* (464-481, 1430), with the task `cap-cut`. Its paragraph **Landable cluster ends** stays, under a heading of its own in *Owning a phase* with a new id, since preflight marks every cluster by it; the rest leaves the `own-phase` load, where only a final phase needs it. The links to `#cap-cut` that mean the landable rule then name the new id.
3. `conducting.md`, *The handoff* (388-453): give the list *At the phase's end* a subheading of its own, tagged `hand-off` alone, so `own-phase` loads the handoff's sections and not its closing steps. Then print every task before and after (`npm run -s procedure -- conducting TASK`, saved under `tmp/scratch/`) and check that each paragraph a task lost is one that task does not act on.
4. `docs/meta/procedures/backlog.md` to `docs/meta/procedures/backlog-store.md`: *The store* with its subsections (105-131, 1601) and *The doctor* (271-278, 402). To `docs/meta/procedures/refinement.md`: *Finished epics* with *Agent decisions* (297-317, 804) and *Refinement* (318-341, 935), with the tasks `refine`, `close-epic` and `review`. That leaves about 10250 tokens.
5. `backlog.md`, *Frontmatter fields* (43-57, 1688, over the 1500-token section cap): cut the restatement in the `effort`, `model` and `cloud` bullets (where the runner UI shows each field, which file each launcher reads it from) down to one clause each, keeping each rule and link. That also brings the page under its record.
6. `npm run move-heading` takes only grammar sittings, so rewrite the links with a script under `tmp/scratch/`: every `conducting.md#id` and `backlog.md#id` of a moved id in `docs/meta/`, `AGENTS.md`, `.claude/agents/` and the comments, messages and tests under `scripts/` (the largest are `conducting.md#cap-cut` with 31, `backlog.md#story-state-files` 22, `backlog.md#agent-decisions` 18 and `conducting.md#open-decisions` 14), the `#id` links inside moved text, and each command that names a moved task (`procedure -- conducting cap-cut`, `… settle-decision` and `procedure -- backlog …`, in `.claude/agents/`, `scripts/conduct.ts`, `scripts/hooks/` and their tests). `npm run page-refs -- PAGE --id ID` then prints 0 for each moved id. Name the new pages in the rows of `AGENTS.md`'s procedures table for the two pages, adding no row.

### The grammar tables page

7. `docs/meta/grammar-tables.md` to `docs/meta/form-tables.md`: *Inventories and form tables* with its subsections (181-276, 6901), read to change a spelling set and not a rule. To `docs/meta/shape-rows.md`: *The shape terms* and *The shape rows* (91-115, 2711). To `docs/meta/forms-drill.md`: *The forms drill* (300-315, 2580). Rewrite the links as in step 6 (`#code-table` 29, `#forms-drill` 11, `#shape-rows` 10, also in comments under `src/`), and give each new page its row in `AGENTS.md`'s editor notes.
8. Divide what is still over the 1500-token section cap at the seams its paragraphs have: *What a row holds* (7-69, 2840 without its subsections), *The code table* (201-263, 3378), *The shape rows* (1714) and *The forms drill*. *Tools* (277-299, 1545) needs about 50 tokens of restatement cut.
9. Record the sizes last: `npm run lint:meta-docs -- --record PAGE…` for the three pages and the new ones. `grammar-tables.md` stays near 9200, over a record that dates from before most families had rows, and `own-phase` stays over its own; both hold content the page owns, so their records rise. Say so in the commit.

**Files:** `docs/meta/procedures/conducting.md`, `docs/meta/procedures/backlog.md`, `docs/meta/grammar-tables.md`, the seven new pages (`decisions.md`, `final-phase.md`, `backlog-store.md`, `refinement.md`, `form-tables.md`, `shape-rows.md`, `forms-drill.md`), `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, `AGENTS.md`; elsewhere only links and the commands that name a moved task

## Definition of Done

- `npm run -s hygiene -- --check meta-size` lists none of the three pages and none of the new ones.
- `npm run lint:meta-docs` passes.
- `npm test` passes, since tests and hooks name the moved tasks and ids.
- `npm run -s procedure -- conducting own-phase` prints fewer tokens than the 8861 it prints today, and the report lists each paragraph a task no longer loads.
- `npm run verify -- --changed` passes, run once, last.
