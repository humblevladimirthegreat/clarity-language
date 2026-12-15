# story-effort-required

**Status:** IN PROGRESS, 2026-12-14. Phase 1 done (C1 to C3); phase 2 starts at C4. *Decided by agent:* none; every decision so far is autonomous.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `npm test` fails on a story with no `effort` in `stories/`, passes on one in `done/` | C2 | holds |
| D2 `backlog new` without `--effort` exits 2; with it, `effort` in key order | C3 | holds |
| D3 every story file in `stories/` has an `effort`, in a commit of its own | C1 | holds |
| D4 the refill story the runner writes has an `effort` | C3 | holds |
| D5 the runner launches at the story's `effort`; `owner` setting and the UI form a model only | C4 | open |
| D6 `conduct` with no `--effort` launches at the story's; `run-story` too; `session-builds.md` says a session build runs at the session's | C4, C7 | open |
| D7 each phase owner's run line has `effort` (not a session build's); `token-report --story` shows it | C4 | open |
| D8 `backlog refine`: `effort` in **size against spent** with a done story's per-phase efforts; **above high** | C6 | open |
| D9 `retro` agent file and `queues.md#retro-and-optimize` judge the effort; `auditor` agent file and `standing-epics.md#auditor` say what the auditor does | C7 | open |
| D10 `backlog.md`, `queues.md`, `standing-epics.md` say `effort` is required and who sets it | C7 | open |

## Done items that hold

- **D1** `scripts/lib/backlog-files.test.ts` (*reports an open story with no effort, and passes a done one with none*; *passes on the repo's own backlog*), phase 1.
- **D2** `scripts/backlog.test.ts` (`parseArgs(["new", "s"])` refused; *writes a story in an epic, in the canonical shape*), phase 1.
- **D3** commit `6b7a560ab`, the migration alone: 15 stories at `high`, 11 at `xhigh`, each `xhigh` with a `**Why \`xhigh\`:**` line.
- **D4** `scripts/lib/backlog-standing.test.ts` (`refillFileFront`, `refillEffort`) and `scripts/lib/backlog-refill.test.ts` (the written refill passes `validate`), phase 1.

## Closed files

- `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`
- `scripts/backlog.ts`, `scripts/backlog.test.ts`
- `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/lib/backlog-refill.ts`
- `scripts/lib/git-scenes/backlog.ts`, `scripts/lib/git-scenes/cli-backlog.ts`, and their recordings `scripts/lib/git-answers/backlog.json`, `scripts/lib/git-answers/cli-backlog.json`, `scripts/lib/git-answers/backlog-refill.json`
- `scripts/lib/git-scenes/backlog-store-cli.ts` (its `new` passes `--effort high`), recorded again with `scripts/lib/git-answers/backlog-store-cli.json`; the recordings `scripts/lib/git-answers/run-queue-standing.json`, `scripts/lib/git-answers/run-queue-stops.json` and `scripts/lib/git-answers/runner-ui.json` were made again for the refill story's `effort` (their scene files are C4's to edit if it needs them)
- the 26 story files of commit `6b7a560ab` (`git show --stat 6b7a560ab`)

## Clusters left

In order; sizes from `npm run -s outline -- --cluster`.

