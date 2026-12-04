# Workflow terminology: open decisions

**Status:** READY, 2026-12-04. **Decided by the user 2026-12-04**, recorded in [decided](#decided) (9 to 11): the queue moves a blocked proposal to `draft/` on `main` only; the finished `executable-grammar-tables.md` plan is deleted and its run-state folder kept; unreviewed *Decided by agent* entries move to the proposal's Status line when a plan lands. No decision is open; a plan not yet written carries out 9 to 11. Plan `workflow-terminology.md` landed 2026-12-04: ideas, proposals and plans are separate documents, the procedure pages, agents and scripts speak the new terms, and the editor notes ([planning.md](../../meta/procedures/planning.md), [conducting.md](../../meta/procedures/conducting.md), [runs.md](../../meta/procedures/runs.md), [queues.md](../../meta/procedures/queues.md)) now own the result.

**Design authority:** *none*. Editor notes, agent files and tooling only.

## Problem

The words for planning and running work grew one page at a time, and several levels now share a word or use near-synonyms. Editors reading the procedures, and agents reading a brief, have to work out from context which level a word means:

- *Proposal*, *ready proposal* and *plan* name one file, and *the plan section* is one part of it. That file mixes a design the user approves with a breakdown of the work that the agent writes and keeps changing (cut down to fit the usage window, revised after review, updated at each phase end). Each change rewrites the file that holds the design, and the Background move at consolidation exists only to work around that.
- A queue entry's *brief* is a stripped-down proposal, and a *remainder* hands part of a design back to the queue as a short text field.
- *Phase* and *wave* are nearly the same. *Runner*, *orchestrator* and *phase executor* are three names for two roles. A queue entry's *stage* collides with grammar *stage pages*. *Audited run* is a decisions mode, not a kind of run.
- *Gate*, *split*, *stop* and *review* each have three to five meanings; *target*, *window*, *budget* and *phaseCost* are four words for one budget; *remainder* and *rest* are near-synonyms at different levels; *run checkout* and *unit worktree* are two nouns for the same git object.

## Open decisions
<a id="open-decisions"></a>

None.

### Decided
<a id="decided"></a>

User, 2026-12-04. 1 to 8 were carried out by the landed plan; 9 to 11 are recorded only, nothing carried out.

1. **Three documents.** Ideas, proposals and plans are separate files; one proposal leads to one or more plans ([what a proposal holds](../../meta/procedures/planning.md#what-a-proposal-holds)). Not chosen: one file with fixed design and plan sections, which gives a proposal only one plan.
2. **Draft and ready proposals.** A proposal is in `draft/` while a user decision is open and in `ready/` when none is. There is no folder for acceptance: the user accepts a proposal by having it built. Not chosen: an `accepted/` folder.
3. **The conductor.** The middle role's name, since it has no other use in the repo. Not chosen: *lead*, *foreman*.
4. **Agents and scripts renamed**, with `token-report` mapping the old names in old logs.
5. **Item stays**: it no longer collides once *entry* becomes *ticket*.
6. **Old outcome strings** in open plans' run state are rewritten in the same change, not accepted alongside the new ones for good.
7. **Existing files split** into a proposal and a plan in the same change, so the tools handle one shape.
8. **Procedure page names.** `proposals.md` → `conducting.md`, `proposal-plans.md` → `planning.md`, `full-execution.md` → `runs.md`, `run-queue.md` → `queues.md`; `ideas.md` keeps its name. The conductor renames them before P3's wave. Not chosen: keeping the names, which would leave `proposals.md` as the page about running plans.
9. **A blocked proposal's move to `draft/` lands on `main`.** When a planner meets a decision the user must settle, the queue makes the `git mv` to `draft/` on `main`, in a path-limited commit like its queue-file commits, before it stops; the run branch does not carry the move. Then the folder on `main` says the proposal waits on the user, and no later queue plans it again. Not chosen: leaving the move on the run branch for the user to bring over.
10. **The finished `executable-grammar-tables.md` plan is deleted**, and its run-state folder kept while ideas cite it; the proposal's Findings hold what the ideas cite. This overrides the user's word of 2026-12-03 to keep the plan. Not chosen: keeping the plan.
11. **Unreviewed *Decided by agent* entries survive a plan's landing**: when a plan lands, the conductor moves the entries the user has not reviewed to the proposal's Status line, beside the *landed* clause. Not chosen: leaving them on the deleted plan and listing them to the user at landing.
