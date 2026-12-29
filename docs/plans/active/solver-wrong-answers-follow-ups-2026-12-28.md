# Handoff: solver-wrong-answers-follow-ups-2026-12-28

**Status:** IN PROGRESS, 2026-12-29, phase 2 done

**Landable cut:** C5: no whole Done item holds through it, since D1 and D2 also need C3; its parts of Part 1 are built, tested and claimed

## Work map

`tmp/scratch/items.txt` in this worktree holds every item as one file for `node scripts/reading.mjs probe`, a case per wrong answer, labelled `1.3` for the third item of Part 1, `1.10b` for the second wrong answer of the tenth, and so on. Rerun it first: it takes 6 s, and shows what is still wrong. Last run at the end of phase 2: every case of C3, C6 and C7 still held.

- D1 (Part 1, every item fixed or dropped): C1, C2, C4, C5 done; C3 open
- D2 (Part 1, tests and claims): C1, C2, C4, C5 done; C3 open
- D3 (Part 2, every item fixed or dropped): C6, C7; open
- D4 (Part 2, tests and claims): C6, C7; open
- D5 (Part 3, every item): C8; open
- D6 (Part 3, an adjective on a topic word parses, `topic.md` says so): C8; open
- D7 (Part 3, the claims with no `pending`): C8; open
- D8 (`sweep -- --diff`): the last cluster; after C5 only the count of zero moves it (left and unused `lexReading:number` 2 fewer each, `denied:left joinSeries:not:kind` 3 to 6, `denied:unknown slot:newMember` 71 to 68), and no right answer is lost
- D9 (`engine-diff -- --diff`): the last cluster; not run yet, its start record is saved
- D10 (`claims`, `claims -- --solver`, `truth-check`): each cluster; all pass after C5
- D11 (`build`, `npm test`): the full `verify`
- D12 (`verify -- --changed`): each cluster, and the full `verify`

The clusters:

