# procedure-follow-ups-2026-12-17

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (Part 1: grep count 0 in `.claude/agents/phase-owner.md`): C1, open.
- D2 (Part 1: `lint:meta-docs`): C1, open.
- D3 (Part 2: `lint:meta-docs`): C2, open.
- D4 (Part 3: `npm test -- scripts/backlog.test.ts`): C3, open.
- D5 (`npm run verify -- --changed`): all clusters, open.
- C1 (D1, D2): landable.
- C2 (D3): landable.
- C3 (D4): landable.

Docs-only story (every file is Markdown outside `docs/grammar/`): no baseline; the phase's full check is `npm run verify -- --since main`. Forecast: one phase, matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `.claude/agents/phase-owner.md:32`, `docs/meta/procedures/planning.md:56`, `docs/meta/procedures/conducting.md:411`.
2. C2 (D3): `docs/meta/procedures/lexicon.md:173-181`, `docs/meta/procedures/retie.md:53`.
3. C3 (D4): `docs/backlog/stories/simplify-joins-front-joins.md:25-27`.

## Open files

None.

## Facts

- `.claude/agents/*.md` hold no Markdown links yet; a link from there is relative to `.claude/agents/` (`../../docs/meta/procedures/planning.md#the-unit-cap`).

## Decisions settled

- Whether `landLeftoverPlan` (`scripts/lib/run-queue-phases.ts:287`) removing a refill's run-state folder is reachable: class local; left alone as the story says, and logged as a follow-up only if a refill's last phase could leave its handoff behind.
