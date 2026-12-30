# Tips from claims-follow-ups-2026-12-29

**Status:** IDEA, 2026-12-30 (retro of `claims-follow-ups-2026-12-29.md`).
**Related:** [the edit-time warnings](../../../../scripts/hooks/edit-advice.mjs), [the full check](../../../../scripts/verify.ts), [claims](../../../meta/grammar-tables.md#claims)

One phase, one owner and 4 `Explore` readers: 2.2M weighted tokens, $7.08, 54 minutes. The effort (`high`) fitted: the design was settled, and the claims that came out false were sent on, not decided. Call numbers are those of `--show main:ae89c691:N-N`. Savings are estimates.

## Problem

Time findings:

2. **The full `verify` failed on stale read-by blocks alone** (high confidence). The claims changed the *grammar row cites* lines of 16 pages' read-by blocks. The owner ran `grammar-rows -- --check --render --prose` first (call 59), as the `grammar-row-edit` warning asks, and it passed; that warning names `page-readers -- --write` only for an edit that *only adds cites or verdicts*. The `verify` (call 61, 4.6 minutes) then failed on those blocks and nothing else. Meanwhile the baseline of `ageben-marked-in-tests` had asked for the heavy slot, so the second `verify` (call 62) waited 5.6 minutes behind it and ran for 3.3. With the blocks written first (seconds), the phase could have ended after call 61: about 9.8 critical-path minutes and 40k weighted tokens.

## Sketch

3. **Have the full `verify` check the read-by blocks before it asks for the heavy slot** (medium confidence). It already writes the cheat-sheet blocks before the build. Outside a unit worktree, `scripts/verify.ts` would run `page-readers` there too, in about 2 s, and stop with a line that names the `--write`.
   - **Tier:** deferred: a later retro finds a full `verify` that failed on stale read-by blocks alone after sketch 2 landed
   - **Probe:** `phase-owner: bash /page-readers -- --write/`

## Open questions

- **Finding 2: a warning, or the tool?** The warning (sketch 2) is small, and this owner did run the command it gives. The check inside `verify` (sketch 3) can't be missed, but changes what `verify` does. The warning is applied (OPT-309); the check waits as OPT-311. **Recommendation:** the tool if it happens again (medium confidence).
