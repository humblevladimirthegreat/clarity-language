---
{
  "epic": null,
  "after": [
    "code-doc-comments"
  ],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
Give every open story a top-level `## Definition of Done` list, so the phase-owner runner can take it. Under that runner a story is ready only with one (`phase-owners.md`, part 3), and the handoff check names the items `D1`, `D2`, … from its bullets. On 2026-12-10, 37 open stories had none: 32 state their Done as an inline `**Definition of Done:**` paragraph, `grammar-wording.md` as four such paragraphs (one per part), and five (`backlog-store-folders`, `backlog-store-types`, `recall-check-back-on`, `recall-check-speed`, `run-background-waits`) state it nowhere in the story. Of those five, the two `backlog-store` stories point at their epic part's `#### Proof` list, and the three `recall-check-in-runs.md` stories at the part's goals. `code-doc-comments` was migrated by hand first, to try the new runner on it, and is the model to follow.

**Design authority:** *none* (story files and one epic's Proof lists only; no grammar, data, code or site output changes).

### What each story gets

- **A `## Definition of Done` list** at the top level, as `planning.md#what-a-plan-holds` describes: one bullet for each result that can be checked, with its proof command where the story names one, and a bullet for each result the story's body requires that no bullet named. An inline paragraph that bundles several checks becomes several bullets. The paragraph it replaces is deleted.
- **Restated, never changed.** Each bullet says what the story, or the epic part it cites, already requires. Where writing the list would add a requirement, drop one, or choose between readings, the story gets an **Open decisions** entry for the user instead (`backlog.md#stories`), with a recommendation, and the list states only what is settled.
- **Parts, not phases.** A heading or sentence that splits the story into *Phase 1*, *Phase 2*, … becomes *Part 1*, *Part 2*, …, in the same order: the phase owner now decides where a phase ends.
- **From the epic's Proof list.** A story whose Done is its epic part's `#### Proof` list (`backlog-store.md` Parts 4 and 5) takes those bullets into its own list, and the epic loses that `#### Proof` subsection. Parts 1 to 3 of `backlog-store.md`, whose stories are done, lose theirs as well: an epic holds design, and its stories hold their checks.
- **From the part's goals.** A story with no Done anywhere (the three `recall-check-in-runs.md` stories) gets a list written from its cited part. Anything the part leaves open is an Open decision, as above.

### Stories the new runner made out of date

A story whose design, or whose cited epic part, names something the phase-owner runner removed gets an **Open decisions** entry naming each out-of-date passage, with a recommended rewrite. That keeps it from running until the user settles it. Such things include the planner, a plan and its folder or Status line, units, waves, conductors, briefs, the unit cap, phases fixed in advance, or code that is gone (`plan-check.ts`, `brief.ts`, `brief-plan.ts`, the phase price). Rewrite no design here. Known on 2026-12-10:

- `backlog-store-folders` (Part 4): its *One folder per run* is a planner's `docs/plans/<id>/plan.md` whose Status line counts units, and a proof expects a planner's plan; a run now has a handoff at `docs/plans/active/<id>.md` and run state under `docs/plans/run-state/<id>/`.
- `backlog-store-types` (Part 5): `PhaseName` is described as what `planPhases` returns (it now reads old plans only); the closed step name lacks `phase N fix`; *plan and report readers* are now handoff and report readers; the `full-runs.jsonl` schema's readers are now led by `scripts/lib/full-runs-line.ts`; the settings file's keys changed. Its *old folders* bullet depends on Part 4's rewrite.

## Definition of Done

- Every open story in `docs/backlog/stories/` has a top-level `## Definition of Done` with at least one bullet, and `npm run -s backlog -- next --explain` names the block *no Definition of Done* for none of them.
- No inline Done paragraph or `### Definition of Done` heading is left in a story: `grep -lE '\*\*Definition of Done:\*\*|^### Definition of Done' docs/backlog/stories/*.md` prints nothing.
- Each list states one checkable result a bullet, with the story's proof commands, as `planning.md#what-a-plan-holds` says. A result the body requires is in a bullet, and nothing in a list is new to the story or its epic part.
- No story heading or sentence splits the work into numbered phases; those are numbered parts.
- No epic in `docs/backlog/epics/` holds a `#### Proof` subsection. The bullets of `backlog-store.md` Parts 4 and 5 are in `backlog-store-folders` and `backlog-store-types`.
- Each story the new runner made out of date, `backlog-store-folders` and `backlog-store-types` at least, has an **Open decisions** entry naming each out-of-date passage with a recommended rewrite, and `next --explain` shows it not ready.
- `npm test` passes.

## Open decisions

1. **Open decisions in a story of an epic do not block it.** D6 asks that `next --explain` show each out-of-date story as not ready. `readiness` (`scripts/lib/backlog.ts`) reads a story's own **Open decisions** only for a lone story, so seven of the eight stories that got entries are still ready, and `backlog-store-folders` comes up as next. The story allows no code change.
   - (a) Make an open **Open decisions** section block any story: move the `hasOpenDecision` check out of the lone-story branch of `readiness`, add a test, and state the rule in `backlog.md#stories` and `#ready-and-next`, all in this story.
   - (b) Move the entries into the epics, which then go to `docs/backlog/epics/refining/` and block every story of each epic.
   - (c) Keep the entries in the stories and drop *`next --explain` shows it not ready* from D6.

   **Recommendation:** (a) (medium). It moves one line so the entries do what the story and `backlog.md#stories` mean them to do, and it blocks only the stories that have a decision. (b) would block whole epics, all six `simplify-joins` stories for example, over one-word rewrites.

   **User decision (2026-12-10):** (a) (medium). It moves one line so the entries do what the story and `backlog.md#stories` mean them to do, and it blocks only the stories that have a decision. (b) would block whole epics, all six `simplify-joins` stories for example, over one-word rewrites.
