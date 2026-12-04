# Workflow terminology: open decisions

**Status:** DRAFT, 2026-12-04. Plan `workflow-terminology.md` landed 2026-12-04: ideas, proposals and plans are separate documents, the procedure pages, agents and scripts speak the new terms, and the editor notes ([planning.md](../../meta/procedures/planning.md), [conducting.md](../../meta/procedures/conducting.md), [runs.md](../../meta/procedures/runs.md), [queues.md](../../meta/procedures/queues.md)) now own the result. Three decisions for the user stay open below; no plan needs them.

**Design authority:** *none*. Editor notes, agent files and tooling only.

## Problem

The words for planning and running work grew one page at a time, and several levels now share a word or use near-synonyms. Editors reading the procedures, and agents reading a brief, have to work out from context which level a word means:

- *Proposal*, *ready proposal* and *plan* name one file, and *the plan section* is one part of it. That file mixes a design the user approves with a breakdown of the work that the agent writes and keeps changing (cut down to fit the usage window, revised after review, updated at each phase end). Each change rewrites the file that holds the design, and the Background move at consolidation exists only to work around that.
- A queue entry's *brief* is a stripped-down proposal, and a *remainder* hands part of a design back to the queue as a short text field.
- *Phase* and *wave* are nearly the same. *Runner*, *orchestrator* and *phase executor* are three names for two roles. A queue entry's *stage* collides with grammar *stage pages*. *Audited run* is a decisions mode, not a kind of run.
- *Gate*, *split*, *stop* and *review* each have three to five meanings; *target*, *window*, *budget* and *phaseCost* are four words for one budget; *remainder* and *rest* are near-synonyms at different levels; *run checkout* and *unit worktree* are two nouns for the same git object.

## Open decisions
<a id="open-decisions"></a>

**Where a blocked proposal's move to `draft/` lands** (blocking: process; met in P1, T1). The planner makes the `git mv` on the run branch `run/<id>`, and the queue's stop message names that branch, so on `main` the proposal still sits in `ready/` until someone merges or repeats the move. Options: (a) leave it on the run branch, the user moving it when they settle the decision; (b) the queue brings the move onto `main` (a commit there) before it stops. **Recommendation:** (medium) (b), so that the folder on `main` says the proposal waits on the user, as [what a proposal holds](../../meta/procedures/planning.md#what-a-proposal-holds) intends; (a) is defensible since the user reads the stop message anyway. No later unit needs it: D3 describes the queue as the code stands and names this decision as open.

**Whether the finished `executable-grammar-tables.md` plan is deleted** (blocking: it goes against the user's word of 2026-12-03 to keep it as the pilot's record; met in P2, S1). The plan has no phase left, and a plan is now deleted when its run merges. Options: (a) delete the plan and keep its run-state folder while the ideas cite it; (b) keep the plan. **Recommendation:** (medium) (a): the proposal's Findings now hold what the ideas cite, and the run-state files stay as evidence. Until then it stays in `docs/plans/active/`. No later unit needs it.

**Unreviewed *Decided by agent* entries when a plan lands** (blocking: process; met in P3, D2). Those entries now sit on the plan's Status line, and the plan is deleted when it lands, so entries the user has not yet reviewed leave the tree with it (their commits stay). `conducting.md` does not say what happens to them. Options: (a) leave them there and list them to the user at landing; (b) at landing, move unreviewed entries to the proposal's Status line beside the *landed* clause. **Recommendation:** (medium) (b), so the user's review list survives the plan. No later unit needs it.

### Decided
<a id="decided"></a>

<a id="decided"></a>

User, 2026-12-04; recorded only, nothing carried out.

1. **Three documents.** Ideas, proposals and plans are separate files; one proposal leads to one or more plans ([what a proposal holds](../../meta/procedures/planning.md#what-a-proposal-holds)). Not chosen: one file with fixed design and plan sections, which gives a proposal only one plan.
2. **Draft and ready proposals.** A proposal is in `draft/` while a user decision is open and in `ready/` when none is. There is no folder for acceptance: the user accepts a proposal by having it built. Not chosen: an `accepted/` folder.
3. **The conductor.** The middle role's name, since it has no other use in the repo. Not chosen: *lead*, *foreman*.
4. **Agents and scripts renamed**, with `token-report` mapping the old names in old logs.
5. **Item stays**: it no longer collides once *entry* becomes *ticket*.
6. **Old outcome strings** in open plans' run state are rewritten in the same change, not accepted alongside the new ones for good.
7. **Existing files split** into a proposal and a plan in the same change, so the tools handle one shape.
8. **Procedure page names.** `proposals.md` → `conducting.md`, `proposal-plans.md` → `planning.md`, `full-execution.md` → `runs.md`, `run-queue.md` → `queues.md`; `ideas.md` keeps its name. The conductor renames them before P3's wave. Not chosen: keeping the names, which would leave `proposals.md` as the page about running plans.
