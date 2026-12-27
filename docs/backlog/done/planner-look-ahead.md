---
{
  "epic": "plan-planner.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Builds `plan-planner.md#look-ahead`: a trial copy of the facts that a step can be played on, and descriptions that say all that an act needs, and what it ends as well as what it brings about.

This is also the epic's trial. It settles whether today's solver, asked about one copy after another, is enough to plan with. Its effort is `xhigh` because a fact that wrongly stays in the copy makes false plans that no other check would catch.

Phase 1 plays a few steps by hand before it builds: carry, go, give and open in the wizard's world, each beside the real world after the same act.

## Definition of Done

- A function takes the facts and a step, and says of each of the step's needs whether it holds, doesn't hold or can't be told. A solver answer of `refused` or `beyond` is *can't be told*. A second function gives a new copy with the step's results in it, and the facts they end taken out. Neither changes what it was given, and no tool that acts is called.
- The first copy holds what the applications answer now, by the queries the gate allows, and what the log says. The application's own state wins where they differ, and a query that isn't allowed leaves its fact untold.
- The descriptions of the wizard's verbs say what each act ends, in lines the grammar already has: who gives a thing no longer holds it, and who goes somewhere is no longer where they were. Where one rule covers several verbs, such as *a thing is in one place at a time*, it is stated once. The story says in the epic which way it took, and why.
- The descriptions also say every need. The game refuses to act on what isn't in sight, and today no description says that. The test's worlds get things and people in another room, so a need left out this way fails it.
- `src/game/descriptions.test.ts` also fails when an act changes something its description doesn't say, for each kind of fact that the game's host can answer. A change the grammar can't say yet is named in the test with its reason, as the test names its other gaps.
- For every verb of the wizard's world, the copy after the step and the real world after the act give the same answers, over the small worlds the descriptions are tested in. The same holds after sequences of up to four acts, over at least 20 sequences, with one thing given on twice among them.
- The epic holds the measurements: the time for a step and the size of the solver's program, for the first step and the sixth, on the whole pack and on a goal's [slice](../../meta/knowledge-store.md#slice).
- If the copy can't be kept right, or a six-step plan is too slow to look for, the story parks with the failing cases. The options are then rules over numbered steps in the solver, or a smaller planner.
- `docs/meta/plan-planner.md` says how looking ahead works and has its row in `AGENTS.md`. `docs/meta/interpreter.md#action-descriptions` and `docs/meta/wizard-game.md#descriptions` say that a description states what its act ends.
- `npm test`
- `npm run verify -- --changed`
