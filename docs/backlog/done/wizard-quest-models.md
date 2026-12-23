---
{
  "epic": "wizard-engine.md",
  "after": [
    "wizard-descriptions"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Quest models read from the verb records, `wizard-engine.md#quest-models`.

## Definition of Done

- Each quest's `model` (`src/game/quests.ts`) states only its start, its goal, the things it is about, and the actions no verb describes; the rest is built from the records of `readActions`.
- The reachability check runs on the built model in the content lint and in `npm test`, and finds the goal of every quest reachable from the start and from every reachable state.
- A test shows that the check finds a dead end: a quest whose needed thing can be burned, with its `critical` tag off, fails, and passes with it on.
- A test shows that a changed description changes the model: a need added to a record makes a quest that cannot meet it unreachable.
- Each walkthrough's steps are a path in its quest's built model.
- `docs/meta/wizard-game.md` says what a quest's model states and what is read from the records.
- `npm run verify -- --changed` passes.
