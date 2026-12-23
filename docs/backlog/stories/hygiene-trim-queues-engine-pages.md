---
{
  "epic": "hygiene.md",
  "after": [
    "forms-drill-at-boundary"
  ],
  "related": [],
  "effort": "medium",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow",
    "engine",
    "tooling"
  ],
  "kind": "trim",
  "audit": "review"
}
---
Bring seven editor pages back within their size records: split `docs/meta/procedures/queues.md`, at 38069 tokens the largest and almost twice its record, into the page of the loop and its settings and four pages most of its readers skip; and trim, divide or record six engine and tool pages. No rule is added and none dropped.

**Findings:**

- `meta-size: docs/meta/procedures/queues.md:1: file-size: docs/meta/procedures/queues.md (38069 tokens, past its record of 20350 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:7: task-size: start-runner (4008 tokens, past its record of 2450 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:8: task-size: use-runner-ui (4150 tokens, past its record of 900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:9: task-size: edit-settings (4764 tokens, past its record of 3200 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:10: task-size: set-parallel (4937 tokens, past its record of 1650 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:11: task-size: plan-story (2812 tokens, past its record of 1700 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:13: task-size: merge-run (2590 tokens, past its record of 2250 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:14: task-size: run-retro (1584 tokens, past its record of 1150 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:15: task-size: handle-stop (3594 tokens, past its record of 1650 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:16: task-size: cut-story (2483 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/queues.md)`
- `meta-size: docs/meta/procedures/queues.md:17: task-size: settle-park (1310 tokens, past its record of 1300 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:18: task-size: read-window (626 tokens, past its record of 500 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:19: task-size: read-costs (1818 tokens, past its record of 1350 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:21: task-size: drive-sessions (3482 tokens, and scripts/lib/meta-docs-task-sizes.json holds no record for it: set it with --record docs/meta/procedures/queues.md)`
- `meta-size: docs/meta/procedures/queues.md:22: task-size: change-runner (5707 tokens, past its record of 2900 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:23: task-size: work-beside-runner (475 tokens, past its record of 350 in scripts/lib/meta-docs-task-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:87: section-size: ### The runner UI (3799 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:421: section-size: ## The driver session (2596 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:479: section-size: ## Cutting a story (2367 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/procedures/queues.md:568: section-size: ## Sessions and costs (1679 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/hygiene-checks.md:1: file-size: docs/meta/hygiene-checks.md (1259 tokens, past its record of 1250 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter-hosts.md:1: file-size: docs/meta/interpreter-hosts.md (2848 tokens, past its record of 2150 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter-hosts.md:5: section-size: ## The host (1580 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/interpreter.md:44: section-size: ## Reader rules (1544 tokens, over the cap of 1500 and not in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/solver-jobs.md:1: file-size: docs/meta/solver-jobs.md (1964 tokens, past its record of 1800 in scripts/lib/meta-docs-sizes.json)`
- `meta-size: docs/meta/structural-search.md:1: file-size: docs/meta/structural-search.md (2129 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it)`
- `meta-size: docs/meta/wizard-game.md:1: file-size: docs/meta/wizard-game.md (3351 tokens, past its record of 1050 in scripts/lib/meta-docs-sizes.json)`

**The change.** Steps 1 to 6 are one cluster and 7 to 12 another; they share only the records file.

### The queues page

Token counts are `npm run -s outline -- docs/meta/procedures/queues.md`'s on this refill's commit.

