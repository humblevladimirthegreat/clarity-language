# story-effort-required

**Status:** IN PROGRESS, 2026-12-15. Phase 2 done (C4, C6); phase 3 starts at C7, the docs, the last cluster. *Decided by agent:* none; every decision so far is autonomous.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `npm test` fails on a story with no `effort` in `stories/`, passes on one in `done/` | C2 | holds |
| D2 `backlog new` without `--effort` exits 2; with it, `effort` in key order | C3 | holds |
| D3 every story file in `stories/` has an `effort`, in a commit of its own | C1 | holds |
| D4 the refill story the runner writes has an `effort` | C3 | holds |
| D5 the runner launches at the story's `effort`; `owner` setting and the UI form a model only | C4 | holds |
| D6 `conduct` with no `--effort` launches at the story's; `run-story` too; `session-builds.md` says a session build runs at the session's | C4, C7 | code holds; `session-builds.md` open (C7) |
| D7 each phase owner's run line has `effort` (not a session build's); `token-report --story` shows it | C4 | holds |
| D8 `backlog refine`: `effort` in **size against spent** with a done story's per-phase efforts; **above high** | C6 | holds |
| D9 `retro` agent file and `queues.md#retro-and-optimize` judge the effort; `auditor` agent file and `standing-epics.md#auditor` say what the auditor does | C7 | open |
| D10 `backlog.md`, `queues.md`, `standing-epics.md` say `effort` is required and who sets it | C7 | open |

## Done items that hold

