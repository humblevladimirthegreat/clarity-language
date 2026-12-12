# Handoff: fail-loudly-runner-reports

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). Decided by agent: none yet.

Story: `fail-loudly-runner-reports.md`; findings `fail-loudly.md#findings-runner-reports`, how each is fixed and proved `fail-loudly.md#cleanup`. At preflight the lint (`npm run lint:fallbacks`) has 97 baseline hits in scope over 48 files (96 `catch-all`, 1 `switch-default` in `run-queue-life.ts`).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every runner-reports finding fixed, or found intended and marked `// fallback: <reason>` | C1-C5 | open |
| D2 | a test feeding the unexpected state for each high or medium fix | C1-C5 | open |
| D3 | no baseline entry left for the story's paths | C1-C5, then C6 | open |
| D4 | `npm run verify -- --changed` passes | C6 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Each of C1-C5 shares no file with another and goes to a leaf; each fixes or marks every lint hit in its files and the findings that name them, with tests in its own `*.test.ts` files. C6 is the owner's.

- **C1 token reports** (25 hits), settles D1, D2, D3: `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-session-cost.ts`, `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-retro.ts`, `scripts/token-report.mjs`, `scripts/lib/full-runs-line.ts`, `scripts/run-stats.ts`, and their tests. Findings: transcript lines dropped (use `readJsonl`/`parseJsonl`), `hookFires`, unpriced usage, `repoProjectDirs`, `sessionDirs`, named session with no transcript, git failure as no commits, done story with broken front matter, refused run lines, sub-agent meta file, main transcript with no timestamp.
- **C2 backlog** (24 hits), settles D1, D2, D3: `scripts/lib/backlog-commands.ts`, `backlog-doctor.ts`, `backlog-files.ts`, `backlog-legacy.ts`, `backlog-migrate.ts`, `backlog-refine.ts`, `backlog-schemas.ts`, `backlog-store-backup.ts`, `backlog-store-branch.ts`, `backlog-store-clone.ts`, `backlog-store-startup.ts`, `scripts/lib/verify-snapshot.ts` (all under `scripts/lib/`), and their tests. Findings: `readFrontId`, `backlog-doctor` `read`, `verify-snapshot` corrupt record JSON.
- **C3 run queue** (30 hits), settles D1, D2, D3: `scripts/run-queue.ts`, `scripts/lib/run-queue-dirty.ts`, `run-queue-doctor.ts`, `run-queue-life.ts`, `run-queue-phases.ts`, `run-queue-planning.ts`, `run-queue-procs.ts`, `run-queue-reload.ts`, `run-queue-settings.ts`, `run-queue-standing.ts`, `scripts/lib/run-bundled.mjs`, `scripts/lib/run-line.ts`, `scripts/lib/run-usage.ts`, and their tests. Finding: placeholder run id in the usage report.
- **C4 run story** (18 hits), settles D1, D2, D3: `scripts/run-story.ts`, `scripts/lib/run-story-branch.ts`, `run-story-claim.ts`, `run-story-cloud.ts`, `run-story-deps.ts`, `run-story-fire.ts`, `run-story-here.ts`, `run-story-land.ts`, `run-story-launch.ts`, `run-story-record.ts`, `run-story-watch.ts`, and their tests. Findings: `run-story-deps` story file that fails to parse, `skipRetro` on an unreadable settings file.
- **C5 runner UI and metaphor smoke test** (9 hits), settles D1, D2, D3: `scripts/runner-ui/server.ts`, `status-panel.ts`, `here-view.ts`, `backlog-panel.ts`, `page.ts`, the other `getJson` callers `live-log-panel.ts` and `story-viewer.ts` (all under `scripts/runner-ui/`), `scripts/phase5-metaphor-assign.ts`, and their tests. Findings: HTTP error from `/api/status` hides the banner, claimed story with an unreadable file shows "building", the smoke test passes whatever the reply.
- **C6 baseline and checks** (owner), settles D3, D4: `scripts/lint-fallbacks-baseline.json` lowered with `npm run lint:fallbacks -- --write-baseline` after the leaves merge, then the phase's full `verify`.

## Open files

None.

## Facts

- Helpers (closed, from `fail-loudly-helpers`): `assertNever(value, what?)` and `invariant(cond, message)` in `src/assert.ts`; `readRequired(path)` and `listDirRequired(path)` in `src/fs-required.ts`; `parseJsonl<T>(text, file)` and `readJsonl<T>(path)` in `scripts/lib/jsonl.ts` (drops only a cut-off last line with no newline after it, throws `file:line: not a JSON line` on any other).
- The lint counts per file and rule; a count that falls below its baseline entry also fails it until `--write-baseline` lowers it, so leaves leave the baseline alone and C6 lowers it once.
- A marker is `// fallback: <reason>` on the hit's line or the line above.

## Decisions settled

None yet.
