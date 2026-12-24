# Solver and interpreter follow-ups: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

All 15 quoted items were probed on this branch's start and hold. Item numbers count the story's bullets, Part 1 first (1 to 8), then Part 2 (9 to 15).

- D1 (Part 1, every item fixed or dropped): C1 to C5; open.
- D2 (Part 1, each fixed item's sentences are a test): C1 to C5; open.
- D3 (Part 2, every item fixed or dropped): C6 to C11; open.
- D4 (Part 2, each fixed item's sentences are a test, or the page says why): C6 to C11; open.
- D5 (`npm run engine-diff -- --diff` changes only what a fixed item names): after the last cluster; open.
- D6 (`npm run round-trip -- --check` and `npm test` pass): after the last cluster; open.
- D7 (`npm run verify -- --changed`): each cluster; open.

Clusters:

- C1 (D1, D2; items 1 and 2): landable. The detail on a set's kind (an owner, an adjective, a place) is a premise of the set.
- C2 (D1, D2; item 3): landable. An ability in a clause that is not a reading of its own.
- C3 (D1, D2; item 4): landable. The sentence after a hinge's `blarl.` is its condition, by the same speaker only.
- C4 (D1, D2; items 5, 7 and 8): landable. A role pointer in an *or* list, a `u` join on a locative relation's landmarks, a joined subject with a kin number.
- C5 (D1, D2; item 6): landable. An *if* hinge over several bound tags.
- C6 (D3, D4; item 9): landable. A norm with two act words is withdrawn.
- C7 (D3, D4; item 10): landable. A blank's own adjective is compared.
- C8 (D3, D4; item 11): landable. The label of a lone stance join.
- C9 (D3, D4; item 12): landable. *I* and *you* in an answer taken from the log.
- C10 (D3, D4; item 13): landable. `xan` and `xun` as `xevewom`.
- C11 (D3, D4; items 14 and 15): landable. A clause of an *or* join in standing, and who said a quote's words.

Forecast: two phases, as the story's size says: Part 1 is about 60k of source and tests to read, Part 2 about 40k.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D7): `src/interpret/translate-body.ts`, `src/interpret/steps.ts`, `src/interpret/translate-universals.test.ts`, `src/grammar/joins/`, `docs/meta/solver.md`
- C2 (D1, D2, D7): `src/interpret/translate-ability.ts`, `src/interpret/translate.ts`, `src/interpret/translate-ability.test.ts`
- C3 (D1, D2, D7): `src/interpret/translate-next-sentence.ts`, `src/interpret/read-context.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-clauses.test.ts`
- C4 (D1, D2, D7): `src/interpret/translate-conditions.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-members.ts`, `src/interpret/translate-numeric.ts`, `src/grammar/hooks/core.ts`, `src/interpret/translate-members.test.ts`
- C5 (D1, D2, D7): `src/interpret/translate-conditions.ts`, `src/interpret/translate-body.ts`, `data/packs/core/`, `src/interpret/translate-universals.test.ts`
- C6 (D3, D4, D7): `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`, `docs/meta/interpreter.md`
- C7 (D3, D4, D7): `src/interpret/match.ts`, `src/knowledge/index-roots.ts`, `src/interpret/match.test.ts`, `docs/meta/interpreter.md`
- C8 (D3, D4, D7): `src/interpret/labels.ts`, `src/interpret/labels.test.ts`
- C9 (D3, D4, D7): `src/interpret/run.ts`, `src/interpret/reply.ts`, `src/interpret/run.test.ts`, `src/interpret/reply.test.ts`
- C10 (D3, D4, D7): `src/interpret/normalize.ts`, `src/interpret/normalize.test.ts`, `src/interpret/equal.test.ts`, `docs/meta/interpreter.md`
- C11 (D3, D4, D5, D6, D7): `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/search/`, `docs/meta/interpreter.md`

## Open files

None.

## Facts

- The probe of Part 1's items is one batch: `node scripts/reading.mjs probe FILE`, the sentences as the story quotes them.
- Item 5's `zwuzur` needs an earlier clause with that role unsaid (`vowurol.` alone), so the story's own opener is refused by the parser.

## Decisions settled

None yet. The story leaves none open; each item's reading is settled from the page that owns it when its cluster starts.
