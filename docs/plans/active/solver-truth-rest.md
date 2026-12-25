# solver-truth-rest: the handoff

**Status:** IN PROGRESS, 2026-12-25, phase 1 done.

**Landable cut:** C1: D4 holds through it.

## Work map

`npm run solve-rows` lists 101 lines, owned by 84 construction rows with a `solve` and the every-program rules of line 3. A row may give several lines, and 10 rows have a `solve` entry that gives none; each entry needs a rule or a reason. 97 entries still have neither, as `npm run grammar-rows -- --check` counts them.

- D1 (a `truth` or a reason on every line, and the row check fails a row with neither): the fields and the count stand (C1); C2 to C7 write the rules, C8 turns the check on.
- D2 (a reason says what is not true or false of a small world): C2 to C7.
- D3 (the full run, pairs included, prints no difference that is not fixed, a story or a question): C8.
- D4 (`docs/meta/solver.md#adding-a-row` and `docs/meta/grammar-tables.md`): holds, C1.
- D5 (`npm run build`): C8.
- D6 (`npm run verify -- --since origin/main`): C8.

Clusters:

- C1 (D4, D1's fields): landable, done.
- C2 (D1a, D2a): landable. Lists, ranks and universals.
- C3 (D1b, D2b): landable. Hinges.
- C4 (D1c, D2c): landable. Channels, holders, contrary-to, attitudes and sakes.
- C5 (D1d, D2d): landable. Phase, residue, former, NOTIONAL, plan, ability.
- C6 (D1e, D2e): landable. Hooks, turns, questions, stand-ins and asides.
- C7 (D1f, D2f): landable. Pronouns, plurals, roles, compounds and numbers.
- C8 (D1, D3, D5, D6): landable. The pairs with the new rules, the check turned on, the epic's text, the landing.

Forecast: six phases, the story's size, by the history of `solver-wrong-answers` (first estimate 2, ran 8) and `solver-truth-pairs` (ran 3), where each cause of a wrong answer took much of a context. Phase 2 writes the rules of C2 to C7 with leaves; the rest sort and fix the differences and the pairs.

## Done items that hold

- D4: C1, `docs/meta/solver.md` (*Adding a row*, *Writing a `truth`*, *Named facts*, *When to run it*) and `docs/meta/grammar-tables.md`.

## Closed files

- `src/truth-check/truth.ts`
- `src/truth-check/world.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/compare.ts`
- `src/truth-check/truth-check.test.ts`
- `src/grammar/types.ts`
- `src/grammar/stamp.ts`
- `src/grammar/every-program.ts`
- `src/grammar/restrictors/core.ts`
- `scripts/truth-check.ts`
- `scripts/lib/truth-check-run.ts`
- `docs/meta/solver.md`
- `docs/meta/grammar-tables.md`

## Clusters left

C2 to C7 share no grammar file, so they are leaves at once (`worker`, a strong model at high effort, since a rule that copies the solver passes every check). Each line below is `file: row line`, a `-` for a `solve` entry that gives no line; `npx --no-install tsx tmp/scratch/neither.ts` prints what is left (untracked: it prints `lineFindings(GRAMMAR_SOURCES).neither`).

1. C2 (D1, D2). `src/grammar/joins/relations.ts`: token.joinRelationG -, token.joinRelationH -. `src/grammar/joins/lists.ts`: joinSeries.and 98, joinSeries.not 16, 18 and 26. `src/grammar/joins/clauses.ts`: slot.newMember 14, joinSeries.everythingBut 10, joinSeries.rankMore 17, sentence.clause.midJoin 50 and 62. `src/grammar/joins/structure.ts`: overlay.respectively.nextDescriber 44, shared.distribute 27 and 28, shared.scale 23 and 32, joinSeries.anythingBut 25, joinSeries.equalRank 24. `src/grammar/joins/universals.ts`: shared.kind 89. `src/grammar/hooks/core.ts`: reading.placeDenial 75. `src/grammar/hooks/joined.ts`: sentence.npJoinClose.joinLandmark 92.
2. C3 (D1, D2). `src/grammar/causation/core.ts`: overlay.if.stance 5 and 22, overlay.if.adjective 20, overlay.onlyIf.stance 6, overlay.iff.stance 7, overlay.cause.stance 84 and 85. `src/grammar/dependents/hinges.ts`: overlay.because.stance 21, overlay.although.stance 59, overlay.soThat.stance 90, overlay.although.adverb 91, overlay.while.adverb 47, overlay.soResult.adverb 79.
3. C4 (D1, D2). `src/grammar/knowing/channels.ts`: overlay.evidential.stance 30, 31, 53, 93 and 100, stance.channel.grounds 87. `src/grammar/knowing/holder.ts`: word.xFamily.holder -, 57 and 70. `src/grammar/residue/contrary.ts`: sentence.hookUnit.zone 63, overlay.mirative.stance 71. `src/grammar/feelings/more.ts`: reading.feelingLandmark 54 and 55. `src/grammar/sakes/core.ts`: word.reading.sake 58, sake.stance.open 48. `src/grammar/sakes/stances.ts`: sake.stance.front 77, sake.stance.back 86.
4. C5 (D1, D2). `src/grammar/residue/core.ts`: overlay.residue.adverb 67, overlay.former.adverb 68 and 69, overlay.notional.stance 45. `src/grammar/residue/phase.ts`: overlay.already.adverb 72. `src/grammar/intention/core.ts`: overlay.plan.stance 56. `src/grammar/intention/ability.ts`: overlay.ability.adverb 61.
5. C6 (D1, D2). `src/grammar/hooks/discourse.ts`: sentence.hookUnit.Hook 51, hook 37, hook.replaceOpen -, hook.exceptOpen -, hook.dropLast -. `src/grammar/hooks/in-clause.ts`: hookJob.resume 39. `src/grammar/speech/turns.ts`: force.and 52, token.linker 33. `src/grammar/questions/core.ts`: force.soft 19, reading.blankAnswer 46. `src/grammar/questions/polar.ts`: token.polar 34 and 35. `src/grammar/dependents/stand-in-vowels.ts`: word.reading.standInBack 40, word.reading.standInNamed 73, word.ending.standInNamed 64 and 74. `src/grammar/fill-ask.ts`: standIn.whether.blank 49. `src/grammar/spans/core.ts`: token.writingSpanSlot 65.
6. C7 (D1, D2). `src/grammar/pronouns/resume.ts`: resolve.content.bound 82 and 83. `src/grammar/pronouns/pointers.ts`: pointer.vowel.close 96, pointer.share 66. `src/grammar/pronouns/tags.ts`: sentence.npPackage.tag 36. `src/grammar/plurality.ts`: shared.collective 29, reciprocal.each 78, word.softWe 95. `src/grammar/relations/same-role.ts`: token.sameRole 76. `src/grammar/roles/core.ts`: word.xFamily.role -. `src/grammar/roles/parts.ts`: pointer.part.adverb 97, pointer.part.adjective -, pointer.part.stance -, pointer.part.nextDescriber -. `src/grammar/compounds.ts`: word.xFamily.compound 12, token.greeting 80 and 81. `src/grammar/numeric-prefixes.ts`: word.xFamily.numeric 60. `src/grammar/numbers/core.ts`: word.family.number 13. `src/grammar/numbers/special-values.ts`: number.exp.shortfall 94. `src/grammar/predication/reach.ts`: word.xFamily.scope 101.
7. C8 (D1, D3, D5, D6). Run `npm run truth-check -- --jobs 6` with the pairs, sort each difference (the rule, the pairs' own reach rules in `src/truth-check/pairs.ts`, the solver under `src/interpret/`, or a page that leaves it open), fix the small ones with a solver test, and give each other cause a story in the epic with one reproduction line, no priority, and a mark in `src/truth-check/known.ts`. Then make `lineFindings`' `neither` lines findings of the row check (`scripts/grammar-rows.ts`, beside `truthsWrong`) with a test, write in the epic `solver-testing.md` what the rules showed, and land.

## Open files

- `src/truth-check/facts.ts`: C2 to C7 add the named facts they need, each under its subsystem's heading, so their merges touch different lines; a conflict there is the owner's to join.
- `src/truth-check/pairs.ts`: C8. `phraseOf` takes a phrase only from `{A} {P} …` or `… {P}.`, so a rule meant to go inside others puts its word after the verb. A pair that does an act phrase to someone is left out (`saysTo`).
- `src/truth-check/row-check.ts`: C8 turns `neither` into findings.

## Facts

- **A rule** is `{ cite: { anchor, quote }, says, line?, truth }` on a grammar row's `truth`, `line` needed where the row's `solve` gives several lines; a reason is `{ why, line? }` in the row's `noTruth`. The row check fails a line with both.
- **`Truth`** (`src/truth-check/truth.ts`): `{ does, who, when?, to? }` (with `to` it implies the act without it), `{ isA: "K" | "J", who, when? }` (no `when`: of no time), `{ more, than, when?, thanWhen? }` on the world's one scale, `{ fact, … }`, `{ may }`, `{ if, then }`, `{ count: "X", of, is: { exactly } | { atLeast }, holds }`, and `not`, `all`, `some`, `oneOf`, `open`, `every`, `any` as before. `who` may be `S`, the speaker (`zuwen`); `when` may be `earlier`, a time before the plain one. `every` over the times takes in `earlier` unless `but: ["T"]`.
- **Ways:** `may` is so in one of three ways, the world's own among them, so a plain claim makes `may` true; `if … then` holds in all three, so two claims that are both so do not make it true.
- **Gaps:** `{A}` `{B}` people, `{P}` `{Q}` acts, `{K}` (`gebayol`) and `{J}` (`gohoyol`) kinds, `{T}` a time. `{K:z}` gives another role (`zebayol`), `{K:z:r}` a role and an ending (`zebayor`), `{A:bl}` `blazozon`, `{A:}` the bare stem (`theyom{B:}`, `gugalax{K:}`). Checked to parse: `{A} {B} zol {K}.`, `{K:z} {P}.`, `{A} {B:d} {P}.`, `zual gwuz{P:} {Q}.`, `zual {K} {P} thohem blarl {K:z:r} {Q}.`, `{A} {P} thomam.`, `{A} theyom{B:} {P}.`
- **Asked:** a one-sentence pattern that does not start with an act word (`isAsked`).
- **Named facts** (`FACTS` in `src/truth-check/facts.ts`), by their parts: `at` who; `together` claim; `then`, `reason`, `against`, `aim` from and claim; `makes`, `holds`, `able`, `says`, `knowsWhether` who and claim; `watched`, `remembered`, `told`, `clues`, `unexpected`, `pictured`, `planned`, `lasting`, `usual` claim; `inTurn` who and to. Written before the pages were read for them, so a leaf may change or drop one no rule uses yet.
- **A leaf's checks:** `npm run grammar-rows -- --check FILE…`, `npm run truth-check -- --rows ID…` (seconds; only the questions its rows are in, no pairs) and `npm test -- src/truth-check/truth-rules.test.ts`. After its rows change, `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` once at the merge, by the owner: the golden holds `truth`.
- **What a leaf reports** for each difference: the statement and question, both answers, and its cause (the rule, the solver, or a page that leaves it open), with the page sentence. It changes no solver file.
- **The quotes** of each row, without its `solve`: `npx --no-install tsx tmp/scratch/cites.ts [ROW…]` (untracked, in this worktree). A leaf in its own worktree lacks it: paste its output for the leaf's rows into the brief.
- **Cost of the full run:** 40 rules ask 7,532 questions and 19,204 after 2,424 pair sentences, 93 s with `--jobs 6`; an ask is about 10 ms, nearly all of it Clingo, and counting takes 2 s. Both parts grow with the square of the rules, so 130 rules would ask about ten times as many. C8 measures it before it settles whether the pairs of new rules with each other stay in.
- The grown world changed no answer: 0 differences, 75 gaps, and 495 gaps and 81 questions of reach among the pairs, as before it.
- `claims-run.ts` leaves `truth` and `noTruth` out of what the kept answers depend on.

## Decisions settled

- **A line, not a row, holds the truth or the reason** (autonomous, code shape). A row such as `joinSeries.not` gives five lines of the table, so a rule on it names its line, and the check asks for one rule or reason for each.
- **What is no act is a named fact** (autonomous, code shape). A plan, a view or a reason is something a world can hold or not, so a rule can say that the sentence claims it and leaves the act open; the world keeps it as one free fact for each holder and content. Feelings, promises and what serves a sake get a reason, as `solver-testing.md#truth-rule` says.
- **A condition holds in each way things may be** (autonomous, following the grammar). `causation.md#if` claims neither side, so *if* cannot be true merely because both sides are; a link over ways says so, and a denied condition then claims nothing else.
