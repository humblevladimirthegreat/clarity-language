---
{
  "status": "merging",
  "epic": "optimization.md",
  "priority": 1,
  "after": [
    "split-run-queue"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Stop the queue runner from relaunching a phase it already finished when the conductor did not fold that phase away. Labeled `review`: kind `other`, and the change is in the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`), on the always-review list.

**The change.**

- Keep the phases this ticket finished on the story's state file, beside `costs`.
- When the phase just run is missing from the plan's new phase list, take the first phase with `units > 0` that this ticket has not finished. If none is left, stop with a clear line.
- Add a test in `scripts/run-queue.test.ts` with the P2 plan text from commit `83892153`.

**Evidence.** `tips-from_grammar-tables-feelings-topic.md` (under `docs/backlog/ideas/optimization/`; finding line 12, sketch 1 lines 22-24, open question line 30): the runner relaunched a finished P1 after P2, about **70k** and a lost P1 report. Still open: `runPhases` takes `i < 0 ? next[0] : next[i + 1]` (`scripts/run-queue.ts` line 951) with no `units > 0` filter and no list of the phases this run finished, and `planPhases` (`scripts/lib/run-queue-state.ts` lines 187-193) reports a folded `Done` bullet as a phase with 0 units. The conductor half, OPT-013 (*conductors drop finished phases from the Phases list*), is `kept` and its later run lines say *helped*, so the bug recurs only when a consolidation slips. The benefit is small and rare, but the failure loses a report.

**Evidence, a second trigger (2026-12-07).** A phase that ends `BLOCKED` by design, on decisions the plan says it stops for, is finished: `shared-interpretation` P1 merged all its units, the conductor folded P1 out of `### Phases` (the plan lists only P2 and P3), and the report said so. The runner still parked the story with `"phase": "P1", "rest": true` in its state file. On `--resume`, `carryDecision` (`scripts/run-queue.ts` lines 431-445) rebased the run branch and wrote *phase P1 restarts with --rest* on the plan's Status line, and then `runPhases` stopped: `the plan has no phase P1 any more` (line 907, `if (at < 0) this.stop(...)`). Recovery took a hand edit of the state file to `P2` with no rest, and of the Status note. The same rule fixes both triggers: when the story's phase is missing from the plan's phase list, take the first phase with `units > 0` this ticket has not finished, as a fresh phase, not a rest. `carryDecision` should then name that phase in its Status note.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-state.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-state.test.ts`. `split-run-queue.md` (follow-ups epic) splits `scripts/run-queue.ts`; plan this story after it, or have it touch the split's new file.

**Open decisions:**

1. **The fix:** a ticket list of finished phases, a 0-unit skip, or both. The retro: both, medium.

   **User decision (2026-12-07):** both, a ticket list of finished phases and a 0-unit skip.

2. **Order against `split-run-queue`:** after it (then this story edits the split's new file), or before it. The scout leans to after it, since both edit the same file.

   **User decision (2026-12-07):** after `split-run-queue` (now in `after`); this story edits the split's new file.

**Definition of Done:** `npm test -- scripts/run-queue.test.ts` and `npm test -- scripts/lib/run-queue-state.test.ts` pass; `npm run verify -- --changed` passes with no new errors.
