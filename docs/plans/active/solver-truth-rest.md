# solver-truth-rest: the handoff

**Status:** IN PROGRESS, 2026-12-25, phase 4 done.

**Landable cut:** C15: D2 and D4 hold through it, and the plain questions show no difference but the 22 marked for the user.

## Work map

The full run now builds every pair of the 180 rules, 44,899 sentences and about 376,000 questions, and all stay in. The pairs first showed 567 sentences whose answers differ; 252 are left, 306 questions, from about 20 causes, most of them the solver's. The row check fails a line with neither a truth nor a reason. What is left is those causes, then the epic's text and the landing.

- D1 (a `truth` or a reason on every line, and the row check fails a row with neither): holds, C2 to C7 and C13's row check.
- D2 (a reason says what is not true or false of a small world): holds, C2 to C7.
- D3 (the full run, pairs included, prints no difference that is not fixed, a story or a question): the plain part holds, C8 to C12, C14 and C15; the pairs are C16 to C19.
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
- C16 (D3): landable. The check's own faults in the pairs; the first pass is committed, the second is left.
- C17 (D3): landable. *Before* and *after* between two of one role, beside another list or frame.
- C18 (D3): landable. What a clause of a hinge claims: closed lists, *almost*, the while clause.
- C19 (D3): landable. Pointers and answers: `yaol`, `zwuz…r`, `zwar`, `vazozor`, `darth`, places.
- C13 (D3, D5, D6): landable. The row check and the self-answer are committed; the epic's text and the landing are left.

## Done items that hold

- D1: C2 to C7, and C13's `lineFindings` in `src/truth-check/row-check.ts`, with its test.
- D2: C2 to C7, the `noTruth` entries of the rows.
- D4: C1, `docs/meta/solver.md` and `docs/meta/grammar-tables.md`.

## Closed files

- `src/truth-check/truth.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/compare.ts`
- `src/truth-check/truth-check.test.ts`
- `src/truth-check/ask.ts`
- `src/truth-check/row-check.ts`
- `scripts/grammar-rows.ts`
- `scripts/truth-check.ts`
- `src/interpret/translate-soft-we.ts`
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

Each cause has one line that shows it, `statement ? question: the solver / the count`. All 252 sentences are in `tmp/scratch/pairs-2.txt`, grouped by rule and answer in `tmp/scratch/pair-groups-2.txt` (the number of questions first). C17 to C19 share no file but the goldens and can go to leaves; the owner takes C16. A cause that does not come right becomes a story of the epic with its line and no priority, and a mark: `src/truth-check/known.ts` marks plain questions alone, so a mark for a pair is new there and in `scripts/truth-check.ts`.

1. C16 (D3). `src/truth-check/pairs.ts`, `src/truth-check/pairs.test.ts`, `src/truth-check/facts.ts`, `src/truth-check/world.ts`. The faults of the check that are left:
   - A stance after the first verb of a list (`zazozon vowurol thebam vozuyel vul. ? zazozon vozuyel`: no / unknown) is counted as that item's own, and it reaches the clause.
   - `gan` in a denial (`zazozon gan zul vowurol. ? zazozon vowurol`: no / unknown): what comes with Azozon is not denied.
   - The fact `at` is of the person alone, so a closed list of acts at a place shuts out the others anywhere (`zazozon vowurol val el blohahal. zalazun vozuyel er. ? zazozon vozuyel`: unknown / no): give it the claim it is the place of.
   - `zayam` before a closed list (`zayam zal vowurol. ? zazozon vowurol`: no / clash), an *instead* inside a denial, and an exception with `alam` in it.
2. C17 (D3). `src/interpret/translate-members.ts`, `src/interpret/translate.ts` (line 1117, where `memberClaimsOf` is asked only of a claim with no list, universal, view or denial). About 90 questions: `zazozon alam zalazun vowurol val. ? zalazun vowurol` (unknown / yes), `zual vowurol abam vozuyel. ? zazozon vozuyel` (unknown / yes), `zazozon vowurol hahom blarl zalazun alam zahelan vozuyel. ? zahelan vozuyel` (unknown / yes).
3. C18 (D3). `src/interpret/translate-closed.ts`, `src/interpret/translate-margin.ts`, `src/interpret/translate-although.ts`, `src/interpret/translate-result.ts`, `src/interpret/translate-body.ts`. About 100 questions:
   - A closed list in either clause of *because*: `zazozon vowurol thahum blarl zalazun zal vozuyel. ? zazozon vozuyel` (unknown / no), and with *or* in the main clause.
   - The while clause beside a restrictor, a list or `thul`: `zazozon vowurol hual herom blarl zalazun vozuyel. ? zalazun vozuyel` (unknown / yes).
   - *Almost* in the second clause, before a restrictor, and after *instead*: `zazozon vowurol hezem blarl zalazun vozuyel hruwul. ? zalazun vozuyel` (unknown / no), `zazozon vowurol hruwul hual. ? zazozon vowurol` (unknown / no).
   - *Because* after `zul` and `zuam` with a kind: `zul gebayol vowurol thahum blarl zazozon vozuyel. ? zazozon vozuyel` (unknown / yes).
