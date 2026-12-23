---
{
  "epic": "wizard-engine.md",
  "after": [
    "wizard-talk"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The log part, `wizard-engine.md#log`: what happened, and who knows it, moves from the game's own lists into the interpreter's log and its knowledge views.

## Definition of Done

- Each world event is logged as a turn whose text is its report line, with its witnesses supplied by the host, and it parses and reads as any other turn does.
- `World.events`, `World.mentioned` and the `told:` and `told-place:` strings of `World.facts` are gone, and each of their readers asks the log or a view.
- What a character knows is their view (`src/interpret/view.ts`) plus the `knows` list of the scene; `learn` is gone.
- A test shows two characters who differ: one saw an event and answers about it, the other was not in the scene and can't say.
- A question about a past act is answered from the log on every role it names, and still when the thing is gone. Reproduction, as morph gloss through `turn` of a fresh `createEngine`: `z-speaker | d-box | v-open`, `y-{guard}`, `y-command | d-cookie | v-eat`; then `y-question | z-{guard} | d-←cookie | v-eat` → *No*, and `y-question | z-wh | d-←bell | v-eat` → *I ate the bell*.
- The goal of `ask-color` is read from the log: hearing the answer meets it, and the player saying it does not.
- The game sets the session's `window`, chosen from a measurement of turn time over a long session; the handoff holds the times before and after, and a comment at the constant says what it was chosen by.
- A test with a session longer than the window shows that a character still knows what they saw before it, and that a quest still completes.
- The exported turn log and reset still work in the sandbox page.
- Every walkthrough still reaches its goal, and `docs/meta/wizard-game.md` owns how events, witnesses and knowledge are kept.
- `npm run verify -- --changed` passes.
