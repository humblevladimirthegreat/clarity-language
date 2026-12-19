---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Asks the user whether `english-helper-recall --write-baseline` should refuse to write while `--check` is deferred, then builds the gate or turns the story down.

**Ideas:**

- `recall-baseline-write-gate.md`, *A gate on the recall baseline write while the check is deferred*:

  > - 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_plus-minus-bound-on-w.md` sketch 1): `english-helper-recall --write-baseline` still writes while `--check` is deferred (`scripts/english-helper-recall.ts:140`, `:148`, `:1385`; the deferral is at `:142-145`). An unchecked write records drift the change did not cause. The retro tiered it "needs-user: the user deferred `--check` (it is "the user's word" in the script), so whether a baseline write still needs a gate while it is deferred is their call; it also changes what an existing flag does."
  >
  > Still so on 2026-12-18: `--check` exits at once (lines 142-145) while `--write-baseline` takes the recall lock (line 148) and writes.

**State at the refill (2026-12-19):** holds; the script is unchanged since 2026-12-17. The deferral is at `scripts/english-helper-recall.ts:143-146` (with `:125`), the flag at `:141`, its help at `:133` and `:136`. The `english-helper-recall` text of `WARNINGS` is `scripts/hooks/procedure-at-edit.mjs:153-159`; the *Changing the helper* line is `docs/meta/procedures/english-helper.md:26`. The epic `recall-check-in-runs.md` ends the deferral: `recall-check-back-on.md` turns `--check` back on, and `recall-baseline.md` (no `after`) rewrites the baseline with `--check --write-baseline` in its step 4.

**Decisions:**

1. **Gate the write now, or leave it to the epic.** (a) Gate now: `--write-baseline` exits at once while the check is deferred, `--write-baseline --unchecked` writes anyway for a measured helper change, and `--unchecked` goes when the check returns; a stray write can no longer record drift, at the cost of a flag that lives only until then. (b) Leave it to `recall-check-in-runs.md`, since no step of a run writes the baseline today; this story is then turned down. **Recommended:** (b), medium, unless a run is found writing the baseline: the gap closes with the epic.
2. **`recall-baseline.md` under (a).** Its step 4 runs `--check --write-baseline`, which exits at once while the check is deferred. (a) It passes `--unchecked`; (b) it gets `after: recall-check-back-on`. **Recommended:** (a), medium: the baseline rewrite is what lets the check come back, so it should not wait on it.

**The change.** Written for (a) of decision 1; under (b) the owner makes no change and the user turns the story down with `npm run backlog -- turn-down`.

1. In `scripts/english-helper-recall.ts`, beside the deferral (lines 141-146), make `--write-baseline` exit at once with the deferral's reason unless `--unchecked` is given; add `--unchecked` to the flag help (lines 133-136). A test in the script's test file for both paths.
2. Name `--unchecked` in the `english-helper-recall` text of `WARNINGS` (`scripts/hooks/procedure-at-edit.mjs:153-159`) and on the *Changing the helper* line of `docs/meta/procedures/english-helper.md` (line 26).
3. Per decision 2, add `--unchecked` to step 4 of `recall-baseline.md`, or its `after`.

**Files:** `scripts/english-helper-recall.ts`, `scripts/hooks/procedure-at-edit.mjs`, `docs/meta/procedures/english-helper.md`, `docs/backlog/stories/recall-baseline.md` (step 4 only).

## Definition of Done

- `npm test`
- `npm run english-helper-recall -- --write-baseline` exits at once with the deferral's reason
- `npm run verify -- --changed`