4. C19 (D3). `src/interpret/steps.ts`, `src/interpret/translate-recast.ts`, `src/interpret/translate-answers.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-stand-in.test.ts`. About 70 questions:
   - `yaol` after a sentence inside a carried view or scene answers as if the speaker claimed it: `zazozon vowurol theyum. zazozon vowurol. yaol. ? zazozon vowurol` (yes / unknown).
   - A pointer to a list of one, or to an *instead*: `zazozon zal vowurol. zwuzowuror vozuyel. ? zazozon vozuyel` (unknown / yes), the same with `zwal` and `zwar`, `zazozon vowurol val. zalazun vazozor. ? zalazun vowurol` (unknown / yes), and `zazozon el zalazun vowurol. zwuzowuror vozuyel. ? zazozon vozuyel` (yes / unknown).
   - `zazozon vowurol. zalazun zahelan zel vezuyol darth. ? zazozon vowurol` reports a clash where there is none; `zazozon vowurol. zalazun zam gowuror. ? zalazun vowurol` (unknown / yes).
   - A place said with a verb, met by *everyone at the house*: `zexual blohahal vowurol. zazozon vowurol el blohahal. zalazun vozuyel er. ? zalazun vowurol` (unknown / yes).
   - Two that need counting or a closed list met with who is unnamed: `zebayolx gradol vowurol. zazozon zalazun zael vowurol. ? zazozon vowurol` and `zazozon zal vowurol. dazozon vowurol. zwuzur vozuyel. ? zazozon vozuyel` (unknown / yes). Stories, unless small.
5. C13 (D3, D5, D6). `docs/backlog/epics/solver-testing.md`: the story table and *Known wrong answers* after C16 to C19, with the number of questions of reach (134 sentences now, in `tmp/scratch/pair-reach-2.txt`: group them, and add to the idea `what-a-closed-list-and-instead-reach.md` the ones its questions do not cover). Then the full run, `npm run sweep -- --diff`, and the landing.

## Open files

- `src/truth-check/pairs.ts`: C16. `inside` builds a phrase in a gap, `oneAfter` two rules in a row, `pointedAt` and `pointingBack` what a pointer takes, `framedAfter` a view over the later sentences, `itemPlace` a list that is not the whole sentence.
- `src/truth-check/world.ts`: C16, only for the fact `at`.
- `src/truth-check/facts.ts`: C16, the fact `at`, line 12.
- `src/truth-check/known.ts`: three marks for one question of the user's; a mark for a pair is a new kind.

## Facts

- **A rule** is `{ cite, says, line?, truth, asks? }` in a row's `truth`; a reason is `{ why, line? }` in `noTruth`. `asks: { truth, cite }` is what the sentence asks as a question where a page says it is not what it claims.
- **The check asks** as the speaker `olowon`, a name no pattern uses, with `widen` on (a compound is of its head's kind).
- **The plain part alone:** `xargs npm run -s truth-check -- --jobs 9 --rows < tmp/scratch/rowids.txt` (about 7 minutes after a change to the solver; run it in the background). It leaves the marks unchecked, but counts them.
- **The pairs alone:** `sh tmp/scratch/pairs.sh OUT` (11 minutes, in the background), then `npx --no-install tsx tmp/scratch/grouppairs.ts OUT 70` for the groups. `sh tmp/scratch/pairs.sh OUT FILE` asks only the sentences FILE lists, in about a minute; `tmp/scratch/worldfail.ts` counts every pair with no solver and prints each one the count can't take, and `tmp/scratch/scan.ts SHARE OF` translates them and prints each throw. All are untracked, in this worktree, as is `tmp/scratch/leaf3/brief.md`, the brief the solver leaves of phase 3 had.
- **The whole run**, `npm run truth-check -- --jobs 9`, is both and takes about 20 minutes.
- **`event`** in a truth is an act (its first part) with how, when or where it is done: a denial or a closed list takes the parts together. Ten rules have it.
- **A phrase in a person gap** is words of the role `z` alone.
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
- **Every pair stays in** (autonomous: the run takes about 20 minutes, and only a change to the solver pays it). Left out and counted are the ones no page gives a truth: a pointer at whoever a denial or a choice names, and *to whom* of a denied act.
- **An act and its place, time or manner are denied together, and a view carries over the sentences after it** (autonomous, following the grammar). `word-reach.md#past-the-period`, `dependents.md#time-hinges`.
- **Whether *everyone* says that there is someone of a kind, and what a question with a *should* asks, are the user's** (questions 4 and 5 of the idea `what-a-closed-list-and-instead-reach.md`). The first has three marks in `known.ts`.
