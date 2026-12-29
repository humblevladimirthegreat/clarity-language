# Handoff: solver-wrong-answers-follow-ups-2026-12-28

**Status:** IN PROGRESS, 2026-12-29, phase 3 done

**Landable cut:** C3: D1 and D2 hold through it, and the replies half of D3 and D4 (C6)

## Work map

`tmp/scratch/items.txt` in this worktree holds every item as one file for `node scripts/reading.mjs probe`, a case per wrong answer, labelled `1.3` for the third item of Part 1, `1.10b` for the second wrong answer of the tenth, and so on. Rerun it first: it takes 6 s, and shows what is still wrong. Last run at the end of phase 3: all of Part 1 and C6 are right; C7's cases (2.3, 2.4, 2.6, 2.6b, 2.7, 2.7b, 2.8) are still wrong.

- D1 (Part 1, every item fixed or dropped): holds (C1 to C5)
- D2 (Part 1, tests and claims): holds (C1 to C5)
- D3 (Part 2, every item fixed or dropped): C6 done; C7 open
- D4 (Part 2, tests and claims): C6 done; C7 open
- D5 (Part 3, every item): C8; open
- D6 (Part 3, an adjective on a topic word parses, `topic.md` says so): C8; open
- D7 (Part 3, the claims with no `pending`): C8; open
- D8 (`sweep -- --diff`): the last cluster; run after C3, it shows what it showed after C5 (left and unused `lexReading:number` 2 fewer each, `denied:left joinSeries:not:kind` 3 to 6, `denied:unknown slot:newMember` 71 to 68), and no right answer is lost
- D9 (`engine-diff -- --diff`): the last cluster; run after C3, one difference: `zalelx gramowal vuzuvem.` in the solver, the count of zero of the item `claims-advanced` (its start record is saved)
- D10 (`claims`, `claims -- --solver`, `truth-check`): each cluster; all pass after C3
- D11 (`build`, `npm test`): the full `verify`
- D12 (`verify -- --changed`): each cluster, and the full `verify`

The clusters:

