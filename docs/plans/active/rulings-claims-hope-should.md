# rulings-claims-hope-should: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 2 done: C1, C2 and C3 are built; C4 and the landing are left.

**Landable cut:** C3: D2a, D2b, D2c, D3a, D3b, D3c, D4, D5 and D6 hold through it.

## Work map

- D1 (every idea built or dropped): all clusters; every idea still holds, so `## Dropped` is not needed so far
- D2 (each decision on its page and row): D2a decision 1, C1, holds; D2b decision 2, C2, holds; D2c decision 3, C3, holds; D2d decision 4, C4, open
- D3 (each probe row a test): D3a rows 1 to 5, C1, holds; D3b row 6, C2, holds; D3c rows 7 and 8, C3, holds; D3d rows 9 to 11, C4, open
- D4 (`reading.mjs` gives `yuol tholezem.` the denied sentence): C2, holds
- D5 (truth check with no mark for *everyone*): C3, holds; run it again after C4's solver change
- D6 (own commit and ledger line per review-later decision): decision 2 in C2 and decision 3 in C3, holds. Decisions 1 and 4 are the user's and need neither
- D7 (`engine-diff -- --diff`): C4, at the end
- D8 (`round-trip -- --check`): C4, at the end
- D9 (`build`): C4, at the end
- D10 (`npm test`): C4, at the end
- D11 (`verify -- --changed`): C4, at the end; the full `verify` meets it

Clusters:

- C1 (D2a, D3a): landable. Built.
- C2 (D2b, D3b, D4): landable. Built.
- C3 (D2c, D3c, D5, D6): landable. Built.
- C4 (D2d, D3d, D7, D8, D9, D10, D11, D1): landable. ~66k by `outline --cluster`, ~99k with the landing.

## Done items that hold

