# Refill stories written on demand, ranked like any lone story

**Status:** READY, 2026-12-08, planned by the run queue.

**Story:** `standing-refill-on-demand.md` (the whole story: items 1 to 8 of *The change* and its **Definition of Done**)

**Related:** [backlog.md](../../meta/procedures/backlog.md), [queues.md](../../meta/procedures/queues.md), [code layout](../../meta/code-layout.md), `scripts/lib/backlog.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-refine.ts`, `scripts/backlog.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-status.ts`, `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/lib/run-story-launch.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

The story's body is the design. Its file has no section ids, so the units below state what they need from it, with line numbers checked against the tree on 2026-12-08. Where a unit and the story differ, the unit is the checked one; the shapes the plan fixes are under [decisions](#decisions-the-plan-made), which the story allows (*everything else … may change where the code makes a better shape obvious*).

The work splits by what compiles. Removing `next`'s `refill` result breaks every reader of it at once (`scripts/lib/backlog-queue.ts`, `scripts/backlog.ts`, `scripts/run-queue.ts`), and a unit worktree runs `tsc`, so the readers stop reading it first and the result goes last:

- **P1** removes the back-off (the Standing line's second number and every fixture that spells it), adds the `standing` field to the story type, takes the refill out of the priority-by-rule commits, and refuses a refill in the cloud by its kind.
- **P2** adds the story checks, the standing helpers (open refill, last outcome, refusal, the new front matter), turn-down of a refill, and makes the runner's refill steps read `standing`.
- **P3** switches the runner to written refill stories (no refill pick, no `refills` map, `planRefill` writes no story), adds the writer with `npm run backlog -- refill <epic>`, and rewrites the refinement report's and the status view's standing lines.
- **P4** removes `next`'s refill result and the dead refill code, adds the runner UI button, and updates the docs and checks the story's proofs.

During P1 to P3 the branch's `next` can still name a refill that its runner ignores. That is only on the branch: the runner that runs this story runs `main`'s code.

`scripts/run-queue.ts` is 1514 lines, past the 1500-line ceiling of [code layout](../../meta/code-layout.md#limits) (a warning only). Units only delete code there. New code goes in lib modules.

`npm run brief` warns `split` on A1, B4, C1, C2, C3, E1 and E2. Each of those units is one change together with its callers and the test fixtures that spell it (E2: the route, the page that posts to it, and their one test file). A split would leave a worktree where `tsc` fails or a fixture is parsed by the old rule. The P3 and P4 cuts exist for the same reason.

At the end of each phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

### Decisions the plan made

- **Names and strings.** All of these are fixed here, so that every unit spells them the same way:
  - The Standing line is `**Standing:** stories N`.
  - The story field is `standing`, holding the epic's file name, e.g. `"optimization.md"`.
  - The commit message is `refill <id>: written for <epic>`, with ` (runner UI)` added when the UI writes it. Its prefix moves to a new export, `REFILL_COMMIT_PREFIX = "refill "`, in `scripts/lib/backlog-standing.ts`, and `PRIORITY_COMMIT_PREFIX` keeps only `audit`.
  - The three refusals, in this order: `not a standing epic`, `open refill <id>`, `no follow-up items`.
  - `--explain` logs `standing, nothing ready`.
  - On the epic head: the button label `New refill`; the open refill shown as `open <id>`; and `last refill <YYYY-MM-DD>: W written, A auto`.
- **Refill stories of an epic** are the stories with `kind: "refill"` whose `standing` names the epic, plus the done ones that still carry `epic` (written before this change). The last outcome and the open refill read both. The new story checks read only stories that are not `done`.
- **The writer's front matter.** `status: "todo"`, `epic: null`, `standing: <epic>`, `priority: null`, `after: []`, `related: []`, `size: 1`, `defer_until: null`, `kind: "refill"`. It gets no `cloud` field.
- **The writer's body** is one sentence naming the standing epic and saying the runner writes the plan from its `## Refill` section when the story starts. Then comes the epic's **Design authority:** line, copied as is.
- **Turning down a refill that has started** (its state file has `takenUp`) is refused with `refill <id> has started`. The story defines only the not-started case.
- **Cloud.** `launchBlock` and `runInCloud` refuse a story of kind `refill` by name: `a refill never runs in the cloud`. Today this falls out of the missing `cloud` flag, and nothing tests it.
- **The UI commit.** `gitCommitStory` (`scripts/runner-ui.ts` lines 96-98) runs `git add -- <rel>` before its commit, so that a new file commits. For the existing priority and skip-retro commits, the add changes nothing.
- **`.claude/agents/auditor.md`** needs no edit. Its description and body say nothing of the back-off, of `next`, or of who sets a refill's priority (lines 3, 9 and 32 checked).

### Phases

- **P1 the back-off out, the field in, the commit prefix, the cloud refusal.** Units: A1, A2.
  - Ownership: A1 holds the standing and backlog libs, `scripts/lib/backlog-refine.ts`, line 36 of `scripts/lib/run-queue-standing.ts`, the two standing epics, and every test file that spells a back-off. A2 holds `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-deps.ts` and their tests. They share no file.
  - A2 keys on `kind`, which exists today, so it needs nothing from A1.
