# Handoff: tooling-follow-ups-2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1, D2, D3 (Part 1): C1, open
- D4, D5, D6 (Part 2): C2, open
- D7, D8, D9 (Part 3): C3, C4 and C5, open
- D10, D11, D12 (Part 4): C6, open
- D13 (`npm test`), D14 (`verify -- --changed`): C6's end, by the full `verify`

- C1 (D1, D2, D3): landable. The token report and the retro pack.
- C2 (D4, D5, D6): landable. The hooks: a stdin read fed by a pipe, a check whose failure is lost before a commit, the grant guard's `.claude` folder, a wait for the baseline chained to other work.
- C3 (D7, D8): landable. `verify`: `--wait` says when the baseline is older than the wait, and a stopped run stops its children.
- C4 (D7, D8, D9): landable. The release entry, the full check's closed pipe, the table-sources help, a throw in the truth check.
- C5 (D7, D8): landable. The claims' sentence checks beside the parts, timed with no pass kept.
- C6 (D10, D11, D12, D13, D14): landable. Paid results folded, the role letter's test, the shares' tests, `move-decl`'s imports.

Forecast: 2 phases (C1 67k, C2 without the shell reader about 90k, C3 to C5 100k, C6 39k by `outline --cluster`), the story's size; no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `runner/src/lib/token-report-parse.ts`, `runner/src/lib/token-report-clusters.ts`, `runner/src/token-report.mjs`, `runner/src/lib/retro-pack.ts`, `runner/src/lib/backlog-sizes.ts`, `runner/src/lib/token-report-story.ts` and their tests
2. C2 (D4, D5, D6): `runner/src/hooks/deny-stdin-read.mjs`, `runner/src/hooks/guard-long-output.mjs`, `runner/src/hooks/grant-run-queue.mjs`, `scripts/hooks/edit-advice.mjs`, `.runner/project.json` and their tests
3. C3 (D7, D8): `scripts/verify.ts`, `scripts/lib/verify.ts` and their tests
4. C4 (D7, D8, D9): `scripts/release.ts`, `scripts/full-check.ts`, `scripts/lint-table-sources.ts`, `scripts/lib/truth-check-run.ts`, `scripts/lib/truth-check-shard.ts`, `scripts/truth-check.ts` and their tests
5. C5 (D7, D8): `scripts/claims.ts`, `scripts/lib/claims-shard.ts`, `scripts/lib/claims-run.ts` and their tests
6. C6 (D10, D11, D12, D13, D14): `runner/src/fold-run-state.ts`, `runner/src/lib/project-settings.ts`, `runner/docs/project-settings.md`, `scripts/lib/design-search/sweep.test.ts`, `scripts/lib/engine-diff-shard.ts`, `scripts/lib/forms-drill-shard.ts`, `scripts/move-decl.ts` and their tests

## Open files

None.

## Facts

- The retro pack was cut because `process.exit` drops what a pipe's reader has not taken; `5ec38f807` (2026-12-27, `writeInFull` in `runner/src/lib/define-cli.mjs`) fixed it after the item was written. The item's second half stays: `retroPack` logs a report that lacks its last section.
- Two items are dropped, under the story's `## Dropped`.
- The user set the story's priority (`backlog -- show`: `set by ui`), which the story names as the word its four needs-user items waited for.

## Decisions settled

- The rule on a chained `verify -- --wait` goes in a file of the project's (`scripts/hooks/`, named under `hooks.bash`), since the runner's hooks name nothing of this project. Autonomous, code shape.
- The folders of paid results are a setting of the project's, which the runner's fold reads, for the same reason. Autonomous, code shape.
