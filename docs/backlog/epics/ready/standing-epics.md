# Standing epics: epics that refill themselves when they are next and have nothing ready

**Status:** READY, 2026-12-05. User decisions 2026-12-05: a standing epic runs only when it has a **Priority:** line, as any epic; standing requests are replaced by the priority itself, not kept beside standing epics; the optimization ledger feeds the Optimization epic; a separate auditor agent checks the `auto` labels; a refactor under `src/` may run unattended only when its Definition of Done proves output unchanged; the default caps below; who sets a priority is guarded by the procedure rule plus a `refine` listing; Optimization is the only standing epic at first. The backlog tracker is being built as this is written, so this epic assumes it has landed and removes its standing requests itself.

**Related:** [backlog.md](../../../meta/procedures/backlog.md), [queues.md](../../../meta/procedures/queues.md), [planning.md](../../../meta/procedures/planning.md), [optimizations.md](../../../meta/procedures/optimizations.md), [optimization-ledger.md](../../../meta/optimization-ledger.md), `scripts/lib/backlog.ts`, `scripts/backlog.ts`, `scripts/lib/backlog-refine.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/optimization-ledger.ts`, `.claude/agents/planner.md`, `.claude/agents/plan-checker.md`.

**Depends on:** `backlog-tracker.md`.

**Design authority:** *none*. Editor notes, agent files, the backlog and tooling only; no grammar page, lexicon row or parser rule changes.

## Problem

- **Work that never ends has no stories.** Optimization, refactoring and faster lookups exist in the backlog only when someone writes their stories. An empty epic stays empty and `next` never sees it, even when the runner has nothing else to do.
- **Two signals for one word.** A story runs unattended only when it has a priority *and* a standing request lists it. Both say *the user wants this built*; a standing epic would need a third rule for the stories it writes.
- **The optimization ledger's opportunities go nowhere.** An opportunity past the bar notifies the user, and stays open until the user writes the fix or a plan by hand.

## Goals

- A standing epic with a priority that is next and has nothing ready writes its own research story, which writes the epic's next stories.
- The stories it writes run unattended only when their kind allows it and a fresh auditor agrees; the rest wait for the user.
- The priority is the user's one word that a story may run; standing requests go.
- The ledger's opportunities become stories of the Optimization epic.

## Non-goals

- **No standing epic other than Optimization yet.** Others (test speed and flaky tests, doc-style drift, stale ideas) wait until one refill cycle has been watched.
- **No change to how an ordinary story is planned and run**, beyond the planner carrying a story's proof commands into its plan's checks.

## A standing epic
<a id="a-standing-epic"></a>

A standing epic is an epic in `epics/ready/` with a **Standing:** header line. It is never done and never deleted. With no **Priority:** line it does nothing, as any epic.

```
# Optimization
**Status:** READY, 2026-12-08.
**Standing:** stories 5, auto 3, review 4, back-off 7
**Design authority:** none (code and tooling only; output unchanged)
```

The **Standing:** line's four numbers: the most stories one refill writes, the most of those it labels `auto`, the review-pile cap, and the back-off in days. Its body holds four sections:

- **`## Charter`**: what the epic covers, in words a scout with no other context can search from.
- **`## Kinds`**: a table, one row per kind of story: the kind, its tier (`auto` or `review`), and the rules a story of that kind must meet to run unattended.
- **`## Turned down`**: one line per story the user turned down or reverted: date, story id, kind, reason. Scouts read it and never propose the same thing again.
- **`## Refill`**: the refill story's plan body (`### Phases`, `### Units`, `### Rule digest`, `### Checks`, `### Commits`), with `{story}` where the refill story's id goes.

The backlog loads every epic in `epics/ready/` with a **Standing:** line, even one no story names yet.

## The trigger
<a id="the-trigger"></a>

When `next` reaches a standing epic with a priority and none of its stories is ready, it returns a **refill** for the epic, if all of these hold:

1. no refill story of this epic is open (status other than `done`);
2. fewer of its stories than the review-pile cap await review (not `done`, `priority: null`); stories blocked only on each other do not count;
3. its back-off has passed.

Otherwise it passes the epic over as any item, and `--explain` names the condition that held it. **Back-off:** after a refill that wrote no story, the next waits the back-off in days from that refill's end; after each further empty refill in a row, twice as long. A refill that wrote any story sets no wait: its stories hold the epic until they are done or await review.

```
epic optimization.md (p9, standing): 0 ready, 2 awaiting review
  optimization-refill-2026-12-05   refill  <- next
epic optimization.md (p9, standing): passed over, back-off until 2026-12-19 (2 empty refills)
```

## The refill story
<a id="the-refill-story"></a>

The runner writes the refill story, `<epic stem>-refill-<date>` (a `-2` suffix when the id is taken), in the standing epic, with `kind: "refill"` and priority `0`, so it ranks first among the epic's stories. It writes the story's plan from the epic's `## Refill` section, with the plan header lines and `{story}` filled in, and runs it with no planner and no plan checker: the template was checked when the epic was written, so a refill's cost is known.

The Optimization epic's refill plan is one phase:

- **Scouts**, read-only units in parallel, one per lens: structure (splits, moves, dead code; `npm run deps`, the size lint), speed (algorithm hot spots from test and build timings), repeated scans that could be lookup tables, and the ledger's open opportunities past the bar ([opportunities](../../../meta/procedures/optimizations.md#opportunities)). Each writes its candidates to the run-state folder: evidence (a measurement, file and line), the kind, and the commands that prove output unchanged (`npm run engine-diff`, `npm run round-trip -- --check`, `npm test`). Each skips anything on `## Turned down` or already an open story of the epic.
- **The synthesizer**, the phase's tail, reads the scouts' files and writes at most `stories` story files with `npm run backlog -- new`, each with its whole spec, evidence, kind, `audit` label (`auto` only for a kind whose tier is `auto`, at most `auto` of them) and proof commands, all with `priority: null`. A story for a ledger opportunity names it in `opportunity` and sets the opportunity to `queued: <story id>`.

