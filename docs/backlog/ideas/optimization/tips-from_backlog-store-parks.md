# Tips from the run of `backlog-store-parks.md`

**Status:** IDEA, 2026-12-10, written by the retro of `backlog-store-parks.md` (a `run-queue` run, planning included: $59.29, about 108 minutes, 6 sessions, 45 subagents, 19.3M weighted tokens).

**Related:** [planning.md, the edit list](../../../meta/procedures/planning.md#what-a-plan-holds), [conducting.md, consolidate](../../../meta/procedures/conducting.md#consolidate), [the optimization ledger](../../../meta/optimization-ledger.md) (OPT-052).

Measured with `token-report --story backlog-store-parks --retro` run from the main checkout, since this branch's code reads the backlog store at version 3 and refuses the main checkout's store at version 2. The pack it printed has no *Phases*, *Unit shape*, *Phase reports* or *Ledger triage*, so phase times come from each conductor's gaps, and the triage from `optimization-ledger --triage` run from the main checkout too.

## Problem

### Time findings

2. **Phase 3's consolidation pushed D2 past the split shape, and D2's continuation held up phase 4** (about 6 critical-path minutes, and about 100k weighted tokens spent getting a second worker up to speed). The plan gave D2 two items. Phase 3's consolidation added a third, *the old reads go*, with 4 files on its list. That is the shape that [when a unit splits](../../../meta/procedures/planning.md#what-a-plan-holds) splits: more than two items over more than one file. D2 stopped at 100k of context (41 calls), and its continuation D2-B ran alone from about 16:35 to 16:41 after the other ten units had finished. The phase 4 conductor waited through a 5.0-minute gap with nothing else running. D2-B read its 8k brief again and the parts of `scripts/run-queue.ts` D2 had already read (306k in all). Consolidation follows no sizing rule. Its bullets in `conducting.md#consolidate` never cite the split rule, so a conductor adding items to a later unit does not weigh the unit's size. Item (3) shares `scripts/run-queue.ts` and `scripts/lib/backlog-doctor.ts` with D2's other items, so it could not share phase 4 as a unit of its own. Run as its own unit in phase 5, beside the three docs units, it would have added no minutes.

## Sketch

2. **Consolidation sizes the units it grows.** In `docs/meta/procedures/conducting.md#consolidate`, add a bullet: *an item added to a remaining unit follows `[when a unit splits](planning.md#what-a-plan-holds)`: when it takes the unit past two items over more than one file, it becomes a unit of its own, in a later phase when it shares a file with the unit.* Confidence: medium. The rule is the planner's own, so consolidation would no longer bypass it. The minutes saved depend on a later phase having room for the new unit.
   **Tier:** needs-user: a sizing rule for consolidation, which is procedure wording about the plan's shape, not about how an agent reads, searches or waits **Probe:** `report /stopped at 100k/i`
