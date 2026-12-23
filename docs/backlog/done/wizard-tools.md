---
{
  "epic": "wizard-engine.md",
  "after": [
    "wizard-descriptions"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The world as an application, `wizard-engine.md#application`, without the query for where a thing is, which is `wizard-place-query`.

## Definition of Done

- A browser-safe module in `src/game/` gives the generic UI an `Application` over a world: its manifest from the verb descriptions, its binding file, and an in-process adapter that runs the handlers.
- Every verb with a description is a tool, and `loadManifest` loads them all with no problem.
- `wizardServer` in `src/generic-ui/stub-apps.ts` wraps that module and runs no handler itself; `src/generic-ui/mcp-apps.test.ts` passes with no expectation loosened.
- If `store-packs` has landed, its wizard pack uses this module's binding, and one in-process binding is left.
- At least one query answers from world state through the generic UI: what someone in view holds.
- A query tells only what the player sees or knows of: a test asks about a hidden thing and gets the same answer as for a thing that is not there.
- A test plays `deliver-book` from start to goal by tool calls alone, with no typed line of the game's own.
- `docs/meta/wizard-game.md` owns the application, and `docs/meta/generic-ui.md` describes the stub as a wrapper over it.
- `npm run verify -- --changed` passes.
