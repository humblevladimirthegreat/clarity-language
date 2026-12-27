# rulings-claims-hope-should: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1: mapped and parked on two decisions, nothing edited.

**Landable cut:** none (no cluster is built).

## Work map

- D1 (every idea built or dropped): all clusters; every idea holds, so `## Dropped` is not needed so far
- D2 (each decision on its page and row): D2a decision 1, C1; D2b decision 2, C2; D2c decision 3, C3; D2d decision 4, C4
- D3 (each probe row a test): D3a rows 1 to 5, C1; D3b row 6, C2; D3c rows 7 and 8, C3; D3d rows 9 to 11, C4
- D4 (`reading.mjs` gives `yuol tholezem.` the denied sentence): C2
- D5 (truth check with no mark for *everyone*): C3
- D6 (own commit and ledger line per decision): each cluster for its own decision
- D7 (`engine-diff -- --diff`): C4, at the end
- D8 (`round-trip -- --check`): C4, at the end
- D9 (`build`): C4, at the end
- D10 (`npm test`): C4, at the end
- D11 (`verify -- --changed`): C4, at the end

Clusters, in order:

- C1 (D2a, D3a): landable. Waits on the user's answer to the first decision. ~74k.
- C2 (D2b, D3b, D4): landable. After C1: both edit `src/interpret/translate-answers.ts`, and *No, hopefully* follows from C1. ~68k.
- C3 (D2c, D3c, D5): landable. Waits on no answer and shares only `src/interpret/solve-questions.ts` with C4. ~74k.
- C4 (D2d, D3d, D7, D8, D9, D10, D11, D1, D6): landable. Waits on the user's answer to the second decision; ends with the landing. ~99k.

Forecast: 3 phases (this map, then C1 with C2, then C3 with C4 and the landing), at a threshold of 300k. The story's size is 2, which is inside the trigger, so it was not resized.

## Done items that hold

None.

## Closed files

None.

## Clusters left

**C1** (D2a, D3a): which attitudes leave the claim open.
- `docs/grammar/intermediate/feelings.md:304-386`: the sentence "it does not change what is claimed" and the table; the summary at line 305
- `src/grammar/feelings/more.ts:1-32` (the `attitude` family, member `speaker-attitude`) and `src/grammar/feelings/more.ts:100-200` (its truth rules and claims)
- `src/interpret/translate-holder.ts:40-50`: row 54, which puts the attitude in the notes
- `src/interpret/translate-answers.ts:69-84`: `plainlyFramed` and `correctionOf`, which take `slot:stance` to leave the claim as it is
- `src/interpret/standing.ts:251`: the attitude is `transparent`
- `src/interpret/labels.ts:126`
- `docs/meta/solver.md:138`
- Tests: `src/interpret/translate-holder.test.ts`, `src/interpret/standing.test.ts`, `src/interpret/solve.test.ts`

**C2** (D2b, D3b, D4): a `/th/` word after *no*.
- `docs/grammar/beginner/fill-ask-jobs.md:203-374`
- `src/grammar/fill-ask.ts`
- `src/interpret/reply-clause.ts:275-553` (`denied`, `denyVerb`, `rebuiltClause`, `replyReader`)
- `src/interpret/translate-answers.ts:57-104` (`answeredNo`, `underNo`: goes, or shrinks, once the reader denies)
- Tests: `src/interpret/translate-answers.test.ts:53-74`, `src/interpret/read.test.ts`

**C3** (D2c, D3c, D5): *everyone* asked of a kind.
- `docs/grammar/intermediate/universals-domains.md:48-142`
- `src/grammar/joins/universals.ts`
- `src/truth-check/world.ts:311-331` (`rightAnswer`) and `src/truth-check/known.ts:18-38` (the three marks)
- `src/interpret/solve-questions.ts:144-212` (`prepare`), `src/interpret/solve-questions.ts:758-799` (`ruledOut`, `answer`)
- Tests: `src/interpret/solve-existence.test.ts:35-60`, `src/interpret/translate-closed.test.ts`

**C4** (D2d, D3d, D7, D8, D9, D10, D11, D1, D6): a question with a *should*, then the landing.
- `docs/grammar/beginner/ought-for-a-sake.md:23-121`, `docs/grammar/intermediate/for-a-sake.md:238-289`, `docs/grammar/say-tense.md:529-627`
- the lists of remarks: `docs/grammar/beginner/clause.md:379`, `docs/grammar/intermediate/word-reach.md:95-162`, `docs/grammar/intermediate/word-reach.md:409`, `docs/grammar/terminology.md:879`, `docs/grammar/cheat-sheets/word-reach.md:43-66`, `docs/meta/solver.md:138`
- `src/grammar/sakes/core.ts:8-45` (the `sake` family, `layer: "remark"`), `src/grammar/sakes/core.ts:184-194`, `src/grammar/sakes/stances.ts:8-110`, `src/grammar/feelings/more.ts:14` (its summary of **remark** names a sake word)
- `src/interpret/translate-sake.ts:70-118`, `src/interpret/solve-questions.ts:534-579` (`shapeHits`, `sameTerm`)
- Tests: `src/interpret/translate-sake.test.ts`, `src/interpret/standing.test.ts`; `src/argument/sakes.test.ts` uses a prescription too

