**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

- D1: `follow-ups-prune --clusters` lists the clusters, writes nothing, `--help` describes it. Cluster C1. Open.
- D2: unit tests of the clusters in `scripts/lib/backlog-standing.test.ts`. Cluster C1. Open.
- D3: a test from the items of `follow-ups.md` at `5bf173358^` finds `translate.ts` and `read-reply.ts`. Cluster C1. Open.
- D4: the follow-ups epic's refill section and `backlog.md#follow-ups-refill` say the refill runs `--clusters` and writes a root-cause idea. Cluster C4. Open.
- D5: `ideas.md` names `docs/backlog/ideas/root-cause/`. Cluster C4. Open.
- D6: `conducting.md` states the same-fix-again rule in a section `hand-off` and `land-story` print. Cluster C4. Open.
- D7: `runs.md#phase-report` and `.claude/agents/phase-owner.md` list `- Same fix again:`. Cluster C4. Open.
- D8: the runner reads the line (missing reads `none`), the retro pack and prompt carry it, with tests. Cluster C3. Open.
- D9: `backlog refine` prints **shared causes**, with a test, and `backlog.md#refinement` lists it. Cluster C2 (code), C4 (doc). Open.
- D10: the header of `docs/backlog/follow-ups.md` asks for the function and its file in backticks. Cluster C4. Open.
- D11: `npm run verify -- --changed` passes. Every cluster. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/lib/backlog-cli.ts`, `scripts/backlog.ts`, `scripts/backlog.test.ts`, a new fixture `scripts/lib/backlog-clusters-fixture.md`.
2. C2 (D9 code): `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`.
3. C3 (D8): `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-state.test.ts`, `scripts/lib/token-report-retro.ts`, `scripts/lib/token-report-retro.test.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`, `scripts/lib/run-queue-phases.ts`.
4. C4 (D4, D5, D6, D7, D9 doc, D10, D11 at the end): `docs/backlog/epics/follow-ups.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/ideas.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/runs.md`, `.claude/agents/phase-owner.md`, `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `staleItems` and `pruneQuotedItems` sit in `scripts/lib/backlog-standing.ts`; `storyQuotes` reads a story's `**Items**` lists; the CLI spec of `follow-ups-prune` is in `scripts/lib/backlog-cli.ts` (about line 364), its dispatch in `scripts/backlog.ts` (about line 735).
- `reportInefficient` is in `scripts/lib/run-queue-state.ts` (about line 186); the retro prompt is built in `scripts/lib/run-queue-phases.ts` (about line 769).

## Decisions settled

1. **The 5bf173358^ test reads a fixture.** The test reads a committed copy of that file, not git history, since a test never reads the checkout's history (`testing.md`). Class: autonomous (code shape).
2. **Shared names.** A cluster's shared names are the backticked names, other than repo paths, that two or more of its items name. Class: autonomous (code shape).
3. **Flags.** `--clusters` writes nothing; with `--write` or `--stale` it is refused. Class: autonomous (code shape).
