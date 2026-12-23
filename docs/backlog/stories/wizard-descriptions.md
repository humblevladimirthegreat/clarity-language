---
{
  "epic": "wizard-engine.md",
  "after": [
    "wizard-log"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The verb descriptions, `wizard-engine.md#descriptions`: the eleven verbs without one get theirs, and every handler is tested against its own.

## Definition of Done

- Every verb of `HANDLERS` (`src/game/verbs.ts`) has an action description in the pilot's format, in forms the grammar pages already teach, and `readActions` reads each with no gap.
- A test fails when a handler has no description, or a description no handler.
- The test of `wizard-engine.md#descriptions` holds each handler to its record: it succeeds and its *gives* hold when every need holds, and it refuses when any one need fails.
- Each need or result the host cannot check is named in that test with its reason, and none is skipped in silence.
- Each disagreement found between a handler and its description is settled by the rule of `wizard-engine.md#descriptions`, and its commit names it.
- Every reader of the ten descriptions still passes, with its expectations widened and none loosened (`src/interpret/actions.test.ts`, `view.test.ts`, `view-audit.test.ts`, `src/generic-ui/mcp-apps.test.ts`). If the file moves, every path to it moves with it, the ones in open stories included.
- `docs/meta/wizard-game.md` says that a new verb handler needs its description, and what the test checks.
- `npm run verify -- --changed` passes.
