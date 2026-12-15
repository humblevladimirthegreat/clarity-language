# Tips from the run of decision-records

**Status:** IDEA, 2026-12-15. Retro of `decision-records.md` (epic `decisions.md`), run by `npm run run-queue` in two phases: $17.42, 6.0M weighted tokens, 41 min.

## Problem

1. **The C4 leaf mapped again what the researcher and the owner had already mapped.** C4 ran 89 API calls and peaked at 187k context. Most of the 337k carry in *Shared reads* is its re-reads of files the owner or the researcher (`afd590b3`) had already read. Those re-reads are about 240k carry: `simplify-joins.md` 82k, `grammar-rulings.md` 54k, its share of `backlog-decisions.ts` about 40k, `follow-ups.md`, `trait-tables.md`, `backlog-data.test.ts` and four smaller files. It also ran repeat citation searches (`git grep` for `[Dd]ecisions? [0-9]` and `#decisions` at calls 32-33, 39-40, 65-67, 74 and 79). The brief handed over the survey folder but no edit list (file, line, old form → new form), so the leaf re-derived the list. Avoidable: about 150k weighted. Time: C4 took 12 of P2's 15 critical-path minutes, and the owner sat idle for 11.3 min waiting on it. A leaf given an edit list would have finished about 5 min sooner.
2. **A worker's one-lookup chains.** In C4, calls 65-67 (3 turns, 45k) and calls 79-82 (4 turns, 66k) each made one small lookup per turn, at 150-170k context. The lookups did not depend on each other. Batched into one turn each, they would have cost about 30k, so about 80k was avoidable. The `lookup-chain` nudge fires only in main sessions (`chainDue` in `scripts/hooks/context-threshold.mjs`), so no worker gets it. Phase 1's owner also had a 66k chain at calls 23-28 *after* its own `lookup-chain` fire. That chain is the trigger of OPT-071, not a separate finding here.

No time finding beyond 1. Phase 1's second scoped verify (calls 50 and 57) followed real fixes. The heavy lock never waited (0.0 min over 4 runs), and the 2.2 min gap in P2 had the researcher and C5 running.
