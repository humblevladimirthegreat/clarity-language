# Story sizes: the first estimate after a split, and phases across runs

**Status:** IDEA (2026-12-20). From a follow-up of the retro of `forms-word-shapes.md`, taken up by the refill `follow-ups-refill-2026-12-20` (area 4).

**Related:** [planning](../../../.runner/node_modules/story-runner/docs/planning.md#phases) (*Against the runs*: the first estimate, running far); code `.runner/node_modules/story-runner/src/lib/backlog-sizes.ts` (`firstEstimate`, `phasesRan`, `ranFar`), `.runner/node_modules/story-runner/src/lib/backlog-record.ts` (`sizeChangeSchema`).

## Problem

`resize-candidates forms-word-shapes` read "first estimate 6, ran 2: far (under)" for a story that was split 6 to 5 to 3 at the user's word and then ran 1 + 2 phases over two runs, which is on its size. Two measures give the wrong answer:

- `firstEstimate` (`backlog-sizes.ts:32`) takes the size before the first size change, whatever made it, so a story the user cut down to a part of itself keeps the whole's estimate. Planning's definition says the same (*Against the runs*: "the old size of its first `resize` event").
- `phasesRan` (`backlog-sizes.ts:23`) counts the distinct phase names in the story's costs, so a phase 1 of a second run counts with the first run's phase 1.

A size change records its old and new size, who, when, its phase and an `after` story (`sizeChangeSchema`, `backlog-record.ts:83`), but not that it came from a split, so the code cannot tell a split's resize from a correction.

## Sketch

- A resize that a split makes is marked: a `split` flag on the size change, set by the command that splits (or by `resize --split`), and the first estimate is the new size of the last split's change, or as now when the story has none.
- `phasesRan` counts each run's phases apart, keyed by the run (its launch), so 1 + 2 phases count as 3.
- Planning's *Against the runs* says both.

## Open questions

1. How is a split's resize told apart: a new field on the size change (a store format change, with a store version raise and a migrate step), or a reading of its `reason` or `by`? **Recommendation:** a new field, medium: a reason is free text.
2. Does running far count a story's phases over all its runs, or only the runs after its last split? **Recommendation:** after the last split, medium, since the estimate it is compared with starts there.
