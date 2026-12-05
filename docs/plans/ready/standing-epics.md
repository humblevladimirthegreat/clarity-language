# Standing epics: epics that refill themselves when they are next and have nothing ready

**Status:** READY, 2026-12-05. Planned at the user's request, against the tracker as its run left it after P2 (`run/backlog-tracker`, commit `12b62281`), with its P3 (the `backlog` command, the runner, the agent files) taken as landed. **User decision (2026-12-05):** run this plan on the same branch, `run/backlog-tracker`, right after `backlog-tracker.md` lands there (rebased onto `main`, commit `fb53bcbf` ports main's default ceiling and rebase between phases into the backlog runner), before either merges into `main`, which waits for the user's word; **Order**'s *its run merged* and *no queue run* are met on this branch, which has no queue. **P1 done** 2026-12-05 (A1 to A4, commits `b7e76d6f`..`cbab8e0e`; full verify PASS, 0 new); P2 is next.

**Epic:** `standing-epics.md` (all of it).

**Related:** [backlog.md](../../meta/procedures/backlog.md), [queues.md](../../meta/procedures/queues.md), [planning.md](../../meta/procedures/planning.md), [conducting.md](../../meta/procedures/conducting.md), [ideas.md](../../meta/procedures/ideas.md), [optimizations.md](../../meta/procedures/optimizations.md), [optimization-ledger.md](../../meta/optimization-ledger.md), `AGENTS.md`, `.claude/agents/planner.md`, `scripts/lib/backlog.ts`, `scripts/backlog.ts`, `scripts/lib/backlog-refine.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/optimization-ledger.ts`, `scripts/lib/plan-paths.ts`.

**Depends on:** `backlog-tracker.md`.

**Order:** starts once `backlog-tracker.md` has landed (its run merged, its plan deleted). Runs when no queue run is in progress: P2 changes the runner and what makes a story ready.

## Findings
<a id="findings"></a>

Measured 2026-12-05 on `run/backlog-tracker` after this plan's P1.

