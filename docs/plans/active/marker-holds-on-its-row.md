# What holds a marker, on its row

**Status:** IN PROGRESS, 2026-12-30, phase 1

**Landable cut:** none (C1 is not built yet)

## Work map

- D1 (every idea built or dropped): C1, open. The one idea holds: `narrowed` (`src/interpret/solve-questions.ts`) names `except`, `may`, `within` and `each` in two patterns.
- D2 (`narrowed` names no wrapper): C1, open
- D3 (a test shows that a row saying nothing fails the build): C1, open
- D4 (`engine-diff -- --diff` shows no change): C1, open
- D5 (`sweep -- --diff` loses no right answer): C1, open
- D6 (`round-trip -- --check`): C1, open
- D7 (`npm test`): C1, open
- D8 (`verify -- --changed`): C1, open

- C1 (D1, D2, D3, D4, D5, D6, D7, D8): landable.

The wrapped markers the rows write, all of them: row 15 `always(except(T, O))`, `never(except(T, O))`, `always(may(T))`; row 38 `always(within(T, O))`, `never(within(T, O))`; row 103 `always(M)`, `never(M)` with M `each(T, D)` or `except(each(T, D), O)`; row 86 `always(sake(T, Who, S, back, E))`. No wrapper written since the idea is missing from `narrowed`: `never(except(..))` and the sake marker are held by nothing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6, D7, D8): the field and its check, the reader, the rows, the page. Files: `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/check-markers.ts` (new), `src/grammar/check.test.ts`, `src/grammar/render.ts`, `src/grammar/restrictors/core.ts`, `src/grammar/sakes/stances.ts`, `src/interpret/marker-holders.ts` (new), `src/interpret/marker-holders.test.ts` (new), `src/interpret/solve-questions.ts`, `src/interpret/translate-period.ts`, `docs/meta/solver.md`, and the generated row blocks of `docs/grammar/beginner/restrictors.md`, `docs/grammar/advanced/hooked-joins.md` and the sake pages.

## Open files

None.

## Facts

- Forecast: one cluster of about 26k by `outline --cluster`, and the close a story that changes grammar rows adds: 2 phases, the story's size, so no resize.

## Decisions settled

- **The field.** Autonomous, Following the design. `heldBy` on a rule: a marker template (`"always(T)"`), or `{ nothing: "<why>" }`, as `noTruth` and `noQuote` give a reason.
- **Row 103's `always(M)`.** Autonomous, Following the design. The row writes its wrappers out, `always(each(T, D))` and `always(except(each(T, D), O))`, since a head that hides its wrapper behind a name can't be matched or checked.
- **Markers that code writes with no row** (`always(against(T, Z))` in `translate-body.ts`, `always(cause(..))` in `translate-conditions.ts`). Autonomous, Following the design. They stay code: the story is about rows, nothing holds these two, and a marker with no row is held by nothing, as today.