1. Move each group to a page of its own under `docs/meta/procedures/`, headings, ids and `when:` tags kept, with a pointer line where it was ([shape](../../meta/meta-docs.md#shape)):

   | New page | Sections it takes (lines, tokens) | Why |
   |----------|-----------------------------------|-----|
   | `runner-ui.md` | *The runner UI* (87-146, 3799) | read to use or change the page at `npm run runner-ui`, not to follow a run |
   | `driver-session.md` | *The driver session* (421-466, 2596) | read only under the session transport |
   | `stops.md` | *A phase ended partway* (467-478, 820), *Cutting a story* (479-504, 2367), *Stops* with its subsections (505-567, 2795) | read when a run stops, is cut or is parked |
   | `slots.md` | *Slots* with its subsections (312-354, 3700), *Overload* (355-359, 1124), *Footprints* (360-368, 428), *Merge-safe paths* (369-375, 513) | read to set `parallel` or to take a story up beside another |

   That moves about 18100 tokens, which leaves `queues.md` near 19900, under its record of 20350.
2. Each new page opens with a sentence on what it holds and its own task table, taking the rows of `queues.md`'s table (7-23) that its sections serve: `use-runner-ui`; `drive-sessions`; `handle-stop`, `cut-story` and `settle-park`; `set-parallel` and `plan-beside-slot`. A task tagged on sections of two pages after the move (`change-runner` and *Slots*, `plan-story` and *A phase ended partway*, `handle-stop` and *Idling*) keeps a row on each, and the row on `queues.md` names the second call.
3. Three moved sections and one that stays are over the 1500-token section cap: *The runner UI*, *The driver session*, *Cutting a story*, and *Sessions and costs* (568-580, 1679). Divide each with subheadings at the seams its paragraphs already have; where a subsection is still over, cut restatement within it.
4. `npm run move-heading` takes only grammar sittings, so rewrite the links with a script under `tmp/scratch/`: every `queues.md#id` of a moved id, in `docs/meta/`, `.claude/agents/` and the code comments and messages under `scripts/` (the largest are `#slots` with 48, `#the-driver-session` 36, `#cutting-a-story` 35 and `#the-runner-ui` 26), and the `#id` links inside the moved text that now point back at `queues.md`. `npm run page-refs -- docs/meta/procedures/queues.md --id ID` then prints 0 for each moved id.
5. Name the four pages in `queues.md`'s row of `AGENTS.md`'s procedures table, adding no row. In the moved line 145, which lists the UI's test files, name the `scripts/runner-ui*.test.ts` files that exist then.
6. Record the five pages' sizes last: `npm run lint:meta-docs -- --record PAGE…`. The task records it raises on `queues.md` are for content the page owns (the settings, the gate, the handoff check, each added with its feature); say so in the commit.

### Six engine and tool pages

7. `docs/meta/interpreter-hosts.md` (2848 tokens, record 2150; *The host* 1580, over the 1500-token section cap): give the end of *The host*, from *With no host `verdict`, the loop's `defaultVerdict`…* through its three bullets, a heading of its own (*The default verdict*), which brings the section under the cap with no word cut. Then raise the page's record: it grew by the asking, resuming and pass-through rules of the host contract, which this page owns.
8. `docs/meta/interpreter.md`, *Reader rules* (44-55, 1544 tokens, over the same cap): cut about 50 tokens of restatement within rules 6 and 9, the two longest, keeping each rule and each test it cites.
9. `docs/meta/solver-jobs.md` (1964, record 1800): trim about 170 tokens of restatement, first in *Self-answer counts* (38-43). When that cannot be done without dropping a rule, raise the record, the reason being that section, which the page owns.
10. `docs/meta/structural-search.md` (2129, no record): set its record. It is the one spec of `src/search/`, with its own row in `AGENTS.md`, and no section of it is one most of its readers skip.
11. `docs/meta/wizard-game.md` (3351, record 1050): raise the record. The record predates the sections on a line in its conversation, the log, verb descriptions, quest models and the world as an application, each added with its feature and owned by this page. Each is a few hundred tokens, too small for a page of its own.
12. `docs/meta/hygiene-checks.md` (1259, record 1250): trim a few words from *The checks* (17-34).

Set or raise a record with `npm run lint:meta-docs -- --record PAGE`, after that page's last edit, and give the reason above in the commit.

The links step 4 rewrites are in the runner's own files too, in comments and messages only.

**Files:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/runner-ui.md`, `docs/meta/procedures/driver-session.md`, `docs/meta/procedures/stops.md`, `docs/meta/procedures/slots.md`, `AGENTS.md`, `docs/meta/interpreter-hosts.md`, `docs/meta/interpreter.md`, `docs/meta/solver-jobs.md`, `docs/meta/hygiene-checks.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`, plus the link lines step 4 rewrites. `docs/meta/structural-search.md` and `docs/meta/wizard-game.md` change only their records.

## Definition of Done

- `npm run -s hygiene -- --check meta-size` lists none of `queues.md`, the four new pages and the six engine and tool pages.
- Every sentence of the old `queues.md` stands on one of the five pages, but for restatement step 3 cut, which the commit lists.
- `npm run -s procedure -- PAGE TASK` prints for every task of the five pages, and `npm run lint:meta-docs` passes.
- `npm test` passes, since tests and hooks read the pages and their tags.
- `npm run verify -- --changed` passes, run once, last.
