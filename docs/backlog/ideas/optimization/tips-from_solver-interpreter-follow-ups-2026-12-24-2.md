# Tips from solver-interpreter-follow-ups-2026-12-24-2

**Status:** IDEA, 2026-12-24 (retro of `solver-interpreter-follow-ups-2026-12-24-2.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Three phases, three phase owners, no subagents: 5.8M weighted tokens, $17.02, 106 min, all of it on the critical path. The effort (`xhigh`) fitted: the story changes solver encodings and settles what `xul` means at the start of a sentence.

## Problem

Time:

2. **C7's scoped check was rerun just before the full `verify`** (P3): **about 4.4 critical-path minutes avoidable** (medium confidence).
   - P3, C7, calls 62 and 65: the scoped check (377 s) failed on `page readers`, `grammar rows`, `read-clauses.test.ts` (the sibling test of an edited file) and `claims-solved.test.ts`, which hit its 60 s limit under load. The rerun took 266 s, and the full `verify` (267 s) followed with only small commits and the round-trip step between.

## Sketch

3. **For finding 2, C7's rerun:** a clause in `.claude/agents/phase-owner.md` (*Check a cluster scoped*): when the last cluster's scoped check fails after `engine-diff` has run, fix it, run the failed tests and lints by name, commit, and let the full `verify` be the rerun.
   - **Confidence:** low
   - **Tier:** needs-user: it drops a scoped check, though the full `verify` that follows covers it

## Open questions

- **Should the last cluster skip the scoped rerun (sketch 3)?** (a) Yes: saves about 4 minutes when the fix holds. (b) No: a fix that fails again is found before the commit, and a failed full `verify` costs about as much as the rerun saved. **Recommendation (low):** (b) until the `interpret-tests` warning (OPT-204) has been tried, since fewer first checks should then fail.
