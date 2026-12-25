# solver-truth-rest: the handoff

**Status:** IN PROGRESS, 2026-12-25, phase 1, at preflight.

**Landable cut:** none (no cluster is built yet).

## Work map

`npm run solve-rows` lists 101 lines, owned by 84 construction rows with a `solve` and the every-program rules of line 3. Before this story 8 of those rows hold a `truth` (40 rules in all, four of them on rows with no `solve`).

- D1 (a `truth` or a reason on every line, and the row check fails a row with neither): C1 the fields and the check's list, C2 to C7 the rules, C8 the check turned on. Open.
- D2 (a reason says what is not true or false of a small world): C2, C3, C4, C5, C6 and C7. Open.
- D3 (the full run, pairs included, prints no difference that is not fixed, a story or a question): C8. Open.
- D4 (`docs/meta/solver.md#adding-a-row` and `docs/meta/grammar-tables.md`): C1. Open.
- D5 (`npm run build`): C8. Open.
- D6 (`npm run verify -- --since origin/main`): C8. Open.

Clusters:

- C1 (D4, D1's fields): landable. The type, the world and the run: a rule names its line of the table, a row or an every-program rule holds a reason (`noTruth`), the world grows (ways things may be, an earlier time, amounts, counts, a second kind, whom an act is done to, the speaker, named facts), a gap may name its role letter, and the run takes `--rows` and `--no-pairs`. Files: `src/truth-check/`, `src/grammar/types.ts`, `src/grammar/every-program.ts`, `scripts/truth-check.ts`, `scripts/grammar-rows.ts`, `docs/meta/solver.md`, `docs/meta/grammar-tables.md`.
- C2 (D1a, D2a): landable. Lists, ranks and universals, lines 4, 8 to 11, 14, 16 to 18, 23 to 28, 32, 43, 44, 50, 62, 75, 88, 89, 92, 98 and the two join-relation rows. Files: `src/grammar/joins/{lists,clauses,structure,universals,relations}.ts`, `src/grammar/hooks/{joined,core}.ts`. A leaf.
- C3 (D1b, D2b): landable. Hinges, lines 5 to 7, 20 to 22, 47, 59, 79, 84, 85, 90, 91. Files: `src/grammar/causation/core.ts`, `src/grammar/dependents/hinges.ts`. A leaf.
- C4 (D1c, D2c): landable. Channels, holders, contrary-to, attitudes and sakes, lines 30, 31, 48, 53 to 55, 57, 58, 63, 70, 71, 77, 86, 87, 93, 100. Files: `src/grammar/knowing/{channels,holder}.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/feelings/more.ts`, `src/grammar/sakes/{core,stances}.ts`. A leaf.
- C5 (D1d, D2d): landable. Phase, residue, former, NOTIONAL, plan, ability, restrictors, lines 15, 38, 45, 56, 61, 67 to 69, 72. Files: `src/grammar/residue/{core,phase}.ts`, `src/grammar/intention/{core,ability}.ts`, `src/grammar/restrictors/core.ts`. A leaf.
- C6 (D1e, D2e): landable. Hooks, turns, questions, stand-ins and asides, lines 19, 33 to 35, 37, 39 to 42, 46, 49, 51, 52, 64, 65, 73, 74, 99. Files: `src/grammar/hooks/{discourse,in-clause}.ts`, `src/grammar/speech/turns.ts`, `src/grammar/questions/{core,polar}.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/fill-ask.ts`, `src/grammar/spans/core.ts`. A leaf.
- C7 (D1f, D2f): landable. Pronouns, plurals, roles, compounds and numbers, lines 12, 13, 29, 36, 60, 66, 76, 78, 80 to 83, 94 to 97, 101 and the role rows. Files: `src/grammar/pronouns/{resume,pointers,tags}.ts`, `src/grammar/plurality.ts`, `src/grammar/relations/same-role.ts`, `src/grammar/roles/{core,parts}.ts`, `src/grammar/compounds.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/{core,special-values}.ts`, `src/grammar/predication/reach.ts`. A leaf.
- C8 (D1, D3, D5, D6): landable. The pairs with the new rules, each difference sorted and fixed or made a story, the row check turned on, the epic's text, the landing. Files: `src/truth-check/pairs.ts`, `src/truth-check/known.ts`, `src/interpret/translate-*.ts`, `src/interpret/solve*.ts`.

Forecast: C1 and the leaves' briefs one phase; the leaves' differences and the pairs three to four, by the history of `solver-wrong-answers` (first estimate 2, ran 8) and `solver-truth-pairs` (ran 3), where each cause of a wrong answer took much of a context; the close one. The size of 6 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

Each cluster's files are in the map.

1. C1: D4, and the fields D1 needs.
2. C2 to C7, as leaves at once, since they share no grammar file: D1 and D2.
3. C8: D1's row check, D3, D5 and D6.

## Open files

None.

## Facts

- The full run before the story: 40 rules, 7,532 questions and 19,204 after 2,424 pair sentences, 431 s of CPU, 2.5 minutes with `--jobs 4`; counting alone takes 2 s. An ask costs about 10 ms, nearly all of it Clingo. Pairs grow with the square of the rules.
- Quotes of every solver row with no `truth`, without its `solve`: `npx --no-install tsx tmp/scratch/cites.ts [ROW…]` (untracked, in this worktree).

## Decisions settled

- **A line, not a row, holds the truth or the reason** (autonomous, code shape). A row such as `joinSeries.not` gives five lines of the table, so a rule on it names its line, and the check asks for one rule or reason for each.
- **What is no act is a named fact** (autonomous, code shape). A plan, a view or a reason is something a world can hold or not, so a rule can say that the sentence claims it and leaves the act open; the world keeps it as one free fact for each holder and content. Feelings, promises and what serves a sake get a reason, as `solver-testing.md#truth-rule` says.
