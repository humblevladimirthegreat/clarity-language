# Tips from forms-trade-source-text

**Status:** IDEA, 2026-12-25 (retro of `forms-trade-source-text.md`).

Four phases, 15 leaves: 16.1M weighted tokens, $51.28, 225 minutes in the phases. The leaves of P3 and P4 took $29.47 of it. The effort (`high`) fitted: the design was settled, and no phase was redone. Savings are estimates.

## Problem

3. **Seven leaves of P4 each ran a scoped check on 2 to 5 test files** (high confidence on the cause, medium on the minutes). All had started their checks by 21:06, and the last reported at 21:24. The checks waited for the start baseline (until 21:07), then for memory and test slots; the memory guard stopped two (C4b, C4e); and three (C4b, C4e, C4f) failed on `tsc` alone, so each ran again. The owner then ran one `verify -- --changed` on the merged work anyway. One check after the merge takes about 3 minutes: about **12 critical-path minutes avoidable**. P3's C6 leaf also failed twice on `tsc` alone, off the critical path.

Not findings: P1's and P2's other trade-tree runs, which each measured a new fix, and P4's wait for its baseline behind the build of `solver-laws` (3.1 minutes). P4's whole-suite run, sent in the message that started its leaves, never ran beside them: the harness cancelled it when they reported (4.1 minutes).

## Sketch

3. **For finding 3:** in `docs/meta/procedures/conducting.md#running-with-subagents` (*The prompt*), let the brief of a leaf that edits only test files say *no `verify -- --changed`* when several such leaves run at once: the leaf ends with `npm run -s typecheck` and `npm test -- FILE`, and the owner runs one scoped check after the merge. The page allows this now only for a change that one tool writes.
   - **Confidence:** medium
   - **Tier:** `needs-user: it drops a check each leaf runs now`
   - **Probe:** `report /scoped checks? waited/i`

## Open questions

- **Finding 3:** should the leaf drop its scoped check, or only typecheck before it? The typecheck alone saves most of the reruns, about 3 minutes; dropping the check saves about 12, and its lints then fail at the owner's check. **Recommendation:** drop it for leaves that edit only test files (**medium**).
