# A check for import cycles that break a module loaded first

**Status:** IDEA, 2026-12-14. From the follow-up of `backlog-store-switch.md` P4 (2026-12-10), written up by the refill `follow-ups-refill-2026-12-14.md`.
**Related:** `scripts/lib/deps.ts` (`splitReport`, `stronglyConnected`, `projectSourceFiles`), `scripts/deps.ts`, `scripts/lib/test-shards.ts`, [splitting a file](../../../meta/code-layout.md#splitting-a-file)

## Problem

The full `npm test` loads a shard's test files into one process (`--test-isolation=none`), so modules load in whatever order the shard's first imports give. An import cycle whose members read each other's `const` while loading then works in the suite and breaks a test file run alone. `scripts/lib/run-queue-settings.test.ts` failed alone that way (`STOP_WHENS` read before its module had run) while the full suite passed. That cycle is gone (`STOP_WHENS` now lives in `scripts/lib/runner-api.ts`, which does not import `run-queue-settings.ts`), but nothing stops the next one: the first sign is a phase owner's `npm test -- FILE` failing on code it did not touch.

## Sketch

Two shapes, either run by the build:

- **A load-order lint.** `npm run deps -- --split` already finds a *load-time read across a cycle* (a top-level initializer, static field or top-level call that reads another file's binding while loading), but only inside one file being split. Run the same analysis over the whole import graph of `scripts/` (and `src/`): each cycle of value imports (`stronglyConnected`), and each load-time read from one member of a cycle into another. Such a read fails the lint, as it fails a split.
- **A fresh-process load.** Import each module under `scripts/lib/` first, alone, in its own process, and fail on any that throws. It finds exactly the failure seen, whatever its cause, but costs one `tsx` start per module (about 190 today), too heavy for every build.

## Open questions

1. **Which check.** (a) the lint over the import graph; (b) the fresh-process load; (c) both, (b) only in `npm run release`. **Recommendation:** (a), medium: it reuses `scripts/lib/deps.ts`, costs one TypeScript program the build already makes, and names the read to move, where (b) names only the module that threw.
2. **Scope.** `scripts/` alone, where the failure was seen, or `src/` too, whose tests run the same way. **Recommendation:** both, low: the analysis is the same and `src/` has the larger graph. No count of today's load-time reads across a cycle has been made; take it first.
3. **What is allowed.** Function-only cycles are allowed by [splitting a file](../../../meta/code-layout.md#splitting-a-file). Whether a read across a cycle that today loads in a safe order everywhere should fail too, or be listed with a reason.
