---
{
  "epic": "lean-tests.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
A lint, run by the build, that fails on a load-time read across an import cycle, so a test file that passes in its shard never fails when run alone. From the idea `load-order-cycle-check.md` (2026-12-14), the follow-up of `backlog-store-switch.md` P4 (2026-12-10), written up by the refill `follow-ups-refill-2026-12-14.md`.

**Related:** `scripts/lib/deps.ts` (`splitReport`, `stronglyConnected`, `projectSourceFiles`), `scripts/deps.ts`, `scripts/lib/test-shards.ts`, `docs/meta/code-layout.md#splitting-a-file`.

## Problem

The full `npm test` loads a shard's test files into one process (`--test-isolation=none`), so modules load in whatever order the shard's first imports give. An import cycle whose members read each other's `const` while loading then works in the suite and breaks a test file run alone. `scripts/lib/run-queue-settings.test.ts` failed alone that way (`STOP_WHENS` read before its module had run) while the full suite passed. That cycle is gone (`STOP_WHENS` now lives in `scripts/lib/runner-api.ts`, which does not import `run-queue-settings.ts`), but nothing stops the next one: the first sign is a phase owner's `npm test -- FILE` failing on code it did not touch.

## Design

The idea's recommendations, adopted:

- **Which check** (a, medium): a lint over the import graph, not a fresh-process load of each module. `npm run deps -- --split` already finds a *load-time read across a cycle* (a top-level initializer, static field or top-level call that reads another file's binding while loading), but only inside one file being split. The lint runs the same analysis over the whole import graph: each cycle of value imports (`stronglyConnected`), and each load-time read from one member of a cycle into another. It reuses `scripts/lib/deps.ts`, costs one TypeScript program the build already makes, and names the read to move, where a fresh-process load (one `tsx` start per module, about 190 under `scripts/lib/` alone) names only the module that threw.
- **Scope** (both, low): `scripts/` and `src/`, since the analysis is the same and `src/` has the larger graph. The count of today's load-time reads across a cycle is taken first and recorded in the handoff.
- **What is allowed.** Function-only cycles stay allowed, as `code-layout.md#splitting-a-file` allows them. The idea left open whether a read across a cycle that loads in a safe order today should fail or be listed with a reason; it fails, as it fails a split, since an allow list is a weaker check and the load order is the shard packer's, not the file's. Each read the first run finds is moved by `npm run move-decl`, so the lint starts green.

## Definition of Done

- The handoff records the count of load-time reads across a cycle in `scripts/` and in `src/` before the lint lands.
- A lint over the import graph of `scripts/` and `src/`, built on `scripts/lib/deps.ts`, fails on each load-time read from one member of a value-import cycle into another, naming the read and the cycle, and allows function-only cycles.
- The build runs the lint, and it passes: each read it found is moved with `npm run move-decl`, with no allow list.
- A test of the lint has one fixture cycle with a load-time read (fails) and one function-only cycle (passes).
- `npm run verify -- --changed` passes.
