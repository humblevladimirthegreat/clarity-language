# Handoff: solver-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-01, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

Every item was probed on 2027-01-01: the first of Part 1 is fixed (`## Dropped`), the other 17 hold.

- D1 (every item of Part 1): C1, C2, C3, C4; open.
- D2 (a test and the claims for each of Part 1): C1, C2, C3, C4; open.
- D3 (`npm run full-check -- --check truth-check`): C12, after the last solver change; open.
- D4 (`npm test -- src/argument/ending.test.ts`): C1; open.
- D5 (every item of Part 2): C5, C6, C7; open.
- D6 (a test and the claims for each of Part 2): C5, C6, C7; open.
- D7 (every item of Part 3): C8, C9, C10, C11; open.
- D8 (a test and the claims for each of Part 3): C8, C9, C10, C11; open.
- D9 (`sweep -- --diff`): C12; open.
- D10 (`engine-diff -- --diff`): C12; open.
- D11 (`claims -- --solver`, `truth-check`, `word-test`): C12; open.
- D12 (`round-trip -- --check`, `npm test`): C12; open.
- D13 (`verify -- --changed`): C12; open.

Each cluster is a leaf in a unit worktree: a fault of its own, with its row, its test, its claims and its page lines.

- C1 (D1, D2, D4): landable. A *yes* or *no* beside a body after a channel or a holder, and one to a stated *should*. `src/interpret/translate-answers.ts`, `src/interpret/translate-links.ts`, `src/argument/ending.ts`.
- C2 (D1, D2): landable. The answer to a fill question (row 108). `src/interpret/translate-links.ts`, a grammar row.
- C3 (D1, D2): landable. A bid that opens a sentence; two speakers' own stakes. `src/grammar/compounds.ts`, `src/interpret/translate-bid.ts`, `src/interpret/match.ts`.
- C4 (D1, D2): landable. Two sake words in a sentence; a sake word on a noun (rows 109 to 111). `src/interpret/translate-sake.ts`, `src/grammar/sakes/`.
- C5 (D5, D6): landable. Denied reasons and denied fills; an *or* list with a shared adjective (rows 112 and 113). `src/interpret/solve.ts`, `src/interpret/translate-because.ts`.
- C6 (D5, D6): landable. Hinges on the cases of an open claim through a chain and on a noun; a hinge, `hual` or `havem` after a denied verb (row 114). `src/interpret/translate-facts.ts`, `src/interpret/translate-rank.ts`.
- C7 (D5, D6): landable. A hinge whose content is the next sentence; a tag pair that fills two roles. `src/interpret/translate-marks.ts`, `src/interpret/read-terms.ts`.
- C8 (D7, D8): landable. A question's resumed noun; the number of a new one. `src/interpret/match.ts`, `src/interpret/read-terms.ts`.
- C9 (D7, D8): landable. Tellings: `xan`, lists and groups inside, *possibly* inside (row 115). `src/interpret/translate.ts` and the module of row 104.
- C10 (D7, D8): landable. What describes a topic word on `-r`; a /w/ restrictor with an occasion on a quality said of someone (row 116). `src/interpret/read-terms.ts`.
- C11 (D7, D8): landable. Whose an item of a ranking is beside a verb (row 117). `src/interpret/translate-rank.ts`, `src/grammar/relations/core.ts`.
- C12 (D3, D9, D10, D11, D12, D13): landable. The branch's checks after the last solver change, and the landing.

C1, C3, C4, C5, C6, C8, C9 and C10 run at once (the leaf cap is 8), then C2, C7, C11 and what the first wave left. C1 and C2 share `src/interpret/translate-links.ts`, and C7, C8 and C10 `src/interpret/read-terms.ts`, so each of these pairs is in another wave or works on other functions of the file, and the merges keep both.

**Files:** `src/interpret/`, `src/grammar/`, `src/argument/ending.ts`, `src/argument/ending.test.ts`, `docs/meta/solver.md`, `docs/meta/solver-encoding.md`, `docs/backlog/agent-decisions.tsv`, `docs/backlog/follow-ups.md`.

**Forecast:** two phases, as the story's size says: the leaves' two waves, then the checks.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

The files are under the work map.

1. C1 (D1, D2, D4).
2. C3 (D1, D2).
3. C4 (D1, D2).
4. C5 (D5, D6).
5. C6 (D5, D6).
6. C8 (D7, D8).
7. C9 (D7, D8).
8. C10 (D7, D8).
9. C2 (D1, D2).
10. C7 (D5, D6).
11. C11 (D7, D8).
12. C12 (D3, D9, D10, D11, D12, D13).

## Open files

- none

## Facts

- The next free row of the translation table is 108; the map gives each cluster its numbers, and one it does not use stays free.
- The probes of every item are in no tracked file: each item's sentences are in the story.

## Decisions settled

- **General fix or case by case** (autonomous): case by case. The 17 faults share no cause: each is another construction's row, link or mark.
