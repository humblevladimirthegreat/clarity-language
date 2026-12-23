# solver-question-goals-by-parts: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

Cites `solver-question-goals-by-parts.md`. Both of its open decisions are settled by the user: 1 (a), 2 (b).

## Work map

- D1: `npm test` on `solve.test.ts` and `translate-clauses.test.ts`: C1, C2, C3; open.
- D2: `engine-diff --diff` changes only answers that were *unknown*, each named in its commit: C1, C2, C3; open.
- D3: `sweep --diff`: after C3; open.
- D4: `round-trip --check`: after C3; open.
- D5: `npm test`: the phase's full `verify`; open.
- D6: `verify --changed`: each cluster; open.

Clusters, in order:

- C1 (D1, D2, D6): landable. Lists and groups in `src/interpret/solve-questions.ts`, their tests in `solve.test.ts`, the lines of `solver-jobs.md`. An *and* list is asked by its members (its `member(ls(Qid, P), X, G)` rule grounded on the `member` facts, so a paired list keeps its pairs), an *and/or* list by any one item, and an *or* list or a group by the same items under the same rules.
- C2 (D1, D2, D6): landable. Universal templates: an entry in `Translation.conditionals` from `translate-conditions.ts:277`, its fits in `translate-facts.ts` `conditionalPairs`, its type in `translate-types.ts`, tests, docs.
- C3 (D1, D2, D3, D4, D5, D6): landable. A question's own MAY under `hual`: `ruleHits` in `solve-questions.ts`, tests, docs.

Forecast: about 97k for the three together by `outline --cluster`, one phase; the story's size of 2 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/interpret/solve-questions.ts`, `src/interpret/solve.test.ts`, `docs/meta/solver-jobs.md` (D1, D2, D6)
- C2: `src/interpret/translate-conditions.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate-types.ts`, `src/interpret/solve.test.ts`, `src/interpret/translate-clauses.test.ts`, `docs/meta/solver-jobs.md` (D1, D2, D6)
- C3: `src/interpret/solve-questions.ts`, `src/interpret/solve.test.ts`, `docs/meta/solver-jobs.md` (D1, D2, D3, D4, D5, D6)

## Open files

None yet.

## Facts

- `src/interpret/translate.ts` stays unedited: `solver-universal-set-step` edits it.
- An *and/or* question has no goal atom, only rules keyed by its id (`some(Qid)`, `noneof(Qid)`, `i(Qid, K)`), so step 2 of the story cannot start from `atomHits` for it.
- Two answers are wrong today in the code C1 changes, found by the preflight probe:
  - An *or* list's rules may each be stated by a different reading. After `zazozon zahelan zel vowurol.` and `zazozor zalazun zel vowurol.`, the question `zazozon zalazun zel vowurol.` is *yes*. One reading or group must state them all.
  - `couldBe` takes each part of a goal from any world. After `zazozon vowurol xel zalazun vowurol.` it answers *yes* to `zazozon vowurol xal zalazun vowurol.` A list asked by its members would inherit it, so C1 asks for one world that holds every part.
- Approach check: three or more cases of one recipe: kept, the story is the general change the user picked over a branch for each case (decision 1).

## Decisions settled

None beyond the story's own.
