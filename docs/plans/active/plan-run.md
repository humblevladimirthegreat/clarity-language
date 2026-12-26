# plan-run: the driver, its permissions, the checked results and the record

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight done)
**Landable cut:** none (nothing built yet)

## Work map

The Done items, in the order of the story's `## Definition of Done`:

- D1: XState at an exact version, one module makes its configuration, every fixture machine loads. C1, open.
- D2: the evaluator's step is one exported function for the loop and the driver. C1 (the functions), C3 (the driver calls them), open.
- D3: every way each fixture plan without a wait can go, with the loop's calls. C3, open.
- D4: approval, silence, bans and permissions changed between two steps. C2 (the gate), C3 (tests), open.
- D5: a code for another text, an approval from a Claude Code session, an approval that counts for one run. C3 (the code, the record), C5 (the session), open.
- D6: *seen*, *not confirmed*, *contradicted*, the person's three answers. C2 (the lookup), C3, open.
- D7: the plan's own sentences or an earlier turn never make a result *seen*. C2, C3, open.
- D8: the end names each sentence left undone and counts the results not confirmed. C3, open.
- D9: the line before the call; a finished record gives the same end and calls nothing. C2 (the hook), C3, open.
- D10: `readRun` reads the log made from a record. C4, open.
- D11: `npm run plan -- run FILE --app wizard --approve CODE`; no Node API in the driver. C5, open.
- D12: `docs/meta/plan-executor.md` owns the driver, permission, results and the record. C5, open.
- D13: `npm test`. Every cluster, open.
- D14: `npm run verify -- --changed`. Every cluster, open.

The clusters:

- C1 (D1, D2): landable.
- C2 (D4, D6, D7, D9): landable.
- C3 (D2, D3, D4, D5, D6, D7, D8, D9): not landable (nothing outside tests runs the driver until C5, and `docs/meta/plan-executor.md` says that nothing runs a plan).
- C4 (D10): not landable (as C3).
- C5 (D5, D11, D12, D13, D14): landable.

Forecast: C1 about 55k, C2 about 80k, C3 about 80k, C4 and C5 about 40k together. That is two or three phases, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2): `package.json`, `package-lock.json`, `src/interpret/evaluate.ts`, `src/plan/machine.ts`, `src/plan/machine.test.ts`, `src/plan/xstate.ts`, `src/plan/xstate.test.ts`, `docs/meta/ageben-plan.md`
- C2 (D4, D6, D7, D9): `src/interpret/host.ts`, `src/interpret/run.ts`, `src/generic-ui/host.ts`, `src/generic-ui/foresee.ts`, `src/generic-ui/host.test.ts`, `docs/meta/generic-ui.md`
- C3 (D2, D3, D4, D5, D6, D7, D8, D9): `src/plan/driver.ts`, `src/plan/record.ts`, `src/plan/driver.test.ts`, `src/plan/test-walk.ts`
- C4 (D10): `src/plan/run-log.ts`, `src/plan/run-log.test.ts`
- C5 (D5, D11, D12, D13, D14): `scripts/plan.ts`, `scripts/plan.test.ts`, `src/plan/format-run.ts`, `docs/meta/plan-executor.md`, `docs/meta/ageben-plan.md`

## Open files

None.

## Facts

- XState's stable version is 5.33.5 (npm, 2026-12-26); 6 is in beta.
- The permission check leaves a command in the log out whole, so a logged plan grants nothing.
- The start baseline of phase 1 is saved.

## Decisions settled

- **Two ways out the machine lacks** (autonomous, following the evaluator). The evaluator refuses a sentence when a condition's lookup is refused, and when nothing is found for an item of a listed set. `planMachine` has no such move, so the driver would go on where the loop stops. Each state gets a `refused` way out.
- **A set's members are an event** (autonomous, code shape). XState enters a set and tests *a member left?* in one move, before anything could look the members up. So the configuration waits at the set for `members:<id>`.
- **The driver's state is its record taken in** (autonomous, code shape). The driver writes a line and then takes that line in with the function that reads a finished record, so the two can't disagree.
- **An unapproved plan's own lookups are gated too** (autonomous, stated by the epic's `plan-executor.md#permission`). Its conditions and questions run only on *allow*, else the person is asked.
- **A step the application can't take is refused at that step** (autonomous). Its reason is what the rehearsal gives, and its backup runs. The loop's handler would drop a part of the step in silence, since `accepts` was asked before.
- **No question is answered from a Claude Code session** (autonomous, stated by the epic: an agent can't approve). A *yes* typed there to *may I?* would be an approval by the agent, so the run ends at the question.
- **A question holds up the whole run** until it is answered (autonomous). Letting the steps beside it go on belongs to `plan-resume`, whose table says so.

## Decisions for the user

None.
