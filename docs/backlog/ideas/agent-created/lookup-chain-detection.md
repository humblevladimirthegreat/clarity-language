# What the lookup-chain nudge counts as a lookup

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from two follow-up items the retros tiered *needs-user*.

**Related:** [`scripts/hooks/context-threshold.mjs`](../../../../scripts/hooks/context-threshold.mjs) (`SMALL_RESULT`, `resultSize`, `lookupChain`), [`scripts/hooks/context-threshold.test.ts`](../../../../scripts/hooks/context-threshold.test.ts), OPT-065 and OPT-071 in the [optimization ledger](../../../meta/optimization-ledger.md).

## Problem

The `lookup-chain` nudge (OPT-065, re-armed by OPT-071) fires at the third turn in a row in which a session made one small Bash, Read or Grep lookup. `lookupChain` (`scripts/hooks/context-threshold.mjs:169`) counts a turn only while its one result is under `SMALL_RESULT` (8000 characters, line 151), and the chain breaks at the first turn whose size it cannot read. Two follow-up items found chains it missed or caught late:

- 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_rulings-numbers.md` sketch 1): the threshold of 8000 fired at about call 33 of a chain where 12000 would have fired at call 18; raise it to 12000 with its test. The retro tied it to the user's decision on OPT-065 (`regressed`) and OPT-071.
- 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_rulings-spans-causation.md` sketch 1): the nudge missed a chain in a phase-owner subagent (P4 of `rulings-spans-causation`, calls 27 to 35). Two leads: the current call's size is `JSON.stringify(current.tool_response).length` (line 191), which escapes and wraps the output and can pass `SMALL_RESULT` where the transcript's text would not; and the subagent transcript's tail may not yet hold the earlier results, so a size is missing and the count breaks (line 196).

Both change what the hook detects, which the retros left to the user: not a threshold the runner sets, a flag or a nudge's wording.

## Sketch

1. Replay the P4 transcript of `rulings-spans-causation` through `lookupChain` in `scripts/hooks/context-threshold.test.ts` (a trimmed fixture of its calls 25 to 36), to see which lead holds.
2. Measure the current call as the transcript would: `resultSize` of the response's text (`tool_response.stdout`, or its content blocks), not its JSON.
3. Treat a missing size of an earlier turn as small when the turn's call is a lookup, rather than breaking the chain, if the replay shows the tail lags.
4. Raise `SMALL_RESULT` to 12000 if the user takes the first item, with its test.

## Open questions

1. **Whether to change the detection while OPT-065 stands `regressed`.** (a) Fix the measurement (step 2) and the missing size (step 3) now, as bugs; (b) wait for the user's ruling on OPT-065 and OPT-071 and do all four steps then; (c) drop the nudge's tuning if the user retires OPT-065. **Recommendation:** (b), since a nudge the ledger marks as regressed may be withdrawn, and step 2 also moves when it fires (confidence: medium).
2. **The threshold.** 8000 or 12000 characters, or a measure in tokens. No basis beyond the one chain the first item measured.
