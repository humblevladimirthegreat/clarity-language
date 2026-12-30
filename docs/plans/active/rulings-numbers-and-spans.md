# Handoff: rulings-numbers-and-spans

**Status:** IN PROGRESS, 2026-12-29, phase 1 (preflight done)
**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

All quoted ideas hold (checked 2026-12-29 with `parse.mjs` and `reading.mjs probe`: each sentence of the probe table answers as its *Today* column says). None is dropped.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every idea built or dropped | C1, C2, C3, C4, C5 | open |
| D2 | each sentence of the probe table is a test | C1, C2, C3, C4, C5 | open |
| D3 | no claim pending; `claims`, `claims -- --solver` | C1, C4, C5 | open |
| D4 | own commit and ledger line of decisions 3 and 4 | C2, C3 | open |
| D5 | `engine-diff -- --diff` | C5 | open |
| D6 | `sweep -- --diff` | C5 | open |
| D7 | `round-trip -- --check` | C5 | open |
| D8 | `npm run build` | C5 | open |
| D9 | `npm test` | C5 | open |
| D10 | `verify -- --changed` | C5 | open |

- C1 (D1, D2, D3): landable. The number lines of decision 1: a percent on a digitless exponent, `xromowul`, a digitless exponent on `#-` after any digits, and the page's groups before `x`.
- C2 (D1, D2, D4): landable. Decision 4: no zero in front of an exponent, on a free number and before `x`, with its error, page and `unassigned-reserved.md` line.
- C3 (D1, D2, D4): landable. Decision 3: a number may start at its point.
- C4 (D1, D2, D3): landable. A mark right after an inner bracket, and decision 2 on `span-nesting.md`.
- C5 (D1, D2, D3, D5, D6, D7, D8, D9, D10): landable. A loan word and a foreign name in the solver, then the landing.

Forecast: C1 about 25k, C2 about 20k, C3 about 10k, C4 about 25k, C5 about 25k and the landing's checks; one or two phases, as sized.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. **C1** (D1, D2, D3): `src/grammar/numbers/measures.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numeric-prefixes.ts`, `src/parse/enforce-word.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/numeric-rows.test.ts`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/advanced/special-values.md`, `docs/grammar/advanced/stacked-markers.md`, `docs/meta/unassigned-reserved.md`
2. **C2** (D1, D2, D4): `src/grammar/numbers/core.ts`, `src/grammar/numeric-prefixes.ts`, `src/parse/enforce-word.ts`, `src/parse/invalid-forms.test.ts`, `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/advanced/numeric-derivation.md`, `docs/meta/unassigned-reserved.md`, `docs/backlog/agent-decisions.tsv`
3. **C3** (D1, D2, D4): `src/grammar/numbers/core.ts`, `docs/grammar/intermediate/digitless-exponents.md`, `docs/backlog/agent-decisions.tsv`
4. **C4** (D1, D2, D3): `src/forms/span-scan.ts`, `src/grammar/spans/core.ts`, `src/grammar/spans/islands.ts`, `src/parse/enforce.ts`, `src/parse/invalid-forms.test.ts`, `docs/grammar/advanced/span-nesting.md`
5. **C5** (D1, D2, D3, D5, D6, D7, D8, D9, D10): `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/grammar/spans/core.ts`, `docs/grammar/beginner/spans.md`

## Open files

none

## Facts

- The parser reads a bare digitless exponent on `#-` through the slots of `number.reserved.fromEndSpecial`, and before `x` through `numeric.reserved.rankFromEndSpecial`; both throw `specialValueMarker`.
- The user's idea `numeric-prefix-bodies.md` asks point 3 (`#-3e`) as this story settles it; its other points stay open.

## Decisions settled

The story's four, by its picks (decisions 3 and 4 review later, the others autonomous).
