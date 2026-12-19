# A cap on a leaf's context threshold

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item the retro tiered *needs-user*.

**Related:** [`scripts/hooks/count-calls.mjs`](../../../../scripts/hooks/count-calls.mjs) (`workerThreshold`, `workerWarning`, `DEFAULT_THRESHOLD`), [`.claude/agents/worker.md`](../../../../.claude/agents/worker.md).

## Problem

- 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_forms-word-codes.md` sketch 1): a leaf's context warning uses the owner's launch `contextThreshold` (`workerThreshold`, `scripts/hooks/count-calls.mjs:160-165`, with no cap at `DEFAULT_THRESHOLD`). Its text says *finish the item you are on*. In `forms-word-codes`, a one-item leaf ran 80 calls past 200k of context, and about 1.2M weighted of that was avoidable. The retro tiered it "needs-user: it overrides the runner's `contextThreshold` for leaves and changes when a leaf stops, which is spending."

Still so on 2026-12-18: `workerThreshold` (line 160) returns the owner's launch threshold when it is set and positive, else `DEFAULT_THRESHOLD` (300000, line 40); `workerWarning` (line 168) tells the leaf to finish its item, which for a one-item leaf is the whole task.

## Sketch

1. Cap `workerThreshold` at 200k when the owner's threshold is higher.
2. Add to `workerWarning`: when the item you are on is your only one, or more than half of it is still ahead, stop at the next green point and report **left:** and **read:**.
3. Add the same clause to `.claude/agents/worker.md` (the line on the context threshold, about line 54), with a test in `scripts/hooks/count-calls.test.ts` for the cap and the text.

## Open questions

1. **The cap.** (a) 200k for every leaf; (b) the owner's threshold less a margin; (c) no cap, only the new clause. **Recommendation:** (a), as the retro's measure, at medium confidence; the user rules, since it overrides the runner's `contextThreshold`.
2. **A leaf that stops early costs a continuation.** A continuation's prompt starts from **left:** and **read:**; whether its fresh context costs less than the 80 calls it replaces depends on how much the first leaf read. The retro's 1.2M estimate says yes for `forms-word-codes`.
