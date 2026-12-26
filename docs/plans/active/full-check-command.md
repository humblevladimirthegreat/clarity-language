# Full check command: handoff

**Status:** IN PROGRESS, 2026-12-25, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (`npm run full-check` runs the seven checks, carries on, ends with a line each): C1, open.
- D2 (a crash or no memory is reported as not run, and leaves its pass): C1, open.
- D3 (`--save-passes` refuses a tree whose code differs): C1, open.
- D4 (`--blame` names the first merge, and a case that failed at the last pass as not new): C1, open.
- D5 (`read-records` fails on a record that lacks a file, passes one that names an unread file): C1, open.
- D6 (`docs/meta/full-check.md` holds item 6's list, `AGENTS.md` routes to it): C2, open.
- D7 (one whole run on this machine, its verdicts and times here, its failures filed, the passes saved): C3, open.
- D8 (`npm test` passes): C3, open.
- D9 (`npm run verify -- --since origin/main` passes): C3, open.

- C1 (D1, D2, D3, D4, D5): not landable (a command no page describes, and no agent is routed to).
- C2 (D6): landable.
- C3 (D7, D8, D9): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5), the command and its tests: `scripts/full-check.ts`, `scripts/full-check.test.ts`, `scripts/lib/full-check-*.ts`, `scripts/lib/full-check-passes.json`, `package.json`, `scripts/test-doc-reads.ts` and `scripts/build-job-reads.ts` only if a compare needs an export of theirs.
2. C2 (D6), the page: `docs/meta/full-check.md`, `AGENTS.md`, `docs/meta/solver.md`, `docs/meta/grammar-tables.md`, `docs/meta/procedures/read-ageben.md`, `docs/meta/procedures/cheat-sheets.md`, `docs/meta/test-caches.md`, `docs/backlog/epics/full-check.md`.
3. C3 (D7, D8, D9), the run and what it finds: `scripts/lib/full-check-passes.json`, `docs/backlog/follow-ups.md` or stories of `full-check.md`, then the full `verify` and the landing.

## Open files

None.

## Facts

- Forecast: 2 phases, as the story's `size` says: C1 and the start of C3's run in one, the rest in the other.

## Decisions settled

- Autonomous: the branch's own tree is never `main`'s, since it adds the command, so `--save-passes` rightly refuses it. D7's run therefore goes over a worktree of the branch's fork from `main`, by the branch's command, and its passes name that commit. The command drives any checkout (`--blame` needs that too).
- Autonomous: `read-records` compares only the records the caches use. A test or job whose record is missing or older than its source always runs, so its record can skip nothing; the run counts these and says so.
- Autonomous: `solver-laws` runs with `--jobs 4`, as the truth check does; the answers are the same.
