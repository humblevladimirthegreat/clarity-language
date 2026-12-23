---
{
  "epic": "wizard-engine.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The conversation part of `wizard-engine.md#conversation`: three defects found by playing off the script, and the test that keeps the kinds of failure apart. The lines below are morph gloss, each played in order through `turn` of a fresh `createEngine`, as `src/game/engine.test.ts` does.

## Definition of Done

- A character's *which one?* no longer throws. Reproduction: `z-speaker | d-bell | v-construct`, then `y-{guard}`, then `y-command | v-carry | d-←bell` → `turn` rejects with `ConstructionError` `shortReplyNoSentence`, thrown from `speakReply`.
- A short reply reaches the session. Reproduction: `y-{guard}`, then the short reply `deboral gerulol.` → outcome `parse` from `attempt`, whatever was said before.
- The answer to *which one?* resumes the command with the thing meant, through the loop's own question and `pending`, and the game has no second way to ask it (`whichDrafts` and its caller are gone, or are only the loop's question in the game's voice).
- A statement of the player's own act that names several things (`z-speaker | d-←bell | v-carry` with two bells) asks the same question and takes the same answer.
- The game's host gives a `verdict` by the rule of `wizard-engine.md#conversation`. Reproduction: `y-{guard}`, then `zodozel vowurol.`, answered *No*, then `yel zodozer vowurol.`, answered *Yes*.
- A test plays fifteen lines off the walkthroughs for each of `parse`, `beyond` and `refused`, among them commands under a condition and under a binder, and checks the outcome and that the world is unchanged but for its turn count and what time alone does.
- Every walkthrough still reaches its goal.
- `docs/meta/wizard-game.md` says how a line is read in its conversation and what a character's answer rests on.
- `npm run verify -- --changed` passes.
