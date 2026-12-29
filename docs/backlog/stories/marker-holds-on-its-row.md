---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-unread-sentences-2026-12-28"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has the row that writes a marker over part of the times also say which marker holds it, so that the solver keeps no list of wrappers beside the rows.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `marker-holds-by-its-row.md`, *What a marker over part of the times is held by, stated on its row*:

  > **Problem.**
  >
  > A question with a bounded *always* is written as a marker with a wrapper inside it, such as `always(except(T, O))` for *always except when it rains*. A plain *always* says at least as much, so it must answer *yes*. `narrowed` knows that by a pattern over the rule's text that names each wrapper, and the rows that write the wrappers say nothing of it. So each new wrapper needs an entry in a file its row does not point to:
  >
  > - `solver-wrong-answers` C5 (`a3126a7d2`) made the list, with `except` and `within`;
  > - `every-day-and-per-day` (`2f60d3bdc`) added `each`;
  > - `solver-wrong-answers-follow-ups-2026-12-28` C3 (`85a30b0a8`) added `may`.
  >
  > When the entry is missing, a question that the log answers comes back *unknown*, and only a test of that very pair of sentences shows it.
  >
  > **Sketch.**
  >
  > The row that writes a marker with a wrapper also states which marker holds it. For *always except when it rains*, the row says that `always(T)` holds `always(except(T, O))`; for a bounded *never*, that `never(T)` holds `never(within(T, O))`. `narrowed` then reads the rows and names no wrapper.
  >
  > A row whose marker has a wrapper and that says neither what holds it nor that nothing does fails the build, so a new one can't be forgotten.

**Cases so far:** four wrappers in three stories (`except`, `within`, `each`, `may`). **Cases still open:** any wrapper written since, which phase 1 finds by listing the wrappers the rows write against those `narrowed` names.

**Open stories it would trim:** none. `solver-unread-sentences-2026-12-28` edits `src/grammar/restrictors/core.ts`, so this story waits on it.

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or one wrapper at a time.**
   - (a) The general change: the row states what holds its marker, and the build fails on a row that says neither that nor that nothing does. About two phases with the close.
   - (b) Case by case: each new wrapper gets its entry in `narrowed` once somebody meets the wrong *unknown*, a small part of a phase each.

   **Class:** autonomous, General fix or case by case. **Confidence:** medium.
   **Pick:** (a). Each entry is cheap, but a forgotten one tells a learner *unknown* where the log says *yes*, and only a test of that very pair shows it.
2. **Where the solver uses it.**
   - (a) In `narrowed` alone, as now, over the lines of a question. No answer changes.
   - (b) As rules of the program, so that statements inside conditions gain it too. Many answers may change, each to be looked at.

   **Class:** autonomous, Following the design. **Confidence:** medium.
   **Pick:** (a). A sentence that only (b) would answer goes to `docs/backlog/follow-ups.md`.

**The change.** A field on the row that writes the marker, read by `narrowed`, which then names no wrapper; a check beside the row checks; a paragraph in `solver.md#translation-table`.

**Files:** `src/interpret/solve-questions.ts`, `src/grammar/restrictors/core.ts`, `docs/meta/solver.md`, the other rows that write a wrapped marker, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- `narrowed` names no wrapper, and reads what holds a marker from its row
- A test shows that a row whose marker has a wrapper and that says nothing of what holds it fails the build
- `npm run engine-diff -- --diff` shows no changed parse, reading or answer
- `npm run sweep -- --diff` shows no right answer lost
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` name only `engine` and leave out `language`, which owns `src/grammar/`: the story adds a field to the rows that write a marker, and a build check that fails a row without it, a major change by `backlog.md#areas`. Its kind rules and its effort hold.