- **P2 checks, helpers, turn-down, runner readers.** Units: B1, B2, B3, B4.
  - Ownership: B1 holds `scripts/lib/backlog.ts` and its test; B2 holds `scripts/lib/backlog-standing.ts` and its test; B3 holds `scripts/backlog.ts` and its test; B4 holds `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-life.ts` and `scripts/lib/run-queue-standing.test.ts`. They share no file.
  - Each reads only A1's `standing` field. B1's one-open-refill check filters the stories itself rather than calling B2's helper.
  - Cut after P1 because every unit here reads `StoryFront.standing`, and A1's Standing-line change rewrites the fixtures these units' tests use.
- **P3 the runner on written refill stories, the writer and its command, the standing lines.** Units: C1, C2, C3.
  - Ownership: C1 holds `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-slots.ts` and the runner tests it names. C2 holds the new `scripts/lib/backlog-refill.ts`, its test, `scripts/backlog.ts` and `scripts/backlog.test.ts`. C3 holds `scripts/lib/backlog-refine.ts`, `scripts/lib/run-queue-status.ts` and their tests. They share no file.
  - Cut after P2 because C1's fixtures are written refill stories, which pass B1's checks, and its plan step relies on B4's `standing` reads. C2 and C3 call B2's helpers.
  - One shared test: C1 leaves the *--status shows a standing epic* test in `scripts/run-queue.test.ts` (about line 1316) as it is, except for its fixture. C3 reports the new `--status` epic line, and the conductor updates that one expectation after the merge.
- **P4 next without refills, the button, the docs.** Units: E1, E2, D1.
  - Ownership: E1 holds the next/queue libs, `scripts/backlog.ts`, line 269 of `scripts/run-queue.ts`, `scripts/lib/backlog-standing.ts` and their tests. E2 holds `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts` and `scripts/runner-ui.test.ts`. D1 holds `docs/meta/procedures/backlog.md`, `docs/meta/procedures/queues.md` and the story `backlog-state-ref.md`. They share no file.
  - Cut after P3 because E1 deletes `refillDue`, which C3 stops calling, and `next`'s refill result, which C1 stops reading. E2 calls C2's writer and renders C3's view fields. D1 names what landed.

### Units

Every brief's **Reserved** list holds the files on the other units' **May edit** lines in the same phase, and the conductor's files: `AGENTS.md`, everything under `.claude/`, `package-lock.json`, `scripts/lib/test-doc-reads.json`, `scripts/lib/test-times.tsv` and every `*.generated.ts`.

**A1 No back-off; the `standing` field; refill commits no longer set a priority by rule** (phase 1).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `scripts/lib/backlog-standing.ts` (275 lines):
   - Delete `STORIES_BACK_OFF` (line 31), `backOffUntil` (lines 216-229) and the `backOff` field of `Standing` (lines 15-22).
   - `STANDING_LINE` (line 50, today `/^\*\*Standing:\*\*\s*stories\s+(\d+),\s*back-off\s+(\d+)\s*$/m`) becomes `stories N` only. A line that still has `, back-off D` no longer matches, so `epicStanding` (lines 59-71) gives null.
   - `refillDue` (lines 235-245) loses its back-off condition and keeps the rest; E1 deletes it in P4.
   - `PRIORITY_COMMIT_PREFIX` (line 40) keeps only `audit`, so `setsPriorityByRule` (line 46) no longer counts a `refill ` commit.
   - Add `export const REFILL_COMMIT_PREFIX = "refill ";`. `scripts/lib/run-queue-standing.ts` line 36 uses it in place of `PRIORITY_COMMIT_PREFIX.refill`.
   - Fix the doc comments that name the back-off (lines 5 and 18).
(2) `scripts/lib/backlog-refine.ts` (264 lines): `standingLines` (lines 149-164) drops the back-off. That is the `backOffUntil` call at line 158, the text at line 159, and `back-off ${info.standing.backOff} days` at line 161. Keep the rest of the line as it is; C3 rewrites it in P3.
(3) `scripts/lib/backlog.ts` (962 lines): add `standing?: string` to `StoryFront` beside `kind?` (line 57), and add it to `OPTIONAL_KEYS` (line 246). `storyFront` (line 211) throws `standing must be an epic file name` when the value is not a string ending `.md`. `storyText` (line 249) writes it after `kind`. Add no `validate` rule: B1 does that in P2.
(4) The two standing epics: `docs/backlog/epics/ready/follow-ups.md` line 5 becomes `**Standing:** stories 40`, and `docs/backlog/epics/ready/optimization.md` line 4 becomes `**Standing:** stories 5`.
(5) The fixtures. Drop `, back-off N` from every Standing line in these test files:
   - `scripts/lib/backlog-standing.test.ts` (8)
   - `scripts/lib/backlog-refine.test.ts` (6)
   - `scripts/backlog.test.ts` (3)
   - `scripts/lib/backlog.test.ts` (2)
   - `scripts/run-queue.test.ts` (2)
   - `scripts/run-queue-parallel.test.ts` (1)
   - `scripts/lib/run-queue-stops.test.ts` (1)
   - `scripts/lib/run-queue-main-writes.test.ts` (1)
   - `scripts/lib/run-queue-stop-later.test.ts` (1)
   - `scripts/lib/run-queue-merge.test.ts` (1)
   Use one scratch script under `tmp/scratch/` for the rewrite.
   - Delete the test *keeps the back-off flat after two empty refills in a row, and sets 2 days after a refill that wrote a story* (`scripts/lib/backlog-standing.test.ts` line 211).
   - Update the refine tests' back-off text.
   - In *knows the refill, audit and carryover commits and no other* (line 233), a `refill ` subject is now `false`.
   - Add one case where a line with `back-off` reads as null.
   - Add one `storyFront` case: `standing` is kept, and a value that is not `.md` throws.
