---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "low",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-18 refill (scout S4, tips `tips-from_gap-classes-normal-readings.md` sketch 1): make `UPDATE_GOLDEN=1` rewrite the expand-rows golden in the golden's own order, so a changed row shows as a one-line diff. On today's rows the rewrite is byte-identical.

**Why review:** the retro tiered it *needs-user: a change under `src/`.* Its open question recommended keeping the golden's order, at medium confidence.

## The change

`src/grammar/expand-rows.test.ts:30-32` writes the rows in build order: `writeFileSync(GOLDEN, now.map(…).join("\n") + "\n")`. Rows are keyed by `keyOf` (`:19`, `` `${file} ${row.id}` ``); the golden `src/grammar/fixtures/expand-rows.jsonl` has 1042 lines.

1. In the `UPDATE_GOLDEN` branch (`:30-33`), read the existing golden first, if there is one.
2. Write each row whose `keyOf` is in the old golden at that row's place, with its new content; append the rows that are new, in build order; leave out the rows that are gone. With no golden, write build order, as now.
3. Put the writer in a small helper in the same file. Do not change the comparison below it (`:34` on).

**Files:** `src/grammar/expand-rows.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-18/S4.md`, `## expand-rows-golden-keeps-order`; the retro's finding 1 in `tips-from_gap-classes-normal-readings.md`: `UPDATE_GOLDEN=1` rewrote the golden in build order, the diff showed every row moved, and the owner spent calls 61 to 65 (about 108k weighted tokens, at 171k to 175k of context) finding the one row that changed, where about 20k would have done. The cost comes back each time a run changes a row the golden holds (confidence high on the cause).

## Definition of Done

- `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, then `git diff --exit-code src/grammar/fixtures/expand-rows.jsonl`: the rewrite on today's rows is byte-identical.
- `npm test -- src/grammar/expand-rows.test.ts` passes.
- In a scratch copy of one grammar row file, a one-row edit followed by `UPDATE_GOLDEN=1` changes one line of the golden (`git diff --stat`); the edit and the golden are then reverted.
