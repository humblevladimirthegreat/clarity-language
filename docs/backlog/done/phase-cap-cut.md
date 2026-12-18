---
{
  "epic": null,
  "after": [
    "size-from-runs"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
**Design authority:** this story. It changes runner and procedure behaviour only; no grammar row.

It runs at `xhigh` because it changes runner machinery and lets an owner change its own story's scope: a wrong rule for where a cut may fall would merge a half-made change that no check catches.

## Problem

A story that reaches the runner's `phaseCap` with its Definition of Done not holding parks with one decision: raise the cap, or split the rest into a story of its own (`capPark` in `scripts/lib/run-queue-phases.ts`). The branch then sits unmerged until the user answers, while `main` moves on, so each later rebase costs more, and every story whose files the branch shares waits behind it. The usual answer is the split: on 2026-12-18 `forms-by-id` hit the cap at 8 phases, and the user kept what its branch already held (measured holding) and moved the rest into `forms-word-codes` and `forms-literal-lint`. Making that split by hand costs a park, a decision, and a rest phase that only renumbers the handoff and reports `DONE`.

## Goals

- The last phase the cap allows ends, when it can, with a branch that merges: the Done items that hold stay in the story, the rest moves into a new story, and the runner merges as for any `DONE`.
- The branch never merges half a change. A cut is made only where the branch is coherent: verify and the full tests pass, and no rule that ties two changes into one change is split (a parser change lands with the grammar page that teaches it and its `unassigned-reserved.md` entry, `AGENTS.md`'s *Parser changes ship with grammar changes*; a rename lands with every link and path to it; no migration is left with some callers on the old shape and some on the new).
- Phase 1 plans for the cut: its work map marks the cluster ends where the branch would merge, so the last phase cuts at one rather than hunting for one.
- When no such point is reachable in the last phase, the story parks at the cap as it does today.

## The design

**Landable cluster ends.** The handoff's `Work map` gains a field for each cluster: `landable` when the branch, once that cluster's commits are in, holds no half-made change (the Goals' rule), else `not landable` with the reason in a few words (`D3's parser change without its page`). Phase 1 sets it when it maps the clusters, and each phase updates it when a cluster's scope changes. The handoff also gains a `Landable cut` line under its **Status:** line: the last landable cluster whose commits are on the branch and the Done items that hold through it, or `none`. `npm run -s handoff-check` requires both, the field on each cluster and the line, as it requires the other sections. When phase 1's map forecast passes `phaseCap` and it parks at preflight with the split-or-raise decision (`size-from-runs`), the recommendation names the split at landable cluster ends, so each new story starts and ends where a branch would merge.

**The final phase.** The runner already knows when a phase is the last the cap allows (`phaseNumber(phase) === phaseCap` in `scripts/lib/run-queue-phases.ts`). It passes `npm run conduct -- <id> <N> --final` for that phase, and for its rest, `--fix-handoff` and `--fix-gate` sessions; under the session transport the launch request carries the same flag. `conduct` adds a paragraph to the owner's prompt: this is the last phase the cap allows; plan the phase so that it ends either with the Definition of Done holding or at a landable cut, and keep context for the cut. The paragraph names the section of `conducting.md` that teaches the cut, not the steps.

**The cut.** An owner of a final phase that sees its Definition of Done will not hold in this phase finishes the clusters up to the next landable end (or stops at the handoff's `Landable cut` when that is nearer to what its context allows), then:

1. Writes the rest as a new story with `npm run backlog -- new`, with no priority of its own (the runner gives it one at the merge, below), the same `epic`, `areas`, `effort` and `model`, `from` naming this story, `size` from the clusters it takes, and a body in the shape `forms-literal-lint` has: one opening line that says it was split from this story at the phase cap on that date, the design text the remaining items need (cites, not copies), and the Done items that do not hold, reworded where the cut changed them. Every story not done whose `after` names this story gets the new story in its `after` too, with no judgment of which items it needs, so a story that waited on the whole of this one still waits on the whole of it; `7bab1ea5d` did this by hand.
2. Rewrites this story's `## Definition of Done` to the items that hold, and adds one line under the body's opening saying the rest moved to the new story at the phase cap. This is the one case where an owner may change its story's scope without the user: the cut is pre-authorised by this story's change to decision classes (`conducting.md#decision-classes`), and is recorded in the agent decisions ledger (`backlog.md#agent-decisions`) as *review later*, so the user sees it at the next review.
3. Checks the Definition of Done that is left, deletes the handoff, and reports `DONE` with a `- Split:` field naming the new story.

The runner merges it as any `DONE`: the full verify after the merge's rebase is what guards *nothing on `main` breaks*. It logs the split and the merge note names the new story. Once the new story's file is on `main`, the runner gives it a priority, recorded as set by `runner`: the parent's priority plus 0.001, so it ranks right after its parent's place in the same epic (or among the lone stories); when the parent has no priority, the new story gets none, and the runner UI and `--status` list it as waiting on one (decision 1).

**Why the new story gets its own id.** Giving the rest the parent's id, so that `after` links need no edit, would mean renaming the parent at the merge: its id also names its run branch, its run worktree, its run-state folder, its phase lines in `tmp/state/full-runs.jsonl`, its store record and the retro's pack, all of which belong to the work that merged. The split keeps those with the parent and copies the parent into each dependent's `after` instead, which shows in the dependents' files. A final phase that reaches no landable end (or whose cut would leave no Done item holding) reports `HANDOFF` as today, and the runner parks at the cap with today's decision.

**Not in this story.** A park raised by a phase's `PARKED` also leaves a branch unmerged while `main` moves; by decision 2 the cut is made only at the phase cap, and a park keeps its branch whole.

## Open decisions

1. **The new story's priority.** The split's new story holds work the user already prioritised as part of the story it came from. Today an agent-written split story gets no priority, and so waits until the user gives it one.
   - (a) No priority, as today: the runner UI and the refinement report show it, and it runs once the user sets one.
   - (b) It takes the parent story's priority, recorded as set by `runner`, so the rest runs without the user.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). The cut changed the story's scope with no one there to ask, and a priority is the user's word that the work is to be built; (b) would run the rest with no one ever checking the split. (b) is still reasonable when the user looks over every split anyway, since the work was already wanted.

   **User decision (2026-12-18):** Neither as written: the new story's priority is the parent's plus 0.001, so it runs right after its parent's place; a parent with no priority gives the new story none.

2. **Cutting at a park too.** A phase that reports `PARKED` mid-story also leaves its branch unmerged until the user answers, which may be days.
   - (a) Only at the phase cap, as this story designs; a park keeps the branch whole.
   - (b) Also at a park: when the handoff's `Landable cut` holds Done items, the runner merges the branch up to it and parks the rest as the new story, which carries the park's decisions.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). A park's decision can change the work already done, so a merge before the answer may land something the answer undoes; the cap's split has no such question. Revisit once the cap cut has run a few times and the parks' waiting times are measured.

   **User decision (2026-12-18):** (a). A park's decision can change the work already done, so a merge before the answer may land something the answer undoes; the cap's split has no such question. Revisit once the cap cut has run a few times and the parks' waiting times are measured.

## Definition of Done

- The handoff's `Work map` holds a `landable` or `not landable (<reason>)` field for each cluster, and a `Landable cut` line follows the **Status:** line; `npm run -s handoff-check` reports a handoff that lacks either, with a test for each.
- The runner launches the phase whose number equals `phaseCap` (its rest, `--fix-handoff` and `--fix-gate` sessions included) with `--final`, under both transports, with a test in `scripts/run-queue.test.ts`.
- `npm run conduct -- <id> <N> --final` adds the final-phase paragraph to the owner's prompt and to the session transport's launch request, listed in `conduct --help`, with a test in `scripts/conduct.test.ts`.
- A `DONE` report with a `- Split: <id>` field is accepted when `<id>` is a story file on the run branch whose `from` names the story; the runner logs the split, the merge note names it, and a `- Split:` naming no such story stops the story with the reason. Tests cover both.
- After a split's merge, the runner sets the new story's priority to the parent's plus 0.001, recorded as set by `runner`, and sets none when the parent has none; a test covers both.
- Each story not done whose `after` names the parent also names the new story once the split merges; a test covers a dependent in the same epic and one outside it.
- `backlog.md#who-sets-a-priority` names the runner's priority for a split's story as the one priority an agent-side writer sets, and `backlog.md#frontmatter-fields` or the links section says a cap split copies the parent into its dependents' `after`.
- `npm run -s run-queue -- --status` and the runner UI list a story split at the cap whose parent had no priority as waiting on one.
- A final phase that reports `HANDOFF` still parks at the cap with today's decision; its text adds that no landable cut was reached, and the handoff's `Landable cut` line says why.
- `docs/meta/procedures/conducting.md` teaches landable cluster ends in its work map and handoff sections, and the cut in a section of its own, with the cut's place among decision classes (pre-authorised scope change, recorded as review later).
- `.claude/agents/phase-owner.md` states the final phase's rule in a line that points to that section.
- `docs/meta/procedures/runs.md#phase-report` names the `- Split:` field; `docs/meta/procedures/queues.md` (the loop, step 4, and a parked story) and `docs/meta/procedures/planning.md#phases` say that the cap cuts first and parks only when no cut is reached.
- Decision 1 is built as its User decision says.
- Decision 2 is built as its User decision says.
- `npm run verify -- --changed` passes, and `npm test` passes.
