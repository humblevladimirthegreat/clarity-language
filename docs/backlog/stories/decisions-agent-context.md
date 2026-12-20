---
{
  "epic": "agent-ideas.md",
  "after": [
    "run-background-waits",
    "runner-now-row"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "workflow"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Asks the user how two hook nudges that decide when an agent stops reading should work (the lookup-chain nudge's measure and threshold, and a cap on a leaf's context threshold), then builds the picks.

**Ideas:**

- `lookup-chain-detection.md`, *What the lookup-chain nudge counts as a lookup*:

  > The `lookup-chain` nudge (OPT-065, re-armed by OPT-071) fires at the third turn in a row in which a session made one small Bash, Read or Grep lookup. `lookupChain` (`scripts/hooks/context-threshold.mjs:169`) counts a turn only while its one result is under `SMALL_RESULT` (8000 characters, line 151), and the chain breaks at the first turn whose size it cannot read. Two follow-up items found chains it missed or caught late:
  >
  > - 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_rulings-numbers.md` sketch 1): the threshold of 8000 fired at about call 33 of a chain where 12000 would have fired at call 18; raise it to 12000 with its test. The retro tied it to the user's decision on OPT-065 (`regressed`) and OPT-071.
  > - 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_rulings-spans-causation.md` sketch 1): the nudge missed a chain in a phase-owner subagent (P4 of `rulings-spans-causation`, calls 27 to 35). Two leads: the current call's size is `JSON.stringify(current.tool_response).length` (line 191), which escapes and wraps the output and can pass `SMALL_RESULT` where the transcript's text would not; and the subagent transcript's tail may not yet hold the earlier results, so a size is missing and the count breaks (line 196).
  >
  > Both change what the hook detects, which the retros left to the user: not a threshold the runner sets, a flag or a nudge's wording.

- `worker-context-cap.md`, *A cap on a leaf's context threshold*:

  > - 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_forms-word-codes.md` sketch 1): a leaf's context warning uses the owner's launch `contextThreshold` (`workerThreshold`, `scripts/hooks/count-calls.mjs:160-165`, with no cap at `DEFAULT_THRESHOLD`). Its text says *finish the item you are on*. In `forms-word-codes`, a one-item leaf ran 80 calls past 200k of context, and about 1.2M weighted of that was avoidable. The retro tiered it "needs-user: it overrides the runner's `contextThreshold` for leaves and changes when a leaf stops, which is spending."
  >
  > Still so on 2026-12-18: `workerThreshold` (line 160) returns the owner's launch threshold when it is set and positive, else `DEFAULT_THRESHOLD` (300000, line 40); `workerWarning` (line 168) tells the leaf to finish its item, which for a one-item leaf is the whole task.

**State at the refill (2026-12-19):** both hold. In `scripts/hooks/context-threshold.mjs`, `SMALL_RESULT` is 8000 at line 147, `resultSize` 154, `lookupChain` 178, the current call is still measured as its JSON at 200, and a missing size still breaks the chain at 205; the one change since is `b8576d015` (OPT-122, `isOpening`), which touches neither lead. The nudge fired in this refill's own phase on a chain of three one-line lookups. In `scripts/hooks/count-calls.mjs`, `workerThreshold` (160-166) still has no cap, `DEFAULT_THRESHOLD` is 300000 (line 40), `workerWarning` is line 168; `96b9732a1` widened the runner's `contextThreshold` range to 50k-1000k, so a leaf can inherit more. The worker's threshold line is `.claude/agents/worker.md:54`.

**Decisions:**

1. **The lookup-chain nudge's measure, while OPT-065 stands `regressed`.** (a) Fix the measurement now as bugs: size the current call by the response's text (`tool_response.stdout` or its content blocks), not its JSON, and treat a missing earlier size as small when that turn's call is a lookup, after a replay fixture of P4 of `rulings-spans-causation` (calls 25 to 36) shows which lead holds; (b) wait for the user's ruling on OPT-065 and OPT-071 through `docs/meta/procedures/optimizations.md` and do all of it then; (c) leave the nudge as it is. (a) moves when the nudge fires in every session; (b) leaves a nudge the ledger is judging measured wrong while it is judged. **Recommended:** (a), medium: a nudge whose count breaks early cannot be judged fairly, and the fixes are small and tested by a replay. The idea recommended (b), since a regressed nudge may be withdrawn; this story leaves the ledger to the user either way.
   **User decision (2026-12-20):** (a), and in the same change apply OPT-071's re-arm and set OPT-065 and OPT-071 to `trial`. OPT-065's `regressed` rests on three *no effect* runs and a revert that conflicted, not on harm, and those runs judged a nudge that fired once, sometimes on the opening, and miscounted; OPT-071's trigger has been met in five or more retros. With the measure fixed and the re-arm on, the next retros judge the nudge as designed; if it still shows no effect, it is removed.
2. **The threshold.** (a) Keep 8000 characters; (b) 12000, as the one measured chain suggests; (c) a measure in tokens. **Recommended:** decide after decision 1's replay, (a) by default, low: there is no basis beyond the one chain, and the fixed measure changes what 8000 means.
   **User decision (2026-12-20):** (a), keep 8000: fixing the JSON measure already counts more results as small, which is what 12000 was after.
3. **A cap on a leaf's context threshold.** (a) Cap `workerThreshold` at 200k when the owner's threshold is higher, and tell a leaf whose item is its only one, or more than half ahead, to stop at the next green point and report **left:** and **read:**; (b) the owner's threshold less a margin; (c) no cap, only the new clause. A leaf that stops early costs a continuation, whose fresh context the retro measured as far cheaper than the 80 calls it replaced in `forms-word-codes` (1.2M weighted). **Recommended:** (a), medium: the retro's measure; it overrides the runner's `contextThreshold` for leaves only.
   **User decision (2026-12-20):** (a), with two changes. The cap applies to every path, so a leaf's threshold is the smaller of 200000 and what it would inherit, `DEFAULT_THRESHOLD` (300000) included; as written, an owner at 250k would be capped while an owner with none would not. The stop clause fires only when more than half of the leaf's work is still ahead, not when its item is its only one: a one-item leaf near its end finishes, since a continuation re-reads its files.

**The change.** Written for the user's picks (2026-12-20).

1. **The replay** (decision 1). A trimmed fixture of the P4 calls 25 to 36 of `rulings-spans-causation` in `scripts/hooks/context-threshold.test.ts`, run through `lookupChain`.
2. **The measure** (decision 1). In `scripts/hooks/context-threshold.mjs`, size the current call by its text (line 200, through `resultSize` at 154), and at line 205 count a turn whose size is missing as small when its call is a lookup, if the replay shows the tail lags. Under (b) or (c), nothing here.
3. **The threshold** (decision 2). `SMALL_RESULT` (line 147) as decided, with its test.
4. **The re-arm** (decision 1). In `scripts/hooks/context-threshold.mjs` `chainDue`, allow up to 2 `lookup-chain` fires per session (per agent id for a subagent owner), the second only after at least 15 more calls, keeping the fire count and call index in the marker (OPT-071's change), with tests in `scripts/hooks/context-threshold.test.ts`. In `docs/meta/optimization-ledger.md`, set OPT-065 and OPT-071 to `trial` with `npm run -s optimization-ledger -- --set`, OPT-071's **Applied:** naming this story's commit, and run `--check`.
5. **The leaf cap** (decision 3). In `scripts/hooks/count-calls.mjs`, make `workerThreshold` (lines 160-166) return the smaller of 200000 and what it returns today, on every path, the `DEFAULT_THRESHOLD` fallback included. Add to `workerWarning` (line 168) a clause telling a leaf with more than half of its work still ahead to stop at the next green point and report **left:** and **read:**, and otherwise to finish; the same clause on the context-threshold line of `.claude/agents/worker.md` (line 54). Tests in `scripts/hooks/count-calls.test.ts` for the cap on each path and the text.

**Files:** `docs/meta/optimization-ledger.md`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/context-threshold.test.ts`, `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`, `.claude/agents/worker.md`.

## Definition of Done

- `npm test -- scripts/hooks/context-threshold.test.ts scripts/hooks/count-calls.test.ts`
- `npm test`
- `npm run verify -- --changed`
