# gap-classes-question-goals: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 3 ended at a cluster boundary on the context threshold: C2 is committed (*no* by a clash with the goal, the fence branch gone, a place claim's landmark list a member list). Phase 4 starts at C4.

Story `gap-classes-question-goals.md`; design `engine-gap-classes.md#question-goals`.

## Work map

- `D1` (C1): `follows` and `couldBe` answer from the goal the `Translator` writes; `prepare`'s `wrapping` and `conditional` list is gone. Holds.
- `D2` (C1): after `zalazun veruvol xal zahelan vezuvel.`, its own question answers *yes*. Holds.
- `D3` (C2): a whole-list denial answers *no* to the list it denies, both sentences. Holds.
- `D4` (C3): `yel zazozon vowurol uom hwuvul.` is asked, not *beyond*. Holds.
- `D5` (C1, C2): the special cases of `hits` are gone or are cases of the goal; the tests of rows 4, 9, 21, 50 and R4e-4 pass. Holds.
- `D6` (C4): `docs/meta/solver.md` says how a question is answered. Open.
- `D7` (C4): `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising. Open: after C1 the diff shows keys rising (under **Facts**); not run again after C2.
- `D8` (C4): `npm run engine-diff -- --diff` shows only answers changing, each a question the items or the self-answer counts name. Open; not run yet. The start record came with the baseline (`--harness`).
- `D9` (C4): `npm run verify -- --changed` passes. Open (the full `verify` passes at this phase's end).

## Done items that hold

- `D1`: phase 2, commit `c4fa1c25a`; `src/interpret/solve.test.ts` (*a question with a frame that has a statement row is asked inside the term the row writes*).
- `D2`: phase 3, `src/interpret/solve.test.ts` (*a set join between clauses answers its own question*), `follows` and `couldBe`.
- `D3`: phase 3, `src/interpret/solve.test.ts` (*a question the log clashes with is answered no: a whole-list denial and the list it denies*): the name list and the place list, each *no* with `because` `t:0.0`.
- `D4`: phase 2, `src/interpret/translate-holder.test.ts` (*in a question the pair stays the asker's*).
- `D5`: phase 3: `fenced` is gone (`ruledOut`, the run with the goal on); `positive` only gives the fill job its claim; `src/interpret/solve.test.ts` (rows 4 and 21), `solve-existence.test.ts` (row 9), `translate-acts.test.ts` and `translate-clauses.test.ts` (row 50), `solve-rounds.test.ts` (R4e-4) pass in the phase's full `verify`.

## Closed files

- `src/interpret/translate-links.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-holder.ts`
- `src/interpret/translate-holder.test.ts`
- `src/grammar/residue/contrary.ts`
- `docs/grammar/intermediate/contrary-to.md` (its section stamp only, by `grammar-rows --confirm`)
- `scripts/lib/sweep.test.ts`
- `src/interpret/solve.ts`
- `src/interpret/solve.test.ts`
- `src/interpret/solve-existence.test.ts`
- `src/interpret/solve-rounds.test.ts`
- `src/interpret/translate-ability.test.ts`
- `src/interpret/steps.ts`
- `src/grammar/joins/lists.ts`
- `docs/grammar/beginner/joins.md` (its section stamp only, by `grammar-rows --confirm`)

## Clusters left

1. **C4, the self-answer keys, the page and the harness diffs** (`D6`, `D7`, `D8`, `D9`).
   - `npm run sweep -- --diff` first: C2 moves answers from *unknown* to *no*, so the `denied:unknown` keys should fall and the list of rising keys under **Facts** is stale; watch `asserted:no` (a statement whose own question the second run wrongly rules out would show there)
   - each key still rising: find why it misses (`npm run sweep -- --texts asserted:unknown`, one probe file for `tmp/scratch/qg-goal.ts`), and fix it in `src/interpret/solve-questions.ts` (`sameTerm`, `ruleHits`) or, where the translator writes a question's line differently from its statement's, in `src/interpret/translate.ts`
   - `docs/meta/solver.md:84-123`: *Clash-free worlds first* (`:92`, its last sentence on `not P?` is stale: the goal's `neg(T)` is asked flipped), the `## Jobs` paragraph on a question (`:117`: the goal, its atoms and rules, *no* by a clash with the goal), the self-answer counts
   - `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the phase's full `verify`

## Open files

- `src/interpret/solve-questions.ts`: C4 may widen `sameTerm` and `ruleHits`.
- `src/interpret/translate.ts`: C4 only where a question's line differs from its statement's; `members` and `member` are done.

## Facts

- **The goal, as built** (`src/interpret/solve-questions.ts`). `export type Goal = { atoms: string[]; rules: string[] }`: an atom is the `T` of a fact `holds(T) :- on(Qid).` among the question's lines, a rule any other head line; `fired` and `used` twins are left out. `prepare` returns `{ ok, translation, program, qid, claim, negated, goal, self, ctx }`: `program` has the question's lines off but for its witness, `translation.program` has them all on (C2's second run), and the log alone is `translation.program` without every line holding `on(<qid>)`. `claim` and `negated` are only the fill job's and `sayStands`' (`positive`).
- **`hits(model, p): GoalHits`**, `{ held, yes, by, no, switches }`: `held` when every part has a hit; `yes` the held atoms, `by` the readings that state a rule of the goal themselves, `no` the atoms that rule a part out. `answer(verdict, model, h, start, p)` adds `h.by` to `because` unless the verdict is *no*.
- **An atom** (`atomHits`): inside the question's wrap when `unwrapText(wrap, atom)` gives a term, else plain (RESIDUE's event, a stage's claim); `neg(T)` asks T flipped. T is asked as a conditional when `translation.conditionals` has it (`conditionalHits`), by its claim when `translation.asked` or `translation.terms` has it (`claimHits`, the old matcher, `questionWrap` kept), as a `then` step by its two members' claims (`stepHits`), else by shape (`shapeHits`, `sameTerm`: the same text, or two claims that fit each other both ways, or one functor over arguments that do).
- **A rule** (`ruleHits`): `clash(notall(Qid)) :- …` by its items' slot claims (`notAllHits`: *yes* on an item's denial or `covering`, which now returns reading ids; *no* when every item holds); `via(Qid, Channel)` is skipped (data on the reading; without the skip `b5` in `solve.test.ts` names the wrong reading); a rule whose body reads `holds(A)` for an atom A of the goal is skipped (a hinge's rules over its conditional); any other rule is held by each reading that is on and has the same line with its own id in place of the question's (`rule.replaceAll(qid, id)`).
- **The translator's part.** `TranslateOptions.asked` names the asked reading, with or without an act word (`question` stays the act-word one); `prepare` sets it. `Translation.asked: Map<string, TermSource>` holds the asked reading's own pooled terms (`pool` in `translate-conditions.ts` fills it while `Translator.top` is the asked reading), since `terms` keeps the first writer: without it `yel zazozon vowurol.` after `zazozon vowurol herom blarl. zalazun vehohel.` matched the statement's claim against itself and missed. `Translation.witnesses` is `Map<ReadingId, Map<string, number>>`, each witness line with the times it is written as one; a line the question writes more times is its claim too (an existence question), an atom and in `Prepared.self`, which `claimHits` never takes as a hit.
- **The asker's `uom` pair.** `framedReading` (`src/interpret/translate.ts`) takes each `hookJob:zone` frame of the asked reading out of `readingFrames` (its `skip` set), marks it used with `zoneParts(reading, zone)` (`translate-holder.ts`: the frame, every frame inside it, each link on their words), and writes it to `Translation.notes`; no `against` term, no say word. Solver row 63's text in `contrary.ts` says so.
- **Tests changed in phase 2.** `solve.test.ts`: the *because* question is asked (*unknown* after `h3`, *yes* after its own statement), and a universal question is *beyond* by `joinSeries:ua`. `translate-holder.test.ts`: the three `uom` questions answer *yes*. `scripts/lib/sweep.test.ts`: its missing self-answer is `zuwen gonumul.` (a speaker's term fits only its own turn's), since the set join now answers.
- **C2, as built** (`src/interpret/solve-questions.ts`). `ruledOut(p, free): Promise<Grounds | { why } | undefined>`, `Grounds = { model, start }`, runs when the first run gives no *no*, and not when it gives *yes* from clash-free worlds. `free` is `worlds(p.program) !== p.program`. Free: *no* when `call(translation.program + "\n:- clash(P).", 1, [])` is unsatisfiable. Not free (every world of the log with the witness clashes): never for a wrapped question, whose witness is outside its wrap; else *no* when a clash of every world rests on the question, and with a held goal that is `both`. The grounds are the `clashPremises` (now exported from `solve.ts`) of each `clash` atom of the question-on run (cautious; brave too when free) whose `explain` with `question: undefined` names the question's id. `answer(verdict, h, p, ...grounds)` takes any number of grounds.
- **Answers C2 moved from *unknown* to *no*, each a clash rule of the log meeting the goal** (lines of `D8`'s diff to expect): a rank the other way (`r9`, `r10` in `solve-rounds.test.ts`), another place on a scale and a place against the top (`r13`, `r15`), *can* after *can never* (row 61, `translate-ability.test.ts`), any question with a first mention of a kind a *no K* fence denies (`yel zodozel vowurol.` after `zul godozel vuzuvem.`), a member the rest of a whole-list denial rules out.
- **A place claim's landmark list** (the review-later decision, ledger line `gap-classes-question-goals-1`). `claimMemberLists` (`steps.ts`) counts the and-list landmark of a verbless claim's first place detail among the claim's lists, so the matcher's member step and `Translator.members` read it: `holds(be(z(azozo),w(dt("hookJob:extraNoun","el",X,w)))) :- member(ls("t:0.0",place),X,G), on("t:0.0").`, the members written by `Translator.member(claim, l, j, ctx)`. Row 11's `program` text in `src/grammar/joins/lists.ts` says so. A claim with a verb is unchanged.
- **The sweep diff after C1** (`npm run sweep -- --diff`, 64 lines). Every `<check>:beyond KEY` of a frame that left the fixed list fell to 0 (`slot:newMember` to 19 and 18). Keys that rose: `asserted:unknown` `edge:vocative` 0 to 1, `joinSeries:ua` 0 to 6, `lexReading:restrictor` 0 to 5, `lexReading:sake` 0 to 36, `overlay:clause_hinge:th` 1 to 3, `overlay:may:th` 1 to 2; `denied:left` `joinSeries:u:kind` 0 to 3, `lexReading:restrictor` 0 to 80, `lexReading:sake` 0 to 49, `overlay:clause_hinge:th` 0 to 12, `overlay:evidential:th` 0 to 15, `overlay:former_climate:h` 0 to 2, `slot:newMember` 58 to 66, `xFamily:holder` 20 to 23; `denied:unknown` `edge:vocative` 0 to 1, `hookJob:zone` 3 to 4, `joinSeries:ua` 0 to 17, `lexReading:number:th` 0 to 9, `overlay:clause_hinge:th` 48 to 49, `overlay:may:th` 50 to 52, `slot:newMember` 115 to 121. Summed over verdicts, no check and key rises: each rise is a miss that left `<check>:beyond KEY`. Fell besides: `asserted:unknown` `joinSeries:a` 18 to 2, `plain` 101 to 68, `xFamily:holder` 13 to 5.
- **A likely cause of the `asserted:unknown` rises, unverified:** a question has no turn, so its speaker is the constant `speaker` where the statement's is `sp("a")`; `sameTerm` and the rule cover compare such a term as text (`against(T, plan(speaker))` against `against(T, plan(sp("a")))` before the `uom` change). The claims fit through `translation.site`; a shape or a rule line has no site.
- **The decision that may arise at C4, still not ripe.** Where a frame cannot be made to answer its own question, its miss stays on `<check>:unknown KEY` or `<check>:left KEY`, a key that rose though the check and key's sum did not. Reading `D7` as the misses of each check and frame key summed over verdicts is then a blocking decision (Weaker checks), the user's unless the pages point one way; write it up with the keys left after the fixes.
- **The named tests.** Rows 4 and 21: `src/interpret/solve.test.ts:853-872`. Row 9: `src/interpret/solve-existence.test.ts:34-41`. Row 50: `src/interpret/translate-acts.test.ts:54-72` and `src/interpret/translate-clauses.test.ts`. R4e-4: `src/interpret/solve-rounds.test.ts:83-91`. All pass after C1.
- **Scratch probes** (`tmp/scratch/`, untracked, in this worktree): `qg-goal.ts FILE` prints each case's verdicts, goal atoms and rules, wrap, and the held atoms of the first run, a case per line as `statement; statement | question`; `qg-cases.txt` and `qg-cases2.txt` hold the cases of the Done items and of the tests that failed on the way.
- **The story's three items** are no longer in `docs/backlog/follow-ups.md`: nothing to remove there at landing.

## Decisions settled

- **The goal is the question's own program lines** (autonomous, code shape; `engine-gap-classes.md#question-goals` states the design). Reason: each statement row then answers its own question with no list of frames.
- **The asked reading's `uom` pair goes to the notes in the translator, for any asked reading** (autonomous, code shape; the `contrary` family row's remark and `contrary-to.md#contrary-to-stance`). Reason: with the frame list gone the pair's `against` term would join the goal and no log would hold it.
- **A holder's channel is not asked** (autonomous, code shape): `via(Qid, Channel)` is no part of the goal, as before the change.
- **A term with no claim is asked by its shape, both ways** (autonomous, code shape): `sameTerm` wants equal text or claims that fit each other in both directions, so a wrap whose direction of fit is unknown never gives a wrong *yes*.
- **A witness that clashes rules the question out, but not inside a wrap** (autonomous, following the grammar; row 9, `predication.md#existence`): the old fence branch, for any question with a first mention of the fenced kind. Reason: no such thing is there to do what the question asks; a holder may still think one is.
- **`both` is kept where every world of the log clashes** (autonomous, code shape): a held goal that a clash of every world rests on is `both`, as the fence branch gave.
- **A verbless place claim's landmark list is a member list** (review later, medium; ledger line `gap-classes-question-goals-1`, its own commit). Reason: rows 75 and 4 already read each landmark of the list as its own place claim under a denial, and `D3` needs the list as a statement to clash with that denial.
