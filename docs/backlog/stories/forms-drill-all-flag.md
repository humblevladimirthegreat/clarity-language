---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-18 refill (scout S4, tips `tips-from_forms-word-codes.md` sketch 2): add `--all` to `npm run forms -- --drill`, so a drill can write every differing text of a set to its log instead of the first three. Output without the new flag stays byte-identical; the one change to existing output is a new line in `--help`, as with the landed `parse-cli-rejection-id.md`.

**Why review:** the retro tiered it *needs-user: the change is under `src/`.* The reviewer also weighs the new `--help` line against the charter's *output never changes*.

## The change

The cap is `if (result.first.length < 3) result.first.push(…)` at `src/forms/drill.ts:217`, in `drillSet` (`:202`); `SetResult.first` is at `:60`, `resultLines` (`:253`) writes each `first` entry to the log, and `resultLine` (`:244-247`) puts the first three into the summary line. `scripts/forms.ts:42-44` has the flags `drill`, `save` and `compare`, but no `all`.

1. In `src/forms/drill.ts`, give `drillSet(set, ctx)` an optional third parameter, `all = false`. When it is true, push every differing text after the first three into a new optional field, `SetResult.rest`; when it is false, behave exactly as now.
2. Leave `first` capped at 3. `resultLine` and `savedSet` (`:271`, which stores no differences) do not change.
3. `resultLines` prints `first` and then `rest`, each entry formatted as now.
4. In `scripts/forms.ts`, add a boolean flag `all` to the spec beside `save` (`:43`), with one help line under `--drill`: "`--drill SET… --all` writes every differing text of the named sets to the log, not only the first three". Pass the flag to `drillSet` at `:84`. Refuse `--all` without `--drill`, the way `--save` is refused at `:71`.
5. In `src/forms/drill.test.ts`, add a case that checks `rest` is filled only with `all`.

**Files:** `src/forms/drill.ts`, `scripts/forms.ts`, `src/forms/drill.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-18/S4.md`, `## forms-drill-all-flag`; the retro's time finding 2 in `tips-from_forms-word-codes.md`: a leaf that wanted every differing text of a set wrote a scratch drill script that ran past its 400 s timeout, then rewrote it and ran it three more times, about 8 critical-path minutes where one drill of a few sets takes under a minute (confidence high). The cap is still at `src/forms/drill.ts:217`.

## Definition of Done

- Before the change, `npm run -s forms -- --drill closed.pronoun closed.discourseHook > tmp/scratch/drill-before.txt` and `cp tmp/logs/forms-drill.log tmp/scratch/drill-log-before.txt` are saved; after it, the same command run again gives files that `cmp` finds byte-identical to both.
- `npm run -s forms -- --drill closed.pronoun --all` writes more than three differences to the log when the summary's count is over 3.
- `npm run -s forms -- --all` without `--drill` is refused.
- `npm test -- src/forms/drill.test.ts` passes, with the new case.
- `npm run -s typecheck` passes.
