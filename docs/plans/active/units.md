# Units

**Status:** IN PROGRESS. Phase 1 (units in the sidebar) done 2026-11-11. Not done: `npm run grammar-map -- --write`, because `docs/meta/grammar-map.md` is not in the tree; the generator groups by unit when it is next run.

**Proposal:** `units.md`, phase 1 (units in the sidebar); its later parts (`units.md#later-parts`) are not planned here.

**Depends on:** none.

## Implementation plan

Phase 1 is done, and nothing else is planned: each later part gets a plan of its own when it is scheduled. If the user says to stop partway through a phase, the agent [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

A reorder or a new unit table is checked with `npm run plan-units -- --units <table> --suggest`.

## Open decisions

None.
