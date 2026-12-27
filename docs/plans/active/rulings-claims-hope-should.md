# rulings-claims-hope-should: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done: C1 and C2 are built; C3, C4 and the landing are left.

**Landable cut:** C2: D2a, D2b, D3a, D3b and D4 hold through it.

## Work map

- D1 (every idea built or dropped): all clusters; every idea still holds, so `## Dropped` is not needed so far
- D2 (each decision on its page and row): D2a decision 1, C1, holds; D2b decision 2, C2, holds; D2c decision 3, C3, open; D2d decision 4, C4, open
- D3 (each probe row a test): D3a rows 1 to 5, C1, holds; D3b row 6, C2, holds; D3c rows 7 and 8, C3, open; D3d rows 9 to 11, C4, open
- D4 (`reading.mjs` gives `yuol tholezem.` the denied sentence): C2, holds
- D5 (truth check with no mark for *everyone*): C3, open
- D6 (own commit and ledger line per review-later decision): decision 2 done in C2; decision 3 open, C3. Decisions 1 and 4 are the user's and need neither
- D7 (`engine-diff -- --diff`): C4, at the end
- D8 (`round-trip -- --check`): C4, at the end
- D9 (`build`): C4, at the end
- D10 (`npm test`): C4, at the end
- D11 (`verify -- --changed`): C4, at the end; the full `verify` meets it

Clusters:

- C1 (D2a, D3a): landable. Built.
- C2 (D2b, D3b, D4): landable. Built.
- C3 (D2c, D3c, D5): landable. ~74k. Shares only `src/interpret/solve-questions.ts` with C4.
- C4 (D2d, D3d, D7, D8, D9, D10, D11, D1, D6): landable. ~99k, the landing included.

## Done items that hold

