# done-sections: handoff

**Status:** IN PROGRESS, 2026-12-10, phase 1 reached C6; parked on decision 1. *Decided by agent:* none.

## Work map

38 open stories had no top-level `## Definition of Done` (33 with one inline paragraph, `grammar-wording` with four, five with none); the story's count of 37 / 32 predates one more inline story.

- D1 (every open story has a list): C1 to C5; holds.
- D2 (no inline paragraph or `###` heading left): C1 to C5; holds.
- D3 (one result a bullet, body requirements included, nothing new): C1 to C5; holds.
- D4 (no numbered phases): C4; holds.
- D5 (no `#### Proof` in an epic; Parts 4 and 5 bullets in their stories): C1; holds.
- D6 (out-of-date stories have **Open decisions** and `next --explain` shows them not ready): C1 to C4 wrote the entries; open, see decision 1.
- D7 (`npm test` passes): C6; open until the last commit.

## Done items that hold

- D1: `grep -LE '^## Definition of Done' docs/backlog/stories/*.md` prints nothing; `next --explain` names *no Definition of Done* for no story (phase 1).
- D2: the story's grep prints only `done-sections.md`, whose own bullet quotes the pattern; it moves to `done/` when it lands (phase 1).
- D3: phase 1, by hand; the five `backlog-store` Proof bullets that the runner made out of date are quoted in the stories' Open decisions instead of their lists.
- D4: `simplify-hooks-relations-landmarks` says *first part* / *later parts* (phase 1).
- D5: `grep -c '#### Proof' docs/backlog/epics/ready/backlog-store.md` prints 0 (phase 1).

## Closed files

- `docs/backlog/epics/ready/backlog-store.md`
- `docs/backlog/stories/backlog-store-folders.md`
- `docs/backlog/stories/backlog-store-types.md`
- `docs/backlog/stories/recall-check-back-on.md`
- `docs/backlog/stories/recall-check-speed.md`
- `docs/backlog/stories/run-background-waits.md`
- `docs/backlog/stories/trait-tables-boxes.md`
- `docs/backlog/stories/trait-tables-carry-slots.md`
- `docs/backlog/stories/trait-tables-reach-scale.md`
- `docs/backlog/stories/trait-tables-shared-rows.md`
- `docs/backlog/stories/trait-tables-word-kinds.md`
- `docs/backlog/stories/grammar-wording.md`
- the 30 `docs/backlog/stories/simplify-*.md` stories

## Clusters left

1. C7, readiness (only if decision 1 is (a)): `scripts/lib/backlog.ts` (`readiness`, about line 434: move `if (hasOpenDecision(story.body)) blocks.push("user decision open");` out of the lone-story `else`), its test file, and `docs/meta/procedures/backlog.md` (`#stories`, `#ready-and-next`). Settles D6.
2. C6, checks: `next --explain` shows the eight out-of-date stories not ready; the full `verify` and `npm test`; `git rm` this handoff. Settles D6 and D7.

## Open files

None.

## Facts

- Out-of-date stories with an **Open decisions** entry: `backlog-store-folders`, `backlog-store-types`, `recall-check-back-on`, `run-background-waits`, `trait-tables-reach-scale`, `simplify-joins-adjective-swap`, `simplify-joins-front-joins`, `simplify-clause-words-grammar`. None is blocked by its entry; `next --explain` names `backlog-store-folders` as next.
- `readiness` (`scripts/lib/backlog.ts`) checks `hasOpenDecision` for lone stories only; a story in an epic is blocked by `epic in refining/` or a park, never by its own body.

## Decisions settled

1. **Where the list goes** (autonomous, writing): in place of the inline paragraph, at the end of the body as in `code-doc-comments`; a new `## Open decisions` goes after it, where `decide` appends one.
2. **Phase wording** (autonomous, spelled out by the story): *first phase* / *later phases* became *first part* / *later parts*.
3. **Removed runner terms** (autonomous, spelled out by the story): *unit*, *conductor*, *plan* in the runner's sense each got an entry, even a one-word rewrite.
4. **Epic-wide planner sentence** (autonomous, scope): `follow-ups.md` and `optimization.md` name the planner in epic-wide text, not a cited part; logged in `docs/backlog/follow-ups.md`.
5. **Part checks in `grammar-wording`** (autonomous, writing): grouped under *Part 1* to *Part 4* labels, each part's checks under its own, with `verify` and `build` under *Every part*.

## Decisions for the user

1. **Open decisions in a story of an epic do not block it.** D6 asks that `next --explain` show each out-of-date story not ready, but `readiness` reads a story's own **Open decisions** only for a lone story. Seven of the eight are in epics, and `backlog-store-folders` reads as next. The story allows no code change.
   - (a) Make an open **Open decisions** section block any story: move the `hasOpenDecision` check out of the lone-story branch of `readiness`, with a test and the rule in `backlog.md#stories` and `#ready-and-next`, in this story.
   - (b) Move the entries into the epics, which then go to `docs/backlog/epics/refining/` and block every story of each epic.
   - (c) Keep the entries in the stories and drop *`next --explain` shows it not ready* from D6.

   **Recommendation:** (a) (medium). It is a one-line move that makes the entries do what the story and `backlog.md#stories` mean them to do, and it blocks only the stories with a decision; (b) blocks whole epics (all six `simplify-joins` stories) over one-word rewrites.
