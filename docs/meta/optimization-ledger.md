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
