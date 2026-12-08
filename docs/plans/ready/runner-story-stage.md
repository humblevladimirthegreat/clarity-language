# Runner: one stage word for a story, and `merging` renamed `finishing`

**Status:** READY, 2026-12-08, planned by the run queue.

**Story:** `runner-story-stage.md`

**Related:** [queues.md](../../meta/procedures/queues.md), [backlog.md](../../meta/procedures/backlog.md), [code-layout.md](../../meta/code-layout.md), `scripts/lib/backlog.ts`, `scripts/lib/runner-status.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/lib/run-story-watch.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Two phases, each one wave of three units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 renames the status `merging` to `finishing` across the code, its tests and the docs, with the reader alias (`runner-story-stage.md#the-design`, item 5); beside it, a new unit writes the browser-safe `storyStage` module and its table test (item 1, the table of item 2) and adds the `step` field to the cloud record's `seen`, and a docs unit writes `queues.md` and `backlog.md` to the design (item 6) and the follow-up item. Phase 2 makes every view go through `storyStage`: the `--status` lines and the cloud `--status` line, the runner UI page, and the watcher's `step` with the backlog's `--status` lines (items 1 to 4). At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

The story is runner tooling only (design authority *none*). No unit touches `docs/grammar/`, `say-*.md`, `english.md`, `src/english-helper/` or `src/realize/`, and none adds a doc example, so there is no style tail, no recall check (paused) and no round-trip check.

### Fixed for every unit

Where the code stands today (checked 2026-12-08).

