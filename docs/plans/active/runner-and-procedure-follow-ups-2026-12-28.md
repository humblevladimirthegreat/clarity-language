# Runner and procedure follow-ups: handoff

**Status:** IN PROGRESS (2026-12-28, phase 1 done: C1).

**Landable cut:** C1: no Done item holds through it alone (D1, D2 and D3 are part done)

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

- `runner/src/lib/machine-load-report.ts`
- `runner/src/lib/machine-load-report.test.ts`
- `runner/src/lib/parallel-advice.ts`
- `runner/src/lib/parallel-advice.test.ts`

## Clusters left

1. C2 (D1, D2, D3): `runner/src/lib/run-queue-phases.ts`, `runner/src/lib/backlog-commands.ts`, their tests, `runner/src/lib/run-queue-events.test.ts`, `runner/src/lib/run-recording-real.ts`, `runner/src/lib/run-recording-scenes-asked.ts`, the recordings under `runner/src/lib/run-recordings/`.
2. C3 (D1, D2, D3, D7): `runner/src/lib/run-queue-standing.ts`, `runner/src/lib/run-queue-standing.test.ts`, `runner/docs/optimizations.md`, `runner/docs/conducting.md` (*A story that lands*), `docs/meta/optimization-ledger.md`.
3. C4 (D4, D5): `scripts/test-doc-reads.ts`, `scripts/full-check.ts`, `scripts/lib/full-check-records.ts`, `runner/src/hooks/nudge-scratch-wait.mjs`, their tests, `docs/meta/test-caches.md`.
4. C5 (D4, D5, D6): `runner/docs/conducting.md`, `runner/docs/planning.md`, `runner/docs/optimizations.md`, `.runner/rules/conducting.md`, `.runner/agents/phase-owner.md`, `runner/agents/phase-owner.md`, `.claude/agents/phase-owner.md` (by `npm run setup`), `docs/meta/truth-check.md`, `docs/meta/solver.md`, `scripts/hooks/edit-advice.mjs`, `scripts/hooks/edit-advice.test.ts`.
5. C6 (D7, D8, D9): `docs/backlog/epics/hygiene.md`, `docs/backlog/epics/optimization.md`, `docs/backlog/follow-ups.md`.

## Open files

- none

## Facts

- The hooks moved since the items were written: the project's warnings (`parser-with-grammar`, `solver-long-checks`) are in `scripts/hooks/edit-advice.mjs`, not `procedure-at-edit.mjs`.
- The user set the story's priority in the runner UI (event 11141 of the store), the word the *needs-user* items waited for.
- `solver-keeps-clingo-runs` built nothing: keeping Clingo's results saved 37 to 45 s of a laws run; a solver change costs about 4 minutes now (laws 148 s, truth check 86 s).

What each cluster does, from phase 1's reading:

- **C2.** In `checkPhase` (`run-queue-phases.ts`), right after `tr.moved(id, "gate-started")`, apply `{ kind: "spend-recorded", id, spent }` for the owner. At the place `gate` it is `noted`; at `phase-over` the store would read it as `phase-left`, so the order matters. Then:
  - `phase-ended` gets `spent: stepCostSchema.optional()` in `backlog-commands.ts`; `phaseEndEvent` and `changed` skip a missing one. Events are read unparsed and no record changes, so no store version.
  - The fix's spend is written as it returns, unless the fix ended partway (`!fix.ok && (fix.driver || holdsWork(fixEnded))`): then `record({ next: null })` comes first and the `interrupted` spend after it, as today, since `phase-left` can't come at `cut-off`.
  - A pass on an owed gate (`ctx.ended` null) has no owner's spend. `recordEnd` keeps its rule: `phase-ended` if a fix ran, else `phase-skipped` once finished, else nothing.
  - A `DONE` has no gate, and a `PARKED` or a stop before the gate records at once: both keep `spent` on `phase-ended`.
  - `run-queue-events.test.ts` (lines 46 to 48) and `run-recording-real.ts` (line 125) read the event order. Record the scenes again with `npm run record-runs -- --all`; `restart-gate-verify`, `restart-gate-test` and `restart-gate-fix` should then show the dead runner's spend.
  - In `run-recording-scenes-asked.ts` line 172, `shows` of `stop-abort` tells the old behavior: the story now waits, stopped, until the user resumes it.
- **C3.** `closeOpportunity(root, story)` sets `done` only on a status of `queued: <story.id>`; on any other it changes nothing, and its log line says what the status reads (none when `done`). Check whether `backlog done` sets it by a path of its own. Say it in the table and the *Only the applier and the user edit it* sentence of `optimizations.md#ledger-opportunities`, and in *A story that lands*: a story that built nothing for its opportunity sets it with `npm run optimization-ledger -- --set KEY open` in its last commit. In the ledger:
  - `solver-change-asks-every-question` (line 364): `open`, about 4 minutes a run now, and what `solver-keeps-clingo-runs` tried and saved.
  - The **Change:** line at 21665 points at `docs/meta/truth-check.md#truth-gaps`.
  - The probes: OPT-083 `/mem-guard|memory guard|crash|out of memory/i`, OPT-132 `/lea(?:f|ves) .*context threshold/i`.
  - OPT-203 closes; no status fits a tool that is gone, so read `optimizations.md#ledger-entries` first.
- **C4.** `recordsEveryTest` in `nudge-scratch-wait.mjs` must know `--all`. `full-check-records.ts` line 56 passes no name on its first run, so it needs `--all`, as does the `runs` text in `full-check.ts` line 26. `--write` with no FILE, `--since` or `--all` exits 2 and names the three.
- **C5.** One edit per item of the story's Part 2, in the files its line above lists; `optimizations.md` line 64 is the hook rule, `planning.md` lines 24 and 40 the Status line. The `TaskStop` item edits the `tools:` line of `runner/agents/phase-owner.md`, then `npm run setup`. The `parser-with-grammar` text takes no `--lints` step, and its `--write` is for owners alone. OPT-213 was never exercised, so the item on a last cluster's failed scoped check holds.
- **C6.** Remove by hand the follow-up of `claims-solver-in-shares` (`follow-ups.md` line 147), which no story quotes; the runner clears the quoted ones.

## Decisions settled

- **Which check a park needs** (autonomous, the story names both ways): `verify -- --since main`, but the full `verify` when the phase changed `src/` or `data/`, as the retro would have it. It is the way that drops less of the check.
- **How a story says it built nothing for its opportunity** (autonomous, code shape): its last commit sets the opportunity's status in the ledger, and the merge changes only a status that reads `queued: <that story>`.
- **When a phase's spend is written** (autonomous, code shape): `spend-recorded` just before the gate, and `phase-ended` then carries no `spent`. No record changes shape, so the store's version stays.