- **D1** `scripts/lib/backlog-files.test.ts` (*reports an open story with no effort, and passes a done one with none*; *passes on the repo's own backlog*), phase 1.
- **D2** `scripts/backlog.test.ts` (`parseArgs(["new", "s"])` refused; *writes a story in an epic, in the canonical shape*), phase 1.
- **D3** commit `6b7a560ab`, the migration alone: 15 stories at `high`, 11 at `xhigh`, each `xhigh` with a `**Why \`xhigh\`:**` line.
- **D4** `scripts/lib/backlog-standing.test.ts` (`refillFileFront`, `refillEffort`) and `scripts/lib/backlog-refill.test.ts` (the written refill passes `validate`), phase 1.
- **D5** `scripts/run-queue.test.ts` (*each phase owner runs at its story's own effort, and a story with none stops before its phase starts*), `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/runner-ui.test.ts`, phase 2.
- **D6** (code) `scripts/conduct.test.ts` (*runs the owner at --effort when given, else at the story's own effort*); `run-story --in-cloud` runs `QueueRun` (`runInCloud`, `scripts/lib/run-story-deps.ts`), so it launches through `runPhases` and `conduct`, with no edit, phase 2.
- **D7** `scripts/lib/token-report-story.test.ts` (*prints each step's sessions…*: `effort xhigh`, `effort ?`), phase 2.
- **D8** `scripts/lib/backlog-refine.test.ts` and the `sizes` scene of `scripts/lib/git-scenes/backlog-refine.ts`, phase 2.

## Closed files

- `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`
- `scripts/backlog.ts`, `scripts/backlog.test.ts`
- `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/lib/backlog-refill.ts`
- `scripts/lib/git-scenes/backlog.ts`, `scripts/lib/git-scenes/cli-backlog.ts`, `scripts/lib/git-scenes/backlog-store-cli.ts`, `scripts/lib/git-scenes/backlog-refine.ts`, and every recording under `scripts/lib/git-answers/` this branch changed
- the 26 story files of commit `6b7a560ab` (`git show --stat 6b7a560ab`)
- `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-settings.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`, `scripts/lib/runner-settings-commands.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/runner-api.ts`, `scripts/lib/run-queue-world.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-fable.test.ts`
- `scripts/runner-ui.ts`, `scripts/runner-ui.test.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/backlog-panel.ts`, `scripts/runner-ui/cards.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/style.css`
- `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/lib/full-runs-line.ts`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`
- `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/test-doc-reads.json`

## Clusters left

- **C7 the docs** (D6's doc, D9, D10), docs only (Markdown outside `docs/grammar/`, so [a docs-only check](../../meta/procedures/conducting.md#docs-only): `npm run verify -- --since main`, no build):
  - `docs/meta/procedures/backlog.md`: `#frontmatter-fields` (`effort` required on a story not done, no *left out* clause, the example block shows it, who sets it: whoever writes the story, by `planning.md#choosing-effort`), `#story-checks` (names the check), `#refinement` (the effort column and **above high**, wording under **Facts**).
  - `docs/meta/procedures/queues.md`: `#the-settings` *Standing keys* `owner` bullet (`--owner MODEL`, the model only; each phase owner runs at its story's `effort`), every sentence that says a story's effort *wins over* the setting's, the runner UI's owner field, the stop for a story with no `effort`, `#retro-and-optimize` (the effort judgment of story item 8).
  - `docs/meta/procedures/standing-epics.md`: `#refill-work` (`--effort E` on `backlog new`; the `**Effort:**` line of `## Refill`, decision 5), `#auditor` (story item 9).
  - `docs/meta/procedures/planning.md` and `docs/meta/procedures/conducting.md`: any `backlog new` example gains `--effort E`.
  - `docs/meta/procedures/session-builds.md`: a session build runs at the session's own effort and writes no `effort` on its line; the session says when the story's `effort` is higher than its own.
  - `docs/meta/procedures/runs.md` (28): `--effort` only to override the story's.
  - `.claude/agents/retro.md` (story item 8), `.claude/agents/auditor.md` (story item 9).
  - The `npm run backlog -- new` line of each standing epic's `## Refill`, which `new` refuses without `--effort E`: `docs/backlog/epics/follow-ups.md` (99), `docs/backlog/epics/hygiene.md` (68), `docs/backlog/epics/optimization.md` (90).
  - Then grep `src scripts data docs .claude` for `MODEL/EFFORT`, `owner opus/`, `ownerEffort`, `wins over` and `left out` near `effort`, so no old reading is left.

## Open files

None.

## Facts

- `EFFORTS` and `type Effort` are in `scripts/lib/run-queue-state.ts`; `low medium high xhigh max`. `OwnerSetting = { model: string }`, `DEFAULT_OWNER = { model: "opus" }`; the checker stays `AgentSetting` (`{ model, effort }`, `--checker MODEL/EFFORT`, default `opus/high`; the retro runs at `medium`).
- `Story.effort` and `StoryFile.effort` stay optional in the type and the schema; `validateFiles` reports a story not in `done/` with none. Only tests and git scenes call it, so the launchers refuse a missing `effort` themselves.
- **The runner** (`runPhases`): before a phase, a story whose file (read from `main` at each phase, `runOf`) has no `effort` stops as a `story` stop: ``story <id> sets no `effort`, which its phase owners run at: set one of low, medium, high, xhigh, max in its front matter (backlog.md#frontmatter-fields, planning.md#choosing-effort)``. A story whose `DONE` is recorded goes on to its merge.
- **`--owner MODEL`** (`parseOwnerSetting`): help *the phase owner's model (default opus); each phase owner runs at its story's own `effort`*; a `MODEL/EFFORT` word is refused. The store's `owner` is `{ "model": … }`; an `owner` an older runner stored with an `effort` reads as its model (`ownerSchema` strips it), so no migration. The standing line reads `owner opus (default), checker opus/high (default), …`. The runner UI's owner input takes a `MODEL`; its title: *Each phase owner's model (opus); each runs at its story's own effort. Empty for the default*. The UI's effort cell and the next card show the story's `effort`, or `none` in the `warn` style; `ownerEffort` is gone from `/api/backlog`.
- **`conduct`**: `--effort` has no default and overrides the story file's own `effort` (`launchEffort(given, name, storyText)`); with neither it exits 2: ``conduct: story <id> sets no `effort`; set one of … in its front matter (backlog.md#frontmatter-fields), or give --effort``. The start line records `effort`.
- **The run line**: `runLineSchema` has `effort` (optional): the effort the phase owner ran at; missing on an older line (unknown) and on a session build's. `token-report --story` prints `effort X` on each phase owner's session line, `effort ?` when the line keeps none.
- **`backlog refine`**: `refineReport(backlog, ledgerFile?, run = gitRaw, runsFile?)`, `runsFile` defaulting to `<root>/tmp/state/full-runs.jsonl`. Sentences the leaf proposed for `backlog.md#refinement`: "**size against spent** shows each story's `effort` beside its `size`, and for a done story the efforts its phases ran at, from their run lines in phase order (`phases at high, high/xhigh`: a phase's distinct efforts joined by `/`, `?` for a line that kept none)." and "**above high** lists each story not done at `xhigh` or `max`, with its epic's file name or `lone`, for you to confirm its effort." The section's heading in the report is `above high, efforts for the user to confirm:`, placed after **size against spent**; `none` when empty.
- `npm run backlog -- new ID --effort LEVEL` is required: without it, exit 2 with ``give --effort, the effort its phase owners run at: low, medium, high, xhigh, max (`planning.md#choosing-effort`)``. `refillEffort(text)` reads an `**Effort:** X` line inside a standing epic's `## Refill`, `high` without one; no standing epic has one yet.
- The migration's non-`high` stories, all `xhigh`: `decision-records`, `grammar-exceptions-audit`, `prose-in-step-judge-beginner`, `prose-in-step-judge-intermediate`, `prose-in-step-judge-advanced`, `run-background-waits`, `simplify-joins-adjective-swap`, `simplify-joins-front-joins`, `trait-tables-boxes`, `trait-tables-reach-scale`, `urgent-follow-ups`.

## Decisions settled

1. **How `effort` is required** (autonomous, code shape): the schema keeps it optional, since a done story has none; `validateFiles` reports a story not in `done/` with no `effort`, as it does `areas`. Reason: the story asks to match `areas`.
2. **A story with no `effort` at launch** (autonomous, following the story): the runner stops it (a `story` stop) and `conduct` refuses it (exit 2), each naming the story, with no default. Reason: the story asks for no fallback, and the runner runs no `validateFiles`.
3. **`--owner`** (autonomous, script flags): takes a model only and refuses `MODEL/EFFORT`; a stored `{model, effort}` reads as its model, as the story says.
4. **The migration's efforts** (autonomous, by `planning.md#choosing-effort`): chosen per story by its Definition of Done, never `max`; the non-`high` ones are under **Facts**.
5. **How a standing epic names its refill owner's effort** (autonomous, code shape): an `**Effort:**` line inside `## Refill`, `high` without one. C7 documents it in `standing-epics.md#refill-work`.
6. **The runner UI's effort for a story with none** (autonomous, display): `none` in the `warn` style, with a title saying the runner stops it, since no fallback exists to show muted.
7. **The refine rendering** (autonomous, display): a done story's phases as `phases at high, high/xhigh`, a phase's distinct efforts joined by `/`, `?` for a line with none.

## Decisions for the user

None.
