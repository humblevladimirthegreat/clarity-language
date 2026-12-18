---
{
  "epic": "engine-gap-classes.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ]
}
---
Drives the parser's and the solver's carry past a period from the carry rows, as `engine-gap-classes.md#carry-consumers` designs it. It reads today's written slot table; `trait-tables-carry-slots` later derives that table from carry classes and moves this story's function onto it.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`rulings-knowing-frames`, phase 4): the solver leaves a `hual` sentence after a channel sentence as `unused carry:channel` (`zalazun thevum vudurul. zazozon hual vozuyel.`): `carriedChannelOf` (`src/interpret/translate.ts`) takes a carried channel only on a sentence with no frame, so the link is never used beside a restrictor; row 30 could take it there as it does on a bare sentence.
- 2026-12-17 (`rulings-hooks-and-joins`, phase 2): `enterMove` (`src/parse/resolve.ts`) empties `ctx.asOf` at the sentence a turn cluster's goodbye is said with, though the `asOfResume` slot's goodbye cell says the goodbye sentence still reads it (`goodbyeEndsAfter`); the landmarks now wait for the move after (`landmarksLeaving`), and the as-of pairs could do the same.

## Definition of Done

- The parser ends each discourse slot at the event its cell names, through one function over the slot table (`src/parse/discourse-slots.ts`), as `engine-gap-classes.md#carry-consumers` says; `enterMove` (`src/parse/resolve.ts`) holds no end of its own.
- An as-of pair is still read in the sentence a goodbye is said with, and ends at the move after it, as the landmarks do (`landmarksLeaving`), with a case in the parser's tests.
- `zalazun thevum vudurul. zazozon hual vozuyel.` leaves no `unused carry:channel` (`npm run sweep -- --texts carry`): row 30 takes the carried channel beside a restrictor.
- A test over the doc examples holds that a frame the reader carried is used by the solver or named in `left`, never `unused carry:*`.
- `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising.
- `npm run engine-diff -- --diff` shows only the carry changes these items name.
- `npm run verify -- --changed` passes.
