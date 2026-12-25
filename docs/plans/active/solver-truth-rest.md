# solver-truth-rest: the handoff

**Status:** IN PROGRESS, 2026-12-25, phase 3 done.

**Landable cut:** C15: D2 and D4 hold through it, and the plain questions show no difference but the 22 marked for the user.

## Work map

Every line of `npm run solve-rows` has a `truth` or a reason (180 rules). The plain part of the full run asks 207,012 questions: 0 new differences, 22 known under 3 marks, 833 gaps. What is left is the pairs, the row check, one lost self-answer and the landing.

- D1 (a `truth` or a reason on every line, and the row check fails a row with neither): every line has one; C13 turns the check on.
- D2 (a reason says what is not true or false of a small world): holds, C2 to C7.
- D3 (the full run, pairs included, prints no difference that is not fixed, a story or a question): the plain part holds, C8 to C12, C14 and C15; the pairs are C16.
- D4 (`docs/meta/solver.md#adding-a-row` and `docs/meta/grammar-tables.md`): holds, C1.
- D5 (`npm run build`): C13.
- D6 (`npm run verify -- --since origin/main`): C13.

Clusters:

- C1 (D4): landable, done.
- C2 (D1, D2): landable, done.
- C3 (D1, D2): landable, done.
- C4 (D1, D2): landable, done.
- C5 (D1, D2): landable, done.
- C6 (D1, D2): landable, done.
- C7 (D1, D2): landable, done.
- C8 (D3): landable, done.
- C9 (D3): landable, done. Phase words, *used to*, imagined scenes.
- C10 (D3): landable, done. Sakes in a question, views, the open exception, dropped parts.
- C11 (D3): landable, done. Conditionals turned round, definitions, a hinge's gist.
- C12 (D3): landable, done. Resumed acts, roles, *can*, reach, ranks.
- C14 (D3): landable, done. The speaker, new nouns, counts, `ask.ts`.
- C15 (D3): landable, done. What an aside claims.
- C16 (D3): landable. The pairs.
- C13 (D1, D3, D5, D6): landable. The self-answer, the check turned on, the landing.

## Done items that hold

- D2: C2 to C7, the `noTruth` entries of the rows.
- D4: C1, `docs/meta/solver.md` and `docs/meta/grammar-tables.md`.

## Closed files

