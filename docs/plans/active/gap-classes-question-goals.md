# gap-classes-question-goals: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 ended at a cluster boundary on the context warning: C1 and C3 are committed (the goal on the yes side, the fixed frame list gone, the asker's `uom` pair). Phase 3 starts at C2.

Story `gap-classes-question-goals.md`; design `engine-gap-classes.md#question-goals`.

## Work map

- `D1` (C1): `follows` and `couldBe` answer from the goal the `Translator` writes; `prepare`'s `wrapping` and `conditional` list is gone. Holds.
- `D2` (C1): after `zalazun veruvol xal zahelan vezuvel.`, its own question answers *yes*. Holds by a scratch probe; C2 adds its test.
- `D3` (C2): a whole-list denial answers *no* to the list it denies, both sentences. Open (*unknown* still, probed after C1).
- `D4` (C3): `yel zazozon vowurol uom hwuvul.` is asked, not *beyond*. Holds.
- `D5` (C1, C2): the special cases of `hits` are gone or are cases of the goal; the tests of rows 4, 9, 21, 50 and R4e-4 pass. Open: `sequenceOf` and `deniedList` are gone, the conditional and a `then` step are cases of an atom, `positive` only gives the fill job its claim; the existence branch (`fenced`, in `follows` and `couldBe`) stays until C2. The named tests pass.
- `D6` (C4): `docs/meta/solver.md` says how a question is answered. Open.
- `D7` (C4): `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising. Open: after C1 the diff shows keys rising (under **Facts**).
- `D8` (C4): `npm run engine-diff -- --diff` shows only answers changing, each a question the items or the self-answer counts name. Open; not run yet. The start record came with the baseline (`--harness`).
- `D9` (C4): `npm run verify -- --changed` passes. Open (it passes at this phase's end).

## Done items that hold

- `D1`: phase 2, commit `c4fa1c25a`; `src/interpret/solve.test.ts` (*a question with a frame that has a statement row is asked inside the term the row writes*).
- `D2`: phase 2, probed (`follows` and `couldBe` both *yes*); no test names it yet.
- `D4`: phase 2, `src/interpret/translate-holder.test.ts` (*in a question the pair stays the asker's*): the say word, hope and a holder after `uom` answer *yes* after the claim and *unknown* after another's.

## Closed files

- `src/interpret/translate-links.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-holder.ts`
- `src/interpret/translate-holder.test.ts`
- `src/grammar/residue/contrary.ts`
- `docs/grammar/intermediate/contrary-to.md` (its section stamp only, by `grammar-rows --confirm`)
- `scripts/lib/sweep.test.ts`

## Clusters left

In order.

1. **C2, *no* by a clash with the goal** (`D3`, `D5`). A second run with the goal's lines on, only when the first run gives neither *yes* nor *no*; `fenced` becomes that run.
   - `src/interpret/solve-questions.ts` (`follows`, `couldBe`, `fenced`, `answer`), `src/interpret/solve.ts:98-181` (`explain`: its `notall` case at about `:108-110` is dead now and goes; `clashPremises` needs an export)
   - tests: `src/interpret/solve.test.ts` (add `D2` and `D3`), `src/interpret/solve-existence.test.ts`
2. **C4, the self-answer keys, the page and the harness diffs** (`D6`, `D7`, `D8`, `D9`).
   - the rising keys under **Facts**: find why each still misses (`npm run sweep -- --texts asserted:unknown`, one probe file), and fix it in `src/interpret/solve-questions.ts` (`sameTerm`, `ruleHits`) or, where the translator writes a question's line differently from its statement's, in `src/interpret/translate.ts`
   - `docs/meta/solver.md:84-123` (worlds, jobs, self-answer counts)
   - `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the phase's full `verify`

## Open files

- `src/interpret/solve-questions.ts`: C2 replaces `fenced` (the last function before `answer`) and its two calls in `follows` and `couldBe` with the run on the goal's lines; C4 may widen `sameTerm` and `ruleHits`.
- `src/interpret/solve.test.ts`: C2 adds the tests of `D2` and `D3` beside *a question that denies a list asks about each item* (about `:853`).

## Facts