- **`scripts/lib/backlog.ts`** (615 lines) has no standing requests: `validateQueueSettings` accepts a `queue.json` without `standingRequests` and rejects one that has it; no `docs/backlog/queue.json` exists on this branch. New: story fields `kind`, `audit` (`StoryAudit`, `STORY_AUDITS`), `opportunity`; `StoryState.refill` (`{ at, written, auto }`); `EpicInfo.standing`; `ItemReport.standing?: { awaiting, reason? }`; `NextResult.refill: { epic, id } | null`; `loadBacklog` loads every ready epic with a **Standing:** line; `explainNext` prints the refill lines. `next` writes nothing.
- **`scripts/lib/backlog-standing.ts`** exports `epicStanding`, `epicKinds`, `refillDue`, `refillId(epic, date, taken)` (adds `-2`, `-3` to a taken id), `refillPlanText(epic, epicText, story, date)` (copies the epic's **Decisions:** line too), `refillStoryFront`, `awaitingReview`, `backOffUntil`, `REFILL_KIND`. A story awaiting review whose `after` names an open story is not counted toward the review pile.
- **`scripts/optimization-ledger.ts`** (488 lines) exports `parseOpportunityStatus` and `setOpportunityStatus(key, status, page?)`, which rewrites only that opportunity's **Status:** line and throws on an unknown or doubled key or a refused status; CLI `--set <key> <status...>` (the words after the key are the status; exit 1 on refusal, 2 on bad usage). `Opportunity` gains `story` and `statusLine`. Its test *passes --check on the live empty ledger* fails before and after P1 (a baseline error), since the live ledger has entries.
- **Standing requests left:** P1 already removed the request line from `scripts/backlog.ts`, the request text from `scripts/lib/run-queue-prompts.ts`, and `standingRequests` from the fixtures of `scripts/run-queue.test.ts`, `scripts/backlog.test.ts` and `scripts/lib/backlog-refine.test.ts`; `scripts/run-queue.ts` passes `refill: null` only to type-check. Still there: `writeCarryover` in `scripts/lib/run-queue-state.ts` (lines 115 to 125) joins the parent's request, now a no-op.
- **The pages** (`backlog.md`, `queues.md`, `planning.md`, `conducting.md`, `ideas.md`, `optimizations.md`) state the end state. `backlog.md` has ids `standing-epics`, `refill`, `auditor`, `kinds`, `turning-down`, `who-sets-a-priority`; `queues.md` *The loop* runs 1 to 8, with the refill in step 2, **Audit** at step 6, and the merge at step 8 setting a done story's opportunity `done`.
- **`docs/backlog/epics/ready/optimization.md`** is the standing epic (no **Priority:** line; ids `charter`, `kinds`, `turned-down`, `refill`); its *Refill* plan briefs cleanly with `npm run -s brief`; the synthesizer Y ends its report `refill: written N, auto N`. The drafts are in `docs/plans/run-state/standing-epics/`: `agents/auditor.md` (sets `omitClaudeMd: true`; a failed story gets an `**Audit:** moved to review: …` line; its last line `audit: passed N, moved to review N`), `agents/planner.md`, and `agents-md.md` (also changes `AGENTS.md`'s plan paragraph, which still says *standing request*).
- **`scripts/run-queue.ts`** is 1322 lines, over the 800 soft limit; `--status` lives in `scripts/lib/run-queue-status.ts`. New runner code goes in a new file.
- **Unit cap** here: 8.

## Implementation plan

One phase left, P2, run with workers ([running with workers](../../meta/procedures/conducting.md#running-with-subagents)). **At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.**

Workers never edit `AGENTS.md` or files under `.claude/`: the new text is in this plan's run-state folder, `docs/plans/run-state/standing-epics/` (written in P1), and the conductor applies it after P2's merge.

### Phases

- **P2, the CLI and the runner.** Units: B1, B2. Both build on P1's library and ledger writer. B1 owns `scripts/backlog.ts` and `scripts/lib/backlog-refine.ts`, B2 the runner files; neither edits the other's. *After the merge*, in this order, each its own commit: copy the agent drafts over `.claude/agents/planner.md` and into `.claude/agents/auditor.md`; apply `agents-md.md`'s `AGENTS.md` edits; the backlog as it stands (`standing-epics.md#removing-standing-requests`, last item): if `docs/backlog/queue.json` has `standingRequests`, remove the key with Edit, set `"priority": null` in each story not done that has a priority and that no request listed, and list those stories for the user; `npm run test-doc-reads -- --write` for B1's and B2's tests. Then the smoke checks: `npm run backlog -- next --explain` lists `optimization.md` under no priority and exits 0; `npm run backlog -- refine` prints its report, with an *awaiting review* and an *agent-set priorities* section; `npm run run-queue -- --status` prints the backlog with the Optimization epic as standing and not ready. Then the full verify, the final check. Then the end of the plan: the epic's Status line gets *plan `standing-epics.md` landed <date>*, and since nothing of it is left, the epic, this plan and its run-state folder are deleted. Tell the user that the Optimization epic waits for a **Priority:** line.

### Units

**B1 The `backlog` command.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md) (*Test hooks*).
*From P1* (see *Findings*): `backlog-standing.ts`, the new story fields, `NextResult.refill` and `ItemReport.standing`; `setOpportunityStatus`. P1 already dropped the request line from `scripts/backlog.ts`. (1) `scripts/backlog.ts`: `new` gains `--kind`, `--audit auto|review` and `--opportunity KEY`, and drops any standing-request option; `next --explain` prints the refill lines; a new `turn-down <id> "<reason>" [--reverted]` per `standing-epics.md#turning-down` (refuses a story in `planned`, `running` or `merging`, or one another story names in `after`; edits the epic's `## Turned down` and, with `--reverted`, the kind's tier in `## Kinds`; calls `setOpportunityStatus(key, "dismissed")`). (2) `scripts/lib/backlog-refine.ts`: three lists: each standing epic with its refill state (due, or why not, and its back-off); *awaiting review* (stories of standing epics with `priority: null`, with kind and `audit`); *agent-set priorities* (`standing-epics.md#priority-is-the-word`: for each story not done with a priority, the last commit that changed its `"priority"` line, through one `git log -G` call per story file set; listed when its message ends `[skip-cd]` and does not start with the runner's carryover or refill message or `audit `; read B2's message prefixes from `scripts/lib/run-queue-standing.ts`'s exported constants, which B2 adds, or settle them in the brief). (3) Tests: `scripts/backlog.test.ts` and `scripts/lib/backlog-refine.test.ts` on temp backlogs, `turn-down` on each refusal and on `--reverted`.
**May edit:** `scripts/backlog.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/backlog-data.test.ts`.

**B2 The runner.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code layout](../../meta/code-layout.md) (size limits, *Splitting a file*); [queues.md](../../meta/procedures/queues.md) (*The loop*) as P1 left it.
*From P1* (see *Findings*): `NextResult.refill` (`{ epic, id }`), `refillId`, `refillPlanText`, `refillStoryFront`, `StoryState.refill`; `setOpportunityStatus`. New runner code goes in `scripts/lib/run-queue-standing.ts`; `run-queue.ts` gains only the calls. (1) On a refill from `next`: write the story (`refillStoryFront`) and commit it alone in the main checkout; make the run worktree; write the plan there from `refillPlanText`; skip the planner, the trial and the plan check; commit the story as `planned`; run its phases as any plan's. (2) After a refill's last phase, before the retro: the *Audit* step of `standing-epics.md#the-auditor`: start `auditor` as `claude -p` in the run worktree (model and effort from the checker's setting), its prompt naming the epic and the story ids the refill added (the story files added on the run branch since its fork); log it through `QueueRun.logged`; read its last line; record `refill: { at, written, auto }` in the refill story's state file; an auditor that fails is logged and the runner goes on. (3) At the done step, a story with an `opportunity`: `setOpportunityStatus(key, "done")` in the commit that marks it done. (4) Standing requests out: `writeCarryover` no longer touches a request (P1 already dropped the request's text from the planner prompt); `--status` shows a standing epic's refill state as `explainNext` does. (5) Export the commit message prefixes for a carryover, a refill and an audit as constants, for B1's listing. (6) `scripts/run-queue.test.ts` (and the split file's test if C3 made one): a refill runs with no planner, the audit step records its outcome, a failed auditor leaves priorities null, a done ledger story sets its opportunity `done`, a carryover with no request.
**May edit:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-queue-standing.test.ts`, `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-status.ts`.

### Rule digest (pasted into every brief)

> Standing epics: epics that refill themselves when they are next and have nothing ready.
>
> - Editor notes, the backlog, agent drafts and tooling only. Never edit a page under `docs/grammar/`. No form or reading changes.
> - Terms are the backlog's ([backlog.md](../../meta/procedures/backlog.md)): epic, story, lone story, carryover story, product backlog, `next`, refinement, Definition of Ready, Definition of Done; new here: **standing epic**, **refill** (the research story a standing epic writes), **kind**, **audit** (`auto` or `review`), **auditor**. After this plan there is no standing request: a story's priority is the user's word. Never *task* for a unit, never *sprint* for a run.
> - Paths come from `scripts/lib/plan-paths.ts`; never write a folder path by hand in code.
> - Never edit `AGENTS.md` or anything under `.claude/`. Write what should change there into your run-state file, as your item says.
> - Never markdown-link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks. Cite the epic as `` `standing-epics.md#id` ``.
> - Read slices: `npm run -s outline -- FILE`, then the ranges you need. Grep with `-l` or `-c` first.
> - Code units: `npm test -- FILE`, never a bare `tsx --test`; `npm run verify -- --changed` before the report; never the full `verify`. No prettier: match the surrounding formatting by hand. A test file registers `beforeEach` / `afterEach` inside a `describe`. Source files: about 800 lines soft, a 1500-line ceiling that warns; report a file that passes 800.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `scripts/lib/test-doc-reads.json`, `docs/grammar/`, `docs/backlog/queue.json`, `docs/backlog/stories/`, `docs/backlog/epics/ready/standing-epics.md`, `docs/plans/active/standing-epics.md`, `package.json`, and every file another unit of the phase may edit.
>
> *Report* (about 150 words): done: one line | files: count | verify: the line | names or paths changed, per file | decisions met (each with options and a recommendation) | for the conductor (`AGENTS.md` or `.claude/` text, a file over 800 lines) | edited beyond the brief | **left:** | **read:** | inefficient:

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus `npm test -- FILE` for each test it changed or added.
- **Each phase:** after the merge and the steps above, one full `npm run verify` against the phase's baseline. P2's full `verify`, which must pass against an empty baseline, is the final check, after the smoke checks.
- **No style tail, recall check or checkpoint work:** nothing under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/` changes.

### Commits

One commit per unit after its scoped check, made in its worktree; each `test-doc-reads --write` alone; the conductor's own edits (the agent files, `AGENTS.md`, `queue.json` and the stories it nulls) each in their own commit; then the consolidated plan. Expected: P2 about 8. Messages start `standing-epics <ID>:` and end `[skip-cd]`.

## Open decisions
<a id="open-decisions"></a>

None. Settled in planning, of the conductor's class: the **Standing:** line is four named numbers; the refill story gets priority `0` and `kind: "refill"`; the back-off is derived from the refill stories' state files, so the runner never writes the epic; `next` stays read-only and the runner writes the refill; the auditor runs as a runner step before the retro, not as a plan unit, so it is a fresh process that made none of the stories; the synthesizer is the refill phase's tail, so the refill plan has one phase; an agent-set priority is detected by the `[skip-cd]` suffix every AI commit carries; `algorithm` starts as a `review` kind; the ledger's `queued` takes the story id.
