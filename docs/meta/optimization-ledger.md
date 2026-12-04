# Optimization ledger

This page records the optimizations applied to the workflow and the opportunities retros have found, as [the optimizations procedure](procedures/optimizations.md) describes. Only the `optimization-applier` agent and the user edit it.

## Opportunities

<!--
One opportunity per H3, headed by its cause key. Status is open, queued, dismissed or done; only
the user sets queued or dismissed. Notified is none until the first notice.

### <cause key>

- **Cause:** what costs the tokens or the time
- **Estimate:** <cost per run> per run, <N> retros, <total> in total
- **Fix size:** small, medium or large, and what the fix touches
- **Source:** `tips-from_x.md`, `tips-from_y.md`
- **Notified:** <YYYY-MM-DD>, <total at that notice>
- **Status:** open
-->

## Entries

<!--
One entry per H3, headed by its id and a short title. Tier is unattended or user-applied. Status is
one of: trial; kept; deferred: <trigger>; reverted <commit> <YYYY-MM-DD>: <reason>; regressed;
superseded by OPT-NNN. Runs holds one sub-item per observed run, or none before the first.

### OPT-001 <short title>

- **Tier:** unattended
- **Applied:** <YYYY-MM-DD>, `<commit>`, `tips-from_x.md` #<finding>
- **Cause:** what the change addresses
- **Change:** `path/to/file`, `path/to/other`
- **Expected:** the saving, in weighted tokens or critical-path minutes per run
- **Watch:** the check a retro runs
- **Harm:** what would show harm
- **Status:** trial
- **Runs:**
  - <plan> <YYYY-MM-DD>: <verdict>, <evidence>
-->

### OPT-001 Nudge once after 20 calls with no write

- **Tier:** unattended
- **Applied:** 2026-12-04, `291c6dcd`, `tips-from_grammar-tables-knowing-frames.md` #1
- **Cause:** a worker read engine code for every item before writing any, reached its cap with nothing written, and its continuation read the same files again (P2 KN1, about 350k weighted tokens)
- **Change:** `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts`
- **Expected:** about 350k weighted tokens per run that has a rows unit surveying before it writes
- **Watch:** `count-calls-idle` fires in the *Hook fires* section; after each fire, whether the worker writes an item within a few calls, and whether any worker still hits the 40-call cap with nothing written
- **Harm:** a survey or read-heavy worker that stops early on the nudge with nothing worth reporting and needs a continuation it would not have needed
- **Status:** trial
- **Runs:**
