# Standing epics: epics that refill themselves when they are next and have nothing ready

**Status:** IDEA, 2026-12-05. User decisions 2026-12-05: a standing epic runs only when it has a **Priority:** line, as any epic; standing requests are replaced, not kept beside standing epics; the optimization ledger feeds the Optimization epic; a separate auditor agent checks the `auto` labels; a refactor under `src/` may run unattended only when its Definition of Done proves output unchanged; the default caps below.

**Related:** [queues.md](../../meta/procedures/queues.md), [planning.md](../../meta/procedures/planning.md), [optimizations.md](../../meta/procedures/optimizations.md), [optimization-ledger.md](../../meta/optimization-ledger.md), `scripts/run-queue.ts`, `scripts/optimize.ts`, `.claude/agents/plan-checker.md`. Builds on `backlog-tracker.md` (its terms: epic, story, `next`, refinement).

## Problem

Some work never ends: optimization, refactoring, faster lookups. Under the backlog tracker such work exists only when someone writes its stories, so an empty epic stays empty and `next` never sees it, even when the runner has nothing else to do. The user has to notice the gap, run a search by hand, and write the stories.

The tracker also has two signals for *the user's word*: a story's priority and the standing request that lists it. They gate the same thing (may this story run unattended?), and a standing epic would need a third rule to cover the stories it writes.

## Sketch

**A standing epic** is an epic in `epics/ready/` with a **Standing:** header line. It is never done and never deleted. Its body is a charter: what the epic covers, a `## Kinds` table that labels each kind of story `auto` or `review`, a `## Turned down` list, and a `## Refill` section holding the refill story's body and its fixed plan.

```
# Optimization
**Status:** READY  **Priority:** 9
**Standing:** refill ≤5 stories, ≤3 auto; review pile ≤4; back-off 7d, doubling
**Design authority:** none (code and tooling only; output unchanged)
```

With no **Priority:** line it does nothing, as any epic.

**The trigger.** When `next` reaches a standing epic and none of its stories is ready, it writes a refill story (`optimization-refill-2026-12-05`) from the template and returns it, if all of these hold:

1. no refill story of this epic is open (`todo`, `planned`, `running`, `merging`);
2. fewer stories than the review-pile cap wait on the user (stories blocked only on each other do not count);
3. the epic's back-off date has passed.

Otherwise it passes the epic over as now, and `--explain` says which condition held it.

```
epic optimization.md (p9, standing): 0 ready, 2 awaiting review
  optimization-refill-2026-12-05   refilled  <- next
```

**The refill story** runs from its template plan, with no planner and no plan checker, so its cost is fixed:

- read-only scouts in parallel, one per lens: splits and refactors (`npm run deps`), algorithm hot spots (test and build timings), scans that could be lookup tables, dead code, and the [optimization ledger](../../meta/optimization-ledger.md)'s open opportunities;
- a synthesizer that writes at most the cap of story files, each with its whole spec, its evidence (measurement, file and line), its kind, and the check that proves output unchanged (`engine-diff`, `round-trip`, `npm test`). It skips anything on `## Turned down`.

**The auditor.** After the refill merges, the runner starts an `auditor` agent (fresh context, plan-checker style) on each new story. It labels a story `auto` only when its kind is `auto` in the charter and the story meets that kind's rules, and then sets the story's priority. Every other story keeps `priority: null` and shows in `refine` under *awaiting review*. A refill that writes no `auto` story and no `review` story doubles the back-off.

**Kinds.** `auto` candidates: pure moves and splits (`move-decl`); a lookup table replacing a scan with `engine-diff` and `round-trip` unchanged; script-only speedups; about 3 files at most. A refactor under `src/` is `auto` only when the story's Definition of Done includes the proof that output is unchanged. Always `review`: anything that changes output, the runner's machinery, spending, `data/`, `docs/grammar/`, a new dependency, removing a check. When the user reverts a merged `auto` story, its kind becomes `review` for good, and the story's idea goes on `## Turned down`.

**The ledger feeds it.** Each refill reads the open opportunities. One past the bar ([opportunities](../../meta/procedures/optimizations.md#opportunities)) with no story becomes a story in the Optimization epic, usually `review`, since most fixes touch the runner or spending. When the user gives that story a priority, its opportunity becomes `queued`, naming the story. When the user turns it down, the opportunity becomes `dismissed` and the idea goes on `## Turned down`. The opportunity notices stay as they are.

**Priority replaces standing requests.** A story runs unattended once it has a priority, and only these set one:

- the user, in refinement or by hand;
- a carryover, which takes its parent's (the user's word on the parent covers the rest of the part, as now);
- the auditor, for an `auto` story of a standing epic that has a priority (the user's word on the charter covers what it labels `auto`).

Every other story an agent writes (`backlog new`, a planner's split, a refinement suggestion) gets `priority: null`. `queue.json` keeps only the settings.

## Open questions

1. **When standing requests go.** Options: fold their removal into `backlog-tracker.md` and its plan now, before the plan runs; or build them as planned and remove them with this idea. **Recommendation:** fold it in now, so the runner, `next`, the Definition of Ready and `queue.json` are built once in their final shape; decisions 9 and 13 of that proposal change. Confidence **high**. Editing a READY proposal is the user's call.
2. **Guarding who sets a priority.** Without a standing request, an agent that sets a priority by mistake lets a story run unattended. Options: the procedure rule alone; a `priority_by` field (`user`, `carryover`, `audit`) that `npm test` checks against the story's links; `refine` listing every story whose priority line came from an AI commit (the `Co-Authored-By` trailer) that is not a carryover or the auditor's. **Recommendation:** the procedure rule plus the `refine` listing, since a field an agent writes proves nothing. Confidence **medium**.
3. **Other standing epics.** Candidates: test speed and flaky tests, doc-style drift on grammar pages, stale ideas. Each needs its own charter and kinds. **Recommendation:** start with Optimization only and add others once one refill cycle has been watched. Confidence **medium**.