## The auditor
<a id="the-auditor"></a>

After a refill's phases, before the retro, the runner starts an **`auditor`** agent in the run worktree, on the stories the refill added. It is a fresh context and made none of them. For each story labeled `auto` it checks the story against its kind's row in `## Kinds` and the always-review list ([kinds](#kinds)), re-running a measurement where the story gives a command. A story that passes gets a priority (by expected benefit, after the epic's existing priorities), in a commit whose message starts `audit <id>:`. A story that fails becomes `audit: "review"`, keeps `priority: null`, and gets one line saying why. It never touches a `review` story. The runner records the refill's outcome (`written`, `auto`) in the refill story's state file, which the back-off reads. An auditor that fails leaves every new story with no priority; it is logged and does not stop the runner.

## Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules, and it touches nothing on the always-review list. The Optimization epic starts with:

| Kind | Tier | Rules |
|------|------|-------|
| `move` | auto | `npm run move-decl` moves or a file split per [code layout](../../../meta/code-layout.md#splitting-a-file); importers change only their import lines |
| `dead-code` | auto | removes code nothing imports or calls; about 3 files at most |
| `lookup` | auto | a table or index replaces a repeated scan; about 3 files at most |
| `script-speed` | auto | under `scripts/` only; the script's output on the repo is byte-identical before and after |
| `refactor` | auto | under `src/` too, but only when the story's Definition of Done runs `engine-diff --diff` (no difference), `round-trip -- --check` (no change) and `npm test`; about 3 files at most |
| `algorithm` | review | a different algorithm for the same output |
| `ledger` | review | a fix for a ledger opportunity |
| `other` | review | anything else |

**Always review:** a change to any output, the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`, `scripts/conduct.ts`, `scripts/lib/plan-paths.ts`, `scripts/optimize.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: the planner copies them into its plan's checks.

## Turning down and reverting
<a id="turning-down"></a>

`npm run backlog -- turn-down <id> "<reason>"` deletes a story that has not started, adds its line to its epic's `## Turned down`, and sets its opportunity, if it has one, to `dismissed`. It refuses when another story names it in `after`, and names those stories. With `--reverted`, for a done `auto` story whose merge the user reverted, it keeps the story file, adds the line, and sets its kind's tier to `review` in `## Kinds` for good.

## The ledger feeds it
<a id="the-ledger"></a>

An opportunity's **Status:** gains the form `queued: <story id>`, set when a refill writes the story for it. Only the user, or the backlog for a story it wrote, sets `queued` or `dismissed`. When the story is done, the runner sets the opportunity `done` in the commit that marks the story done. A turned-down story sets it `dismissed`. Notices keep skipping `queued`, `dismissed` and `done`, so an opportunity with a story shows in refinement instead.

## Priority is the user's word
<a id="priority-is-the-word"></a>

A story is ready only with a priority, and only these set one:

- **the user**, in refinement, with `backlog new --priority`, or by hand;
- **the runner**, for a carryover (its parent's: the user's word on the parent covers the rest of the part) and for a refill (`0`: the user's priority on the standing epic covers its refills);
- **the auditor**, for an `auto` story it passes (the user's priority on the standing epic covers what its charter labels `auto`).

Every other story an agent writes (`backlog new` in a planner's split or a refinement suggestion) gets `priority: null`. `npm run backlog -- refine` lists each story not done whose priority was last set by an AI commit (one whose message ends `[skip-cd]`) other than the runner's carryover or refill commit or an `audit` commit, so a slip shows at the next refinement.

## Removing standing requests
<a id="removing-standing-requests"></a>

The tracker's standing requests go:

- `queue.json` keeps only the runner's settings; `validate` and the story Definition of Ready drop their standing-request clauses; a carryover no longer joins its parent's request; the planner's prompt no longer quotes a request's text (what held for every story goes in the epic or the story).
- The pages and agent files that name standing requests say *priority* instead: `backlog.md`, `queues.md`, `planning.md`, `conducting.md`, `ideas.md`, the planner, and `AGENTS.md`'s backlog row.
- **The backlog as it stands:** if `queue.json` has `standingRequests`, the key is removed, and each story not done that has a priority but that no request listed gets `priority: null`, listed for the user, so no story starts running on the change.

## Open decisions
<a id="open-decisions"></a>

None.

### Decided
<a id="decided"></a>

User, 2026-12-05.

1. **A standing epic runs only with a Priority: line.**
2. **The priority replaces standing requests**, removed from the landed tracker by this epic. Not chosen: keeping standing requests beside standing epics; editing the tracker's proposal mid-build.
3. **The optimization ledger feeds the Optimization epic.** Not chosen: keeping the two streams apart.
4. **A separate `auditor` agent** checks every `auto` label. Not chosen: the synthesizer's own label.
5. **A refactor under `src/` runs unattended only when its Definition of Done proves output unchanged.**
6. **Default caps:** 5 stories a refill, 3 of them `auto`, a review pile of 4, a 7-day back-off doubling after each empty refill.
7. **Who sets a priority** is guarded by the procedure rule plus the `refine` listing. Not chosen: the rule alone; a `priority_by` field, since a field an agent writes proves nothing.
8. **Optimization is the only standing epic at first.**
