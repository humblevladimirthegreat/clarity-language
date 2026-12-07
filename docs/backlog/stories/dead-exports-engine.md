---
{
  "status": "planned",
  "epic": "optimization.md",
  "priority": 7,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "dead-code",
  "audit": "auto"
}
---
Delete four exports in the engine that nothing imports or uses. No output changes.

**The change.** Delete each declaration with its doc comment:

- `hookJobForm`, `src/interpret/inventory-jobs.ts` line 14, and drop `HOOK_JOB_FORMS` from that file's import list (line 6), since `hookJobForm` is its only reader there. The generated table `src/interpret/inventory-jobs.generated.ts` and its generator `scripts/inventory-jobs.ts` stay as they are: changing them would change a generated file. `HOOK_JOB_FORMS` simply has no reader in `src/` afterwards.
- `CoordNode`, a type, `src/parse/ast-walk.ts` line 65.
- `isAnyRootShape`, `src/root-shape.ts` line 37.
- `cloneWorld`, `src/game/world.ts` line 115.

Four files, a few lines each, which is at the edge of the `dead-code` kind's *about 3 files*; if the planner holds to three, leave `cloneWorld` for a later refill.

**Evidence.** For each name, `npm run -s deps -- --uses NAME` prints *0 references in 0 files*, and `git grep -lw NAME` finds only the file that declares it (checked 2026-12-06). Re-check both before deleting.

**Files:** `src/interpret/inventory-jobs.ts`, `src/parse/ast-walk.ts`, `src/root-shape.ts`, `src/game/world.ts`.

**Definition of Done:** `npm run engine-diff -- --save --reuse` before; after, `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`.