## Open files

None.

## Facts

- Every row of the story's probe table gave the story's *answer today* on `72c28c955` (`node scripts/reading.mjs probe`).
- Two probes beyond the table: `yel zazozon vowurol.` then `yuol theguyom.` answers *no* today; after `zazozon vowurol thawethem.`, `zazozon vowurol.` is *unknown*, as it should stay.
- Decision 1: `design-decisions.md` (*Contrary to a stance*) already says that hope "names an outcome that was still open", alone among the attitudes taught after `uom`. Roots to weigh beside hope (`eguyo`) and doubt (`eveme`): suspicion (`ozemu`), apprehension (`anomu`), wish (`alo`), wishfulness (`ehaye`), expectancy (`ubaya`). *Worryingly* (`ewemu`) claims, by the pick.
- Decision 1: the attitude's note row takes any `slot:stance` frame by its key alone, so the open roots need a mark the row can read, on the grammar row and not as a list in the solver.
- Decision 2: only the solver denies the reply (`underNo`, `{ claim, deny }`), and a *no* to a negative body gives T itself. The reader's own reading is still the plain claim.
- Decision 3: a question's new noun stays on as a witness (`prepare`: `translation.witnesses`), so *everyone walks* takes it in, and `zul gebayol vuzuvem.` clashes with it: that is the *yes* and *no* at once. `solve-existence.test.ts` pins that *is there a dog?* stays *unknown* after *everyone walks*, which the pick keeps.
- Decision 3: `rightAnswer(statement: Said, question: Said): RightAnswer` tries worlds with no one of the kind; the pick has them hold one, unless the talk says there is none.
- Decision 4: the solver already asks about the *should* (row 77 writes `sake(T, Who, S, front, Ending)` for a question too). What is missing is that the ending is ignored: `sameTerm` compares it as text, so `-l` does not answer `-m`.
- Decision 4: no page has a *should* question. `yel zuwen vowurol thobathel.` parses.
- The start baseline was stopped before it built. The next phase starts its own, with `--harness` (D7).

## Decisions settled

- The story's decisions 2 and 3 (*No, luckily*; *everyone* asked of a kind): review later, settled by the refill under the story's `## Decisions settled`. C2 and C3 carry them out, each with its own commit and ledger line.
- Each decision is built on its own, not by one general change (autonomous): the four share no recipe.

## Decisions for the user

Both are the story's own picks. The audit moved the story to `review` because each touches a psychological theme of `purpose.md`, which makes it the user's at any confidence in this epic (`agent-ideas.md#settled-decisions`). The store has the story's priority as set by `agent`, and neither the story nor the epic holds an answer from the user.

1. **Whether *Hopefully Azozon is walking* claims that he is.** (The story's decision 1.) `zazozon theguyom vowurol.` answers *is he walking?* with *yes* today, and so does *I doubt he's walking* (`thevemem`). `feelings.md#speaker-attitude` says that an attitude "does not change what is claimed", while its table says of *hopefully* "you want it, and it is still open".
   - (a) No, for feelings about something still open, such as *hopefully* and *I doubt*: *is he walking?* is then *unknown*. *Luckily*, *worryingly* and *infuriatingly* still claim it. It follows that *No, hopefully* (`yuol theguyom.`) says you hope he isn't walking and leaves open whether he is, a case the story doesn't name.
   - (b) Yes, as every attitude does today. The table's *still open* goes.
   - (c) No attitude claims its sentence, *luckily* included.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). `purpose.md#trap-certainty` names a wish "treated as settled fact" as a trap, and under (b) Ageben's own tools fall into it. (c) loses *luckily*, which people say only of what is so.

2. **What a question with a *should* asks.** (The story's decision 4.) `for-a-sake.md#whose-stake` says that every sake word on a clause is your own remark, so a question "asks only about the act". No page gives a form for *Should I?*, and the solver already takes `yel zazozon vowurol thawethem.` as asking about the *should*.
   - (a) The *should*: *Should Azozon walk, for a good reason?* A learner builds *Should I walk, for my health?* (`yel zuwen vowurol thobathel.`) from the *should* they know. The *should* becomes the one sake word that is not a remark in a question.
   - (b) The act alone: *Is Azozon walking? He should.* All sake words keep one rule, the solver changes to match, and *Should I?* still has no form.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). *Should I?* is an everyday question, and a *should* does not claim its act, so it is what the sentence has to ask about. (b) is defensible: it keeps the rule the page states today.
