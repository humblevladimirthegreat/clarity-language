# story-effort-required

**Status:** IN PROGRESS, 2026-12-14. Phase 1, preflight. *Decided by agent:* none yet.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `npm test` fails on a story with no `effort` in `stories/`, passes on one in `done/` | C2 | open |
| D2 `backlog new` without `--effort` exits 2; with it, `effort` in key order | C3 | open |
| D3 every story file in `stories/` has an `effort`, in a commit of its own | C1 (leaf) | open |
| D4 the refill story the runner writes has an `effort` | C3 | open |
| D5 the runner launches at the story's `effort`; `owner` setting and the UI form a model only | C4 | open |
| D6 `conduct` with no `--effort` launches at the story's; `run-story` too; `session-builds.md` says a session build runs at the session's | C4, C7 | open |
| D7 each phase owner's run line has `effort` (not a session build's); `token-report --story` shows it | C5 | open |
| D8 `backlog refine`: `effort` in **size against spent** with a done story's per-phase efforts; **above high** | C6 | open |
| D9 `retro` agent file and `queues.md#retro-and-optimize` judge the effort; `auditor` agent file and `standing-epics.md#auditor` say what the auditor does | C7 | open |
| D10 `backlog.md`, `queues.md`, `standing-epics.md` say `effort` is required and who sets it | C7 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order; sizes from `npm run -s outline -- --cluster`.

- **C1 the migration** (D3), a leaf (`worker`): every file in `docs/backlog/stories/` with no `effort` (26 files; `story-effort-required.md` already has one) gets one by `planning.md#choosing-effort`, by loading and saving the frontmatter in `FRONT_KEYS` order. Committed alone.
- **C2 the rule** (D1), ~21k: `scripts/lib/backlog-files.ts` (`storyFileSchema` doc comments 29-45, `KEY_PROBLEMS.effort` 100, `validateFiles` 313-348), `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog.ts` (the `effort` field and comment, 45-46); then every test fixture and git scene that writes a not-done story and runs `validateFiles` (found by the failing tests).
- **C3 the writers** (D2, D4), ~14k: `scripts/backlog.ts` (the `new` args type 74-89, its flags 195-245, `parse` 514-531, `newStory` 961-1010), `scripts/backlog.test.ts` and `scripts/lib/git-scenes/cli-backlog.ts` where they run `new`, `scripts/lib/backlog-standing.ts` (`refillFileFront` 278-283, and where it is called), `scripts/lib/backlog-standing.test.ts`.
- **C4 the launchers** (D5, D6 but its doc), ~61k plus tests: `scripts/lib/run-queue-phases.ts` (83-85, `PhaseLaunch` 172-178), `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-state.ts` (`AgentSetting`, `DEFAULT_OWNER` 14, 62), `scripts/lib/run-queue-args.ts` (20-21, 101), `scripts/lib/runner-settings-commands.ts` (40), `scripts/runner-ui.ts` (251-292), `scripts/runner-ui/settings-form.ts` (82-83), `scripts/runner-ui/backlog-panel.ts` (`effortCell` 50-53, 285), `scripts/runner-ui/cards.ts` (202, 220), `scripts/lib/run-queue-status.ts` (109-115, 185-204, 271-272), `scripts/lib/runner-api.ts` (179, 221-228), `scripts/lib/run-queue-world.ts` (35), and their tests (`scripts/run-queue.test.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/run-queue-parallel.test.ts`); `scripts/conduct.ts` (`--effort` default 115, 153) and `scripts/conduct.test.ts`. `run-story --in-cloud` runs the runner (`runInCloud`, `scripts/lib/run-story-deps.ts`), so it launches through `run-queue-phases.ts` and `conduct.ts`; check that, no edit expected.
- **C5 the record** (D7), ~31k with `conduct.ts`: `scripts/lib/full-runs-line.ts` (`runLineSchema` 43-118) and its test, the phase line `scripts/conduct.ts` writes (`ownerModel` 266-268, start line ~445), `scripts/lib/token-report-story.ts` (`stepLines` 474-523) and `scripts/lib/token-report-story.test.ts`. Take it with C4, since both edit `conduct.ts`.
- **C6 refinement** (D8), ~13k, a leaf candidate once `full-runs-line.ts` has `effort`: `scripts/lib/backlog-refine.ts` (`spent` 126-142, `refineReport` 186-275), `scripts/lib/backlog-refine.test.ts`, `scripts/lib/git-scenes/backlog-refine.ts`.
- **C7 the docs** (D6's doc, D9, D10): `docs/meta/procedures/backlog.md` (`#frontmatter-fields`, `#story-checks`, `#refinement`), `docs/meta/procedures/queues.md` (the `owner` setting, each *wins over* sentence, `#retro-and-optimize`), `docs/meta/procedures/standing-epics.md` (`#refill-work`, `#auditor`), `docs/meta/procedures/planning.md` and `docs/meta/procedures/conducting.md` (any `backlog new` example), `docs/meta/procedures/session-builds.md`, `docs/meta/procedures/runs.md` (28: `--effort` only when the user names another), `.claude/agents/retro.md`, `.claude/agents/auditor.md`, and the `npm run backlog -- new` line of each standing epic's `## Refill`: `docs/backlog/epics/follow-ups.md` (99), `docs/backlog/epics/hygiene.md` (68), `docs/backlog/epics/optimization.md` (90).

## Open files

None yet.

## Facts

- `EFFORTS` and `type Effort` are in `scripts/lib/run-queue-state.ts` (216-218); `low medium high xhigh max`.
- `FRONT_KEYS` (story file key order, `backlog-files.ts` 90): `epic, after, related, supersedes, from, effort, size, defer_until, reload, cloud, global, areas, kind, standing, audit, opportunity`.
- `areas` is required off `done/` by a check in `validateFiles`, not by the schema; `effort` follows that shape.
- None of the three standing epics' `## Refill` sections names an effort for the refill story's owner today.
- The phase line of `tmp/state/full-runs.jsonl` is written by `scripts/conduct.ts`, which the runner (`run-queue-procs.ts` 264), a runner session and `run-story --in-cloud` all launch.

## Decisions settled

1. **How `effort` is required** (autonomous, code shape): the schema keeps it optional, since a done story has none; `validateFiles` reports a story not in `done/` with no `effort`, as it does `areas`, and `KEY_PROBLEMS.effort` drops *or left out*. Reason: the story asks to match `areas`.
2. **A story with no `effort` at launch** (autonomous, following the story): the runner and `conduct` refuse it with a message naming the story, and take no default; `validateFiles` already reports it. Reason: the story asks for no fallback.
3. **`--owner`** (autonomous, script flags): takes a model only; a stored `MODEL/EFFORT` or `{model, effort}` reads as its model, as the story says.
4. **The migration's efforts** (autonomous, by `planning.md#choosing-effort`): chosen per story by its Definition of Done, never `max`; each one not `high` is listed in the phase report for the user's next refinement.

## Decisions for the user

None.
