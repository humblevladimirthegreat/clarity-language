**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 (the three rankings and the closing unattributed line): C1, open.
- D2 (the ranking test over hand-written lines): C1, open.
- D3 (`queues.md#the-run-merger` names the command, `--help` describes the flag): C1 (`--help`), C2 (the doc), open.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1: the ranking and its flag. New `scripts/lib/rebase-conflict-report.ts` (the pure ranking), new `scripts/lib/rebase-conflict-report.test.ts`, and `scripts/run-stats.ts` (a `--conflicts` flag: the summary on stdout, the full listing under `tmp/logs/`). Settles D1, D2, and D3's `--help`.
2. C2: the doc. `docs/meta/procedures/queues.md` (the `conflicts` paragraph under the run merger, about line 308). Settles D3.

## Open files

none

## Facts

- `RunLine.conflicts` (`scripts/lib/full-runs-line.ts`): `{ paths: string[]; overlap: { path; stories: string[]; other: number }[] }`, optional. A verify-fix merger line has `tag: "verify"` and role `run-merger`.
- `lineRole`, `lineStory` in `scripts/lib/full-runs-line.ts`; `declaredAreas(backlog, story)` in `scripts/lib/backlog-areas.ts` (null for an undeclared lone story); `loadBacklog(root, now)` loads done stories too.

## Decisions settled

1. **The command.** A `--conflicts` flag on `npm run run-stats`, which already reads `full-runs.jsonl` lines by role (its outcomes per role); `token-report` reads one story's sessions. Class: autonomous.
2. **Where a line's other stories come from.** `paths` holds bare paths with no stories, so the story pairs read the stories of every `overlap` entry of the line (a superset of the conflicted paths). Class: autonomous.
3. **Pair keys.** Story and area pairs are unordered, the two names sorted, joined with ` + `; a story paired with itself is skipped, an area with itself is kept (two stories in one area). A story with no declared areas, or none in the backlog, counts as area `none`. Class: autonomous.