- C1 (D1, D2): landable. Done: marks and what a channel says (cases 1.1, 1.10c, 1.11b, 1.11c, 1.11h, 1.12b, 1.12c, 1.13e).
- C2 (D1, D2): landable. Done: words and senses (1.6, 1.6b, 1.12a, 1.13's `zexam` and `vezuyolul`, 1.13c, 1.13d); 1.12's `gragel oel grazal` is under the story's `## Dropped`.
- C4 (D1, D2): landable. Done: the log (1.7, 1.2, 1.11g).
- C5 (D1, D2): landable. Done: lists and cover (1.8 to 1.8d, 1.10d, 1.11d).
- C3 (D1, D2): landable. Links and conditions, in two halves that share no file, each landable alone: the links (1.3, 1.3b, 1.4, 1.11f, in `translate-links.ts`), and the conditions with *always* (1.5, 1.9, 1.10a, 1.10b, 1.11a, 1.11e). About 117k over whole files, so read by slices.
- C6 (D3, D4): landable. Replies and clause lists: 2.1, 2.2, 2.2b, 2.5, 2.5b, 2.5c. About 27k. It shares `translate-links.ts` with the first half of C3, so take the two in one phase.
- C7 (D3, D4): landable. Questions: 2.3, 2.4, 2.6, 2.6b, 2.7, 2.7b, 2.8, and the claims with two sentences in `follows`. About 57k.
- C8 (D5, D6, D7, D8, D9, D10, D11, D12): landable. The topic word: the parser takes an adjective, `topic.md` says what the hook takes, the claims. About 40k by slices.

Forecast: 3 more phases (C3's links with C6; C3's conditions with C7's start; the rest of C7 with C8 and the close), so the story's size of 5 stays.

## Done items that hold

None whole yet. The shares of C1, C2, C4 and C5 in D1 and D2 hold, by `src/interpret/translate-marks.test.ts`, `src/interpret/sense.test.ts`, `src/interpret/solver-form.test.ts`, `src/interpret/translate-hooked-join.test.ts`, `src/interpret/solve-question-ids.test.ts`, `src/interpret/standing-orders.test.ts`, `src/interpret/translate-answers.test.ts`, `src/interpret/translate-unnamed.test.ts` and `src/interpret/translate-closed.test.ts`, and by the claims beside them.

## Closed files

- `src/interpret/translate-marks.ts`
- `src/interpret/translate-marks.test.ts`
- `src/interpret/solve-marks.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/word-test.test.ts`
- `src/interpret/sense.ts`
- `src/interpret/sense.test.ts`
- `src/interpret/solver-form.ts`
- `src/interpret/solver-form.test.ts`
- `src/interpret/normalize.ts`
- `src/interpret/value.ts`
- `src/interpret/log.ts`
- `src/interpret/host.ts`
- `src/interpret/standing-orders.test.ts`
- `src/interpret/solve-question-ids.test.ts`
- `src/interpret/translate-hooked-join.test.ts`
- `src/interpret/translate-unnamed.test.ts`
- `src/interpret/translate-closed.test.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/sakes/stances.ts`
- `src/grammar/hooks/joined.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/spans/islands.ts`
- `src/grammar/joins/list-verbs.ts`
- `src/grammar/speech/more-turns.ts`
- `src/grammar/speech/turns.ts`
- `src/grammar/word-reach.ts`
- `src/truth-check/facts.ts`
- `docs/meta/interpreter-hosts.md`

## Clusters left

1. C3, the links (D1, D2): `src/interpret/translate-links.ts` (`excepted` 80, `beforeThat` 216-237), the tests beside it, and the claims on `src/grammar/dependents/linkers.ts` and the exceptions' row.
2. C6 (D3, D4): `src/interpret/translate-links.ts` (`talkOf` 267-317, `clauseNode` 479), `src/interpret/translate-answers.ts` (`openAnswer` 78), `src/interpret/translate-answers.test.ts`, their claims.
3. C3, the conditions (D1, D2): `src/interpret/translate-conditions.ts` (`because` 244, `hingeSlots` 413), `src/interpret/translate-body.ts` (`boundedAlways` calls 467 and 550), their tests and claims.
4. C7 (D3, D4): `src/interpret/solve-questions.ts` (`claimHits` 446, `ofOwnNoun` 813, `follows` 876, `couldBe` 922), `src/plan/sayings.ts` (the marked workaround), the claims under `src/grammar/` with several sentences in `follows` or `notFollows`, the `untestable` claim on `topic.md#topic-return` in `src/grammar/topic.ts`.
5. C8 (D5, D6, D7, D8, D9, D10, D11, D12): `src/grammar/topic.ts`, the slot of the topic word in `src/parse/`, `docs/grammar/intermediate/topic.md`, their tests; then the story's checks and its landing.

## Open files

- `docs/meta/solver.md`: *Marks*, *Nouns and their kinds* and *Lists, joins and replies* are done for C1, C2, C4 and C5. Later clusters change *Words, times and people* (`xan` and `xun` beside `xuon`), *Nouns and their kinds* (a named one of a kind) and *Lists, joins and replies*.
- `src/interpret/translate-links.ts`: `talkOf` and its new `askedAbout` are done for C4; the rest is C3's and C6's.
- `src/interpret/translate-helpers.ts`: `RESERVED` took the names of C1 to C5; a later cluster adds the names it writes.
- `src/interpret/word-test-lists.ts`: a later fix may leave more entries that cover nothing; the word test names them.
- `src/grammar/joins/clauses.ts`: the claims on *something else* or *someone else* are done; C7 may split claims with several sentences here.

## Facts

- **The truth check stays apart from the solver.** `src/truth-check/truth-check.test.ts` fails when what the checker is built from reaches a `translate*` or `solve*` file. It reaches `equal.ts` and `normalize.ts`, so neither may import one. A rewrite for the solver alone is passed in: `normalize(readings: readonly Reading[], then?: (reading: Reading) => void): Reading[]`, with `solverForm(reading: Reading): void` from `solver-form.ts`. Only the full `verify` had run that test: add `src/truth-check/` to a cluster's tests after a change to an import in `src/interpret/`.
- What a word says beside its claim is a mark, one line in `marksOf` (`translate-marks.ts`), and needs no rule and no matcher change. A claim that is not said of now, or not claimed, needs a view: `unclaimedNow(tr: Translator, claim: Claim, ctx: Ctx): { holder: string; says: string } | undefined`, `Wrap` `{ kind: "view"; holder: string; … }` in `translate-types.ts`. No rule takes a term in a view, and a plain denial does not clash with it.
- A mark that makes a statement less than the question is compared, not asked for: `isCompared(mark)` and `fallsShort(mark, asked)` (`translate-marks.ts`). `orders` there writes `tighter(R, W)` and `looser(R, W)` for a new noun beside *always*, *never* and a say word.
- `hostedFact(tr: Translator, frame: Frame, source: (t: Term) => string): { fact: { when: "source"; S: string } | { when: "at"; When: string }; offset?: Detail } | "noRow" | undefined` (`translate-marks.ts`) is what a frame's `bl-` word says.
- A claim is kept from clashing with a denial that does not reach it by a line in `tr.bounded` (`readonly bounded = new Set<string>()`), `apart(Q, B).`, as `beforeThat` and `boundedAlways` write.
- `beforeThat(l: Link): Detail` (`translate-links.ts`) is written where a `unit:linker` link has `values.series` `SERIES.rankLess` (`xuon`); `xan` and `xun` (1.3, 1.3b) have none.
- `pool(tr: Translator, reading: Reading, text: string, claim: Claim, sign: number): void` (`translate-conditions.ts`); on `Translator`, `claim(claim: Claim, ctx: Ctx): string`, `term(term: Term, place: string, ctx: Ctx): string`, `rule(ctx: Ctx, head: string, body: Literal[], kind: …= "holds", conclusion?: string): void`, `fromRow(ctx: Ctx, row: number, how: RuleFill & { when?: string | undefined } = {}): void`.
- `zurx` after its items is someone else (`unnamedMember`, `steps.ts`), and what `ven` chooses is one pick (`solePick`, `steps.ts`).
- What the pages say, for C3: `restrictors.md#always-hual` (*It can be true together with "Azozon is not walking"*, of `hual zazozon vowurol thomam.`); `sentence-linkers.md#sentence-linkers` (*After a statement, it blocks what the statement says*, of `xugohul`; a sentence on `xun` denies its own clause as `vul` does); `hooks.md#except-ul` (whether it holds for B is left open); `same-role-words.md#same-role-words` (when the sentence denies the part, neither of the two does it).
- `prose-claims.md` is gone (its epic landed), so *update the topic row of `prose-claims.md#found`* has nothing to update.
- A test of one conversation's question uses `readText(asked, tables)[0]!` with `follows`; a question that enters a scene (`theyum`), has *we* or resumes a word needs `readQuestion(log, asked, tables, { speaker: "a" })[0]!`.
- A cluster's checks, in this order: `npm run -s typecheck`; `npm test -- src/interpret/ src/truth-check/ src/agent/permissions/ src/plan/` (a folder runs all its tests; a glob is refused); `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts src/grammar/expand-rows.test.ts`, the diff read; `npm run claims` and `npm run claims -- --solver` (2 min); `npm run word-test -- --jobs 4`; `npm run truth-check` (90 s); the readers' round below; `npm run grammar-rows -- --render --write` and `npm run page-readers -- --write`, committed alone; then `verify -- --changed`.
- A changed claim is compared by a reader that did not write it before `grammar-rows -- --check` passes: `npm run -s grammar-rows -- --claims PAGE#ID … --brief tmp/scratch/brief`, an `Explore` agent (`model: sonnet`, `effort: low`) given `key.md` and `sentences.md` alone, then `npm run -s grammar-rows -- --confirm-claims --brief tmp/scratch/brief`, which takes no names. A claim changed after the read needs another. Collect a phase's changed claims and have them read once.
- `yesFrom` of a `notFollows` claim is the sentence from which the question must be *yes*. A claim's role names are `subject`, `object`, `extraNoun`, `verb` and the like, and a sentence that the solver reports as left out fails its claim, so such a case has a test alone.
- The same fault as 1.8 beside PLAN, WANT, *not yet* and a prescription is a follow-up in `docs/backlog/follow-ups.md`, no part of this story.

## Decisions settled

- *Possibly* (`hogugem`) is a view with a mark, as a snapshot nobody claims is, and not MAY's choice (autonomous): under MAY a question with the word was no longer *yes* after its own sentence, and 16 claims failed.
- A count of zero is read as *no K* only for a log and its questions, not for equal (stated by an owner, `special-values.md#zero-exponent`): the page sets *absolutely no* apart from *zero*.
- A word on `-r` that resumes nothing answers neither sense (autonomous): it means one of the two, and nothing says which.
- The *yes* to `gragel oel grazal` after `gragel al grazal` is right, so it is under the story's `## Dropped` (stated by an owner, `in-clause-hooks.md`): 3 lies in the range 3 to 5.
- An *always* with a bound makes no standing order and is beyond (autonomous): no trigger ends an order at its bound, and one that stood for good would do what nobody asked.
- A *yes* or *no* after a bare `yel.` answers what was said before it (stated by an owner, `questions.md#question`): *the question is about what was just said*. So 1.11g is *both*, a clash, as `yuol.` right after the claim is.
- Of a new noun and *always* or a say word, the tighter order answers the looser and not the other way round; *never* and a ban turn it (stated by an owner, `word-reach.md#earlier-covers-later`).
- The item's example with `aen` answers *yes* in both orders, and rightly (stated by an owner, `proper-names.md#titled-phrases`): on `-n` the hook makes the walk and its lake the title of an act, so no lake is brought in. The fix and its tests use `ael`.
- A question asks for its channel too (review later, medium, `solver-wrong-answers-follow-ups-2026-12-28-1` in the agent decisions ledger): `evidentiality.md#forecast` says that the channel asks what the answer rests on.
- A holder's seam word writes no mark (autonomous, following the design): how you know a holder's view is data (row 57, `via`), and the items speak of your own channel.
- PLAN's `-m` is a level of its own, and the other scales keep their middle with no mark (autonomous, stated by an owner): `intention.md#endings-how-much-of-the-plan-is-worked-out` against `knowing.md#when-unsure`.
- A question with a motive asks only about the act (stated by an owner, `for-a-sake.md#whose-stake`): the solver's *yes* of 1.11h is right, so only the claim changed, to `untestable`.

## Decisions for the user

None.
