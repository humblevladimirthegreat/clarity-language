# Follow-ups refill 2026-12-11

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. *Decided by agent:* the area of the 11 items that name no resolvable path (see **Decisions settled**).

The story's spec is `follow-ups.md#refill` (the epic), with `{story}` read as `follow-ups-refill-2026-12-11`.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Area 1, grammar pages and data: `W1.md` and its stories and ideas | W1 (leaf) | open |
| D2 | Area 2, the language engine: `W2.md` | W2 (leaf) | open |
| D3 | Area 3, the runner: `W3.md`, every story `review` | W3 (leaf) | open |
| D4 | Area 4, tooling: `W4.md` | W4 (leaf) | open |
| D5 | Area 5, notes and the rest: `W5.md` | W5 (leaf) | open |
| D6 | No item quoted by two stories; no story with no item | Y | open |
| D7 | `## Items` of `docs/backlog/follow-ups.md` cleared of Written / Dropped / Ideas, keeps Left | Y | open |
| D8 | Every story: `priority: null`, allowed `audit`, items quoted, `## Definition of Done` | W1-W5, Y | open |
| D9 | `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit | Y | open |

Area of each item: the area rule of `follow-ups.md#refill`, applied by `tmp/scratch/fu-refill/classify.mjs` to the first backticked path an item names (bare file names resolved through `git ls-files`), then by hand for the rest. The lists are `tmp/scratch/fu-refill/area1.md` to `area5.md` (5, 27, 34, 70, 48 items; 184 in all).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **W1** (leaf): new files under `docs/backlog/stories/` and `docs/backlog/ideas/`, and `docs/plans/run-state/follow-ups-refill-2026-12-11/W1.md`. Settles D1, part of D8.
2. **W2** (leaf): the same, `W2.md`. Settles D2.
3. **W3** (leaf): the same, `W3.md`. Settles D3.
4. **W4** (leaf): the same, `W4.md`. Settles D4.
5. **W5** (leaf): the same, `W5.md`. Settles D5.
6. **Y** (owner): `docs/backlog/follow-ups.md`, and any story the de-duplication trims. Settles D6, D7, D8, D9.

## Open files

None.

## Facts

- The refill writes no file under `AGENTS.md`, `.claude/`, `data/`, `docs/grammar/`, `src/`, `scripts/`, `package.json` or the epic.
- Area caps: 8 stories each; **Standing:** `stories 40` caps the whole refill.
- The final report ends with `refill: written N, auto N`.

## Decisions settled

- **Area of the items with no resolvable path** (conductor, autonomous): by the subsystem each names. `verify` PASS on a crash, the stale `sweep` record, `unit-cap --help`, `token-report --meta-reads` and `npm run brief`'s Contract section go to area 4; the ability frame's solver class row and the mind map's blank `har` go to area 2; `optimize --help`, `run-queue --help` and the applier under `--in-place` go to area 3 (runner machinery); the last proof of `meta-docs-by-task.md` goes to area 5.

## Decisions for the user

None.