- **C4 the launchers and the record** (D5, D6 but its doc, D7), ~61k plus ~31k plus tests; split it where the tests pass: the runner and settings first, then `conduct.ts` with the run line and `token-report`.
  - Runner: `scripts/lib/run-queue-phases.ts` (83-85 `story.spec.effort ?? s.owner.effort`; `PhaseLaunch` 172-178), `scripts/lib/run-queue-settings.ts` (70-72, 112-114, 178-189 `MODEL/EFFORT` parse and `agentSchema`, 227, 383), `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-state.ts` (`AgentSetting` 14, `DEFAULT_OWNER` 62), `scripts/lib/run-queue-args.ts` (20-21, 101 `--owner MODEL/EFFORT`), `scripts/lib/runner-settings-commands.ts` (40), `scripts/runner-ui.ts` (251-292), `scripts/runner-ui/settings-form.ts` (82-83), `scripts/runner-ui/backlog-panel.ts` (`effortCell` 50-53, 285), `scripts/runner-ui/cards.ts` (202, 220), `scripts/lib/run-queue-status.ts` (109-115, 185-204, 271-272 `ownerEffort`), `scripts/lib/runner-api.ts` (179, 221-228 `ownerEffort`), `scripts/lib/run-queue-world.ts` (35), and the tests that name `effort` or `ownerEffort`: `scripts/run-queue.test.ts`, `scripts/runner-ui.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/run-queue-fable.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/run-queue-parallel.test.ts`. The `checker` setting keeps its effort.
  - `scripts/conduct.ts` (`--effort` default `high` at 115, 153; `ownerModel` 266-268; the start line ~445) and `scripts/conduct.test.ts`: no default, read the story file's `effort`; write `effort` on the phase line.
  - `scripts/lib/full-runs-line.ts` (`runLineSchema` 43-118: add `effort: z.string().optional()` beside `owner_model` 116) and `scripts/lib/full-runs-line.test.ts`; `scripts/lib/token-report-story.ts` (`stepLines` 474-523: each phase owner's effort beside its model) and `scripts/lib/token-report-story.test.ts`.
  - `run-story --in-cloud` runs the runner (`runInCloud`, `scripts/lib/run-story-deps.ts` 139), so it launches through `run-queue-phases.ts` and `conduct.ts`; confirm, no edit expected.
- **C6 refinement** (D8), ~13k, a leaf once `full-runs-line.ts` has `effort`: `scripts/lib/backlog-refine.ts` (`spent` 126-142, `refineReport` 186-275), `scripts/lib/backlog-refine.test.ts`, `scripts/lib/git-scenes/backlog-refine.ts` (record again with `npm run record-git -- backlog-refine`).
- **C7 the docs** (D6's doc, D9, D10): `docs/meta/procedures/backlog.md` (`#frontmatter-fields` and its example block, `#story-checks`, `#refinement`), `docs/meta/procedures/queues.md` (the `owner` setting, each *wins over* sentence, `#retro-and-optimize`), `docs/meta/procedures/standing-epics.md` (`#refill-work`: `--effort E` on `backlog new`, and the `**Effort:**` line of `## Refill`; `#auditor`), `docs/meta/procedures/planning.md` and `docs/meta/procedures/conducting.md` (any `backlog new` example), `docs/meta/procedures/session-builds.md`, `docs/meta/procedures/runs.md` (28: `--effort` only to override the story's), `.claude/agents/retro.md`, `.claude/agents/auditor.md`, and the `npm run backlog -- new` line of each standing epic's `## Refill`, which `new` now refuses without `--effort E`: `docs/backlog/epics/follow-ups.md` (99), `docs/backlog/epics/hygiene.md` (68), `docs/backlog/epics/optimization.md` (90).

## Open files

None.

## Facts

- `EFFORTS` and `type Effort` are in `scripts/lib/run-queue-state.ts` (216-218); `low medium high xhigh max`.
- `Story.effort` (`backlog.ts`) and `StoryFile.effort` (`backlog-files.ts`) stay optional in the type and the schema, since a done story has none. `validateFiles` reports a story not in `done/` with none: ``story `X`: no `effort`, one of low, medium, high, xhigh, max (`backlog.md#frontmatter-fields`, `planning.md#choosing-effort`)``. Only tests and git scenes call `validateFiles`/`validate`; the runner does not, so the launchers must refuse a story with no `effort` themselves (decision 2).
- `npm run backlog -- new ID --effort LEVEL` (choices `EFFORTS`), required: without it `parseArgs` refuses (exit 2) with ``give --effort, the effort its phase owners run at: low, medium, high, xhigh, max (`planning.md#choosing-effort`)``; its exits list *no --effort*. The file gets `effort` after `related`, before `size`.
- `refillFileFront(epic, size = null, effort: Effort = "high")` and `refillEffort(text): Effort` (`backlog-standing.ts`): `refillEffort` reads an `**Effort:** X` line (backticks optional) inside the epic's `## Refill` section, `high` when there is none, and throws on a word that is no effort. `writeRefill` (`backlog-refill.ts`) passes `refillEffort(epicText)`. No standing epic has such a line yet.
- Test helpers that now default `effort: "high"`: `story()` in `scripts/lib/git-scenes/backlog.ts` and `file()` in `scripts/lib/backlog-files.test.ts`; the `cli-backlog` scenes pass `--effort high`. After a scene change, `npm run record-git -- <module>`.
- The phase line of `tmp/state/full-runs.jsonl` is written by `scripts/conduct.ts`, which the runner (`run-queue-procs.ts` 264, which passes `--effort launch.effort`), a runner session and `run-story --in-cloud` all launch.
- The migration's non-`high` stories, all `xhigh`: `decision-records`, `grammar-exceptions-audit`, `prose-in-step-judge-beginner`, `prose-in-step-judge-intermediate`, `prose-in-step-judge-advanced`, `run-background-waits`, `simplify-joins-adjective-swap`, `simplify-joins-front-joins`, `trait-tables-boxes`, `trait-tables-reach-scale`, `urgent-follow-ups`.

## Decisions settled

1. **How `effort` is required** (autonomous, code shape): the schema keeps it optional, since a done story has none; `validateFiles` reports a story not in `done/` with no `effort`, as it does `areas`, and `KEY_PROBLEMS.effort` drops *or left out*. Reason: the story asks to match `areas`.
2. **A story with no `effort` at launch** (autonomous, following the story): the runner and `conduct` refuse it with a message naming the story, and take no default. Reason: the story asks for no fallback, and the runner runs no `validateFiles`.
3. **`--owner`** (autonomous, script flags): takes a model only; a stored `MODEL/EFFORT` or `{model, effort}` reads as its model, as the story says.
4. **The migration's efforts** (autonomous, by `planning.md#choosing-effort`): chosen per story by its Definition of Done, never `max`; the non-`high` ones are under **Facts** and in the phase 1 report for the user's next refinement.
5. **How a standing epic names its refill owner's effort** (autonomous, code shape): an `**Effort:**` line inside `## Refill`, the bold-label shape of **Standing:**, **Areas:** and **Parallel:**; `high` without one. Reason: the story names the section but not the form, and the `## Refill` text already mentions efforts of its step agents, which a free-text read would mistake for the owner's. C7 documents it in `standing-epics.md#refill-work`.

## Decisions for the user

None.
