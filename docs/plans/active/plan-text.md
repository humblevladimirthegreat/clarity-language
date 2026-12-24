# Handoff: plan-text

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight)
**Landable cut:** none (no cluster is committed yet)

## Work map

The Done items, in the story's order:

- D1: the reader in `src/plan/`, over readings: C1, open.
- D2: a test for each row of the table in `ageben-plan.md#plans`: C1, open.
- D3: the refusals (statement, standing order, yes / no question, `until` on an act, a wait for an event with no deadline): C1, open.
- D4: a recalled tag that names nothing earlier, and an answer used before its question: C1, open.
- D5: the trial's plans as a fixture, each read with no refusal: C1, open.
- D6: the store's `plan` type and the pack's check: C2, open.
- D7: a stored plan is never in force: C2, open.
- D8: `docs/meta/ageben-plan.md` and the `AGENTS.md` row (C1), the type in `docs/meta/knowledge-store.md` (C2), open.
- D9: `npm run engine-diff -- --diff` shows no reading changed: C2, open.
- D10: `npm run verify -- --changed` passes: C1 and C2, open.

The clusters:

- C1 (D1, D2, D3, D4, D5, D8, D10): landable. The reader, its fixture and tests, and the page that owns its rules.
- C2 (D6, D7, D8, D9, D10): landable. The store's type, the pack's check, the in-force rule.

Forecast: about 32k of files for both clusters, one phase, two at most. The story's size of 2 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D8, D10): `src/plan/` (new), `src/interpret/evaluate.ts` (export the walk's tree), `src/browser-entries.test.ts`, `docs/meta/ageben-plan.md` (new), `AGENTS.md`.
2. C2 (D6, D7, D8, D9, D10): `src/knowledge/entry-type.ts`, `src/knowledge/pack.ts`, `src/knowledge/pack.test.ts`, `src/knowledge/store.ts`, `src/knowledge/rule-map.ts`, `src/interpret/log.ts`, `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`, `src/search/search.ts`, `docs/meta/knowledge-store.md`, `docs/meta/interpreter.md`.

## Open files

None.

## Facts

- The parser refuses a recalled tag with no assignment (`tagUnbound`), so read alone such a plan has no readings; `spellGloss` then says only that the gloss does not round-trip.
- `allReadings` does not visit the clause a frame hosts, so a condition's recalls need a walk of their own.
- `commandBeyond` with a host that takes every verb accepts each trial plan but for waits and a set that reaches on into a later step.
- A recalled blank's antecedent is a term of its own, so terms are compared by their word, not by identity.

## Decisions settled

All autonomous (*following the grammar*, *code shape*):

1. A step may hold whatever the loop runs (*only if*, an exclusive choice, a list of things in one role), not the table's rows alone, since the machine takes its meaning from the evaluator. What the loop calls beyond is refused, but for waits and a set that reaches a later step.
2. A sentence that is a *don't* is refused: the table's one way to say it is *and then not*, and any other sentence is refused.
3. A wait's noun is a time when it is an offset, a date or another number, or a time of day. Any other noun is an event and needs a deadline (*until the storm*): *cannot tell* is never a pass.
4. A question whose blank has no tag is refused, since no step could use its answer.
5. A plan the parser refuses for an unnamed tag is read again after a sentence that gives all four tags, so the reader names the sentence and the rule.
