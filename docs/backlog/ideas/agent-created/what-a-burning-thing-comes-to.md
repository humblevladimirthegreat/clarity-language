# The wizard's rules say what a burning thing comes to

**Status:** IDEA, 2026-12-28. Sent on by `engine-follow-ups-2026-12-28`, phase 1.

**Related:** [plan planner](../../../meta/plan-planner.md), [wizard sandbox](../../../meta/wizard-game.md), [interpreter](../../../meta/interpreter.md); code `src/game/engine.ts` (`tick`), `src/plan/look-ahead.ts` (`played`), `src/plan/relevance.ts`, `src/game/planner-run.test.ts` (`BURNS_OUT`).

## Problem

The game burns a thing to ash by the act after the one that lit it, and no line of its descriptions says so. A plan that lights a thing and then acts counts on it still burning: `zulol vavulul.` with the wood not existing is given as *burn it, then unmake it*.

What phase 1 found:

- A rule line can say it in taught Ageben: `zwol vuzuvem vul thewom thohem blarl zwal var thohem blarl dwor vavulul.` (*if A does anything, that makes O not exist, if O burns*) parses. `readActions` refuses it, since `interpreter.md` says that a rule's cause is a state.
- A line on each verb would read today, but the same page says to state once what covers several verbs, and every tool would then count for each goal that a thing not exist.
- A game that leaves the thing burning would have fire destroy nothing.

## Sketch

Let a `rule` line have *A does anything* as its cause, judged on the state before the act and played by `played` (recommended, medium). A second line covers a thing the story needs, which the fire only singes. The test's walk must then let time pass too.

## Open questions

1. May a rule's cause be an act, or only *any act at all*?
