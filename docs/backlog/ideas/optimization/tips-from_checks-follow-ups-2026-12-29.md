# Tips from checks-follow-ups-2026-12-29

**Status:** IDEA, 2026-12-29 (retro of `checks-follow-ups-2026-12-29.md`).
**Related:** [the laws' script](../../../../scripts/solver-laws.ts), [the laws](../../../meta/truth-check.md#laws), [the optimization ledger](../../../meta/optimization-ledger.md)

One phase, no subagents: 1.15M weighted tokens, $3.64, 45 minutes (session a6f33151). Times are measured from the transcript; savings are estimates. No token cause that I found reached 50k.

## Problem

1. **The full laws ran as one process in the foreground, and were stopped with no result** (P1 call 22, 10.9 minutes; high confidence).
   - The owner ran plain `npm run solver-laws`, whose `--jobs` is 1 by default. The call reached its 10-minute limit and moved to the background, and call 23 stopped it. Nothing else went on meanwhile but the start baseline, which the owner did not need to wait for.
   - The same check with `--jobs 4` took 4.2 minutes (call 34), in the background beside other work. It used 803 s of processor time, so one process would need about 13 minutes, too long for a foreground call.
   - It should have cost no critical-path time in the background, or about 4 minutes in the foreground. About 7 to 11 minutes were avoidable.
   - `truth-check` already takes 4 jobs by default. The `solver-long-checks` warning names `--jobs 9` and the background, but it comes only with an `npm test` of the solver's files.

## Sketch

1. **For finding 1:** in `scripts/solver-laws.ts`, make `--jobs` default to 4, as in `scripts/truth-check.ts`, and say in its help that each process holds memory, as that script's does (high confidence). `docs/meta/truth-check.md#laws` can keep its `--jobs 9`.
   - **Tier:** `needs-user: a changed default is not on the list of unattended kinds`
   - **Probe:** `bash /npm run (?:-s )?solver-laws(?! -- [^;&|]*--(?:jobs|law|sentences|help))/`

## Open questions

1. **What should the default of `solver-laws --jobs` be?**
   - (a) 4, as `truth-check` and the `full-check` pass have it.
   - (b) A number taken from the machine's processors and free memory.
   - **Recommendation:** (a), high confidence. It ends inside a foreground call. A scoped check that ran beside it here waited 2 minutes for memory, so a higher default could hold up other work more.
