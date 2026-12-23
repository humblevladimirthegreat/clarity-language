# Handoff: permissions-follow-ups-2026-12-23

**Status:** IN PROGRESS (2026-12-23), phase 1 at preflight.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (`check.test.ts`: no question makes a fact throw; a ban on the verb with an unspellable payload): C4, open
- D2 (`place.test.ts`: set bans hold a question back): C4, open
- D3 (`host.test.ts`, `described.test.ts`, `filesystem.test.ts`): C5, open
- D4 (`src/game/application.test.ts`: the player's handle): C5, open
- D5 (`two-applications.test.ts`, `mcp-apps.test.ts` pass with no edit): C5, open
- D6 (`solve-places.test.ts`: denied landmarks): C2, open
- D7 (`translate-universals.test.ts`, `solve-rounds.test.ts`, `steps.test.ts`): C2, open
- D8 (`translate-holder.test.ts`: `at` fact on MAY and NOTIONAL): C2, open
- D9 (`command.test.ts`: verdicts and what is still reported): C3, open
- D10 (Part 2's `engine-diff -- --diff`): C2, open
- D11 (Part 2's `round-trip -- --check`): C2, open
- D12 (Part 3's four test files): C1, open
- D13 (Part 3's `reading.mjs` line): C1, open
- D14 (Part 3's `engine-diff -- --diff`): C1, open
- D15 (Part 3's `round-trip -- --check`): C1, open
- D16 (`npm run verify -- --changed`): every cluster, open

- C1 (D12, D13, D14, D15): landable. Part 3, hosted joins.
- C2 (D6, D7, D8, D10, D11): landable. Part 2 steps 1 to 4 and 6 to 8, the solver with its rows, `solver.md` and tests.
- C3 (D9): landable. Part 2 steps 5 and 9, `missedBy` and its page.
- C4 (D1, D2): landable. Part 1 steps 1 to 3, the check's facts and payloads, and `queryCall`, with their pages.
- C5 (D3, D4, D5): landable. Part 1 steps 4 to 6, what a query answers and `self`, with their pages.

Forecast: C1 about 46k, C2 about 150k read by slices, C3 about 30k, C4 and C5 about 160k together: 3 phases, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D12, D13, D14, D15, D16): `src/parse/scope.ts`, `src/parse/enforce-structure.ts`, `src/parse/carry.ts`, `src/interpret/read-terms.ts`, `src/grammar/joins/clauses.ts` (its `joinSeries.everythingBut` row), `src/grammar/joins/universals.ts`, `src/parse/scope.test.ts`, `src/interpret/read.test.ts`, `src/grammar/fixtures/expand-rows.jsonl`
2. C2 (D6, D7, D8, D10, D11, D16): `src/interpret/steps.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-types.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate.ts`, `src/interpret/solve-places.test.ts`, `src/interpret/translate-universals.test.ts`, `src/interpret/translate-holder.test.ts`, `src/grammar/hooks/core.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/clauses.ts` (rows 8 and 88), `src/grammar/knowing/channels.ts`, `docs/meta/solver.md`
3. C3 (D9, D16): `src/agent/permissions/check.ts` (`missedBy`), `src/interpret/translate-steps.ts` (`sayDataOver`), `src/agent/permissions/command.test.ts`, `docs/meta/agent-permissions.md#turns-it-cannot-read`
4. C4 (D1, D2, D16): `src/agent/permissions/check.ts` (`withFacts`, `checkPermission`), `src/agent/permissions/act.ts`, `src/agent/permissions/command.ts`, `src/agent/permissions/check.test.ts`, `src/generic-ui/host.ts` (`queryCall`), `src/generic-ui/place.test.ts`, `src/generic-ui/described.test.ts`, `docs/meta/agent-permissions.md`, `docs/meta/generic-ui.md#the-gate`
5. C5 (D3, D4, D5, D16): `src/generic-ui/host.ts`, `src/generic-ui/query.ts`, `src/generic-ui/host.test.ts`, `src/generic-ui/filesystem.test.ts`, `src/game/application.ts`, `src/game/application.test.ts`, `docs/meta/generic-ui.md`, `docs/meta/wizard-game.md`

## Open files

None.

## Facts

- The story settles its readings from the pages, so no decision is open.

## Decisions settled

None beyond the story's own.