- **The goal, as built** (`src/interpret/solve-questions.ts`). `export type Goal = { atoms: string[]; rules: string[] }`: an atom is the `T` of a fact `holds(T) :- on(Qid).` among the question's lines, a rule any other head line; `fired` and `used` twins are left out. `prepare` returns `{ ok, translation, program, qid, claim, negated, goal, self, ctx }`: `program` has the question's lines off but for its witness, `translation.program` has them all on (C2's second run), and the log alone is `translation.program` without every line holding `on(<qid>)`. `claim` and `negated` are only the fill job's and `sayStands`' (`positive`).
- **`hits(model, p): GoalHits`**, `{ held, yes, by, no, switches }`: `held` when every part has a hit; `yes` the held atoms, `by` the readings that state a rule of the goal themselves, `no` the atoms that rule a part out. `answer(verdict, model, h, start, p)` adds `h.by` to `because` unless the verdict is *no*.
- **An atom** (`atomHits`): inside the question's wrap when `unwrapText(wrap, atom)` gives a term, else plain (RESIDUE's event, a stage's claim); `neg(T)` asks T flipped. T is asked as a conditional when `translation.conditionals` has it (`conditionalHits`), by its claim when `translation.asked` or `translation.terms` has it (`claimHits`, the old matcher, `questionWrap` kept), as a `then` step by its two members' claims (`stepHits`), else by shape (`shapeHits`, `sameTerm`: the same text, or two claims that fit each other both ways, or one functor over arguments that do).
- **A rule** (`ruleHits`): `clash(notall(Qid)) :- …` by its items' slot claims (`notAllHits`: *yes* on an item's denial or `covering`, which now returns reading ids; *no* when every item holds); `via(Qid, Channel)` is skipped (data on the reading; without the skip `b5` in `solve.test.ts` names the wrong reading); a rule whose body reads `holds(A)` for an atom A of the goal is skipped (a hinge's rules over its conditional); any other rule is held by each reading that is on and has the same line with its own id in place of the question's (`rule.replaceAll(qid, id)`).
- **The translator's part.** `TranslateOptions.asked` names the asked reading, with or without an act word (`question` stays the act-word one); `prepare` sets it. `Translation.asked: Map<string, TermSource>` holds the asked reading's own pooled terms (`pool` in `translate-conditions.ts` fills it while `Translator.top` is the asked reading), since `terms` keeps the first writer: without it `yel zazozon vowurol.` after `zazozon vowurol herom blarl. zalazun vehohel.` matched the statement's claim against itself and missed. `Translation.witnesses` is `Map<ReadingId, Map<string, number>>`, each witness line with the times it is written as one; a line the question writes more times is its claim too (an existence question), an atom and in `Prepared.self`, which `claimHits` never takes as a hit.
- **The asker's `uom` pair.** `framedReading` (`src/interpret/translate.ts`) takes each `hookJob:zone` frame of the asked reading out of `readingFrames` (its `skip` set), marks it used with `zoneParts(reading, zone)` (`translate-holder.ts`: the frame, every frame inside it, each link on their words), and writes it to `Translation.notes`; no `against` term, no say word. Solver row 63's text in `contrary.ts` says so.
- **Tests changed in phase 2.** `solve.test.ts`: the *because* question is asked (*unknown* after `h3`, *yes* after its own statement), and a universal question is *beyond* by `joinSeries:ua`. `translate-holder.test.ts`: the three `uom` questions answer *yes*. `scripts/lib/sweep.test.ts`: its missing self-answer is `zuwen gonumul.` (a speaker's term fits only its own turn's), since the set join now answers.
- **C2, the plan not yet built.** When the first run gives neither *yes* nor *no*: if `worlds(p.program)` gave the clash-free program, `call(translation.program + "\n:- clash(P).", 1, [])` unsatisfiable means *no*; if it gave the plain program (the witness alone clashes), *no* when the log alone has a clash-free world. For `because`, take the `clash` atoms of the plain question-on run (cautious, then brave when none) whose `explain` with `question: undefined` names the question's id, start from their `clashPremises`, and explain with `ctx.question` set. `couldBe` answers *no* the same way. Probe first whether the log's `notall` items get `fits` facts against the question's terms: the place question's atom is `be(z(azozo),w(dt("hookJob:extraNoun","el",ls("?t:0.0",place),w)))`, one term with the list inside a detail and no member rule, and the name question writes `owuro(z(ls("?t:0.0",z)))` with a member rule over `member(ls("?t:0.0",z),X,G)`. Expect other answers to move from *unknown* to *no* where a clash rule of the log meets the goal (a rank both ways, two places on one scale, a ban and a grant): each is a test to read and a line of `D8`'s diff to account for.
- **The sweep diff after C1** (`npm run sweep -- --diff`, 64 lines). Every `<check>:beyond KEY` of a frame that left the fixed list fell to 0 (`slot:newMember` to 19 and 18). Keys that rose: `asserted:unknown` `edge:vocative` 0 to 1, `joinSeries:ua` 0 to 6, `lexReading:restrictor` 0 to 5, `lexReading:sake` 0 to 36, `overlay:clause_hinge:th` 1 to 3, `overlay:may:th` 1 to 2; `denied:left` `joinSeries:u:kind` 0 to 3, `lexReading:restrictor` 0 to 80, `lexReading:sake` 0 to 49, `overlay:clause_hinge:th` 0 to 12, `overlay:evidential:th` 0 to 15, `overlay:former_climate:h` 0 to 2, `slot:newMember` 58 to 66, `xFamily:holder` 20 to 23; `denied:unknown` `edge:vocative` 0 to 1, `hookJob:zone` 3 to 4, `joinSeries:ua` 0 to 17, `lexReading:number:th` 0 to 9, `overlay:clause_hinge:th` 48 to 49, `overlay:may:th` 50 to 52, `slot:newMember` 115 to 121. Summed over verdicts, no check and key rises: each rise is a miss that left `<check>:beyond KEY`. Fell besides: `asserted:unknown` `joinSeries:a` 18 to 2, `plain` 101 to 68, `xFamily:holder` 13 to 5.
- **A likely cause of the `asserted:unknown` rises, unverified:** a question has no turn, so its speaker is the constant `speaker` where the statement's is `sp("a")`; `sameTerm` and the rule cover compare such a term as text (`against(T, plan(speaker))` against `against(T, plan(sp("a")))` before the `uom` change). The claims fit through `translation.site`; a shape or a rule line has no site.
- **The decision that may arise at C4, still not ripe.** Where a frame cannot be made to answer its own question, its miss stays on `<check>:unknown KEY` or `<check>:left KEY`, a key that rose though the check and key's sum did not. Reading `D7` as the misses of each check and frame key summed over verdicts is then a blocking decision (Weaker checks), the user's unless the pages point one way; write it up with the keys left after the fixes.
- **The named tests.** Rows 4 and 21: `src/interpret/solve.test.ts:853-872`. Row 9: `src/interpret/solve-existence.test.ts:34-41`. Row 50: `src/interpret/translate-acts.test.ts:54-72` and `src/interpret/translate-clauses.test.ts`. R4e-4: `src/interpret/solve-rounds.test.ts:83-91`. All pass after C1.
- **Scratch probes** (`tmp/scratch/`, untracked, in this worktree): `qg-goal.ts FILE` prints each case's verdicts, goal atoms and rules, wrap, and the held atoms of the first run, a case per line as `statement; statement | question`; `qg-cases.txt` and `qg-cases2.txt` hold the cases of the Done items and of the tests that failed on the way.
- **The story's three items** are no longer in `docs/backlog/follow-ups.md`: nothing to remove there at landing.

## Decisions settled

- **The goal is the question's own program lines** (autonomous, code shape; `engine-gap-classes.md#question-goals` states the design). Atoms and rules as under **Facts**. Reason: each statement row then answers its own question with no list of frames.
- **The asked reading's `uom` pair goes to the notes in the translator, for any asked reading** (autonomous, code shape; the `contrary` family row's remark and `contrary-to.md#contrary-to-stance` say the pair stays the asker's in a question). It keys on `TranslateOptions.asked`, not on the act word, since the solver's tests ask a statement's reading. Reason: with the frame list gone the pair's `against` term would join the goal and no log would hold it.
- **A holder's channel is not asked** (autonomous, code shape): `via(Qid, Channel)` is no part of the goal, as before the change, when a question in a holder's view was matched inside the view whatever its channel.
- **A term with no claim is asked by its shape, both ways** (autonomous, code shape): `sameTerm` wants equal text or claims that fit each other in both directions, so a wrap whose direction of fit is unknown never gives a wrong *yes*.