- **The status.** `StoryStatus` `scripts/lib/backlog.ts` 21, `STORY_STATUSES` 22; the story-file reader is `readStory` 240, which checks the front matter in `storyFront` 191 (the unknown-status refusal is 195); `setStoryStatus` 281 refuses an unknown status on a write (282). The run-state union in `scripts/lib/run-queue-life.ts`: `mergingSchema` 99–100 (`z.literal("merging")`), in `lifeSchema` 131, `type Merging` 140, `Open` 143, `toMerging` 295–297, `toDone` 301, `setRefill` 368, `toMergeStep` 373, a status switch 414. `toMerging` is called at `scripts/lib/run-queue-phases.ts` 17 and 40; `finishMerging` is `scripts/run-queue.ts` 298, 329, 438 and 1292. Every status `switch` ends in `assertNever`, so `tsc` names a missed `case`.
- **The word `merging` that means the act of merging stays:** `scripts/run-queue.ts` 197, `scripts/lib/run-queue-slots.ts` 60, `scripts/lib/run-queue-life.ts` 294, `scripts/lib/run-queue-phases.ts` 207 and 475, `scripts/site-redirects.json`, and the merge step's badge word (`END_STEP_WORDS.merge`, `scripts/runner-ui/page.ts` 354). Every other `merging` in `scripts/` is the status: in source 12 files, about 70 occurrences (comments, `case`s, `narrow(…, "merging")`, the commit message `merging: the retro and the optimize are recorded` at `run-queue-phases.ts` 349, the log `reached merging in the cloud` 347, the `--land` refusal `says running, not merging` at `run-story-watch.ts` 242–243); in tests 17 files, every occurrence (helpers `merging()`, fixture ids `s-merging`, expected commit messages `<id>: merging`). No JSON fixture holds the status.
- **The end steps.** `END_STEPS` (`audit`, `retro`, `optimize`, `merge`) and `EndStep` are `scripts/lib/runner-lock.ts` 27–28. `nextEndStep(refill, state, skipRetro)` is `scripts/lib/runner-status.ts` 209–213, not exported: it returns the first of `audit` (only for a refill), `retro`, `optimize` (both skipped under `skipRetro`) that `state.spent` does not record, else `merge`; its one caller is 136 (`idleStep` 190–202, for an idle story whose file says `merging`).
- **The `--status` text** (`runner-status.ts`): `runnerLine` about 233–257: `idleText` 248 `, idle with no slot: <id> (<status>, goes on at <step or phase P>)`; a slot 255 `, at <id> (<status>[: <step>], phase <P>)[, held for <by>: <paths>]`; held off a slot 256 `, <id> held off a slot for <by> (<status>, phase <P>): <paths>`. `RunnerSlot` 34–45 (`id`, `epic`, `status`, `step`, `phase`, `phases`, `rest`, `stop`, `held`, `reload`); slots built 102–108 (`step` from the lock), held 112–118, idle 131–138; `skipRetro` read from the settings at 126–128. The backlog's lines come first (`scripts/lib/run-queue-status.ts`, `storyLine` 187–189: `  <id>: <status>[ at phase P[ (rest)]][, stopped|parked: <reason>]; ready|blocked …`; the `done` filter 31–41). The cloud line is `cloudLines` in `scripts/lib/run-story-record.ts` 226: `branch <seen.status> phase <P>` or `branch not seen`. Tests: `scripts/lib/runner-status.test.ts` 70–80, 89–98 (the cloud line), 101–106, 109–123, 126–137, 140–147, 205–214.
- **The page** (`scripts/runner-ui/page.ts`, 1054 lines, bundled by esbuild for the browser at `scripts/runner-ui.ts` 89; its own copies of the API types `Stop` 33, `RunnerSlot` 35–47, `RunnerStatus` 49–68, `BacklogStoryView` 70–91): `END_STEP_WORDS` 354, `slotStep` 360–377, `slotPhase` 380–385, `slotCards` 392–412 (no-slot cards 394, off-slot 409), `idleStep` 418–421, `storyCard` 427–440 (the `status` row 432, the held row 436), `cloudCard` 335–346, `epicSummary` 591–608 (called 651), `renderBacklog` 610–707 (the epic head's `running` badge 626 and 646, the item card's `running-item` class 653, the status cell 671–673, the row's `live` class 679). In `scripts/runner-ui/cloud-view.ts` (no imports, its own `CloudView` with `seen` at 21): `effectiveStop` 57–59, `cloudStep` 71–84, `cloudRows` 93–108, `LiveStory` 122, `liveStories` 129–136, `backlogWhere` 142–146. Nothing tests `slotStep`, `storyCard`, `epicSummary` or the status cell; `scripts/runner-ui.test.ts` (563 lines) tests the pure helpers of `cloud-view.ts` at 444–520 and the JSON API at 102–420.
- **The watcher** (`scripts/lib/run-story-watch.ts`): `readBranch` 71–97 reads the branch's story file and its state file in one pass (`Branch.state.spent` is there); `landable` 106–108; `mergeBranch` 235–243; `watchStory` 357 writes `seen: { tip, status, phase, stop, at }` at 412. The record's schema is `scripts/lib/run-story-record.ts` 40 (doc 16, which wrongly says the status is the state file's: it is the story file's). Tests of `seen`: `scripts/run-story.test.ts` 541–549, 593, 606–623; `scripts/lib/run-story-record.test.ts` 95–104, 156–176.
- **Browser safety.** `page.ts` imports only `marked` and the `scripts/runner-ui/` modules; nothing checks the bundle for Node APIs but the esbuild call itself, and `npm run typecheck` checks `scripts/runner-ui` with its own `tsconfig.json` (DOM lib). So `scripts/lib/story-stage.ts` imports nothing at run time and nothing at all from a module that uses Node APIs (`runner-lock.ts`, `backlog.ts`, `runner-status.ts` all do).

The decisions the units build on:

- **The module** `scripts/lib/story-stage.ts` (S1, phase 1) exports, with no Node API and no import of a Node module (not even `import type`):
  - `END_STEPS` and `type EndStep` (it becomes their home; V1 makes `runner-lock.ts` re-export them in phase 2), and `END_STEP_WORDS` (`audit` → `auditing`, `retro` → `retro`, `optimize` → `optimizing`, `merge` → `merging`).
  - `nextEndStep(refill: boolean, spent: readonly { step: string }[], skipRetro: boolean): EndStep`, the rule of `runner-status.ts` 209–213 over a `spent` list. In phase 1 the copy in `runner-status.ts` stays; V1 removes it in phase 2, so the rule has one home when the story lands.
  - `type StageInput = { status: string | null; step: EndStep | null; phase: string | null; rest: boolean; stop: { parked: boolean } | null; held: { by: string; paths: readonly string[] } | null; idle: boolean; running: boolean; cloud: boolean }`: `status` is the story file's (a cloud story's branch's, `null` when the file is unreadable or, for a cloud story, not read yet), `step` the end step (the lock's for a slot, `nextEndStep`'s for an idle story, `seen.step` for a cloud story), `idle` a story under way with no slot, `running` whether a local runner runs.
  - `type Stage = { word: string; tone: "ok" | "warn" | null; title: string }` and `storyStage(input: StageInput): Stage`, by the table of `runner-story-stage.md#the-design` item 2, in this order: a local `status` `null` gives `unreadable` (warn); a stop gives `stopped at X` or `parked at X` (warn), where X is the word the story would show without the stop, less a ` (rest)` ([Open decisions](#open-decisions) 1); `held` gives `held` (warn); `idle` gives `goes on at <step, else phase, else its first phase>`, plus ` on the next launch` when `running` is false (warn); then by status: `todo` `planning`, `planned` `starting` (a cloud story not read yet, too), `running` its phase with ` (rest)` when `rest` (`ok`; `starting` with no phase), `finishing` `END_STEP_WORDS[step ?? "merge"]` (`ok`), any other status the status itself (no tone). The title is always `status: <status>` (`status: unreadable` for `null`, `status: not read yet` for a cloud story not read), followed for a held story by `; held for <by>: <paths>`.
- **The `--status` formats after phase 2** (D1 writes them in phase 1, V1 and V3 build them in phase 2): a slot `, at <id> (<stage>)[, held for <by>: <paths>]`; held off a slot `, <id> held off a slot for <by>: <paths>`; idle `, idle with no slot: <id> (<stage>)` (so `(goes on at retro)`, or `(goes on at retro on the next launch)` while no runner runs); the cloud line's `branch <stage>` in place of `branch <status> phase <P>` (`branch not seen` stays); a backlog line for a story under way (`running` or `finishing`) `  <id>: <stage>[: <stop reason>]; ready|blocked …`, any other story as today.
- **The cloud step.** The watcher records `seen.step`: for a branch whose story file says `finishing`, `nextEndStep(spec.kind === REFILL_KIND, branch.state.spent, false)`, else `null` ([Open decisions](#open-decisions) 2). The field is optional in the schema, so a record written before it still parses.
- **The page's views** (V2, phase 2) each call `storyStage`: the slot, off-slot and no-slot cards (badge word, tone and title; the `status` row goes), the cloud card (`cloudStep` builds a `StageInput` from the record: `status` from `seen.status`, `step` from `seen.step`, `phase` from `seen.phase`, `stop` from `effectiveStop`, `held` from `held`, `cloud` true), the backlog status cell (a story under way: its stage word, plus `(in cloud)` for a cloud one; a held cloud launch: its file status plus `(in cloud, held)`; any other: its file status as today), the epic head's badge and the row highlight (**under way**), and `epicSummary` (a story under way counts under its stage word, any other under its file status: `1 retro, 2 todo`).

### Phases

- **Phase 1, the rename, the module, the docs.** Units: R1, S1, D1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: R1 holds every code and test file that names the status; S1 holds only new files plus the `seen` type in `run-story-record.ts` and `cloud-view.ts`, neither of which names the status; D1 holds the docs and `docs/backlog/follow-ups.md`. They share no file.
  - S1 writes the module against `status: string`, so it needs nothing of R1's rename; D1 writes from the story's design and [fixed for every unit](#fixed-for-every-unit), not from either diff.
  - The phase ends here because every unit of phase 2 builds on the renamed status and on `story-stage.ts`.
  - `brief` warns `split` on R1. It stands: the rename changes one type and one schema that every file on its list reads, so no part of it compiles or tests without the rest. R1 does the mechanical part by a script to stay inside its tool calls. The `split` warning on S1 stands too: its four files are one new module, its test, and the one type field of `seen` in its two declarations.
- **Phase 2, every view through `storyStage`.** Units: V1, V2, V3. Then the steps in [after each merge](#after-each-merge), then [the Definition of Done](#the-definition-of-done).
  - Ownership: V1 holds `runner-status.ts`, `runner-lock.ts`, `run-story-record.ts` and their tests (the cloud `--status` line is asserted in `runner-status.test.ts`, so its producer is V1's); V2 holds the page's files and `scripts/runner-ui.test.ts`; V3 holds the watcher, the backlog's `--status` lines and their tests. They share no file; each imports `story-stage.ts`, which none edits.
  - V3 writes `seen.step` into the field S1 added; V2 reads it through the page's `CloudView` S1 extended. None needs another's output.
  - `brief` warns `split` on V1, V2 and V3. It stands: each unit is one view's producer with the tests that assert its output, and splitting a producer from its test leaves one of the two worktrees red.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

**R1 Rename the status `merging` to `finishing`, with the reader alias** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/backlog.md` (*Stories*, the `status` bullet), `docs/meta/procedures/queues.md` (*The loop*, for what the status covers). One worker finishes it although it lists 29 files: the edit is one word's rename, made by one script over the list, and every file must change together for `tsc` and the tests to pass; the hand work is reading the diff and restoring the six acts of merging.
(1) Item 5 of `runner-story-stage.md#the-design`: rename the status in `StoryStatus` and `STORY_STATUSES`, the run-state union and every name built on it (`mergingSchema` → `finishingSchema`, `Merging` → `Finishing`, `toMerging` → `toFinishing`, `finishMerging` → `finishEnd`, after a grep that the new names are free), every `case`, `narrow(…)`, comment, log and message that means the status (the commit message `finishing: the retro and the optimize are recorded`, the log `reached finishing in the cloud`, the `--land` refusal `says running, not finishing`), and `slotStep`'s `case` in `page.ts` 370 with its comment 353. Keep every occurrence [fixed for every unit](#fixed-for-every-unit) lists as the act of merging. Grep `scripts/` once for a reader of the `merging:` commit prefix (a `--grep` or a regex over commit subjects) and rename it with the writer. Do the mechanical part with a script in `tmp/scratch/` over the files listed, then read `git diff` and restore the acts of merging.
(2) The alias, the first sub-bullet of item 5: in `storyFront` (`backlog.ts` 191), before the status check, read a front matter `status` of `merging` as `finishing`, with a comment saying why (the old runner that runs this story writes `merging` into its file after the last phase, and the verify before the merge reads it with this code); `STORY_STATUSES`, `StoryStatus` and `setStoryStatus` do not accept `merging`. Add one test in `scripts/lib/backlog.test.ts`: a story file that says `merging` loads as `finishing`, and the backlog check passes it.
(3) The tests: rename every status `merging` in the 17 test files on the **May edit** line (helpers `merging()` → `finishing()`, fixture ids `s-merging` → `s-finishing`, test names, expected messages and commit subjects, regexes such as `\(merging: retro`), so each tests the renamed status.
(4) Run `grep -rn '"merging"' scripts/` and `grep -rn "merging" scripts/ --include=*.ts`, and give in the report each hit left and why (the alias and its test, an act of merging).
Run `npm test -- scripts/lib/backlog.test.ts scripts/lib/run-queue-life.test.ts scripts/lib/run-queue-merge.test.ts scripts/run-story.test.ts scripts/run-queue-cloud.test.ts scripts/lib/runner-status.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/backlog.ts`, `scripts/lib/backlog-queue.ts`, `scripts/run-queue.ts`, `scripts/run-story.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-story-watch.ts`, `scripts/runner-ui/page.ts`, `scripts/run-story.test.ts`, `scripts/backlog.test.ts`, `scripts/runner-ui.test.ts`, `scripts/run-queue-cloud.test.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-life.test.ts`, `scripts/lib/run-queue-store.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/run-queue-slots.test.ts`, `scripts/lib/backlog-queue.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/run-queue-rebase.test.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/lib/run-queue-leftover.test.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-queue-npm-ci.test.ts`.

**S1 The `storyStage` module, its table test, and `seen.step`** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/code-layout.md` (*Browser entries*, for why the module imports nothing Node).
(1) Items 1 and 2 of `runner-story-stage.md#the-design`: write `scripts/lib/story-stage.ts` with the exports in [fixed for every unit](#fixed-for-every-unit) (the module bullet), each with a doc comment, and a header sentence saying the runner UI bundles it and the `--status` lines call it. `nextEndStep` copies the rule of `runner-status.ts` 209–213 over a `spent` list; do not edit `runner-status.ts` or `runner-lock.ts` (R1's; V1 moves the callers in phase 2).
(2) The story's first Definition of Done bullet (`runner-story-stage.md#definition-of-done`): a table test, `scripts/lib/story-stage.test.ts`, with one case per row of the item 2 table (planning; starting; held with its title; `P2` and `P2 (rest)`; `auditing`, `retro`, `optimizing`, `merging`; `stopped at P2` and `stopped at retro`; `parked at P2`; `goes on at retro` with and without `on the next launch`; `unreadable`), each case asserting word, tone and title (`status: finishing` and the like), plus a cloud story at `finishing` with `retro` unrecorded (`step` from `nextEndStep`) that reads `retro`, a cloud story not read yet, and `nextEndStep` for a refill, under `skipRetro`, and with every step spent.
(3) Item 4's record: add `step` to `seen`, optional and nullable (`z.enum(END_STEPS).nullable().optional()`, with `END_STEPS` from the new module), in `scripts/lib/run-story-record.ts` 40, and fix its doc comment 16 (the status is the branch's story file's; `step` is the end step it goes on at). Add `step?: EndStep | null` to the hand-written `CloudView.seen` in `scripts/runner-ui/cloud-view.ts` 21 (`import type { EndStep }` from `../lib/story-stage.ts`). Change no behavior there.
(4) Check the module is browser-safe: `npm run typecheck` (it typechecks `scripts/runner-ui` with the DOM lib) and a bundle with esbuild `platform: "browser"` from a script in `tmp/scratch/`.
Run `npm test -- scripts/lib/story-stage.test.ts scripts/lib/run-story-record.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`, `scripts/lib/run-story-record.ts`, `scripts/runner-ui/cloud-view.ts`.

**D1 The docs, and the follow-up item** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, *A story in the cloud*, *The loop*); `docs/meta/procedures/backlog.md` (*Stories*, *Follow-ups*); `docs/meta/doc-style.md` for wording.
(1) Item 6 of `runner-story-stage.md#the-design`: in `docs/meta/procedures/queues.md`, the runner UI paragraph (line 28, anchor `the-runner-ui`) lists step words for slot cards, no-slot cards and cloud cards, and the backlog's **running** reading. Replace them with one description of the stage word and its table (item 2), say that every stage badge's title gives the file's status (`status: finishing`), that the slot card has no `status` row, that the backlog cell shows the stage word with `(in cloud)` or `(in cloud, held)`, that the epic head's badge and the row highlight say **under way**, and that the epic's line counts stories by stage (item 3). Update the `--status` line formats the page quotes (line 28's idle line; line 150's held-off-a-slot line) to the formats in [fixed for every unit](#fixed-for-every-unit), and say the cloud card reads the end step like a local story (item 4).
(2) Item 5's docs: the status `merging` becomes `finishing` at `queues.md` 64 (first occurrence), 66, 82 and 135, and in `docs/meta/procedures/backlog.md` 30 (the `status` bullet). The acts of merging stay (`queues.md` 64's second, 150, 152). `docs/meta/procedures/runs.md` does not name the status; `docs/meta/design-decisions.md` 163 and `docs/meta/optimization-ledger.md` 823 and 827 are acts of merging and stay.
(3) Append one item at the end of `## Items` in `docs/backlog/follow-ups.md` (the heading is line 9; the item format is line 7), dated 2026-12-08, found in `runner-story-stage.md` P1: drop the read alias that takes a story file's `merging` as `finishing` in `storyFront` (`scripts/lib/backlog.ts`) and its test in `scripts/lib/backlog.test.ts`, since once `runner-story-stage` is `done` no story file says `merging`.
Run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, `docs/backlog/follow-ups.md`.

**V1 The runner's `--status` lines and the cloud line through `storyStage`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, the `--status` bullet and the runner UI paragraph).
(1) Item 1 of `runner-story-stage.md#the-design` for the CLI: `runnerLine` (`runner-status.ts`) prints each slot, held-off-a-slot and idle story with the `--status` formats in [fixed for every unit](#fixed-for-every-unit), building each `StageInput` from the `RunnerSlot` (`idle` true for the idle list, `running` from the status). No line prints the file's status beside the stage word. Remove `nextEndStep` and `idleStep`'s status mapping from `runner-status.ts`: the idle list calls `nextEndStep` from `scripts/lib/story-stage.ts` with `state.spent`. Update the doc comments at about 57, 174, 189, 205 and 226.
(2) Make `scripts/lib/runner-lock.ts` take `END_STEPS` and `EndStep` from `story-stage.ts` and re-export them, so the order has one home.
(3) The cloud line: `cloudLines` (`scripts/lib/run-story-record.ts` 226) prints `branch <stage>` from `storyStage` (a `StageInput` from `seen`, `cloud` true, `stop` from `effectiveStop`, `held` from the record), `branch not seen` as today.
(4) Tests: update `scripts/lib/runner-status.test.ts` (70–80, 89–98, 101–106, 109–123, 126–137, 140–147, 205–214) and `scripts/lib/run-story-record.test.ts` (156–176) to the new lines, and add a case in `runner-status.test.ts`: a `finishing` story in a slot at `retro` prints `at <id> (retro)`, and no `--status` line holds `finishing` (the story's second Definition of Done bullet, for `--status`).
Run `npm test -- scripts/lib/runner-status.test.ts scripts/lib/run-story-record.test.ts scripts/lib/runner-lock.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/runner-status.ts`, `scripts/lib/runner-lock.ts`, `scripts/lib/run-story-record.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-story-record.test.ts`, `scripts/lib/runner-lock.test.ts`.

**V2 The runner UI page through `storyStage`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*Starting, stopping, resuming*, the runner UI paragraph); `docs/meta/code-layout.md` (*Splitting a file*).
(1) Items 1 to 3 of `runner-story-stage.md#the-design` on the page, as the page's views bullet in [fixed for every unit](#fixed-for-every-unit) says: delete `END_STEP_WORDS`, `slotStep` and `idleStep` from `page.ts`; every card's badge takes word, tone and title from `storyStage` (the badge element gets the title); `storyCard` drops the `status` row; `cloudStep` (`cloud-view.ts`) goes through `storyStage`; `LiveStory` gains `step` (the slot's `step`, a cloud record's `seen.step`) so the backlog cell and `epicSummary` can call `storyStage`; `backlogWhere` gives `in cloud` or `in cloud, held` only, never a status; the epic head's badge reads **under way** and the row's highlight says it (a title on the `live` row); `epicSummary` counts by stage.
(2) The story's second Definition of Done bullet (`runner-story-stage.md#definition-of-done`): put the pure parts out of `page.ts`, the card badge with its rows and the backlog status cell's text, into a new `scripts/runner-ui/stage-view.ts` (no DOM, no Node; `page.ts` renders what it returns), and test it in `scripts/runner-ui.test.ts`: a `finishing` story at `retro` in a slot shows the badge `retro` titled `status: finishing` and no row holding `finishing`; its backlog cell reads `retro`; a cloud one reads `retro (in cloud)` from `seen.step`; `epicSummary` counts it as `1 retro`. Update the `cloud-view.ts` tests at 444–520 (`cloudStep`, `liveStories`, `backlogWhere`) to the new words.
(3) Run `npm run typecheck`, since `scripts/runner-ui` has its own `tsconfig.json`.
Run `npm test -- scripts/runner-ui.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/runner-ui/page.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui/style.css`, `scripts/runner-ui.test.ts`.

**V3 The watcher's `seen.step`, and the backlog's `--status` lines** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/procedures/queues.md` (*A story in the cloud*).
(1) Item 4 of `runner-story-stage.md#the-design`: where `watchStory` writes `seen` (`run-story-watch.ts` 412), also write `step` by the cloud step bullet in [fixed for every unit](#fixed-for-every-unit), calling `nextEndStep` from `scripts/lib/story-stage.ts` (no copy; `REFILL_KIND` from `scripts/lib/backlog-standing.ts`). `readBranch` already reads `branch.state.spent`, so add no git call. Update the doc comments at 2, 106, 159, 232 and 354 if R1 left them naming the old status.
(2) Item 1 for the backlog's lines: `storyLine` (`scripts/lib/run-queue-status.ts` 187–189) prints a story under way (`running` or `finishing`) as `  <id>: <stage>[: <stop reason>]; …` from `storyStage`, its `step` from `nextEndStep` over its state's `spent` ([Open decisions](#open-decisions) 3; `skipRetro` read from the settings as `runner-status.ts` 126–128 reads it). Any other story prints as today.
(3) Tests: `scripts/run-story.test.ts` 541–549 and 593 expect `seen.step` (`null` while `running`, `retro` at `finishing` with the retro unrecorded, `optimize` once it is); `scripts/lib/run-queue-status.test.ts` gets a case for a `finishing` story at `retro` (`<id>: retro; …`) and one for a stopped `running` one. Update any line of `scripts/run-queue.test.ts` that asserts the backlog's `--status` text.
Run `npm test -- scripts/run-story.test.ts scripts/lib/run-queue-status.test.ts scripts/run-queue.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/lib/run-story-watch.ts`, `scripts/lib/run-queue-status.ts`, `scripts/run-story.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/run-queue.test.ts`.

### After each merge

1. `npm run test-doc-reads -- --write` for any new test file that `npm run test-doc-reads` lists as reading a doc.
2. The full `npm run verify` against the phase's baseline. It runs the tests, so run no separate `npm test`.
3. Phase 2 only: `npm run typecheck`; then reread the `queues.md` lines D1 wrote (the runner UI paragraph and the `--status` formats) against what V1, V2 and V3 built, and fix what drifted, as one commit.

### The Definition of Done

At the end of phase 2, the story's Definition of Done (`runner-story-stage.md#definition-of-done`):

- The table test for `storyStage` (S1) and the slot card and backlog cell test (V2) pass.
- `grep -rn '"merging"' scripts/` finds only the read alias in `storyFront` and its test. Phase 1 runs it too, and its report names each hit left.
- A story file that says `merging` loads as `finishing` and the backlog check passes it (R1's test).
- `npm run verify` passes and `npm run typecheck` passes.

### Rule digest (pasted into every brief)

> - The design is the story's (`runner-story-stage.md#the-design`); the names, signatures, formats and rules in the plan's [fixed for every unit](#fixed-for-every-unit) list are settled. The word *merging* stays wherever it means the act of merging a branch, and as the badge word of the merge step.
> - `scripts/lib/story-stage.ts` imports no Node module, not even as a type: the runner UI bundles it for the browser.
> - A unit that needs to change a file beyond its **May edit** list, or a signature of `story-stage.ts` it does not own, stops and reports.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Never read `scripts/run-queue.ts`, `scripts/runner-ui/page.ts`, `scripts/run-story.test.ts` or `scripts/run-queue.test.ts` whole.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`).
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for each test file you wrote or changed (files, never a directory); never the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **interfaces** (exports added or changed, with their signatures), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json` and every `*.generated.ts`.

### Checks

- **At the start of each phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add` for the wave.
- **Each unit:** its scoped check, `npm run verify -- --changed`, and the test files its items name, before its commit.
- **After each phase's merge:** the steps in [after each merge](#after-each-merge); in phase 2, then [the Definition of Done](#the-definition-of-done).

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit that changes nothing makes no commit.

- **Phase 1:** about five: R1, S1, D1, the test-doc-reads record if any, the consolidation.
- **Phase 2:** about six: V1, V2, V3, the test-doc-reads record if any, the `queues.md` touch-up, the consolidation (the plan's removal when it lands).

Messages start `runner-story-stage R1:` and so on (`runner-story-stage phase 1:` for a consolidation), then the co-author line.

## Open decisions

1. **Where a stop is when a story has no phase and no end step.**
   - The table gives `stopped at P2` and `stopped at retro`; a story stopped while it was planned or before its first phase has neither.
   - **Recommendation:** X is the word the story would show without the stop: `stopped at planning`, `stopped at starting`, `parked at P2` (a rest's ` (rest)` dropped).
   - Class: autonomous.
2. **`skipRetro` for a cloud story's step.**
   - The local settings' `skipRetro` says nothing about a cloud run, and a cloud story lands only with its retro recorded (`landable`, `run-story-watch.ts` 106–108).
   - **Recommendation:** the watcher passes `false`.
   - Class: autonomous.
3. **The end step on the backlog's `--status` lines.**
   - `storyLine` reads the backlog and the state files, not the runner lock, which gives a slot's step.
   - **Recommendation:** take the step from `nextEndStep` over the state's `spent`, as an idle story's is taken; it names the first end step not yet recorded, which is the step under way or the next.
   - Class: autonomous.
