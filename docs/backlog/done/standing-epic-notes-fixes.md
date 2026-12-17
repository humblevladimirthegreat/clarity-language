---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Brings backlog notes into their current shape: one story file's key order, the units epic's settled decisions, and the standing epics' Status notes, effort defaults and refill clause.

Parts, in order: 1, Story-file key order; 2, Settled decisions of the units epic; 3, Standing epics' specs and Status lines.

## Part 1: Story-file key order

**Items:**

- 2026-12-14 (`story-effort-required`, phase 1, leaf C1): five story files hold `effort` as their last frontmatter key, not in `FRONT_KEYS` order (after `from`, before `size`): `backlog-and-tool-cli-fixes.md`, `engine-follow-ups-2026-12-14.md`, `grammar-and-procedure-wording.md`, `recall-baseline.md`, `runner-tests-and-test-helpers.md` in `docs/backlog/stories/`; rewrite each in the canonical shape (`storyFileText`), and find which writer put it last.

**State at the refill:** `storyFileText` (`scripts/lib/backlog-files.ts` line 160) writes the keys in the order of `FRONT_KEYS` (line 99: `epic`, `after`, `related`, `supersedes`, `from`, `effort`, `model`, `size`, `defer_until`, …, `areas`, `kind`, …). Of the five files the item names, four are done now and sit in `docs/backlog/done/`; `writeStoryFile` (line 177) refuses a done story (*a done story's file … is not rewritten*), so done files keep their shape and are out of scope. A scan of both folders finds one open story out of order: `docs/backlog/stories/recall-baseline.md` lines 2-12 hold `epic, after, related, size, defer_until, areas, effort, model` (`effort` and `model` after `areas`, where they belong before `size`). **Which writer:** no tool. `effort` went last in commit `c954258b1` (*follow-ups stories: set each story's phase-owner effort*, a hand edit of six story files), and `recall-baseline.md` got its keys in `d7219b05a` (a hand move of an item into a new story); the only story writers in `scripts/` (`writeStoryFile`, called by `backlog new`, `backlog areas --set` in `scripts/lib/backlog-areas.ts` line 318, and `writeStoryFileOf` in `scripts/lib/run-queue-world.ts` line 62) all go through `storyFileText`. So the item has no tooling half.

**The change.**

1. Rewrite `docs/backlog/stories/recall-baseline.md` in the canonical shape with the tool, not by hand: `npm run backlog -- areas recall-baseline --set learner` (its areas today, line 8). `setStoryAreas` (`scripts/lib/backlog-areas.ts` line 318) re-reads the file and writes it through `writeStoryFile`, which orders the keys; it does not commit. Check the diff only moves `effort` and `model` above `size` and changes no value.
2. Leave the done files as they are: `writeStoryFile` treats a done story's file as not rewritten.

**Files:** `docs/backlog/stories/recall-baseline.md`

## Part 2: Settled decisions of the units epic

**Items:**

- 2026-12-15 (`decision-records`, phase 2): the move of settled decisions into the one shape (`decisions.md#migration`) left out the epic `units.md`, since its handoff `docs/plans/active/units.md` is in progress; once that work lands, move the answers of its `## Decided` section (`units.md#decided`) under their items as that section says, and bring its citations of a decision to `decisions.md#citing`.

**State at the refill:** the epic `decisions.md` is closed and its file deleted (commit `7e346eef9`), so `decisions.md#migration` and `decisions.md#citing` no longer exist; the citing form now lives in `planning.md` line 58 (*A decision is cited by its number*), and the answer's one spelling, `**User decision (date):**`, in `conducting.md` line 143. The blocker no longer holds: `docs/plans/active/units.md` is still there, but it is a leftover of phase 1, which landed 2026-11-11 (its Status: *IN PROGRESS. Phase 1 … done 2026-11-11*), no story `units` exists in the store (`npm run -s backlog -- show units`: *no story*), and the epic's later parts are not planned. In `docs/backlog/epics/units.md`, line 3 (Status) points at `[decided](#decided)`; lines 38-45 are `## Decided` with `<a id="decided"></a>` and three answers dated 2026-11-10, 2026-11-10 and 2026-11-11; lines 47-49 are `## Open decisions` with `None.` No other file links `units.md#decided`.