- D2a, D3a: C1, by `src/interpret/translate-holder.test.ts` (*about something still open*) and `src/interpret/standing.test.ts`
- D2b, D3b: C2, by `src/interpret/translate-answers.test.ts` (*a `/th/` word after a *no* is about the *no**)
- D4: C2, by `src/interpret/read-reply.test.ts` (*a reply of /th/ words after its speaker's own *no**)

## Closed files

- `docs/grammar/intermediate/feelings.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/questions.md`
- `docs/meta/interpreter.md`
- `src/grammar/fill-ask.ts`, `src/grammar/questions/polar.ts`, `src/grammar/word-groups.ts`, `src/grammar/types.ts`, `src/grammar/render.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/feelings/core.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/knowing/core.ts`, `src/grammar/residue/contrary.ts`
- `src/parse/carry.ts`, `src/parse/scope-profiles.ts`, `src/parse/scope-rows.ts`
- `src/interpret/read-reply.ts`, `src/interpret/reply-clause.ts`, `src/interpret/reply-record.ts`, `src/interpret/read-clauses.ts`, `src/interpret/normalize.ts`, `src/interpret/translate-answers.ts`, `src/interpret/translate-holder.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-cover.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-reading.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-types.ts`
- `src/solver-laws/lists.ts`, `src/truth-check/facts.ts`, `src/truth-check/pairs.ts`, `scripts/cheat-sheet-blocks.ts`

Not closed, since C4 edits them too: `docs/grammar/beginner/clause.md`, `docs/grammar/cheat-sheets/word-reach.md` (generated), `docs/meta/solver.md`, `src/grammar/feelings/more.ts`, `src/interpret/standing.ts` and its test.

## Clusters left

**C3** (D2c, D3c, D5): *everyone* asked of a kind.
- `docs/grammar/intermediate/universals-domains.md:48-142`
- `src/grammar/joins/universals.ts`
- `src/truth-check/world.ts:283-331` (`rightAnswer`) and `src/truth-check/known.ts:18-38` (the three marks)
- `src/interpret/solve-questions.ts:144-212` (`prepare`), `src/interpret/solve-questions.ts:758-802` (`ruledOut`, `answer`)
- Tests: `src/interpret/solve-existence.test.ts:35-60`, `src/interpret/translate-closed.test.ts`

**C4** (D2d, D3d, D7, D8, D9, D10, D11, D1, D6): a question with a *should*, then the landing.
- `docs/grammar/beginner/ought-for-a-sake.md:23-121`, `docs/grammar/intermediate/for-a-sake.md:238-289`, `docs/grammar/say-tense.md:529-627`
- the lists of remarks: `docs/grammar/beginner/clause.md:340-434`, `docs/grammar/intermediate/word-reach.md:95-166`, `docs/grammar/intermediate/word-reach.md:238-265`, `docs/grammar/intermediate/word-reach.md:389-409`, `docs/grammar/terminology.md:879`, `docs/grammar/cheat-sheets/word-reach.md:43-71`, `docs/meta/solver.md:138`
- `src/grammar/sakes/core.ts:8-45` (the `sake` family, `layer: "remark"`), `src/grammar/sakes/core.ts:184-194`, `src/grammar/sakes/stances.ts:8-110`, `src/grammar/feelings/more.ts` (the `attitude` family's summary of **remark** names a sake word)
- `src/interpret/translate-sake.ts:70-118`, `src/interpret/solve-questions.ts:534-579` (`shapeHits`, `sameTerm`), `src/interpret/standing.ts` (row `sake.prescription`, if its reason speaks of a remark)
- Tests: `src/interpret/translate-sake.test.ts`, `src/interpret/standing.test.ts`; `src/argument/sakes.test.ts` uses a prescription too

## Open files

None.

## Facts

For C3:

- `export function prepare(log: Pick<Log, "readings">, question: Reading | Claim | undefined, options: SolveOptions, keepClaim = false, blanks?: ReadonlySet<object>): Prepared`. It takes the question's new noun from `translation.witnesses.get(qReading.id)`, a `Map<string, number>` of program lines (`witnesses: Map<ReadingId, Map<string, number>>` in `translate-types.ts`), and leaves those lines on.
- That witness is why *everyone walks* takes the new noun in, and why `zul gebayol vuzuvem.` clashes with it: the *yes* and *no* at once of probe row 8. The pick makes that *no*.
- `async function ruledOut(p: Ready, free: boolean): Promise<Grounds | { why: string } | undefined>`: `free` says the log with the question's witness has a clash-free world. `function answer(verdict: SolveVerdict, h: GoalHits, p: Ready, ...grounds: Grounds[]): Answer`.
- `solve-existence.test.ts` pins that *is there a dog?* stays *unknown* after *everyone walks*, which the pick keeps.
- `export function rightAnswer(statement: Said, question: Said): RightAnswer`, with `type Said = { truth: Truth; seats: Seats }` and `type RightAnswer = { verdict: "yes" | "no" | "unknown" | "clash"; shows: { true?: World; false?: World } }`. It tries worlds with no one of the kind; the pick has them hold one, unless the talk says there is none.
- The three marks of `known.ts` are `{K:z} {P}.`, `{K:z} zwal {P}.` and `{K:z}x gradol {P}.`, each `where: "asked"`, `count: "unknown"`, `solver: "yes"` (7, 7 and 8 cases of the `--full` run, which is not for this story).
- `npm run truth-check` is no job of the build, so the full `verify` does not run it: run it in C3 and C4 after each change to a `truth` rule or the solver, and read its own exit code. It passes on C2 with the 3 marks (under a minute with its kept answers).
- A `truth` rule's question asks for all the rule claims unless the rule has `asks: { truth, cite }`. The prescription has no `truth` rule today. If C4 writes one, a *should* asks for its own truth, so it needs no `asks`.
- Decision 3 is review later, confidence medium. Its commit is `rulings-claims-hope-should: decide <topic> (agent, medium)`, with a line `rulings-claims-hope-should-2` appended to `docs/backlog/agent-decisions.tsv` (13 tab-separated cells; `-1` is C2's).

For C4:

- The solver already asks about the *should* (row 77 writes `sake(T, Who, S, front, Ending)` for a question too). What is missing is that the ending is ignored: `function sameTerm(p: Ready, a: string, b: string): SolveSwitch[] | undefined` compares it as text, so `-l` does not answer `-m`.
- `function shapeHits(model: Model, p: Ready, asked: string, wrap: Wrap | undefined): Hits`, with `type Hits = { yes: string[]; by: string[]; no: string[]; switches: SolveSwitch[] }`.
- `Wrap` has a new kind, `{ kind: "attitude"; root: string }`: an open attitude over the claim. A question never takes it (`wrapOf`), so it asks about the claim alone.
- No page has a *should* question. `yel zuwen vowurol thobathel.` parses.
- Every sake word over a denied claim is left out by the solver, a *should* too (`zazozon thawethem vowurol vul.`, and `yuol thawethem.` after a question). It was so before the story, and `follow-ups.md` has it.

For the landing:

- **`engine-diff` can't see C1.** Its `solve` record of a statement holds only the note and clash lines (`solveValue`, `scripts/lib/engine-diff-shard.ts`), which are the same for *hopefully* and *luckily*. No page had a `/th/` reply after *no* before C2 either. After C2 the diff has 224 differences, all `added` by the page's one new example (214 of them substitutions), and none `changed` or `removed`, so the tests carry the proof for C1 and C2.
- A changed or new claim, or word group, of a grammar row fails `grammar-rows -- --check` until a reader who didn't write it has compared it (`docs/meta/grammar-tables.md#claims-reading`). C1's and C2's are stamped. For C3 or C4, `npm run -s grammar-rows -- --confirm-claims PAGE#ID` prints the plain English to give the reader, but it stamps in the same call: restore `data/claim-stamps.csv` until the reader has answered.
- On a page, a sentence that opens with a polar word needs the sentence it answers in the same code span (`yel zazozon vowurol. yuol hanurul.`).
- What C1 built: the member `open-attitude` of the `attitude` family (`src/grammar/feelings/more.ts`) lists the 12 roots in `roots`; `openAttitudeRoot(root: string | undefined, ending: string | undefined): boolean` (`src/parse/scope-profiles.ts`) and `openAttitude(f: Frame | undefined): string | undefined` (`src/interpret/standing.ts`) read it.
- What C2 built: `underNo(result: ParseResult, ui: number, bi: number, reading: Reading, said: Reading): OwnNo | undefined` (`src/interpret/read-reply.ts`); a reply's record has `no?: OwnNo`, with `type OwnNo = { denial?: object | undefined }` (`src/interpret/reply-record.ts`).
- No file is deleted.

## Decisions settled

- Decision 1 (**the user**, 2026-12-27): (a), *hopefully* and *I doubt* claim nothing; *luckily*, *worryingly* and *infuriatingly* still claim. *No, hopefully* leaves it open whether he walks. Built in C1.
- Decision 4 (**the user**, 2026-12-27): (a), a question with a *should* asks the *should*. C4 builds it.
- Decision 2 (review later, high; ledger line `rulings-claims-hope-should-1`): built in C2.
- Decision 3 (review later, medium; settled by the refill under the story's `## Decisions settled`): (a). C3 builds it.
- Which roots are open (autonomous): hope, doubt, uncertainty, suspicion, expectancy, wishfulness, optimism, faith, trust, craving, aspiration and possibility, by the test the page now gives: can you have that feeling about something you know is so? Worry and apprehension still claim.
- How an open attitude stands (autonomous): its claim is `possible`; on the concrete ending or a built word it is a plain attitude; beside a channel of yours the channel makes the claim; it takes no frame carried from an earlier sentence.
- *Not yet* (`thelom`) after *no* (autonomous): it stays about the sentence as it was, since it has a *not* of its own. MAY, a holder and *if* go with the other `/th/` words.
- Where a reply's *no* denies no one verb (autonomous): after a question with a blank, a clause join or a denied list, the reply stays as it was read.
- Each decision is built on its own, not by one general change (autonomous): the four share no recipe.