(6) Run `npm test -- scripts/lib/backlog-standing.test.ts scripts/lib/backlog-refine.test.ts scripts/backlog.test.ts scripts/lib/backlog.test.ts scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/run-queue-stops.test.ts scripts/lib/run-queue-main-writes.test.ts scripts/lib/run-queue-stop-later.test.ts scripts/lib/run-queue-merge.test.ts scripts/lib/run-queue-standing.test.ts scripts/backlog-data.test.ts`. Then run `command grep -rn 'back-off' scripts/ docs/backlog/epics/` and report what is left. Expected: only the comments at `scripts/lib/run-queue-life.ts` line 376, `scripts/lib/run-queue-standing.ts` line 20 and `scripts/lib/run-queue-phases.ts` line 635, which B4 rewrites.
**May edit:** `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`, `scripts/backlog.test.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-stops.test.ts`, `scripts/lib/run-queue-main-writes.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `docs/backlog/epics/ready/follow-ups.md`, `docs/backlog/epics/ready/optimization.md`.

**A2 A refill never runs in the cloud, by its kind** (phase 1).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `launchBlock` (`scripts/lib/run-story-launch.ts` lines 115-130) refuses a story whose `kind` is `REFILL_KIND` (`scripts/lib/backlog-standing.ts` line 34) with `a refill never runs in the cloud`. The check goes before the cloud-safe check at line 120, so the reason names the refill even when the story has `cloud: true`. `runInCloud` (`scripts/lib/run-story-deps.ts` lines 113-125) refuses the same way, before `storyCloudSafe` (line 86).
   - Reproduction: a todo story with `kind: "refill"` and `cloud: true` → `launchBlock` gives no block today.
(2) Tests, inside the existing describes:
   - `scripts/lib/run-story-launch.test.ts`: a refill with and without `cloud: true` is refused with that reason.
   - `scripts/lib/run-story-deps.test.ts` (which tests `runInCloud`'s refusals, describe *run-story cloud deps*, about line 157): the same through `runInCloud`, refused with exit 2 and no git call.
   Run `npm test -- scripts/lib/run-story-launch.test.ts scripts/lib/run-story-deps.test.ts scripts/run-story.test.ts`.
**May edit:** `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-launch.test.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-deps.test.ts`, `scripts/run-story.test.ts`.

**B1 The story checks for refill stories** (phase 2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) In `validate` (`scripts/lib/backlog.ts` lines 909-934), add these rules for each story that is not `done`. Prefix each message `` story `id`: `` as the others are.
   - A story with `kind: "refill"` has `epic: null`, and a `standing` that names an epic in `docs/backlog/epics/ready/` whose `epicInfo` has a standing (line 548). Messages: `a refill story has no epic`, `a refill story names its standing epic`, `standing names no standing epic in ready/`.
   - No other story has `standing`. Message: `only a refill story has standing`.
   - Each standing epic has at most one refill story that is not `done`. Filter the stories here by `kind` and `standing`, not through a helper; the message names the epic and every such story id.
   Done refill stories that carry `epic` are not checked.
(2) Tests in `scripts/lib/backlog.test.ts`, inside its describe, on a backlog built in a temp folder the way its other `validate` cases are: one case for each rule and message; a done refill story with `epic` set, which passes; and a well-formed refill story, which passes. `scripts/backlog-data.test.ts` must still pass on the repo's data: there is no open refill story today, and the four done ones under `docs/backlog/done/` carry `epic`.
   Run `npm test -- scripts/lib/backlog.test.ts scripts/backlog-data.test.ts`.
**May edit:** `scripts/lib/backlog.ts`, `scripts/lib/backlog.test.ts`.

**B2 Standing helpers: refill stories, open refill, last outcome, refusal, the new front matter** (phase 2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) In `scripts/lib/backlog-standing.ts`, export these, each with a one-sentence doc comment:
   - `refillStoriesOf(backlog, epic: string): Story[]`: the stories with `kind === REFILL_KIND` whose `standing` is `md(epic)`, plus the ones whose `epic` is `md(epic)`, which are the old done ones. Done ones included.
   - `openRefill(backlog, epic): Story | null`: the first of those that is not `done`.
   - `lastRefill(backlog, epic): { id: string; at: string; written: number; auto: number } | null`: the newest `readStoryState(backlog.root, s.id).refill` by `at` among the done ones. This is the read the deleted `backOffUntil` did; see `git show HEAD~1:scripts/lib/backlog-standing.ts` or the P1 base, lines 216-229.
   - `refillRefusal(backlog, epic): string | null`. It returns:
     - `not a standing epic` when the epic is missing, is not in `ready/`, or has no Standing line;
     - else `open refill <id>` when `openRefill` finds one;
     - else `no follow-up items` when the epic has a **Source:** line and `sourceItems(backlog.root, source)` (the count at lines 73ff, which `refillDue` uses at line 241) is 0;
     - else null.
   - `refillFront(epic): StoryFront`: the front matter under [decisions](#decisions-the-plan-made).
   Leave `refillStoryFront` (line 257) as it is: the runner still calls it until C1, and E1 deletes it.
(2) Tests in `scripts/lib/backlog-standing.test.ts`, inside its describe:
   - each refusal in order;
   - `openRefill` finds a `standing` story and skips a done one;
   - `lastRefill` reads the newest of two done refill stories, one with `epic` and one with `standing`;
   - `refillFront`'s fields.
   Build fixtures in a temp folder as its existing cases do (the `refill` helper at line 99).
   Run `npm test -- scripts/lib/backlog-standing.test.ts`.
**May edit:** `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`.

**B3 Turning down a refill that has not started deletes it** (phase 2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `turnDown` (`scripts/backlog.ts` lines 462-498) handles a story with `kind: "refill"` on its own path.
   - When the story is `todo` and its state file (`readStoryState`) has no `takenUp`: delete the story file, and its `<id>.state.json` when there is one. Write no `## Turned down` line (today built at line 481), and print `deleted refill <id>`.
   - A refill that has started is refused with `refill <id> has started` and a non-zero exit.
   Every other story keeps today's path. The command commits nothing, as today.
   - Reproduction: `turn-down` on a todo refill story → today it writes a `## Turned down` line.