- C1 (D1, D2): landable. Done: marks and what a channel says (cases 1.1, 1.10c, 1.11b, 1.11c, 1.11h, 1.12b, 1.12c, 1.13e).
- C2 (D1, D2): landable. Done: words and senses (1.6, 1.6b, 1.12a, 1.13's `zexam` and `vezuyolul`, 1.13c, 1.13d); 1.12's `gragel oel grazal` is under the story's `## Dropped`.
- C4 (D1, D2): landable. Done: the log (1.7, 1.2, 1.11g).
- C5 (D1, D2): landable. Done: lists and cover (1.8 to 1.8d, 1.10d, 1.11d).
- C3 (D1, D2): landable. Done: the links (1.3, 1.3b, 1.4, 1.11f) and the conditions with *always* (1.5, 1.9, 1.10a, 1.10b, 1.11a, 1.11e).
- C6 (D3, D4): landable. Done: replies and clause lists (2.1, 2.2, 2.2b, 2.5, 2.5b, 2.5c).
- C7 (D3, D4): landable. Questions: 2.3, 2.4, 2.6, 2.6b, 2.7, 2.7b, 2.8, and the 26 claims with several sentences in `follows`. About 57k by slices; 2.8 with its claims is a seam of its own (it shares only `solve-questions.ts` or the callers with the rest).
- C8 (D5, D6, D7, D8, D9, D10, D11, D12): landable. The topic word: the parser takes an adjective, `topic.md` says what the hook takes, the claims. About 40k by slices.

Forecast: 2 more phases (C7; C8 with the close), so the story's size of 5 stays.

## Done items that hold

- D1: every case of Part 1 in `tmp/scratch/items.txt` answers right, and the one answer that was right before is under the story's `## Dropped`
- D2: `src/interpret/translate-sequence.test.ts`, `src/interpret/translate-speech-acts.test.ts`, `src/interpret/translate-marks.test.ts`, `src/interpret/sense.test.ts`, `src/interpret/solver-form.test.ts`, `src/interpret/translate-hooked-join.test.ts`, `src/interpret/solve-question-ids.test.ts`, `src/interpret/standing-orders.test.ts`, `src/interpret/translate-unnamed.test.ts`, `src/interpret/translate-closed.test.ts`, `src/interpret/translate-universals.test.ts`, `src/interpret/translate-members.test.ts`, `src/interpret/translate-clauses.test.ts`, `src/interpret/translate-time-bound.test.ts` and `src/interpret/solve-existence.test.ts`, and the claims beside them; no `pending` claim names an item of Part 1

C6's share of D3 and D4 holds by `src/interpret/translate-answers.test.ts` and `src/interpret/translate-speech-acts.test.ts`.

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
- `src/interpret/translate-links.ts`
- `src/interpret/translate-sequence.ts`
- `src/interpret/translate-sequence.test.ts`
- `src/interpret/translate-answers.ts`
- `src/interpret/translate-answers.test.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-speech-acts.test.ts`
- `src/grammar/dependents/linkers.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/discourse.ts`
- `src/grammar/questions/polar.ts`
- `src/grammar/sakes/core.ts`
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
- `src/interpret/match.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-rows.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-members.ts`
- `src/interpret/translate-members.test.ts`
- `src/interpret/translate-clauses.test.ts`
- `src/interpret/translate-time-bound.test.ts`
- `src/interpret/translate-universals.test.ts`
- `src/grammar/causation/because.ts`
- `src/grammar/causation/core.ts`
- `src/grammar/knowing/moods.ts`
- `src/grammar/relations/same-role.ts`
- `src/grammar/restrictors/core.ts`

## Clusters left

1. C7 (D3, D4): `src/interpret/solve-questions.ts` (`claimHits` 463, `ofOwnNoun` 826, `unprompted` 833, `follows` 901, `couldBe` 949), `src/plan/sayings.ts` (the marked workaround, 169), `scripts/lib/claims-solver.ts` (105, where a claim's question is its first sentence alone), the claims with several sentences in `follows` (`src/grammar/joins/lists.ts` 16 to 73, `src/grammar/joins/clauses.ts` 625 to 658, `src/grammar/joins/universals.ts` 500, 519 and 520, `src/grammar/pronouns/pointers.ts` 580 and 581), the `untestable` claim on `topic.md#topic-return` in `src/grammar/topic.ts` (367).
2. C8 (D5, D6, D7, D8, D9, D10, D11, D12): `src/grammar/topic.ts` (the `pending` claim, 236), the slot of the topic word in `src/parse/`, `docs/grammar/intermediate/topic.md`, their tests; then the story's checks and its landing.

## Open files

- `src/interpret/solve-questions.ts`: the conditions' edits are in; C7's are left, all in the functions named above.
- `src/interpret/solve-existence.test.ts`: C7 adds the cases of 2.3, 2.4 and 2.7.
- `docs/meta/solver.md` and `docs/meta/solver-jobs.md` say what C1 to C6 changed. C7 changes *Nouns and their kinds* (*A question's new noun is there*; a named one of a kind) on the first page, and what a question of several sentences is on the second.
- `src/interpret/translate-helpers.ts`: `RESERVED` took the names of C1 to C5; a later cluster adds the names it writes.
- `src/interpret/word-test-lists.ts`: a later fix may leave more entries that cover nothing; the word test names them.
- `src/grammar/joins/clauses.ts`: the claims on *something else* or *someone else*, and *It just tells you both things.*, are done; C7 may split claims with several sentences here.

## Facts

- **The truth check stays apart from the solver.** `src/truth-check/truth-check.test.ts` fails when what the checker is built from reaches a `translate*` or `solve*` file. It reaches `equal.ts` and `normalize.ts`, so neither may import one. A rewrite for the solver alone is passed in: `normalize(readings: readonly Reading[], then?: (reading: Reading) => void): Reading[]`, with `solverForm(reading: Reading): void` from `solver-form.ts`. Only the full `verify` had run that test: add `src/truth-check/` to a cluster's tests after a change to an import in `src/interpret/`.
- What a word says beside its claim is a mark, one line in `marksOf` (`translate-marks.ts`), and needs no rule and no matcher change. A claim that is not said of now, or not claimed, needs a view: `unclaimedNow(tr: Translator, claim: Claim, ctx: Ctx): { holder: string; says: string } | undefined`, `Wrap` `{ kind: "view"; holder: string; … }` in `translate-types.ts`. No rule takes a term in a view, and a plain denial does not clash with it.
- A mark that makes a statement less than the question is compared, not asked for: `isCompared(mark)` and `fallsShort(mark, asked)` (`translate-marks.ts`). `orders` there writes `tighter(R, W)` and `looser(R, W)` for a new noun beside *always*, *never* and a say word.
- `hostedFact(tr: Translator, frame: Frame, source: (t: Term) => string): { fact: { when: "source"; S: string } | { when: "at"; When: string }; offset?: Detail } | "noRow" | undefined` (`translate-marks.ts`) is what a frame's `bl-` word says.
- A claim is kept from clashing with a denial that does not reach it by a line in `tr.bounded` (`readonly bounded = new Set<string>()`), `apart(Q, B).`, as `beforeThat` and `boundedAlways` write.
- The time of a step is a detail on its claim: `beforeThat(reading: Reading): Link | undefined`, `timeOf(word: LexWord, anchor: string): Detail` and `deniedStepTime(tr: Translator, reading: Reading): Detail | undefined` (`translate-sequence.ts`), which `resumedDetails(tr: Translator, claim: Claim, reading: Reading): Detail[]` (`translate-links.ts`) writes. In a log, `xan` or `xun` at a sentence's front is normalized to the linker *next*, whose link has `values.gloss` `next` and no `series`.
- Whoever a universal leaves out is `leftOutOf(tr: Translator, prior: ReadingId, list: Term | ListTerm, leftovers?: readonly string[]): string[]` (`translate-links.ts`); a condition that spells out *everyone* takes it, as `translate-hinge-members.ts` does.
- What a *yes* or *no* answers is `askedOf(to: Reading): Reading`, and what a statement claims without its remarks is `claimedOf(said: Reading): Reading` (`translate-answers.ts`).
- `pool(tr: Translator, reading: Reading, text: string, claim: Claim, sign: number): void` (`translate-conditions.ts`); on `Translator`, `claim(claim: Claim, ctx: Ctx): string`, `term(term: Term, place: string, ctx: Ctx): string`, `rule(ctx: Ctx, head: string, body: Literal[], kind: …= "holds", conclusion?: string): void`, `fromRow(ctx: Ctx, row: number, how: RuleFill & { when?: string | undefined } = {}): void`.
- `zurx` after its items is someone else (`unnamedMember`, `steps.ts`), and what `ven` chooses is one pick (`solePick`, `steps.ts`).
- What the pages say: `restrictors.md#always-hual` (*It can be true together with "Azozon is not walking"*, of `hual zazozon vowurol thomam.`); `same-role-words.md#same-role-words` (when the sentence denies the part, neither of the two does it).
- `prose-claims.md` is gone (its epic landed), so *update the topic row of `prose-claims.md#found`* has nothing to update.
- A test of one conversation's question uses `readText(asked, tables)[0]!` with `follows`; a question that enters a scene (`theyum`), has *we* or resumes a word needs `readQuestion(log, asked, tables, { speaker: "a" })[0]!`.
- A cluster's checks, in this order: `npm run -s typecheck`; `npm test -- src/interpret/ src/truth-check/ src/agent/permissions/ src/plan/` (a folder runs all its tests; a glob is refused); `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts src/grammar/expand-rows.test.ts`, the diff read; `npm run claims` and `npm run claims -- --solver` (2 min); `npm run word-test -- --jobs 4`; `npm run truth-check` (90 s); the readers' round below; `npm run grammar-rows -- --render --write` and `npm run page-readers -- --write`, committed alone; then `verify -- --changed`.
- A changed claim is compared by a reader that did not write it before `grammar-rows -- --check` passes: `npm run -s grammar-rows -- --claims PAGE#ID … --brief tmp/scratch/brief`, an `Explore` agent (`model: sonnet`, `effort: low`) given `key.md` and `sentences.md` alone, then `npm run -s grammar-rows -- --confirm-claims --brief tmp/scratch/brief`, which takes no names. A claim changed after the read needs another. Collect a phase's changed claims and have them read once.
- `yesFrom` of a `notFollows` claim is the sentence from which the question must be *yes*. A claim's role names are `subject`, `object`, `extraNoun`, `verb` and the like, and a sentence that the solver reports as left out fails its claim, so such a case has a test alone.
- A `truth` with a pattern of two sentences is also built with *everyone* or a list in its gap, and then counts the claim of each person. `{A} {P}. xugohul {A} {Q}.` therefore has no `truth`: a blocked *everyone walks* says nothing of each one. Its claim and tests stand in.
- The same fault as 1.8 beside PLAN, WANT, *not yet* and a prescription is a follow-up in `docs/backlog/follow-ups.md`, no part of this story.
- The question side of the solver, as C7 meets it: `hits(model: Model, p: Ready, could = false): GoalHits` asks each part of the goal (`GoalHits` `{ held: boolean; yes: string[]; by: string[]; no: string[]; switches; parts: readonly Hits[] }`), one atom by `atomHits`, which finds the claim an atom stands for in `p.translation.asked` or `p.translation.terms` and asks it with `claimHits(model, p, asked: TermSource, asWrap): Hits`. A part's `yes` holds the held atoms' texts, so *one dog does both* is visible there: each part of 2.7 is held by an atom with another `nm("t:0.0",z)`.
- `unprompted(h: GoalHits, p: Ready, mode: "cautious" | "brave"): Promise<GoalHits | { why: string }>` takes away an existence question's *yes* that only its own witness brings; a kind that a named one has (`isa(alazu,ebayo)`, 2.3) is in the program without the witness too, so it takes nothing from a *yes* that rests on that one.
- A question's lines that stay on are its witness (`Prepared.program`); with a denied claim (2.4) there is none, since `translation.witnesses` has the noun's `isa` only where the claim is not denied.
- `follows` and `couldBe` take one `Reading` or `Claim`. `wholeQuestion` (used by `src/interpret/probe.ts` and `cli.ts`) picks the reading of a text; the claims take `readQuestion(…)[0]!`.
- MAY in a question without `yel` is dropped, not asked (`framesBesideAsk`), so `zazozon vowurol thomam.` asks the plain claim: known, and an `untestable` claim on `restrictors.md#always-hual` says so.
- `src/grammar/word-groups.ts`: a phrase after *each*, *every*, *no* or the like that names no group of words, in a sentence that a new claim quotes, goes in `NO_GROUP` (`grammar-tables.md#claims`); `npm run claims` names it.
- Root-cause idea `marker-holds-by-its-row.md`: `narrowed` in `solve-questions.ts` lists the wrappers a marker may have, and this phase's `may` was the third addition.
- Approach check: `marker-holds-by-its-row.md`: kept, since no case of C7 or C8 adds a wrapper to that list.
- `tmp/scratch/dbg.ts SAID ASKED` (run with `npx --no-install tsx`) prints a question's goal and each part's hits.

## Decisions settled

- `zugalal vuzuvem vul.` says no more than that some cloud is not there, so after *rain if and only if cloud* rain stays open (autonomous); `zul gugalal vuzuvem.` (*there is no cloud*) makes it *no*.
- *Neither of the two* as the outcome of a hinge over a set, under a say word, or of *only if* and *iff* beside MAY has no row (autonomous): its backward rules would need each one's own claim per member, and a wrong answer is worse than none.
- *Only because* on an open *every* has no row (autonomous), as a hinge on one has none; a plain *because* there leaves the outcome open and claims the reason.
- A clock time or a date beside a bare *always* or *never* is a stretch (autonomous, row 38), so *always* answers *always at 23:00* and *never at 23:00* denies *always*.
- After *only at night* an *always* said of the night itself or of a clock time is open, and one with any other `/h/` word after it stays *no* (autonomous): with no restrictor after them such words are manner adverbs (`restrictors.md#only-when-never-hal`), so the sentence still says *always*.
- *Whoever knows whether Alazun walks knows who walks* does not follow, and neither does the other way round (stated by an owner, `fill-ask-roles.md#blank-in-dependent`): the blank under `derl` is the inner question's.
- *On the contrary* after a statement answers it with *no* (stated by an owner, `sentence-linkers.md#sentence-linkers`): it *blocks* what the statement says, the page's word for what it does after a denial too. A claim about several or about everyone is only taken back (autonomous), since blocking the whole says nothing of each.
- No *we* follows from *everyone* once anyone is left out (autonomous, `pronouns.md#special-pronouns`): a *we* may take that one in. A soft *we* asks each person by itself, so it still follows.
- A denied step gets a time only where another step of the sequence claims its act (autonomous): any other denial keeps its plain *no*.
- The asker's remarks are no part of what *yes* or *no* answers (stated by an owner, `word-reach.md#boxes`), and the stake of a *should* stays the asker's (stated by an owner, `ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake`).
- A *no* to MAY or a channel denies the claim and a *no* to a *should* denies the *should*; a *no* to any other stance word stays left out (autonomous).
- The doubled denial of 1.3b (`xun … vul`) stays left, with no row (autonomous); the plain `xun` is right, and nothing clashes in either.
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
