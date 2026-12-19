# A gate on the recall baseline write while the check is deferred

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item the retro tiered *needs-user*.

**Related:** [`scripts/english-helper-recall.ts`](../../../../scripts/english-helper-recall.ts), [`scripts/hooks/procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs) (`WARNINGS`), [changing the helper](../../../meta/procedures/english-helper.md#changing-the-helper).

## Problem

- 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_plus-minus-bound-on-w.md` sketch 1): `english-helper-recall --write-baseline` still writes while `--check` is deferred (`scripts/english-helper-recall.ts:140`, `:148`, `:1385`; the deferral is at `:142-145`). An unchecked write records drift the change did not cause. The retro tiered it "needs-user: the user deferred `--check` (it is "the user's word" in the script), so whether a baseline write still needs a gate while it is deferred is their call; it also changes what an existing flag does."

Still so on 2026-12-18: `--check` exits at once (lines 142-145) while `--write-baseline` takes the recall lock (line 148) and writes.

## Sketch

1. `--write-baseline` exits at once while the check is deferred, with that reason.
2. `--write-baseline --unchecked` writes anyway, for a helper change someone measured.
3. Name the new flag in the `english-helper-recall` text of `WARNINGS` (`scripts/hooks/procedure-at-edit.mjs`) and on the *Changing the helper* line of `english-helper.md`.

## Open questions

1. **Gate or wait for the epic.** The deferral ends with the epic `recall-check-in-runs.md`: `recall-check-back-on.md` turns `--check` back on, and `recall-baseline.md` rewrites the baseline with `--check --write-baseline`. (a) Gate now, as sketched, and drop `--unchecked` when the check returns; (b) leave it to the epic, since no step of a run writes the baseline today. **Recommendation:** (b), unless a run is found writing it: the gap closes with the epic, and the flag would live only until then (confidence: medium).
2. **Open stories it touches.** `recall-baseline.md` has no `after`, and its step 4 runs `--check --write-baseline`, which exits at once while the check is deferred; under (a) the same story would also need `--unchecked`, or `recall-check-back-on.md` first. Either way that story already meets the deferral, so it is the place to settle the gate.