- `src/truth-check/truth.ts`
- `src/truth-check/world.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/compare.ts`
- `src/truth-check/truth-check.test.ts`
- `src/truth-check/facts.ts`
- `src/truth-check/ask.ts`
- `src/grammar/types.ts`
- `src/grammar/stamp.ts`
- `src/grammar/every-program.ts`
- `src/grammar/residue/phase.ts`
- `src/grammar/residue/core.ts`
- `src/grammar/sakes/core.ts`
- `src/grammar/spans/core.ts`
- `src/interpret/translate-phase.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-aside.ts`
- `src/interpret/translate-facts.ts`
- `src/interpret/translate-marks.ts`
- `src/interpret/solve-marks.ts`
- `src/interpret/log.ts`
- `docs/meta/solver.md`
- `docs/meta/solver-jobs.md`
- `docs/meta/grammar-tables.md`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/rank-joins.md`

## Clusters left

1. C16 (D3). `src/truth-check/pairs.ts` and `src/truth-check/pairs.test.ts`; then the solver file of each cause it shows. The pairs of all 180 rules are 46,925 sentences, each asked about every person and act it names and one more of each, and they have never run with the new rules. The plain part asks about 540 questions a second with `--jobs 9`, so first count the questions, and time a sample.
   - Settle which pairs stay in: all of them if the run stays under about half an hour, since only a change to the solver pays it. Otherwise, each new rule with a few chosen ones (*and*, *or*, *not*, *only*, *except*, *every*, *instead*, the first rules' pairs all kept), the choice a named list with its reason in `pairs.ts`, and a line in `docs/meta/solver.md`'s section on pairs. Leaving pairs out loosens the check, so it is a ledger decision (class blocking, *Weaker checks*).
   - A pair of a rule with `asks`, with a named fact or with *no longer* after a claim is new to `pairs.ts`: two sentences are one turn there, so *walks. no longer walks.* is a clash, which the solver says too.
   - Then group the differences (`tmp/scratch/group.ts` reads the plain ones; the pairs are printed under their own heading). Give the causes to leaves by solver file as in this phase, or write each as a story in the epic with one reproduction line, no priority, and its mark.
2. C13 (D1, D3, D5, D6). `src/truth-check/row-check.ts`, `src/truth-check/truth-rules.test.ts`, `scripts/grammar-rows.ts`, `src/interpret/steps.ts`, `docs/backlog/epics/solver-testing.md`.
   - One statement no longer answers itself (`npm run sweep -- --diff`: `asserted:unknown` 18 to 19): `zalazun vayebel dwudayeber` (`docs/grammar/say-people-places.md`). The role compound resumes its own clause's verb and becomes `pro("t:0.0","dwudayeber")`, a term with the reading's id, which the question's own never equals. `participant` in `src/interpret/steps.ts` should not take the event the word itself stands in.
   - `neither` (a solver line with neither a truth nor a reason) made a finding of the row check beside `truthsWrong`, with a test; it counts 0 today.
   - The epic's story table and its *Known wrong answers* after C16, then the landing.

## Open files

- `src/truth-check/pairs.ts`: C16. `phraseOf` takes a phrase only from `{A} {P} …` or `… {P}.`; a pair that does an act phrase to someone is left out (`saysTo`).
- `src/truth-check/known.ts`: three marks for one question of the user's; C16 adds one for each pair cause that becomes a story.
- `src/truth-check/row-check.ts`: C13 turns `neither` into findings.

## Facts

- **A rule** is `{ cite, says, line?, truth, asks? }` in a row's `truth`; a reason is `{ why, line? }` in `noTruth`. `asks: { truth, cite }` is what the sentence asks as a question where a page says it is not what it claims.
- **The check asks** as the speaker `olowon`, a name no pattern uses, with `widen` on (a compound is of its head's kind).
- **The plain part alone:** `xargs npm run -s truth-check -- --jobs 9 --rows < tmp/scratch/rowids.txt` (381 s after a change to the solver; run it in the background). It leaves the marks unchecked, but counts them. `tmp/scratch/recheck.ts LOG` asks the differences of a saved log again in seconds. `tmp/scratch/leaf3/brief.md` is the brief the solver leaves had. All are untracked, in this worktree.
- **A claim lapses** when a later turn says *no longer* of it: it stands, does not clash and answers nothing. In one turn the two clash.
- **An aside's clause** is a reading of its own after its sentence, `t:0.0/a3:0.0`.
- **Goldens after a solver change:** `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts src/grammar/expand-rows.test.ts`, then `npm run grammar-rows -- --render --write` and the `--confirm` line it prints.

## Decisions settled

- **A line, not a row, holds the truth or the reason** (autonomous, code shape).
- **A condition holds in each way things may be** (autonomous, following the grammar). `causation.md#if` claims neither side.
- **A channel in a question asks what the answer rests on, so its yes or no is the claim's** (autonomous, following the grammar).
- **A plain sentence may be about the past** (autonomous, following the grammar). `knowing.md#live-vs-memory`.
- **What *no longer* and *never* claim, what a clause in an aside claims, and what four rules of the check claim** (blocking, accepted at high confidence): `solver-truth-rest-1`, `-2` and `-3` in the ledger.
- **What an open exception leaves open, and which acts a role, an act in progress and a definition give** (review later): `solver-truth-rest-4` and `-5` in the ledger.
- **Whether *everyone* says that there is someone of a kind, and what a question with a *should* asks, are the user's** (questions 4 and 5 of the idea `what-a-closed-list-and-instead-reach.md`). The first has three marks in `known.ts`.
