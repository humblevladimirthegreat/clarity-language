# Runner and procedure follow-ups: handoff

**Status:** IN PROGRESS (2026-12-28, phase 1, preflight).

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

Of the 26 items, 6 are under the story's `## Dropped`, and 20 hold.

- D1 (Part 1: every item fixed or dropped): C1, C2, C3. Open.
- D2 (Part 1: a test or a scene for each fix): C1, C2, C3. Open.
- D3 (Part 1: the four runner tests pass): C1, C2, C3. Open.
- D4 (Part 2: every item fixed or dropped): C4, C5. Open.
- D5 (Part 2: no two pages say two things about a changed step): C4, C5. Open.
- D6 (Part 2: the hooks' tests pass): C5. Open.
- D7 (Part 3: every item fixed or dropped): C3, C6. Open.
- D8 (Part 3: the backlog's tests pass): C6. Open.
- D9 (`npm run verify -- --changed`): C6, by the phase's full `verify`. Open.

- C1 (D1, D2, D3): landable. A load sample after a stop of the machine weighs nothing in the advice on `parallel`.
- C2 (D1, D2, D3): landable. The spend of a phase's owner, and of its fix, is written before the gate runs.
- C3 (D1, D2, D3, D7): landable. A story that built nothing keeps its ledger opportunity from reading `done`; the ledger's own corrections (OPT-083, OPT-132, OPT-203, two opportunities).
- C4 (D4, D5): landable. `test-doc-reads -- --write` with nothing named refuses; `--all` records every test.
- C5 (D4, D5, D6): landable. The procedure pages, the project's rules, the agent files and the edit-time warnings.
- C6 (D7, D8, D9): landable. The two standing epics' refills, the follow-ups list, the landing.

Forecast: two phases, as `size` says; no resize.

## Done items that hold

- none

## Closed files

- none

## Clusters left

1. C1 (D1, D2, D3): `runner/src/lib/machine-load-report.ts`, `runner/src/lib/machine-load-report.test.ts`, `runner/src/lib/parallel-advice.ts`, `runner/src/lib/parallel-advice.test.ts`.
2. C2 (D1, D2, D3): `runner/src/lib/run-queue-phases.ts`, `runner/src/lib/backlog-commands.ts`, their tests, `runner/src/lib/run-queue-events.test.ts`, `runner/src/lib/run-recording-real.ts`, `runner/src/lib/run-recording-scenes-asked.ts`, the recordings under `runner/src/lib/run-recordings/`.
3. C3 (D1, D2, D3, D7): `runner/src/lib/run-queue-standing.ts`, `runner/src/lib/run-queue-standing.test.ts`, `runner/docs/optimizations.md`, `runner/docs/conducting.md` (*A story that lands*), `docs/meta/optimization-ledger.md`.
4. C4 (D4, D5): `scripts/test-doc-reads.ts`, `scripts/full-check.ts`, `scripts/lib/full-check-records.ts`, `runner/src/hooks/nudge-scratch-wait.mjs`, their tests, `docs/meta/test-caches.md`.
5. C5 (D4, D5, D6): `runner/docs/conducting.md`, `runner/docs/planning.md`, `runner/docs/optimizations.md`, `.runner/rules/conducting.md`, `.runner/agents/phase-owner.md`, `runner/agents/phase-owner.md`, `.claude/agents/phase-owner.md` (by `npm run setup`), `docs/meta/truth-check.md`, `docs/meta/solver.md`, `scripts/hooks/edit-advice.mjs`, `scripts/hooks/edit-advice.test.ts`.
6. C6 (D7, D8, D9): `docs/backlog/epics/hygiene.md`, `docs/backlog/epics/optimization.md`, `docs/backlog/follow-ups.md`.

## Open files

- none

## Facts

- The hooks moved since the items were written: the project's warnings (`parser-with-grammar`, `solver-long-checks`) are in `scripts/hooks/edit-advice.mjs`, not `procedure-at-edit.mjs`.
- The user set the story's priority in the runner UI (event 11141 of the store), the word the *needs-user* items waited for.
- `solver-keeps-clingo-runs` built nothing: keeping Clingo's results saved 37 to 45 s of a laws run; a solver change costs about 4 minutes now (laws 148 s, truth check 86 s).

## Decisions settled

- **Which check a park needs** (autonomous, the story names both ways): `verify -- --since main`, but the full `verify` when the phase changed `src/` or `data/`, as the retro would have it. It is the way that drops less of the check.
- **How a story says it built nothing for its opportunity** (autonomous, code shape): its last commit sets the opportunity's status in the ledger, and the merge changes only a status that reads `queued: <that story>`.
- **When a phase's spend is written** (autonomous, code shape): `spend-recorded` just before the gate, and `phase-ended` then carries no `spent`. No record changes shape, so the store's version stays.
