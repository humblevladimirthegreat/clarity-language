**Status:** IN PROGRESS, 2026-12-18, phase 1 ended.
**Landable cut:** none (C3 is unbuilt: `conducting.md` and `phase-owner.md` teach a `--final` launch and a `- Split:` report that the runner neither passes nor takes yet).

## Work map

- D1 (handoff check: a landable field per cluster, the `Landable cut` line, tests): C1, holds.
- D2 (the runner launches the phase at `phaseCap`, its rest and fixes, with `--final`, both transports, test): C3, open.
- D3 (`conduct --final`: the prompt's paragraph, the session request, `--help`, test): C2, holds.
- D4 (`DONE` with `- Split: <id>` accepted, logged, in the merge note; a bad split stops the story; tests): C3, open.
- D5 (the split's story gets the parent's priority plus 0.001 by `runner`, none when the parent has none; test): C3, open.
- D6 (each dependent of the parent also waits on the new story once the split merges; test in and outside the epic): C3, open.
- D7 (`backlog.md#who-sets-a-priority` and `#frontmatter-fields` or `#links`): C5, open.
- D8 (`--status` and the runner UI list a cap split with no priority as waiting on one): C3 (key and block text), C4 (status test, UI mark), holds.
- D9 (a final phase's `HANDOFF` still parks at the cap; the text says no landable cut was reached and quotes the handoff's line): C3, open.
- D10 (`conducting.md`: landable cluster ends in the work map and handoff sections, the cut's own section, its decision class): C5, holds.
- D11 (`.claude/agents/phase-owner.md`: the final phase's rule in a line pointing to the cut's section): C5, holds.
- D12 (`runs.md#phase-report` names `- Split:`; `queues.md` the loop step 4 and a parked story, `planning.md#phases`: the cap cuts first): C5, open.
- D13 (decision 1 built as its User decision says): C3 (the staged priority), open; C4's half holds.
- D14 (decision 2 built as its User decision says: a split only at the phase cap): C3 (the runner refuses a split outside the final phase), open; `conducting.md#cap-cut` already says only the cap cuts.
- D15 (`npm run verify -- --changed` and `npm test` pass): C6, open.

Clusters, each with whether the branch merges once its commits are in:

- C1 (D1): not landable (its check asks for fields the runner-side docs of C5 still leave out of `queues.md#the-handoff-check`; done).
- C2 (D3): not landable (the runner does not pass `--final` until C3; done).
- C3 (D2, D4, D5, D6, D9, D13, D14): not landable (C5's `runs.md`, `queues.md`, `planning.md` and `backlog.md` still say the cap only parks).
- C4 (D8, D13): not landable (the runner writes no `capSplit` until C3; done).
- C5 (D7, D10, D11, D12, D14): landable.
- C6 (D15): landable.

## Done items that hold

- D1: phase 1, `scripts/lib/handoff-check.test.ts`.
- D3: phase 1, `scripts/conduct.test.ts` (`--final` with a rest and either fix, the session request's prompt; `conduct --help` lists the flag).
- D8: phase 1, `scripts/lib/backlog.test.ts` (the block text), `scripts/lib/run-queue-status.test.ts` (the `--status` line), `scripts/runner-ui.test.ts` (the mark).
- D10: phase 1, `docs/meta/procedures/conducting.md` (task `cap-cut`; `#phases` preflight; `#consolidate` table and Status lines; `#decision-classes` Scope; `## The cut at the phase cap`).
- D11: phase 1, `.claude/agents/phase-owner.md` (*Stages* and *Phase report*).

## Closed files

- `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-files.test.ts`
- `scripts/lib/handoff-check.ts`, `scripts/lib/handoff-check.test.ts`, `scripts/lib/run-queue-world.ts`
- `scripts/conduct.ts`, `scripts/conduct.test.ts`
- `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui.test.ts`, `scripts/runner-ui/cards.ts`, `scripts/runner-ui/story-marks.ts`, `scripts/runner-ui/story-viewer.ts`
- `docs/meta/procedures/conducting.md`, `.claude/agents/phase-owner.md`

## Clusters left

1. C3 (D2, D4, D5, D6, D9, D13, D14), ~49k: `scripts/lib/run-queue-phases.ts` (`runPhases` 48-182, `PhaseLaunch` 192-207, `capPark` 251-258, `merge` 361-411, `closeOnBranch` 413-430 with its `commitChanges` at 428, `logAreaNotes` 553-571), `scripts/lib/run-queue-procs.ts` (`runPhase` 335-370), `scripts/lib/run-queue-state.ts` (beside `reportOutcome` 164-174), `scripts/run-queue.test.ts` (the phase-cap test 254-262; `branchCommits` 33-35 reads the run branches' commits), and `scripts/lib/run-queue-merge.test.ts` (31-49, the close commit) if the close commit's test belongs there. What to build:
   - `PhaseLaunch.final` (boolean), set `phaseNumber(phase) === phaseCap` in `runPhases`; the fix launch spreads it. Move `runPhase`'s argv into an exported `phaseArgs(id, phase, launch)` that adds `--final`, and test it with `--transport session` and without.
   - `reportSplit(report: string): string | null` in `run-queue-state.ts`: the `- Split: <id>` field, bold or plain, backticks dropped.
   - In `runPhases`, after `dirtyCheck`: a split on any outcome but `DONE`, or on a phase whose number is not `phaseCap`, stops the story (`stopEnded`) with the reason; a split whose `docs/backlog/stories/<split>.md` is missing in the run worktree, or whose `from` is not this story, stops it too. A good one: write `"capSplit": true` into the new story's front matter (`writeStoryFile`, `backlog-files.ts`) and commit it on the run branch; stage its priority with `tr.apply({ kind: "priority-staged", id, story: split, value })`, the value the parent's priority plus 0.001 rounded (`Number((p + 0.001).toFixed(9))`), nothing when the parent has none; log `run-queue: <id> phase <N> DONE, split at the phase cap: <split> takes the rest`. Check whether `tr.apply` writes as `runner`.
   - `closeOnBranch`: in the same close commit, add the split (each story file with `capSplit` and `from` = this story) to the `after` of every story not done whose `after` names this story, in its epic or not.
   - After the merge, beside `logAreaNotes`: a `run-queue: note:` line naming the split and its priority, or that it has none and waits on one.
   - `capPark`: its text adds that the last phase reached no landable cut, and quotes the handoff's `landableCut` (or says the handoff has no such line); keep its opening words, which the test at 261 matches.
   - Tests in `scripts/run-queue.test.ts`: `--final` at the cap for the phase, its rest and a fix, under both transports; a split accepted (merged, the new story's priority 1.001 by `runner`, a dependent in the same epic and one in another epic both naming it, the note); a parent with no priority (forced with `forceNext`, or its priority taken off mid-run) gives none; each bad split stops; the cap park's text. The world's `onPhase` hook writes the new story's file and returns the `- Split:` line.
2. C5 rest (D7, D12, D14), ~25k: `docs/meta/procedures/runs.md#phase-report` (68-93, the `- Split:` field), `docs/meta/procedures/queues.md` (the loop 167-180, step 4; the merge 223-233, the close commit's dependents and the split's note; the handoff check 286-290, its two new checks; a parked story 379-400: the cap parks only when no cut is reached), `docs/meta/procedures/planning.md#phases` (107-115: a story at the cap is cut first), `docs/meta/procedures/backlog.md` (`#frontmatter-fields` 43-55, a `capSplit` bullet; `#links` 91-99, the cap split copies the parent into its dependents' `after`; `#who-sets-a-priority` 151-165, the runner's priority for a split's story, and the sentence on agent-written split stories). Check whether `session-builds.md#keeping-in-step` needs a line (a session build has no phase cap).
3. C6 (D15): the full `verify`; no file of its own.

## Open files

None.

## Facts

- `landableCut(handoffText: string): string | null` (`scripts/lib/handoff-check.ts`): the trimmed value after `**Landable cut:**` in the preamble, null with none.
- The world (`scripts/lib/run-queue-world.ts`) has `onPhase?: ((cwd: string, id: string, phase: string, outcome: string) => string | undefined) | null`, default null: called after the fake phase writes or deletes the handoff and before its report; a returned string is appended after `w.reportBody`. `handoffWith`'s preamble holds `**Landable cut:** none (no cluster's commits are on the branch yet)`.
- `conduct --final` (`ConductArgs.final`) adds to every prompt, rest and fixes included: " This is the last phase the runner's `phaseCap` allows: plan it so that it ends either with the Definition of Done holding or at a landable cut, and keep enough context for the cut. The cut is taught in `conducting.md#cap-cut` (`npm run -s procedure -- conducting cap-cut --no-core`)." The session request carries no flag fields, only that prompt.
- The front-matter key `capSplit` (`Story.capSplit?: boolean`, written after `from`); `capSplitWaiting(parent)` (`backlog.ts`) is the no-priority block text, `no priority: split from <parent> at the phase cap, it waits on one`.
- `BacklogStoryView.capSplitFrom: string | null` (also in `runner-api.ts`'s `backlogStorySchema`); `capSplitMark` (`story-marks.ts`), text `split, no priority`.
- `conducting.md#cap-cut` already states the runner's side as C3 is to build it: a `- Split:` only on a `DONE` from the final phase, naming a story file on the run branch whose `from` names the story, else a stop; the `capSplit` mark; the staged priority (the parent's plus 0.001 by `runner`, none when it has none); the close commit's dependents; the log's note. The owner's cut is a review-later decision with its own commit and ledger line.
- Six test files are recorded in `scripts/lib/test-doc-reads.json`; record each test file C3 adds or edits the same way.

## Decisions settled

- **The cut's bookkeeping is the runner's** (blocking, Process, accepted at high, flagged; ledger line `phase-cap-cut-1`): the story's step 1 had the owner add the new story to each dependent's `after` by hand, but D6 asks for a test of it once the split merges, which only code can meet. The runner adds it in the merge's close commit (`closeOnBranch`), which also catches a dependent written on `main` during the run; at the split's acceptance it writes the `capSplit` key and stages the priority (`priority-staged` on the parent's record, applied at `done`).
- **The cap split's mark is a front-matter key** (autonomous, Code shape): `"capSplit": true`, written by the runner, so `--status`, the runner UI, the close commit and the merge note know a cap split from any other story whose `from` names a parent. A store field would need a store version and an upgrade step for the same fact.
- **A split outside the final phase stops the story** (autonomous, following decision 2): a `- Split:` on a phase that is not the cap's, or on any outcome but `DONE`, stops the story with the reason.
- **The handoff fields' shape** (autonomous, Code shape): each cluster gets one Work map line that starts with its id and says `landable` or `not landable (<reason>)`; the `**Landable cut:**` line sits before the first section, after the **Status:** line, and names a cluster the Work map marks landable, or says `none` with its reason.