**The change.**

1. For each of the three answers under `## Decided` (`docs/backlog/epics/units.md` lines 41-45), find the numbered item it answered: `git log --oneline -S '<title words>' -- docs/backlog/epics/units.md docs/proposals/ready/units.md docs/proposals/accepted/units.md docs/proposals/partially-implemented/units.md docs/proposals/units.md docs/plans/active/units.md` (the file's former paths).
2. Under `## Open decisions` (line 47), replace `None.` with the items: restore each item's text from the commit before the one that removed it, with its original number, and add `**User decision (<date>):** <answer>` under it, date and words as `## Decided` gives them. When the history has no such item, write a short item: its number, a bold title from the answer, and the answer line.
3. Remove the `## Decided` section (lines 38-45) and point the Status line's `[decided](#decided)` (line 3) at `#open-decisions`, keeping the rest of the Status text.
4. Bring any citation of these decisions in the epic to the form of `planning.md` line 58 (`decision N`).
5. Leave `docs/plans/active/units.md` alone: deleting a leftover handoff is not this item's change (see the follow-up in the report).

**Files:** `docs/backlog/epics/units.md`

## Part 3: Standing epics' specs and Status lines

**Items:**

- 2026-12-15 (`agent-decision-ledger`, phase 1, leaf C3): the **Status:** paragraphs of `docs/backlog/epics/optimization.md` and `docs/backlog/epics/follow-ups.md` still hold *agent-settled, autonomous* notes on the stories `engine-diff-reuse-plan-only`, `brief-empty-wave-error`, `word-shape-leftovers`, `reader-fixes`, `browser-checks` and `trait-badges-followups`; they are no *Decided by agent* entries, so the move to `docs/backlog/agent-decisions.tsv` left them; move each to a ledger line (class `autonomous`) or drop it from the Status line.
- 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_hygiene-untangle-interpret.md` sketch 1): the hygiene epic's `## Kinds` table (`hygiene.md`) gives no kind a default effort, so a refill sets each story's effort with nothing to measure it against. Add an effort column: `untangle`, `split` and `dedupe` at `high`, `banners`, `trim` and `smell` at `medium`, and a story set above its kind's default names the item that needs it in one sentence of its body. The retro marked it needs-user: spending (story efforts).
- 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_token-report-story-sessions.md` sketch 1): a refill's story steps rely on code without saying where it is, and two of four parts of one story rested on a command or throw path that did not exist. In `follow-ups.md#refill` step 5, after "**The change.**", add: a step that uses existing code (a command, a function, a throw or branch to test) names where it is today, found with `grep`; a step that needs something missing makes it a step of its own, or leaves the choice as an open decision that makes the story `review`. `optimization.md#refill` takes the same clause if its synthesizer writes such steps. The retro marked it needs-user: a rule in a standing epic's refill spec.

**State at the refill:**

- Item 27 still holds. `docs/backlog/epics/optimization.md` line 3 holds two notes, on `engine-diff-reuse-plan-only` (*agent-settled: the rename, autonomous*) and `brief-empty-wave-error` (*agent-settled: the error's wording and `plan-check`'s prefix, autonomous*). `docs/backlog/epics/follow-ups.md` line 3 holds four: `word-shape-leftovers` (*`wordRuleLines` in `src/grammar/render.ts`, agent-settled, autonomous*), `reader-fixes` (*a bare asked `har`/`her`/`hor` is a blank `unit:h` detail … (conductor, autonomous, medium)*), `browser-checks` (*the vowels series table split in two at **Join series** … (agent-settled, autonomous)*) and `trait-badges-followups` (*`BADGE_OMIT` trims … (agent-settled, autonomous)*). `docs/backlog/agent-decisions.tsv` (216 lines) has no line for any of the six stories; all six are in `docs/backlog/done/`. Their landing commits: `94ad1d083`, `3641164f3`, `fe55905d5`, `150d06a7c`, `56729ac9d`, `ebe87948a` (each story's merge, found with `git log --oneline --grep='^<story>'`).
- Item 49 still holds: `docs/backlog/epics/hygiene.md` `## Kinds` (lines 23-38) has columns Kind, Tier, Rules and nine kinds (`split`, `banners`, `trim`, `meta-doc`, `dedupe`, `smell`, `test-cost`, `untangle`, `other`); step 4 of its refill (line 68) sets the effort *the one its hardest item needs, by `planning.md#choosing-effort`*, with no default per kind. The item gives defaults for six kinds and none for `meta-doc`, `test-cost` and `other`.
- Item 56 still holds in part: `follow-ups.md` step 5 (line 84) already asks **The change.** to name *each file and function with the line it sits at today*, but says nothing of a step that needs something missing. `optimization.md` step 3 (line 92) asks for *the whole change, in words a phase owner with no other context can work from*, so its synthesizer writes such steps and takes the clause too.

**The change.**

1. Item 27, `docs/backlog/agent-decisions.tsv`: append one line per note, six in all, by the ledger's header (lines 1-2): id `<story>-<n>` (the next free `n` for that story, 1 if none), the date the story landed, the story, its epic (`optimization.md` or `follow-ups.md`), class `autonomous`, a topic of a few words, the decision as the note states it, confidence (`medium` for `reader-fixes`, as its note says; `medium` for the rest, which state none), marks `-`, commits the merge hash above, and the review cells empty. Moving them, not dropping them, keeps them on the user's review list (`npm run backlog -- review`), as the move of the other notes did. Append only; never reorder a line.
2. Item 27, Status lines: in `optimization.md` line 3 and `follow-ups.md` line 3, cut each note's *agent-settled …* or *(conductor, autonomous, medium)* clause, leaving the rest of each story's landing note as it is.
3. Item 49, `hygiene.md` `## Kinds` (lines 28-36): add an **Effort** column after **Tier**: `split`, `dedupe` and `untangle` `high`; `banners`, `trim` and `smell` `medium`, as the item says. For the kinds the item leaves open, take `medium` for `meta-doc` (each item names its exact change, the `medium` row of `planning.md#choosing-effort`), `high` for `test-cost` (keeping every bug a test catches is a judgment) and *by its hardest item* for `other`, since it holds anything. Then in step 4 (line 68), after *by `planning.md#choosing-effort`*, add: the kind's default is the floor, and a story set above it names the item that needs it in one sentence of its body. This is spending: the user's review settles the values.
4. Item 56, `follow-ups.md` step 5 (line 84), after the **The change.** clause: add *a step that uses existing code (a command, a function, a throw or branch to test) names where it is today, found with `grep`; a step that needs something missing makes it a step of its own, or leaves the choice as an open decision that makes the story `review`.* Add the same clause to `optimization.md` step 3 (line 92), after *in words a phase owner with no other context can work from*.

**Files:** `docs/backlog/agent-decisions.tsv`, `docs/backlog/epics/optimization.md`, `docs/backlog/epics/follow-ups.md`, `docs/backlog/epics/hygiene.md`

## Definition of Done

- Part 1: `git diff --stat docs/backlog/stories/recall-baseline.md`
- Part 1: `npm run -s backlog -- show recall-baseline`
- Part 1: `npm test -- scripts/backlog.test.ts`
- Part 2: `grep -c 'id="decided"' docs/backlog/epics/units.md` (prints 0)
- Part 2: `grep -n 'User decision (' docs/backlog/epics/units.md`
- Part 2: `npm test -- scripts/backlog.test.ts`
- Part 3: `grep -c 'agent-settled' docs/backlog/epics/optimization.md docs/backlog/epics/follow-ups.md` (prints 0 for each)
- Part 3: `grep -cE '^(engine-diff-reuse-plan-only|brief-empty-wave-error|word-shape-leftovers|reader-fixes|browser-checks|trait-badges-followups)-' docs/backlog/agent-decisions.tsv` (prints 6)
- Part 3: `npm run -s backlog -- review`
- Part 3: `grep -n 'Effort' docs/backlog/epics/hygiene.md`
- Part 3: `npm test -- scripts/backlog.test.ts`
- `npm run verify -- --changed`
