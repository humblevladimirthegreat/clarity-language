# Handoff: hygiene-split-cli-tests

**Status:** IN PROGRESS, 2026-12-23, phase 1 preflight.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`hygiene --check source-size` lists none of the story's files): C1, C2; open.
- D2 (`deps --check-move` passes for both splits, the same tests by name and count): C1, C2; open.
- D3 (`npm test` passes): C3; open.
- D4 (`verify -- --changed` passes, run once, last): C3; open.

- C1 (D1, D2): landable. The *runner-ui page* block of `scripts/runner-ui.test.ts` to `scripts/runner-ui-page.test.ts`, by a script; the list of the page's tests in `docs/meta/procedures/queues.md`.
- C2 (D1, D2): landable. The *Done and removed stories* group of `scripts/backlog.test.ts` to `scripts/backlog-done.test.ts`, its shared helpers to `scripts/lib/backlog-cli-fixture.ts`.
- C3 (D3, D4): landable. The rows of `scripts/lib/test-processes.tsv`, the records of `scripts/lib/test-doc-reads.json`, and the last checks.

Forecast: one phase. The blocks move by script, so their bodies are not read.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `scripts/runner-ui.test.ts`, `scripts/runner-ui-page.test.ts`, `docs/meta/procedures/queues.md`.
2. C2 (D1, D2): `scripts/backlog.test.ts`, `scripts/backlog-done.test.ts`, `scripts/lib/backlog-cli-fixture.ts`.
3. C3 (D3, D4): `scripts/lib/test-processes.tsv`, `scripts/lib/test-doc-reads.json`.

## Open files

None.

## Facts

- `liveRunner` is used only by the *Done and removed stories* group, so it moves with `cloudRefusal` and `sessionRefusal`, not to the shared module.
- `fileAt` is used only by the groups that stay.

## Decisions settled

- Autonomous: the shared module is `scripts/lib/backlog-cli-fixture.ts`, named as the other fixtures beside it are (`backlog-legacy-fixture.ts`).
