---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "decision",
  "audit": "review"
}
---
Has the gate learn what kind of thing a query found, and has the wizard's rules say that a burning thing turns to ash.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `unknown-kinds-pass-the-gate.md`, *A thing whose kind nobody knows passes a rule about a kind*:

  > **Problem.**
  >
  > The wizard's world gives the values of a query no kind. So a person's *don't* about a kind of thing is not kept for a set that a query found with no noun, and nothing says so:
  >
  > - With a ban on going to a room (`zezuyon vavobol oel blurahal hwuvul.`), *go to everything Alazun holds* (`yol vavobol oel blual gwedohurol blalazun.`) goes to a study, when the lookup answers with one.
  > - With a ban on carrying bells, `yol dual gwedohurol blalazun velobal.` carries one.
  > - The other way round, *every bell that Alazun holds* also takes his magnifier, since a value counts as of a kind when `isOfKind` only doesn't say no.
  >
  > A bare kind, *every room*, a list of rooms and *every room that Alazun holds* are all held back (`src/plan/driver-world.test.ts`).

  > **Sketch.**
  >
  > - (a) The adapter also gives the noun of each value, and `kindOf` uses it. The ban then holds, and so do noun filters and yes/no answers.
  > - (b) The driver asks *may I?* for a member of unknown kind, as `plan-executor.md#permission` does for an answer of unknown kind. This covers plans only.
  > - Recommended: (a), with (b) for an application that gives no noun (medium).
- `what-a-burning-thing-comes-to.md`, *The wizard's rules say what a burning thing comes to*:

  > **Problem.**
  >
  > The game burns a thing to ash by the act after the one that lit it, and no line of its descriptions says so. A plan that lights a thing and then acts counts on it still burning: `zulol vavulul.` with the wood not existing is given as *burn it, then unmake it*.
  >
  > What phase 1 found:
  >
  > - A rule line can say it in taught Ageben: `zwol vuzuvem vul thewom thohem blarl zwal var thohem blarl dwor vavulul.` (*if A does anything, that makes O not exist, if O burns*) parses. `readActions` refuses it, since `interpreter.md` says that a rule's cause is a state.
  > - A line on each verb would read today, but the same page says to state once what covers several verbs, and every tool would then count for each goal that a thing not exist.
  > - A game that leaves the thing burning would have fire destroy nothing.

  > **Sketch.**
  >
  > Let a `rule` line have *A does anything* as its cause, judged on the state before the act and played by `played` (recommended, medium). A second line covers a thing the story needs, which the fire only singes. The test's walk must then let time pass too.

**The change.** Under the recommendations `itemsFor`, `kindOf` and `isOfKind` go by the noun that the adapter gives, and the driver asks where there is none. Two rule lines say what fire does, one for a thing it burns up and one for a thing the story needs, which it only singes; the trial copy plays them. (c) of decision 4 leaves the planner as it is.

**Files:** `src/generic-ui/host.ts`, `src/generic-ui/adapter.ts`, `src/game/application.ts`, `src/interpret/actions.ts`, `src/interpret/fixtures/actions-wizard.txt`, `src/plan/look-ahead.ts`, `src/plan/relevance.ts`, `src/plan/driver-world.test.ts`, `src/game/planner-run.test.ts`, `docs/meta/generic-ui.md`, `docs/meta/plan-executor.md`, `docs/meta/interpreter.md`, `docs/meta/wizard-game.md`, and the wizard's pack, which `npm run wizard-pack -- --write` writes

## Open decisions

1. **What the gate does with a thing whose kind nobody knows.** You say *don't carry bells*, then *carry what Alazun holds*, and a bell is carried, with no word about it.
   - (a) The application gives the noun of each thing it finds, so the ban holds, and noun filters and yes/no answers use it too.
   - (b) A plan's driver asks *may I?* before it acts on a thing of unknown kind. A command you give yourself still passes the ban over.
   - (c) Both: (a), and (b) for an application that gives no noun.

   **Class:** review later, New learning.
   **Recommendation (medium):** (c). A ban you gave then holds without a question wherever the kind is known, and you are asked where it isn't. `plan-executor.md#permission` asks already for an answer of unknown kind.
2. **Where the noun comes from.**
   - (a) The adapter's answer holds it beside each value, so the format of an answer changes.
   - (b) The host asks the application with a query of its own, *what kind of thing is this?*

   **Class:** autonomous, Code shape.
   **Recommendation (high):** (a). By `generic-ui.md#the-gate` a query that nobody asked for runs only on *allow*, so (b) would refuse the command, or ask you about a look-up.
3. **Whether a thing of unknown kind belongs to *every bell that Alazun holds*.** Today his magnifier is taken too.
   - (a) No: it is left out, and the effect names it as left out.
   - (b) Yes, as today.
   - (c) The turn stops and asks about it.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). Taking a thing you did not name is worse than leaving one and saying so. With decision 1 (a) or (c) it is rare.
4. **What a `rule` line may have as its cause.** The game burns a thing to ash at the next act, whichever it is, and no line says so. So a plan lights the wood and then counts on it. `interpreter.md#action-descriptions` lets only a state be a cause.
   - (a) *A does anything* may be a cause too, judged on the state before the act. Nothing else new may.
   - (b) Any one act may be a cause.
   - (c) States alone, as now. Each verb's description says what it does to a burning thing, or a comment says that the descriptions leave it out.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). The same page states once what covers several verbs, and (b) lets a rule stand in for a verb's own description. Under (c) a plan goes on failing at *burn it, then unmake it*.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- Decisions 1 to 4 of this story's **Open decisions** are built as their User decisions say.
- Tests in `src/plan/driver-world.test.ts` hold the three sentences of the first idea's Problem, each with a ban on the kind and without one.
- A test plans with a thing that burns, and the plan does not count on it after the next act, unless the answer to decision 4 is (c).
- `generic-ui.md`, `plan-executor.md` and `interpreter.md` say what the decisions settle.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only what a decision names.
- `npm run round-trip -- --check` and `npm test` pass.
- `npm run verify -- --changed` passes.