- D2a, D3a: C1, by `src/interpret/translate-holder.test.ts` (*about something still open*) and `src/interpret/standing.test.ts`
- D2b, D3b: C2, by `src/interpret/translate-answers.test.ts` (*a `/th/` word after a *no* is about the *no**)
- D4: C2, by `src/interpret/read-reply.test.ts` (*a reply of /th/ words after its speaker's own *no**)
- D2c, D3c: C3, by `src/interpret/solve-existence.test.ts` (*any other question takes its new noun to be there*, and *the one it takes to be there may be the one an exception leaves out*)
- D5: C3, by `npm run truth-check` (exit 0, `KNOWN` empty) and `npm run truth-check -- --rows slot.newMember sentence.npPackage.tag word.family.number`, which asks every question of the three rules
- D6: C2 and C3, ledger lines `rulings-claims-hope-should-1` and `-2`

## Closed files

- `docs/grammar/intermediate/feelings.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/questions.md`
- `docs/grammar/intermediate/universals-domains.md`, `docs/meta/interpreter.md`
- `src/grammar/fill-ask.ts`, `src/grammar/questions/polar.ts`, `src/grammar/word-groups.ts`, `src/grammar/render.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/feelings/core.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/core.ts`, `src/grammar/residue/contrary.ts`
- `src/parse/carry.ts`
- `src/interpret/read-reply.ts`, `src/interpret/reply-clause.ts`, `src/interpret/reply-record.ts`, `src/interpret/read-clauses.ts`, `src/interpret/normalize.ts`, `src/interpret/translate-answers.ts`, `src/interpret/translate-holder.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-cover.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-reading.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-types.ts`
- `src/grammar/joins/universals.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/numbers/core.ts`
- `src/interpret/solve-existence.test.ts`, `src/interpret/translate-universals.test.ts`
- `src/solver-laws/lists.ts`, `src/truth-check/facts.ts`, `src/truth-check/pairs.ts`, `src/truth-check/known.ts`, `src/truth-check/world.ts`, `src/truth-check/truth.ts`, `src/truth-check/compare.ts`, `src/truth-check/rules.ts`, `src/truth-check/row-check.ts`, `src/truth-check/truth-check.test.ts`, `scripts/cheat-sheet-blocks.ts`

Not closed, since C4 edits them too: `docs/grammar/beginner/clause.md`, `docs/grammar/cheat-sheets/word-reach.md` (generated), `docs/meta/solver.md`, `src/grammar/feelings/more.ts`, `src/interpret/standing.ts` and its test, `src/interpret/solve-questions.ts`; and, for a family member picked by its stance vowel, `src/grammar/types.ts` (`MemberRow`), `src/parse/scope-profiles.ts` and `src/parse/scope-rows.ts`.

## Clusters left

**C4** (D2d, D3d, D7, D8, D9, D10, D11, D1): a question with a *should*, then the landing.
- `docs/grammar/beginner/ought-for-a-sake.md:23-121`, `docs/grammar/intermediate/for-a-sake.md:238-289`, `docs/grammar/say-tense.md:529-627`
- the lists of remarks (the table's third row in `docs/grammar/beginner/clause.md`, `docs/grammar/intermediate/word-reach.md:162` and its summary at 155, `docs/grammar/terminology.md:879`, `docs/meta/solver.md:139`): `docs/grammar/beginner/clause.md:340-434`, `docs/grammar/intermediate/word-reach.md:95-166`, `docs/grammar/intermediate/word-reach.md:238-265`, `docs/grammar/intermediate/word-reach.md:389-409`, `docs/grammar/terminology.md:879`, `docs/grammar/cheat-sheets/word-reach.md:43-71`, `docs/meta/solver.md:139`
- `src/grammar/sakes/core.ts:8-45` (the `sake` family, `layer: "remark"`), `src/grammar/sakes/core.ts:184-194`, `src/grammar/sakes/stances.ts:8-110`, `src/grammar/feelings/more.ts` (the `attitude` family's summary of **remark** names a sake word)
- `src/interpret/translate-sake.ts:70-118`, `src/interpret/solve-questions.ts:538-582` (`shapeHits`, `sameTerm`), `src/interpret/standing.ts:258` (row `sake.prescription`, whose reason speaks of no remark, so it likely stays)
- `src/grammar/types.ts:1200-1215` (`MemberRow`: `keys`, `roots`, `feeling`), `src/parse/scope-profiles.ts:225-240`, `src/parse/scope-profiles.ts:355-385`, `src/parse/scope-rows.ts:75-95`: how a member is picked
- Tests: `src/interpret/translate-sake.test.ts`, `src/interpret/standing.test.ts`; `src/argument/sakes.test.ts` uses a prescription too

## Open files

None.

## Facts

For C4:

- **What C4 changes in the engines.** (1) The layer: a prescription leaves the remarks for what is claimed, on the row. The `sake` family (`src/grammar/sakes/core.ts`) has `traits.layer: "remark"`, from which the profile derives that a sake word stays outside the act word (`escape:force`), so the reader gives `yel zuwen vowurol thobathel.` the order `lexReading:sake > edge:force`. A member for stance vowel `e` with `traits: { layer: "claim" }` would turn that round; no field of `MemberRow` picks a stance vowel yet (`feeling: true` and `roots` are the two precedents, wired at `src/parse/scope-rows.ts:85`). In a command it stays a remark (the story's *The change*, 4). (2) The ending, below. Met and unmet sakes and motives keep the family's layer.
- Probes on C3 (2026-12-27): after `zazozon vowurol thobathel.`, `… thobathel.` asked is *yes* and `… thobathem.` is *unknown* (D3d's third row, to become *yes*); `… thobathem blwuzor.` (another person's sake), `… thawethel.` (another sake) and the bare `zazozon vowurol.` are *unknown* and stay so. After `zazozon vowurol.`, a *should* asked is *unknown*, a motive and a met sake are *yes*.
- `Who` in the term is the turn's speaker with no `bl-` word, so *Should I walk, for my health?* asks about the asker's sake. Try the answer another speaker would give (`zawan vowurol thobathel blawan.`) with `readQuestion(log, text, tables, { speaker })` and `asker: { turn: N }`.
- The solver already asks about the *should* (row 77 writes `sake(T, Who, S, front, Ending)` for a question too). What is missing is that the ending is ignored: `function sameTerm(p: Ready, a: string, b: string): SolveSwitch[] | undefined` compares it as text, so `-l` does not answer `-m`.
- `function shapeHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits`, with `type Hits = { yes: string[]; by: string[]; no: string[]; switches: SolveSwitch[] }`.
- `Wrap` has a new kind, `{ kind: "attitude"; root: string }`: an open attitude over the claim. A question never takes it (`wrapOf`), so it asks about the claim alone.
- No page has a *should* question. `claritish/oughts-and-motives.md` and `say-reasons.md` use prescriptions and were not read for this. `yel zuwen vowurol thobathel.` parses.
- Every sake word over a denied claim is left out by the solver, a *should* too (`zazozon thawethem vowurol vul.`, and `yuol thawethem.` after a question). It was so before the story, and `follow-ups.md` has it.
- A `truth` rule's question asks for all the rule claims unless the rule has `asks: { truth, cite }`, and takes for granted what `granted: { truth, cite }` says (C3). The prescription has `noTruth` (advice is not true or false of a small world), which can stay.
- `npm run truth-check` is no job of the build: run it after C4's solver change and read its own exit code (about 3 minutes with no kept answers, since a solver change drops them).

For the landing:

- **`engine-diff` can't see C1.** Its `solve` record of a statement holds only the note and clash lines (`solveValue`, `scripts/lib/engine-diff-shard.ts`), which are the same for *hopefully* and *luckily*. No page had a `/th/` reply after *no* before C2 either. After C2 the diff has 224 differences, all `added` by the page's one new example (214 of them substitutions), and none `changed` or `removed`, so the tests carry the proof for C1 and C2.
- A changed or new claim, or word group, of a grammar row fails `grammar-rows -- --check` until a reader who didn't write it has compared it (`docs/meta/grammar-tables.md#claims-reading`). C1's and C2's are stamped. For C3 or C4, `npm run -s grammar-rows -- --confirm-claims PAGE#ID` prints the plain English to give the reader, but it stamps in the same call: restore `data/claim-stamps.csv` until the reader has answered.
- On a page, a sentence that opens with a polar word needs the sentence it answers in the same code span (`yel zazozon vowurol. yuol hanurul.`).
- `engine-diff` and C3: the diff was not run in phase 2. Expect the page's new example `yel zogozel vehohel.` as `added`; the solver's changes show only where a log has *everyone* and a question of a kind.
- `npm run claims -- --solver`, `npm run sweep -- --diff` and `npm run word-test` were not run apart in phase 2; run them once in the background when C4's engine code is final.
- What C3 built: `granted` on `TruthRule`; `ofOwnNoun(h: GoalHits, p: Ready): boolean` and `ownNoun(p: Ready): string` (`src/interpret/solve-questions.ts`), read by `follows` and `couldBe`; `leftOut(tr: Translator, reading: Reading, list: Term, leftovers: readonly string[]): string[]` (`src/interpret/translate-body.ts`).
- What C1 built: the member `open-attitude` of the `attitude` family (`src/grammar/feelings/more.ts`) lists the 12 roots in `roots`; `openAttitudeRoot(root: string | undefined, ending: string | undefined): boolean` (`src/parse/scope-profiles.ts`) and `openAttitude(f: Frame | undefined): string | undefined` (`src/interpret/standing.ts`) read it.
- What C2 built: `underNo(result: ParseResult, ui: number, bi: number, reading: Reading, said: Reading): OwnNo | undefined` (`src/interpret/read-reply.ts`); a reply's record has `no?: OwnNo`, with `type OwnNo = { denial?: object | undefined }` (`src/interpret/reply-record.ts`).
- No file is deleted.

## Decisions settled

- Decision 1 (**the user**, 2026-12-27): (a), *hopefully* and *I doubt* claim nothing; *luckily*, *worryingly* and *infuriatingly* still claim. *No, hopefully* leaves it open whether he walks. Built in C1.
- Decision 4 (**the user**, 2026-12-27): (a), a question with a *should* asks the *should*. C4 builds it.
- Decision 2 (review later, high; ledger line `rulings-claims-hope-should-1`): built in C2.
- Decision 3 (review later, medium; ledger line `rulings-claims-hope-should-2`): built in C3.
- After *everyone but Azozon walks*, *does a police officer walk?* is *unknown* (autonomous, in the ledger line): Azozon may be the one the question takes to be there, and *yes* would be wrong where he is the only one. The solver said *yes* before, so one line of `translate-universals.test.ts` now expects *unknown*, and a new line keeps what it tested.
- Which questions take their noun to be there (autonomous): any with a new noun, a counted or tagged one too, but for `vuzuvem`. A question with *every police officer* takes nobody for granted.
- Which roots are open (autonomous): hope, doubt, uncertainty, suspicion, expectancy, wishfulness, optimism, faith, trust, craving, aspiration and possibility, by the test the page now gives: can you have that feeling about something you know is so? Worry and apprehension still claim.
- How an open attitude stands (autonomous): its claim is `possible`; on the concrete ending or a built word it is a plain attitude; beside a channel of yours the channel makes the claim; it takes no frame carried from an earlier sentence.
- *Not yet* (`thelom`) after *no* (autonomous): it stays about the sentence as it was, since it has a *not* of its own. MAY, a holder and *if* go with the other `/th/` words.
- Where a reply's *no* denies no one verb (autonomous): after a question with a blank, a clause join or a denied list, the reply stays as it was read.
- Each decision is built on its own, not by one general change (autonomous): the four share no recipe.
