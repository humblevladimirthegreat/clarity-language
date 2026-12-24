# Handoff: the state machine of a plan

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each row of `ageben-plan.md#machine` built and tested; plain data, no library | C2 | open |
| D2 | state ids from the sentence and the evaluator's path; the same machine each time | C2 | open |
| D3 | what the joins, *if* and *every* do comes from the evaluator's tree | C1 | open |
| D4 | a walk of the machine makes the calls `run` makes, over every outcome | C2 | open |
| D5 | decision 1: a refused step moves to the next sentence with no `xan` or `xun` | C2 | open |
| D6 | every path ends; an end that is not *done* names the sentences and why | C2 | open |
| D7 | the bound, which no walk passes | C2 | open |
| D8 | `docs/meta/ageben-plan.md` owns the machine and the bound | C3 | open |
| D9 | `npm run verify -- --changed` passes | C3 | open |

- C1 (D3): landable. `xam` told apart from `xan` in the evaluator's own join table, and one tree per sentence with each set around every step it reaches.
- C2 (D1, D2, D4, D5, D6, D7): not landable (the page does not say what the machine is).
- C3 (D8, D9): landable.

Forecast: one or two phases (three small clusters, about 40k read and written), as `size` says; not resized.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1: `src/interpret/evaluate.ts` (`JoinRun`, `CLAUSE_JOINS`), `src/plan/read-plan.ts` (`stepsOf`, `PlanSentence`), `src/plan/read-plan.test.ts`. D3.
2. C2: `src/plan/machine.ts`, `src/plan/machine.test.ts`, `src/plan/fixtures/machine.gloss` (all new). D1, D2, D4, D5, D6, D7.
3. C3: `docs/meta/ageben-plan.md`, `AGENTS.md` (its row of the page). D8, D9.

## Open files

none

## Facts

- A condition sits only on the last step of a sentence: the parser takes none before a join word.
- A set given in a step puts a binder frame with no list (`reached` in `read-plan.ts`) on every later step it reaches, with the same words as the set's own binder.
- The evaluator cannot run `wait-send`, `wait-answer` and `each-then-once` of `trial.gloss`; it runs the other eight.

## Decisions settled

All autonomous: each is inside the tooling and changes no reading.

1. **What tells `xam` from `xan`.** A run of its own in the evaluator's `CLAUSE_JOINS`, walked as before, so the machine keeps no table of join words.
2. **Where the sentences not done are kept.** In the machine's context, added by named actions on the moves, with named guards. End states that listed them would double in number with each independent step.
3. **A condition that can't be told, with no backup.** The next sentence goes on, as in the loop, and the end names the step's sentence as not done, because nobody can say the step was not needed.
4. **A question between a refused step and the step it stops** is still asked, as decision 1 of the epic and the loop have it.