(2) Tests in `scripts/backlog.test.ts`, inside its describe: a todo refill story is deleted with no Turned down line; a started one is refused; a plain story still gets its line.
   Run `npm test -- scripts/backlog.test.ts`.
**May edit:** `scripts/backlog.ts`, `scripts/backlog.test.ts`.

**B4 The runner's refill steps read `standing`** (phase 2).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Each of these reads the story's standing epic as `standing ?? epic`. The fallback keeps today's runner-written refill working until C1.
   - `writeRefillPlan` (`scripts/lib/run-queue-standing.ts` lines 44-51), which feeds `refillPlanText`'s **Epic:** line.
   - `planRefill`'s prune call (`scripts/lib/run-queue-planning.ts` line 362, `pruneRefillSource(cwd, …)`, defined at lines 380-387) and its log lines (349, 371).
   - The auditor's epic in `audit()` (`scripts/lib/run-queue-phases.ts` line 649, `auditorPrompt(story.spec.epic ?? "", …)`).
(2) Rewrite the doc comments that say the outcome is kept *for the back-off*. It is now kept for the last-refill line of the refinement report and the runner UI. They are at `scripts/lib/run-queue-life.ts` line 376, `scripts/lib/run-queue-standing.ts` line 20 and `scripts/lib/run-queue-phases.ts` line 635.
(3) Test in `scripts/lib/run-queue-standing.test.ts`, inside its describe: `writeRefillPlan` on a story with `epic: null, standing: "x.md"` writes `**Epic:** \`x.md\` (refill)` and the epic's `## Refill` text. The auditor change is covered by C1's run test in P3.
   Run `npm test -- scripts/lib/run-queue-standing.test.ts scripts/run-queue.test.ts`.
**May edit:** `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-life.ts`, `scripts/lib/run-queue-standing.test.ts`.

**C1 The runner runs written refill stories: no refill pick, no `refills` map** (phase 3).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `scripts/run-queue.ts`:
   - `pickNext` (lines 868-905) stops passing the `refill` option (line 895) and drops the `result.refill` branch (lines 897-902), so a refill story is picked like any other: `result.story` at the top level, by its priority.
   - Delete `QueueRun.refills` (lines 504-505) and its uses: `get` (lines 620-624), line 644 and line 1049.
   - Delete the `refillStory` import (line 143).
   - Fix the comments at lines 28, 860-867 and 1028.
   The slot rules stay, keyed on the story's `kind`:
   - No story starts beside a refill: `slotBlockers`, `scripts/lib/run-queue-slots.ts` lines 188-212, `alone` at line 191 and line 205.
   - A refill waits while any story is under way: line 202, `isRefill`, reached through `slotBlock` in `held`, line 890.
   Today's `refill` option also counted `waiting`, the held stories that are waiting. When `slotBlockers` does not see those, add them for a refill candidate.
   - Reproduction: a todo refill story with `priority: 1` and a standing epic with no other story → today `next` returns it, but the runner reaches it only through the refill branch.
