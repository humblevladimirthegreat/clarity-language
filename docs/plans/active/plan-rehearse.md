# plan-rehearse: what a plan would do, before anything runs

**Status:** IN PROGRESS, 2026-12-26, phase 1.  
**Landable cut:** none (nothing is built yet)

## Work map

- D1: `npm run plan -- check FILE --app wizard`, its print and its refusals. C2 (the lines), C3 (the command). Open.
- D2: nothing that acts is called, over every fixture plan. C2, C3. Open.
- D3: a thing not known until an earlier step has run. C1 (the host says nothing fits), C2 (which step). Open.
- D4: a ban names its rule; whether a result can be checked. C1. Open.
- D5: several applications, and a tool that can't take the value, with the generic UI's reasons. C1. Open.
- D6: the approval code. C2. Open.
- D7: `docs/meta/plan-executor.md`, its row in `AGENTS.md`, the pointer in `docs/meta/ageben-plan.md`. C3. Open.
- D8: `npm test`. C3. Open.
- D9: `npm run verify -- --changed`. C3. Open.

Clusters:

- C1 (D3, D4, D5): landable. One step seen ahead by the generic UI host: `src/generic-ui/host.ts`, `src/generic-ui/narrow.ts`, `src/generic-ui/foresee.ts`, `src/generic-ui/foresee.test.ts`, `src/interpret/evaluate.ts`.
- C2 (D1, D2, D3, D6): landable. The rehearsal over a plan: `src/plan/rehearse.ts`, `src/plan/rehearse.test.ts`, `src/plan/format-rehearsal.ts`, `src/plan/approval.ts`, `src/plan/approval.test.ts`, `src/plan/read-gloss.ts`, `src/plan/tree.ts`.
- C3 (D1, D2, D7, D8, D9): landable. The command and the page: `scripts/plan.ts`, `scripts/plan.test.ts`, `package.json`, `docs/meta/plan-executor.md`, `docs/meta/ageben-plan.md`, `docs/meta/generic-ui.md`, `AGENTS.md`.

Forecast: one to two phases, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D3, D4, D5)
2. C2 (D1, D2, D3, D6)
3. C3 (D1, D2, D7, D8, D9)

## Open files

None.

## Facts

- `evaluate.ts`'s `plan` can't walk a set that reaches a later step, so the rehearsal walks `PlanTree` (`src/plan/tree.ts`) with the evaluator's own functions for referring a step's roles and a set's members. A tag that recalls a set leads back to the list's term.
- Commas are no part of Ageben outside a payload, so a plan's text is its words, braces, periods and payloads.

## Decisions settled

- **The host foresees one step** (technical): `createUiHost` returns a host with one more method that says what a step would call and why not, from the same functions its handler uses. The rehearsal in `src/plan/` holds nothing about any application.
- **The code is 16 hex digits** (technical) of the digest of the spelled text, less spacing and case outside payloads. The epic's six could be matched by trying out other texts.
- **Not `hashOf`** (technical): it gives one hash to two texts that say the same, and an approval is for one exact text.
- **A wait's clock time is left out** (scope): `plan-resume`'s Definition of Done has the module and says that `check` shows it.
- **A question is listed, not answered ahead** (scope): this story's Definition of Done asks for the list, and `plan-resume` has `--answer`.
