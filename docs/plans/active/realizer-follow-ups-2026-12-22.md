# Realizer follow-ups, 2026-12-22 (handoff)

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (Part 1, `gloss-inverse.test.ts`): C2, open.
- D2 (Part 1, `series-trade.test.ts`): C2, open.
- D3 (Part 1, `engine-diff -- --diff`, no change): C2, open.
- D4 (Part 2, `claim.test.ts`): C1, open.
- D5 (Part 2, `realize -- view` keeps the source order): C1, open.
- D6 (Part 2, `engine-diff -- --diff`): C1, open.
- D7 (Part 3, `stamp.test.ts`): C1, open.
- D8 (Part 4, `tables.test.ts`): C1, open.
- D9 (Part 5, `engine.test.ts`): C1, open.
- D10 (`verify -- --changed`): C1 and C2, open.

- C1 (D4, D5, D6, D7, D8, D9): landable. The four small parts, about 20k by `outline --cluster`.
- C2 (D1, D2, D3): landable. The series index filled on lookup, about 25k by `outline --cluster`.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D4, D5, D6, D7, D8, D9, D10): `src/realize/claim.ts:369`, `src/realize/claim.test.ts`, `src/grammar/stamp.ts:279-300`, `src/grammar/stamp.test.ts`, `src/forms/tables.test.ts`, `src/game/verbs.ts:264` and `:327`.
2. C2 (D1, D2, D3, D10): `src/parse/gloss-inverse.ts:445-560`, `src/parse/gloss-inverse.test.ts`, `src/realize/body-stand-in.ts:20-35`, `src/realize/acts.ts:29-44`, `src/realize/terms-stand-in.ts:16-30`.

## Open files

None.

## Facts

- `src/game/voice.ts` adds root forms to its copy of the series index (`indexRootForms`), so an index filled on lookup must still take additions, each caller's its own.
- `src/realize/terms-literal.ts` passes the series index to `glossToAgeben`, which only looks keys up.

## Decisions settled

- Open until C2's measure: skip the three hooks with no hooked-join label (the story's Part 1 choice). Class: Autonomous (code shape). The story recommends keeping them up front unless they are most of what is left.
