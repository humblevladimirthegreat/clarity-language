# Handoff: `reserved-placement-by-page.md`

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (nothing built yet).

## Work map

- D1 (`npm test -- src/grammar/render-reserved.test.ts`): C1, open
- D2 (`npm run unassigned-rows -- --check`, the page unchanged): C1, open
- D3 (`npm run engine-diff -- --diff`): C1, open; its start record is the baseline's `--harness`
- D4 (`npm run round-trip -- --check`): C1, open
- D5 (`npm test`): C1, open; the full `verify` runs it
- D6 (`npm run verify -- --changed`): C1, open

- C1 (D1, D2, D3, D4, D5, D6): landable. `headingOf` tries `family|site`, `family|page`, `family|*`; `PLACEMENT` folded; the tests; the message of `scripts/unassigned-rows.ts`. About 10k tokens.

Forecast: one phase, as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6): `src/grammar/render-reserved.ts` (lines 1-37 comments, 38-157 `PLACEMENT`, 251-254 `headingOf`), `src/grammar/render-reserved.test.ts`, `scripts/unassigned-rows.ts:39,47`

## Open files

None.

## Facts

- Counted on the tree: 230 entries, 118 keys, and the 8 keys the story lists place nothing.
- `roles|role-parts.md` is a mixed page the story's list leaves out: `#content-of-the-event` has a section key, and `#reach` goes under *Role compounds* by `roles|*`. A page key there would move a row.

## Decisions settled

- The two open decisions of the story: the user, 2026-12-23, (a) and (a).
- **A family with a `*` key keeps its section keys** (`comparatives|comparative-arity.md#place-on-a-scale`, `roles|role-parts.md#content-of-the-event`). Autonomous, Code shape, high. No row of such a family can lack a key, so a page key saves nothing there, and it would take the page's other sections from the family's default with nothing failing, which decision 2 rules out.