(2) `planRefill` (`scripts/lib/run-queue-planning.ts` lines 340-373): the story file exists, so drop the `writeRefillStory` call and `tr.refills.delete` (line 347), and the `refills` field of the run type it reads. Keep `writeTakenUp`, `writeRefillPlan`, the prune and `accept`. Planning's `kind === REFILL_KIND` branch (line 90) is unchanged.
(3) `scripts/lib/run-queue-standing.ts`: delete `refillStory` (line 24), `writeRefillStory` (line 33) and the `Refill` type (line 18) if nothing else uses it. In `scripts/lib/run-queue-standing.test.ts`, delete the test *writes the refill story once…* (line 44).
(4) Tests. Each fixture writes the refill story as a lone story with `standing`, `kind: "refill"` and a priority, as B2's `refillFront` shapes it.
   - `scripts/run-queue.test.ts`, describe *run-queue standing epics* (line 1230; `StandingWorld` at lines 1154-1227):
     - The test at line 1231 becomes *a refill story with a priority is picked at the top level by it, planned from the epic's Refill section with no planner and no plan check, and audited*. It is the story's Definition of Done case, so it asserts that the story file is not rewritten, the plan's **Epic:** line and the auditor's epic.
     - The prune (line 1257), the failed auditor (line 1290) and *adds no story* (line 1304) tests start from the written story.
     - Leave the `--status` test (line 1316) as it is, except for its fixture (see [phases](#phases)).
   - `scripts/run-queue-parallel.test.ts` line 260, *passes over a due refill while a story is under way*, becomes *holds a refill story while a story is under way*, plus a case where nothing starts beside a refill under way.
   - `scripts/lib/run-queue-stops.test.ts`: `refillWorld` (line 96) and its tests at lines 252-273.
   - `scripts/lib/run-queue-stop-later.test.ts` line 102.
   - `scripts/lib/run-queue-main-writes.test.ts` line 127: *bug D*, now about the plan only, since the story is not written by the runner.
   - `scripts/lib/run-queue-slots.test.ts` only if (1) changes `slotBlockers`.
   Run `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/run-queue-stops.test.ts scripts/lib/run-queue-stop-later.test.ts scripts/lib/run-queue-main-writes.test.ts scripts/lib/run-queue-standing.test.ts scripts/lib/run-queue-slots.test.ts`.
**May edit:** `scripts/run-queue.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/run-queue.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-queue-stops.test.ts`, `scripts/lib/run-queue-stop-later.test.ts`, `scripts/lib/run-queue-main-writes.test.ts`, `scripts/lib/run-queue-standing.test.ts`, `scripts/lib/run-queue-slots.test.ts`.

**C2 The writer and `npm run backlog -- refill <epic>`** (phase 3).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) New module `scripts/lib/backlog-refill.ts`, starting with a header comment. It exports `writeRefill(root: string, epic: string, opts: { today?: string; via?: string; commit?: (root: string, rel: string, message: string) => void } = {})`, which returns `{ ok: true; id: string; file: string } | { ok: false; reason: string }`.
   - It loads the backlog (`loadBacklog`, `scripts/lib/backlog.ts` lines 559-599) and refuses with `refillRefusal` (B2).
   - The id is `refillId(<epic stem>, today, taken)` (`scripts/lib/backlog-standing.ts` line 248; `today` defaults to `backlog.today`).
   - The story is `refillFront(epic)` (B2) with the body under [decisions](#decisions-the-plan-made). The body copies the epic's **Design authority:** line, so the story meets a lone story's Definition of Ready.
   - It writes the story with `writeStory` (line 275).
   - It commits the file alone with the message `${REFILL_COMMIT_PREFIX}<id>: written for <epic>`, plus ` (${via})` when `via` is given.
   - The default `commit` runs `git add -- <rel>`, then `git commit -m <message> -- <rel>`. The commit option has the same shape as `CommitStory` in `scripts/runner-ui.ts` line 88, so the UI can pass its own (E2).
   - When the commit throws, it deletes the file it wrote and returns `{ ok: false, reason }`.
(2) `scripts/backlog.ts` gets the `refill <epic>` subcommand. Add it to:
   - the header doc (lines 4-22) and `USAGE` (lines 57-65);
   - the `BacklogArgs` union (lines 67-90);
   - `parseArgs` near `turn-down` / `close-epic` (lines 175-182), with the name through `md()` (line 92);
   - the dispatch in `run` (lines 535-554).
   It prints `wrote <id> for <epic> (no priority)` and exits 0, or prints the refusal and exits 1.
(3) Tests in a new `scripts/lib/backlog-refill.test.ts`, one top-level describe, on a temp git repo with a `docs/backlog/` tree built in code:
   - A standing epic without **Source:** gets a lone `priority: null` story with `standing` and `kind: "refill"`, and a commit whose subject is `refill <id>: written for <epic>`. The story passes `validate`.
   - A second call refuses with `open refill <id>`.
   - An epic whose Source file's `## Items` is empty refuses with `no follow-up items`.
   - A plain epic refuses with `not a standing epic`.
   - With a done refill story already on today's id, the id ends `-2`.
   - With `via: "runner UI"`, the subject ends ` (runner UI)`.
   - The Design authority line is copied.
   Add a parse case for `refill` in `scripts/backlog.test.ts`.
   Run `npm test -- scripts/lib/backlog-refill.test.ts scripts/backlog.test.ts`.
**May edit:** `scripts/lib/backlog-refill.ts`, `scripts/lib/backlog-refill.test.ts`, `scripts/backlog.ts`, `scripts/backlog.test.ts`.

**C3 The standing lines of the refinement report and the status view** (phase 3).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `standingLines` (`scripts/lib/backlog-refine.ts` lines 149-164) stops calling `refillDue`. Each standing epic gets the line `<name> (<priority>): N ready, M awaiting review; open refill <id>` or `; no open refill`, then `; last refill <YYYY-MM-DD>: W written, A auto` or `; no refill yet`. It uses `openRefill` and `lastRefill` (B2). `awaitingLines` (lines 167-173) still leaves refill stories out.
(2) `scripts/lib/run-queue-status.ts`:
   - `refillState` (lines 87-92) gives way to a view.
   - The item's `refill` field (type at line 139, set at line 190 in `backlogView`, lines 183-196) becomes `{ open: string | null; refusal: string | null; last: { at: string; written: number; auto: number } | null } | null`. It is null for an item that is not a standing epic, and is filled from `openRefill`, `refillRefusal` and `lastRefill`.
   - `openItems` (lines 52-81) still lists a standing epic with no open stories (lines 71-76), so its head and button show.
   - The `--status` epic head (line 256) prints `open refill <id>` or nothing, then `last refill <date>: W written, A auto` when there is one.
(3) Tests:
   - `scripts/lib/backlog-refine.test.ts`: the new line, with and without an open refill and a last outcome.
   - `scripts/lib/run-queue-status.test.ts`: the view on a standing epic with an open refill, a done one with an outcome, and an empty Source. Line 70 asserts `refill: null` for a plain epic.
   Report the exact new `--status` epic line for the conductor's fix to `scripts/run-queue.test.ts` (see [phases](#phases)).
   Run `npm test -- scripts/lib/backlog-refine.test.ts scripts/lib/run-queue-status.test.ts`.
**May edit:** `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`.

**E1 `next` makes no refill; the queue keys refills on the story's kind** (phase 4).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `scripts/lib/backlog.ts`:
   - Delete `NextResult.refill` (line 768) and `NextOptions.refill` (line 781).
   - In `next` (lines 803-867), drop the destructured `refill` (line 813) and the refill branch (lines 857-864). A standing epic ranks by its stories; with none ready it goes to `passedOver` with the reason `standing, nothing ready`.
   - `explainNext` (lines 871-904) drops the refill lines (890-892).
   Update every caller of the deleted fields:
   - `scripts/run-queue.ts` line 269: drop `refill: null`.
   - `scripts/backlog.ts` lines 204, 208 and 215: no refill text.
   - Grep for other callers, which C1 and C3 should have left none of.
(2) `scripts/lib/backlog-queue.ts` (159 lines):
   - Delete the `{ kind: "refill" }` variant of `QueuePick` (line 19).
   - `fillSlots` (lines 107-135) keeps its rules, now keyed on the picked story's `kind === REFILL_KIND`. Once a slot holds a refill story, later slots get `no story starts beside a refill`. A refill story is passed over with `a story is under way` while any slot is held, through `exclude`, in place of the `refill` option at line 125.
   - `queueAhead` (lines 142-159) ends the `--count` list at a refill story.
   - In `scripts/backlog.ts`, `--slots` (line 265) and the line *the list ends at the refill* (line 276) key on the story's kind. Its words become `the list ends at the refill`.
(3) `scripts/lib/backlog-standing.ts`:
   - Delete `RefillDue` (line 28), `refillDue` (lines 235-245) and `refillStoryFront` (line 257), whose last caller C1 removed.
   - Also delete `epicStories` and `awaitingReview` (lines 197-203) if nothing uses them any more.
   - Keep `refillId`, `refillPlanText`, `REFILL_KIND` and B2's helpers.
   - Fix the header comment (line 5).
(4) Tests:
   - `scripts/lib/backlog.test.ts`. A standing epic with nothing ready is passed over with `standing, nothing ready`, and `explainNext` names no refill. The Definition of Done case: a refill story with `priority: 1` ranks at the top level by that priority, ahead of an epic at `2` and behind a lone story at `0.5`.
   - `scripts/lib/backlog-queue.test.ts`: `fillSlots` and `queueAhead` with a refill story.
   - `scripts/lib/backlog-standing.test.ts`: the trigger tests that reach `refillDue` through `next` (lines 149-219) are deleted or rewritten as passed-over cases, and the `refillStoryFront` case (line 125) is deleted.
   - `scripts/backlog.test.ts`: the `next`, `--count` and `--slots` text.
   Run `npm test -- scripts/lib/backlog.test.ts scripts/lib/backlog-queue.test.ts scripts/lib/backlog-standing.test.ts scripts/backlog.test.ts scripts/run-queue.test.ts scripts/backlog-data.test.ts`. Then run `command grep -rn 'refillDue\|backOffUntil\|STORIES_BACK_OFF\|result\.refill\|refills\b' scripts/` and report what it prints; it should print nothing.
**May edit:** `scripts/lib/backlog.ts`, `scripts/lib/backlog-queue.ts`, `scripts/backlog.ts`, `scripts/run-queue.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/backlog-queue.test.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/backlog.test.ts`.

**E2 The New refill button on a standing epic's head** (phase 4).
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) `scripts/runner-ui.ts` (557 lines):
   - Add `refill` to `ACTIONS` (line 72) and to the header comment (lines 11-18).
   - In `control()` (lines 146-178), `refill` calls `writeRefill(root, body.epic, { via: "runner UI", commit: deps.commitStory })` (C2, `scripts/lib/backlog-refill.ts`). It answers with `replied` when the story is written (`wrote <id> for <epic>`) and with `refused` and the reason otherwise (lines 129-133).
   - `gitCommitStory` (lines 96-98) runs `git add -- <rel>` before its commit (see [decisions](#decisions-the-plan-made)).
(2) `scripts/runner-ui/page.ts` (1052 lines):
   - `BacklogItemView.refill` (line 108) takes C3's shape.
   - In `renderBacklog` (lines 654-755), the epic head's `refill ${item.refill}` badge (line 689) becomes a **New refill** button, which posts `refill` with `{ epic: item.name }` through `post` (lines 266-302) and polls the backlog after, as `actionButton` (line 826) does. When `item.refill.refusal` is set, the button is disabled and its `title` is the refusal.
   - Beside the button: the open refill as an **open** link to that story's row in the column (use the anchor the page's rows carry; give rows an id when none exists), and `last refill <date>: W written, A auto` when `item.refill.last` is set.
   - The new story renders at the top level under the **No priority** divider (lines 564-584) with its `set` priority input, as any lone story does; nothing new is needed there.
(3) Tests in `scripts/runner-ui.test.ts`, inside its describe, with an injected `commitStory` as the control tests at lines 367-458 use:
   - `POST /api/control/refill` on a standing epic writes the story and commits it with the subject ending ` (runner UI)`.
   - A second POST is refused with `open refill <id>`.
   - `GET /api/backlog` then shows the epic's `refill.refusal` as `open refill <id>`, and the new story with no priority.
   - If the page's rendering is tested in this file, a case where the button is disabled with that title.
   Run `npm test -- scripts/runner-ui.test.ts`.
**May edit:** `scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`.

**D1 The docs: refills on demand** (phase 4).
Agent `worker`, `model: opus`, effort `high`. No procedure; follow `docs/meta/doc-style.md` for wording. Name the strings exactly as under [decisions](#decisions-the-plan-made), checking each against the code as P1 to P3 left it (`git log --oneline` since the plan's first commit).
(1) `docs/meta/procedures/backlog.md` (267 lines):
   - *Stories* (lines 5-64): add the `standing` field beside line 40, holding a refill story's standing epic.
   - *Who sets a priority* (lines 86-96): drop the runner's refill case (line 92). A refill story gets its priority from the user like any lone story; the auditor's `auto` priority (line 93) stays.
   - *Ready and next* (lines 97-139):
     - Step 3 (line 112): a standing epic ranks by its stories, and with none ready it is passed over.
     - Step 4 (line 113).
     - The first `--explain` example (lines 117-129) loses the back-off line (127) and shows `standing, nothing ready`.
     - The second example (lines 131-136) shows a refill story picked at the top level, not `refill <- next` (line 135).
   - *Standing epics* (lines 140-161): lines 143, 148, 152 and 160. The Standing line is `stories N`.
   - *The refill* (lines 162-176): rewrite it as how to write one:
     - `npm run backlog -- refill <epic>`, or the runner UI's **New refill**;
     - the story it writes, its id, and its commit;
     - the three refusals;
     - at most one open refill per standing epic;
     - the user gives it a priority;
     - the runner writes its plan from `## Refill` when it starts, with no planner and no plan check.
     No conditions on `next`, and no back-off.
   - *The auditor* (lines 177-186): line 185, the outcome now feeds the refinement report's and the UI's last-refill line, not a back-off.
   - *Turning down* (lines 196-200): a refill story that has not started is deleted.
   - *Follow-ups* (lines 201-208): line 207.
   - *Commands and checks* (lines 209-226):
     - the `refill` command;
     - the three new story checks;
     - `--count` ending at a refill story (line 216).
   - *Refinement* (lines 249-267): line 262 drops the refill commit from the priority exceptions, and the standing line is described.
(2) `docs/meta/procedures/queues.md`:
   - The runner UI paragraph (line 30): the **New refill** button, its disabled title, the **open** link and the last-refill line.
   - Line 72 (held launch) and line 149 (a refill as a start): check that they still hold.
   - The loop's step 2 (line 158): a refill story is picked like any story; the runner writes only its plan.
   - Step 6 (line 162): the outcome is no longer *which the back-off reads*.
   - Line 171.
   - *Slots* (line 184): the rules keyed on the story's kind, and *a refill never runs in the cloud*.
   Use `npm run -s outline` and read only the ranges named.
(3) The story `docs/backlog/stories/backlog-state-ref.md` lines 30-31: when its status is still `todo`, remove `runner-refill` from the `prioritySetBy` values and from the sentence after. When it is no longer open, leave it and report that.
(4) `command grep -n 'back-off\|refill due' docs/meta/procedures/*.md docs/meta/*.md` prints nothing about a refill. Then run `npm run verify -- --changed`.
**May edit:** `docs/meta/procedures/backlog.md`, `docs/meta/procedures/queues.md`, `docs/backlog/stories/backlog-state-ref.md`.

### Rule digest

> - The design is the story's, `standing-refill-on-demand.md` (a story file under `docs/backlog/stories/`): its items 1 to 8 of *The change* and its **Definition of Done**. This plan's items restate what each unit needs, and its *Decisions the plan made* fix the names and the shapes the story left open. Where they differ from the story, the plan's are the checked ones. A line number that moved is not a changed premise: find the text.
> - This is tooling: no grammar, data or site output changes. Keep every other log line, message and field as it is unless the item changes it.
> - A unit that needs to change a file beyond its **May edit** list stops and reports. Files under `.claude/`, `AGENTS.md` and `package-lock.json` are the conductor's.
> - A test file registers `beforeEach` / `afterEach` and any `mock` inside a `describe`, never at its top level ([test hooks](../../meta/code-layout.md#test-hooks)). An existing test file holds one top-level `describe`, so add new cases inside it. Build fixtures in code in a temp folder (`mkdtempSync`), and build a temp git repo when a commit is tested.
> - New code goes in lib modules. `scripts/run-queue.ts` is past the size ceiling, so only delete code there. Keep hand-written files under 800 lines where you can ([limits](../../meta/code-layout.md#limits)).
> - Never run `npm install`, `npm ci` or anything that writes `node_modules`: a unit worktree's `node_modules` is a link to the conductor's.
> - Never run `git stash`: the stash stack is shared by every checkout and worktree. To set changes aside, copy the files under `tmp/scratch/` and copy them back.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your items name. Grep with `-l` or `-c` first. Plain `grep` in this shell is ugrep, so use `command grep` for `--include`.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline (no heredoc, `-c` or `-e`). Match the surrounding code's formatting by hand; never run prettier.
> - Check with `npm test -- FILE…` for each test file your items name and each you changed, then `npm run verify -- --changed`. Never run the full verify, `npm run build` or a bare `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. Record a new or edited test file with `npm run test-doc-reads -- --write FILE…` only when its check says it has no current record.
> - Stop and report, without working around, when:
>   - a premise here no longer holds;
>   - later units would need a different design or order;
>   - skipping would leave later units on a broken state;
>   - enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words:
>   - **done** (one line);
>   - **files touched** (count);
>   - **edited beyond the brief**;
>   - **interfaces** (exports, fields, messages and options added, changed or deleted, with their signatures);
>   - **proofs** (the outputs your items ask you to report);
>   - **verify** line;
>   - **skips** with reasons;
>   - **left**;
>   - **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, everything under `.claude/`, `package-lock.json`, `scripts/lib/test-doc-reads.json`, `scripts/lib/test-times.tsv` and every `*.generated.ts`.

### Checks

`vue-tsc` is still missing from this checkout's packages (checked 2026-12-08), so a full `npm run verify` builds without running the tests. The last story's phases hit the same thing. So each phase runs its test list by name after the merge.

- **Each phase, before the wave:** `npm run verify -- --baseline` (with `--reuse` when only `docs/backlog/`, `docs/plans/` and `tmp/` changed since the last full verify). Once its `BASELINE` line has printed, run `npm run unit-worktree -- add` with the phase's units.
- **Each unit:** the `npm test -- …` its items name, then `npm run verify -- --changed`.
- **After P1's merge:** `npm test -- scripts/lib/backlog-standing.test.ts scripts/lib/backlog-refine.test.ts scripts/backlog.test.ts scripts/lib/backlog.test.ts scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/run-queue-stops.test.ts scripts/lib/run-queue-main-writes.test.ts scripts/lib/run-queue-stop-later.test.ts scripts/lib/run-queue-merge.test.ts scripts/lib/run-queue-standing.test.ts scripts/lib/run-story-launch.test.ts scripts/run-story.test.ts scripts/backlog-data.test.ts` passes. Then the one full `npm run verify` against the phase's baseline.
- **After P2's merge:** `npm test -- scripts/lib/backlog.test.ts scripts/lib/backlog-standing.test.ts scripts/backlog.test.ts scripts/lib/run-queue-standing.test.ts scripts/run-queue.test.ts scripts/backlog-data.test.ts` passes, then the full `npm run verify`.
- **After P3's merge:** first, update the expectation of the `--status` standing-epic test in `scripts/run-queue.test.ts` (about line 1316) to C3's reported line. Then `npm test -- scripts/run-queue.test.ts scripts/run-queue-parallel.test.ts scripts/lib/run-queue-stops.test.ts scripts/lib/run-queue-stop-later.test.ts scripts/lib/run-queue-main-writes.test.ts scripts/lib/run-queue-standing.test.ts scripts/lib/run-queue-slots.test.ts scripts/lib/backlog-refill.test.ts scripts/backlog.test.ts scripts/lib/backlog-refine.test.ts scripts/lib/run-queue-status.test.ts scripts/backlog-data.test.ts` passes, then the full `npm run verify`.
- **After P4's merge, the story's proofs.** Report each output in the phase report:
  - `npm run -s backlog -- next --explain` names no refill and shows `standing, nothing ready` for any standing epic with nothing ready.
  - `npm run -s backlog -- refill optimization.md`, run in the run worktree, writes `optimization-refill-<date>` with `"epic": null`, `"standing": "optimization.md"` and `"priority": null`. A second call refuses with `open refill optimization-refill-<date>`. Then remove the probe commit: check that `git log -1 --format=%s` is `refill optimization-refill-<date>: written for optimization.md`, then `git reset --hard HEAD~1`, then check that `git status --short` is empty. The probe must not land on `main`.
  - The `follow-ups.md` refusal is proven by C2's test on an empty `## Items`. `docs/backlog/follow-ups.md` holds 47 items today, so a live call would write a story.
  - The UI proof is E2's test.
  - The refill run through the template plan and the auditor is C1's test.
  - Then the full `npm run verify` against the phase's baseline, and, since that verify runs no tests while `vue-tsc` is missing, one full `npm test`. These two are the final check.
- No style tail, recall check or checkpoint work: nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes. Not cloud: the proofs run in the local run worktree.

### Commits

One commit per unit, after its merge: `standing-refill-on-demand <ID>: <what it did>`, for instance `standing-refill-on-demand A1: Standing line without a back-off`. P3's `--status` expectation fix goes in C3's commit. The consolidated plan is committed at each phase's end. Expected: 2 commits in P1, 4 in P2, 3 in P3 and 3 in P4, plus the four plan commits.
