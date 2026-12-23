# Write a short reply from the reader's record

**Status:** IN PROGRESS (2026-12-23, phase 1, preflight)
**Landable cut:** none (no cluster committed yet)

## Work map

- D1: C2, open (`npm test -- src/realize/replies.test.ts src/interpret/read-reply.test.ts`, each reply of the story's table written back as itself; the record's tests are C1's)
- D2: C2, open (`npm run engine-diff -- --diff`: no reading changes, only replies' written forms)
- D3: C2, open (`npm run round-trip -- --check`)
- D4: C2, open (`npm test`)
- D5: C1 and C2, open (`npm run verify -- --changed`)

Clusters:

- C1 (D1, D5): landable. The record: the reader keeps what a reply said, and each stage passes it on. Nothing writes from it yet.
- C2 (D1, D2, D3, D4, D5): landable. The writer: `saidPart` writes the record, a degree word with no host gets its writer, and the branches go.

Forecast: 1 to 2 phases (`outline --cluster` over the ten files: ~134k), against a size of 2; no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D5): `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/read.ts`, `src/interpret/normalize.ts`, `src/realize/meaning.ts`, `scripts/lib/engine-diff-shard.ts`, `src/interpret/read-reply.test.ts`
2. C2 (D1, D2, D3, D4, D5): `src/realize/replies.ts`, `src/realize/replies.test.ts`, `src/realize/details-relation.ts`, `src/realize/frames-occasion.ts`, the comments that name `saidPart` (`src/grammar/fill-ask.ts`, `src/grammar/questions/core.ts`, `src/realize/realize-fns.ts`), `docs/meta/interpreter.md`

## Open files

None.

## Facts

- `readInterpretation`'s loop in `src/interpret/read.ts` reads every body as said (`readClause`) before `replies(ui, bi, said, marks)` rebuilds it; the as-said reading is dropped when the rebuild succeeds. `rebuildReplies` (the splice) changes the as-said reading in place.
- A `/w/` reply's words are not in its clause: `readWReply` adds them to the as-said reading, and today runs only for a reply the rebuild left.
- `carriedOf(reading).parts` also serves the mind map (`src/mind-map/build.ts`), so the carried half stays.
- A lone `vul` read as said projects to the empty denied verb list that `joinOnly` builds by hand.
- `replyTo` is also set when two views share a claim term, which is how the splice's replies are found today.

## Decisions settled

- The story's decisions 1 to 3: (a) each, the user's (2026-12-23).
- **What the record holds of the reply's words** (autonomous, Code shape): the reply's own as-said reading, beside the list of units (each unit's words, the unit it went into, and `filled`, `replaced` or `added`). The realizer writes that reading. The other way, taking the reply's words back out of the rebuilt reading, needs a rule for each kind of unit that sits inside a carried one, which is the branch per kind the story removes.
