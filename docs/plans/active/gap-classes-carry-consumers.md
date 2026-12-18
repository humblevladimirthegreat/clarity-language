# gap-classes-carry-consumers: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).

## Work map

- D1: the parser ends each discourse slot at its cell's event through one function over the slot table; `enterMove` holds no end of its own. Cluster C1, open.
- D2: an as-of pair is still read in the goodbye sentence and ends at the move after it, with a parser test. Cluster C1, open.
- D3: `zalazun thevum vudurul. zazozon hual vozuyel.` leaves no `unused carry:channel`; row 30 takes the carried channel beside a restrictor. Cluster C2, open.
- D4: a test over the doc examples holds that a carried frame is used or named in `left`, never `unused carry:*`. Cluster C2, open.
- D5: `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising. Checks at the phase's end, open.
- D6: `npm run engine-diff -- --diff` shows only the carry changes these items name. Checks at the phase's end, open.
- D7: `npm run verify -- --changed` passes. Checks at the phase's end, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2), the parser:
   - `src/parse/discourse-slots.ts:293-306`: a `slotEnd(id, event)` over `endsAt` and `eventSentenceReads`.
   - `src/parse/discourse-slots.test.ts`: a case for `slotEnd`.
   - `src/parse/resolve.ts:152-155` (Ctx `landmarksLeaving` becomes a set of leaving slots), `:396-410` (`considerLinker`: *next* and *by the way* end through the function), `:426-464` (`enterMove`), `:1309-1310` (Ctx init).
   - `src/parse/resolve.test.ts:594-631`: the as-of pair in the goodbye sentence, and gone at the move after.
2. C2 (D3, D4), the solver:
   - `src/interpret/translate-steps.ts:14-17` (`carriedChannelOf`).
   - `src/grammar/knowing/channels.ts:29` (row 30's program text).
   - `src/interpret/accounting.test.ts:20-40`: the doc-example test, and the D3 sentence as a case.
3. Checks (D5, D6, D7): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, `npm run verify -- --changed`, then the full verify.

## Open files

None.

## Facts

- The slot table's goodbye cells: `topic`, `resume`, `rolePointer`, `tag` end with no event-sentence read; `standInBack`, `hookResume`, `asOfResume`, `sentenceBefore`, `answer` end after the goodbye sentence (`goodbyeEndsAfter`); `carriedFrame`, `supposition`, `listener`, `addressees` end every speaker's. The resolve walk holds `topic`, `resume` (`ctx.antecedents`), `rolePointer` (`ctx.anchors`, `ctx.turns`), `tag` (`ctx.tags`, `ctx.reach`, `ctx.expired`), `hookResume` (`ctx.landmarks`) and `asOfResume` (`ctx.asOf`); `ctx.named`, `ctx.greeted` and `ctx.closing` are conversation state, not slots.
- The D3 sentence is in no doc example (`npm run sweep -- --texts carry` finds nothing); `node scripts/reading.mjs probe` reproduces it: `left t:0.1 unused carry:channel`.

## Decisions settled

- The solver takes a carried channel on any reading the claim path writes, not only beside a restrictor, except beside a carried holder (other rows read that pair). Class: the epic's design (`engine-gap-classes.md#carry-consumers`: *the solver takes a carried frame wherever the reader's reading holds one*).
- *next* and *by the way* end the topic through the same slot-end function as a goodbye does. Class: the epic's design (*the parser ends each slot at the event its cell names, through one function over the slot table*).
