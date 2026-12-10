# done-sections: handoff

**Status:** IN PROGRESS, 2026-12-10, phase 1. *Decided by agent:* none.

## Work map

38 open stories have no top-level `## Definition of Done` (33 with one inline `**Definition of Done:**` paragraph, `grammar-wording` with four, five with none). The story's own count of 37 / 32 predates one more inline story.

- D1 (every open story has a `## Definition of Done`): clusters C1 to C5; open.
- D2 (no inline Done paragraph or `### Definition of Done` left): clusters C1 to C5; open.
- D3 (one checkable result a bullet, body requirements included, nothing new): clusters C1 to C5; open.
- D4 (no numbered phases in a story): C4 (`simplify-hooks-relations-landmarks`: *its first phase*, *the later phases*); open.
- D5 (no `#### Proof` in an epic; Parts 4 and 5 bullets in their stories): C1; open.
- D6 (out-of-date stories get **Open decisions**): C1 (`backlog-store-folders`, `backlog-store-types`), C2 (`recall-check-back-on`, `run-background-waits`), C3 (`trait-tables-reach-scale`: *the conductor refreshes them*), C4 (`simplify-joins-adjective-swap` *First unit*, `simplify-joins-front-joins` *First units*, `simplify-clause-words-grammar` *into one unit*); open.
- D7 (`npm test` passes): C6; open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, backlog-store: `docs/backlog/epics/ready/backlog-store.md` (drop the five `#### Proof` subsections), `docs/backlog/stories/backlog-store-folders.md`, `docs/backlog/stories/backlog-store-types.md`. Settles D1 to D3, D5, D6 for these.
2. C2, recall-check: `docs/backlog/stories/recall-check-back-on.md`, `docs/backlog/stories/recall-check-speed.md`, `docs/backlog/stories/run-background-waits.md`. Lists written from `recall-check-in-runs.md` Parts 1 to 4 and its Goals.
3. C3, trait-tables: `docs/backlog/stories/trait-tables-boxes.md`, `docs/backlog/stories/trait-tables-carry-slots.md`, `docs/backlog/stories/trait-tables-reach-scale.md`, `docs/backlog/stories/trait-tables-shared-rows.md`, `docs/backlog/stories/trait-tables-word-kinds.md`.
4. C4, simplify: the 30 `docs/backlog/stories/simplify-*.md` stories (clause-words 4, feelings-sakes 3, hooks-relations 4, joins 6, knowing 3, reference 3, speech-spans 4).
5. C5, grammar-wording: `docs/backlog/stories/grammar-wording.md` (four part paragraphs into one list).
6. C6, checks: the D1, D2, D6 greps and `next --explain`, the full `verify`, `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `hasOpenDecision` (`scripts/lib/backlog.ts`) treats a `## Open decisions` heading with numbered items as open while an item has no `**User decision` line, so `next --explain` blocks the story.
- `npm run -s backlog -- next --explain` names *no Definition of Done* per story; it read 38 stories so at the start.

## Decisions settled

1. **Where the list goes** (autonomous, writing): `## Definition of Done` replaces the inline paragraph in place, at the end of the body as in `code-doc-comments`; an `## Open decisions` section this story adds goes after it, where `decide` appends one.
2. **Phase wording** (autonomous, the story spells it out): *first phase* / *later phases* become *first part* / *later parts* directly; no decision entry.
3. **Removed runner terms** (autonomous, the story spells it out): *unit*, *conductor*, *brief*, *plan* in the runner's sense get an **Open decisions** entry in the story naming each passage and a recommended rewrite, even where the rewrite is one word.
4. **Epic-wide planner sentence** (autonomous, scope): `follow-ups.md` and `optimization.md` say *the planner copies them into its plan's checks* in their epic-wide text, not in a part a story cites; it goes to `docs/backlog/follow-ups.md`, not to a story's decisions, since this story rewrites no design.
