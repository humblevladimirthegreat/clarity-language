# Planning: this project

## An epic's bulk commands
<a id="bulk-commands-here"></a>
<!-- when: adds=what-an-epic-holds -->

A part whose change cannot be split where the tests still pass, and is too large for one cluster, names the bulk command that makes it: a `find.mjs` rewrite or `retie-docs`.

## An epic's header lines here
<a id="epic-header-here"></a>
<!-- when: adds=header-lines -->

- **Related:** links out to the grammar pages, meta notes, data, and code the epic touches.
- **Areas:** names areas of this project, such as `` `language`, `engine` ``.
- **Design authority:** is *none*, or names exactly which forms and readings the epic changes.

## An epic that changes a form
<a id="epic-breakage-here"></a>
<!-- when: adds=body-and-status -->

An epic whose design authority changes a form gives, in its design, the number of doc examples the change breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` command that rewrites them ([rewriting examples after a grammar change](../../docs/meta/procedures/read-ageben.md#rewrite-examples)).

## Warnings here
<a id="warnings-here"></a>
<!-- when: adds=epic-only-checks -->

- **The runs every session makes** are `npm test`, the build and the hooks. `lean-tests.md#budgets` is an epic's warning that is off by default behind a flag, which each story's Definition of Done sets.
- **A warning that blocks nothing** is otherwise a [hygiene](../../docs/meta/hygiene-checks.md) finding, which no run prints.

## What a story holds here
<a id="story-body-here"></a>
<!-- when: adds=what-a-plan-holds -->

- **A proof that is a command** is one such as `npm run engine-diff -- --diff` or `npm run round-trip -- --check`, and a Definition of Done item names it.
- **A result the story wants kept** goes in its epic, or in a report under `docs/meta/`.
- **The story checks** run in `npm test`.
- **Measured breakage.** A story whose work changes a form gives the count of doc examples it breaks or changes, measured with `find.mjs --count`, and the exact `find.mjs` rewrite command ([rewriting examples after a grammar change](../../docs/meta/procedures/read-ageben.md#rewrite-examples)).
- **Rows reached.** A story that changes a grammar row starts its page and code list from `npm run grammar-rows -- --impact NAME…` on the rows it changes ([tools](../../docs/meta/grammar-tables.md#tools)), then adds by hand what its new forms bring in. The report lists what today's rows reach; the pages and code a new construction, a new spelling or a spelling rule brings in are still the author's to list.
- **Reproductions.** The one line of an item that names a gap, a bug or a wrong reading looks like this: `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`.

## A ready epic here
<a id="ready-epic-here"></a>
<!-- when: adds=a-ready-epic -->

**Design authority:** names exactly which forms and readings the epic changes, or says *none*.

## Done here
<a id="done-here"></a>
<!-- when: adds=definition-of-done -->

- **A story's merge** comes after a passing `verify`.
- **A done epic** is deleted, since the grammar pages and meta notes own the result.

## Fixed phases and specialists here
<a id="sizing-here"></a>
<!-- when: adds=phases -->

- **Fixed phases.** The clusters' count gains one phase for the map when the work crosses more than one engine or its work list is a scan's count rather than a tool's verdict, and one for the close when the story changes grammar rows.
- **The specialists** are a `checkpoint-writer` that may not have read later pages ([what you may read](../../docs/meta/procedures/drill-generation.md#execute)), and a `style-editor` that made none of the changes it reviews.

## Test slots and heavy builds here
<a id="test-slots-here"></a>
<!-- when: adds=the-unit-cap -->

- **The checks.** A scoped check (`verify --changed`) is the `quick` check, and a full `verify` the `full` one.
- **Test runs share two slots.** `MEM_GUARD_MAX_MB` bounds one test run, not the sum of several leaves'. So the runs of named test files share [the machine's test slots](../node_modules/story-runner/docs/slots.md#one-machine) (default 2), whichever checkout or project they are in: while that many are under way, a further leaf's `npm test -- FILE` or `verify --changed` waits for a slot and says so (`waiting for a test slot`), and a run that holds its slot past `TEST_RUN_TIMEOUT_MS` (15 minutes) is stopped. Leaves whose work is running tests still start up to the leaf cap, since the slots, and no rule on how many start, keep their runs to two at a time.
- **Where a wait is logged.** A run that waited for its slot is logged to the heavy-run log, the main checkout's `tmp/state/heavy-runs.jsonl`, marked `"kind": "test"` so that the readers of heavy runs leave it out; a run that took a free slot at once is not logged. A session's line in `full-runs.jsonl` keeps its test-slot wait as `test_wait_ms`, beside the heavy lock's `heavy_wait_ms`.
- **The heavy builds** that share `HEAVY_SLOTS` are a full `verify`, a build, a full `npm test`, an `engine-diff` run that does not reuse its record, and the `npm ci` the [queue runner](../node_modules/story-runner/docs/queues.md#the-loop) runs when a checkout's packages are out of step.
- **The levers.** Lowering `TEST_SLOTS` is the lever when test runs crowd memory: it caps the runs of named test files, as `HEAVY_SLOTS` caps the full verifies.

## Effort here
<a id="effort-here"></a>
<!-- when: adds=choosing-effort -->

What the hardest item looks like in this project, by effort:

- **`max`:** a design no row or page settles yet.
- **`xhigh`:** a grammar row change with its parser, page, `unassigned-reserved.md` and `design-decisions.md` edits; reach and scope rules across families; a solver encoding.
- **`high`:** grammar prose teaching a settled row; a Practice top-up.
