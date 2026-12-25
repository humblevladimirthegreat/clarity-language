# solver-truth-pairs: handoff

**Status:** IN PROGRESS, 2026-12-25, after phase 2 (C1, C2 and C3 are built and committed; only the landing is left).
**Landable cut:** C3: D1, D2, D3, D4, D5 and D6 hold through it.

## Work map

- D1, the full run builds every pair of truth rules, inside or after, and counts the refused by rejection: C1, holds.
- D2, a sentence runs once, and the run prints pairs tried, differences and gaps: C1, holds.
- D3, differences grouped by cause, each fixed or a story: C2, holds.
- D4, a pair that turns on a reach rule no page settles is a question for the user: C1, C3, holds.
- D5, a result kept for each pair, with a test that a changed rule runs only its pairs: C1, holds.
- D6, `npm run build` passes: C4, holds for the code as committed.
- D7, `npm run verify -- --since origin/main` passes: C4, open.

Clusters:

- C1 (D1, D2, D5): landable. Built in phase 1.
- C2 (D3): landable. Built in phase 2: each cause fixed, no story needed.
- C3 (D4): landable. Built in phase 2: the questions are an idea file.
- C4 (D6, D7): landable. The epic's text, the verify and the landing.

## Done items that hold

- D1 and D2: `npm run truth-check` prints the line of pairs, 3204 tried and 2424 sentences said (phase 1).
- D3: the same run ends `0 (0 sentences) differ` (phase 2). Tests: `src/interpret/translate-unnamed.test.ts`, `src/interpret/translate-universals.test.ts`, `src/truth-check/pairs.test.ts`.
- D4: `docs/backlog/ideas/agent-created/what-a-closed-list-and-instead-reach.md` asks the three questions; the run lists their 39 sentences apart and does not fail on them (phase 2).
- D5: `scripts/lib/truth-check-run.test.ts`, *a changed rule runs only the pairs it is in* (phase 1).
- D6: the full `verify` of phase 2 passed on the last code commit, every job, the build among them.

## Closed files

- `src/truth-check/world.ts`
- `src/truth-check/pairs.ts`
- `src/truth-check/pairs.test.ts`
- `src/truth-check/pair-check.ts`
- `src/truth-check/compare.ts`
- `src/truth-check/ask.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/truth-check.test.ts`
- `scripts/truth-check.ts`
- `scripts/lib/truth-check-run.ts`
- `scripts/lib/truth-check-run.test.ts`
- `src/interpret/translate-nested.ts`
- `src/interpret/translate-links.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-dropped.ts`
- `src/interpret/translate.ts`
- `src/grammar/hooks/discourse.ts`
- `src/grammar/joins/clauses.ts`
- `docs/meta/solver.md`
- `docs/backlog/ideas/agent-created/what-a-closed-list-and-instead-reach.md`

## Clusters left

1. C4 (D6, D7): `docs/backlog/epics/solver-testing.md`, then the landing. About 10k. In the epic: the Status line gains that `solver-truth-pairs.md` landed, and *Known wrong answers* gains one line saying that the pairs first showed 66 sentences that differ: most were the solver's and are fixed with tests, some were faults of the check (K4, K5, K7 and the lists of names under K2, below), and four are now the third question of the idea file. Then `npm run -s procedure -- conducting land-story --no-core`.

## Open files

None.

## Facts

- **The run.** `npm run truth-check` takes about 3 minutes after a change to the solver, and seconds when all is kept. After phase 2: no difference in the rules on their own or in pairs, 495 answers in 322 sentences are gaps, 81 in 39 are questions of reach.
- **The causes, all fixed.** K1, a list inside a list, is written join by join as clause lists are (`nestedLists` in `src/interpret/translate-nested.ts`). K2, *except* with more than names, leaves the claim before it out (`unreadException`). K6, *instead* takes the claim back though the new one has no row (`withdrawUnread`). K4 and K5 were clashes the solver reported and the check did not read (`Reply.clash`). K7 was the check's: a denied list of two acts (`Phrase.denied`). K3 became the third question.
- **The sweep** against the fork from `main`: 9 fewer dropped joins, and 3 more sentences answer themselves.
- **The landing needs no engine change,** so no new sweep or truth check: the epic is the one file left to edit.

## Decisions settled

- **What *one inside the other* means** (autonomous, code shape). No rule has a gap for a sentence, so the inner rule's sentence goes in with the part a gap stands for taken out.
- **How a reach question is told from a difference** (autonomous, code shape). A sentence built two ways has a truth for each order of covering, unless the rows' text order or a page sentence cited in the code picks one.
- **What a pair is asked** (autonomous, code shape). Whether each person does each act, for those it names and one of each it does not.
- **Lists inside lists get one general rule, not a refusal** (autonomous, general fix). Row 62 already writes groups of clauses, and `list-structure.md#fence-nesting` says that clause joins group the same way.
- **What *except* takes out** (autonomous, following the grammar). Whom a list names, and nobody the list shuts out: "It takes out only the people or things it names" (`hooks.md#discourse-hooks`).
- **When the check counts a clash as noticed** (autonomous, code shape). When the solver reports it of the statement, or a question shows it. A clash reported where some world makes the statement true is now a difference, which nothing checked before.
- **A joined subject with a joined verb is a question** (autonomous, by D4). `list-structure.md#respectively` and `verb-and-stance-joins.md#vp-clause-forms` point two ways, and a solver test holds the reading the solver has.
