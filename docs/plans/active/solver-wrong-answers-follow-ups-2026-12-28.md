# Handoff: solver-wrong-answers-follow-ups-2026-12-28

**Status:** IN PROGRESS, 2026-12-28, phase 1 done

**Landable cut:** C1: no whole Done item holds through it, since D1 and D2 also need C2 to C5; its parts of Part 1 are built, tested and claimed

## Work map

Every item was probed on 2026-12-28 with its own sentences, and each still held then. `tmp/scratch/items.txt` in this worktree holds all of them as one file for `node scripts/reading.mjs probe`, a case per wrong answer, labelled `1.3` for the third item of Part 1, `1.10b` for the second wrong answer of the tenth, and so on. Rerun it first: it takes 6 s, and shows what is still wrong.

- D1 (Part 1, every item fixed or dropped): C1 done; C2, C3, C4, C5 open
- D2 (Part 1, tests and claims): C1 done; C2, C3, C4, C5 open
- D3 (Part 2, every item fixed or dropped): C6, C7; open
- D4 (Part 2, tests and claims): C6, C7; open
- D5 (Part 3, every item): C8; open
- D6 (Part 3, an adjective on a topic word parses, `topic.md` says so): C8; open
- D7 (Part 3, the claims with no `pending`): C8; open
- D8 (`sweep -- --diff`): the last cluster; *no change* after C1
- D9 (`engine-diff -- --diff`): the last cluster; not run yet, its start record is saved
- D10 (`claims`, `claims -- --solver`, `truth-check`): each cluster; all pass after C1
- D11 (`build`, `npm test`): the full `verify`
- D12 (`verify -- --changed`): each cluster, and the full `verify`

The clusters:

- C1 (D1, D2): landable. Done: marks and what a channel says (cases 1.1, 1.10c, 1.11b, 1.11c, 1.11h, 1.12b, 1.12c, 1.13e).
- C2 (D1, D2): landable. Words and senses: 1.6, 1.6b, 1.12a (*possibly*, moved here from C1), 1.12's `gragel oel grazal`, 1.13's `zexam` for `zexal` and `vezuyolul` for `vezuyomul`, 1.13c, 1.13d. About 50k.
- C3 (D1, D2): landable. Links and conditions: 1.3, 1.3b, 1.4, 1.5, 1.9, 1.10a, 1.10b, 1.11a, 1.11e, 1.11f. About 117k over whole files, so read by slices, or take it as two: the links (1.3, 1.3b, 1.4, 1.11f, in `translate-links.ts`) and the conditions with *always* (the rest).
- C4 (D1, D2): landable. The log: 1.7 (the ids of `Reading.people` in a question), 1.2 (`triggerOf`), 1.11g. About 26k.
- C5 (D1, D2): landable. Lists and cover: 1.8 to 1.8d, 1.10d, 1.11d. About 29k.
- C6 (D3, D4): landable. Replies and clause lists: 2.1, 2.2, 2.2b, 2.5, 2.5b, 2.5c. About 27k.
- C7 (D3, D4): landable. Questions: 2.3, 2.4, 2.6, 2.6b, 2.7, 2.7b, 2.8, and the claims with two sentences in `follows`. About 57k.
- C8 (D5, D6, D7, D8, D9, D10, D11, D12): landable. The topic word: the parser takes an adjective, `topic.md` says what the hook takes, the claims. About 40k by slices.

Forecast: 3 more phases (C2 with C4 and C5; C3 with C6; C7 with C8 and the close), so the story's size of 5 stays.

## Done items that hold

None whole yet. C1's share of D1 and D2 holds: `src/interpret/translate-marks.test.ts` has the sentences, and the two `pending` claims on the plan's endings hold without the mark.

## Closed files

- `src/interpret/translate-marks.ts`
- `src/interpret/translate-marks.test.ts`
- `src/interpret/solve-marks.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/word-test.test.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/sakes/stances.ts`
- `src/truth-check/facts.ts`

## Clusters left

1. C2 (D1, D2): `src/interpret/sense.ts`, `src/interpret/value.ts` (260-400), `src/interpret/match.ts` (140-310, 400-710, 840-990), `src/interpret/translate-numeric.ts`, `src/interpret/built-kind.ts`, tests beside them.
2. C4 (D1, D2): `src/interpret/log.ts` (`readQuestion`, about line 372), `src/interpret/standing-orders.ts` (`triggerOf`), their tests.
3. C5 (D1, D2): `src/interpret/translate-cover.ts` (`frontNouns`), `src/interpret/translate-closed.ts`, `src/interpret/translate-members.ts`, their tests. Before the say word, read what `docs/meta/agent-permissions.md` takes from *you may delete a file*.
4. C3 (D1, D2): `src/interpret/translate-links.ts` (`beforeThat`, `excepted`, `talkOf`), `src/interpret/translate-conditions.ts` (`because`, `hingeSlots`), `src/interpret/translate-body.ts` (`boundedAlways`, `leftOut`), their tests.
5. C6 (D3, D4): `src/interpret/translate-links.ts` (`clauseNode`, `talkOf`), `src/interpret/translate-answers.ts` (`openAnswer`), their tests.
6. C7 (D3, D4): `src/interpret/solve-questions.ts` (`claimHits` 444-494, `follows` 869-914, `couldBe` 916-949, `ofOwnNoun` 804-812), `src/plan/sayings.ts` (the marked workaround), the claims under `src/grammar/` with several sentences in `follows` or `notFollows`, the `untestable` claim on `topic.md#topic-return` in `src/grammar/topic.ts`.
7. C8 (D5, D6, D7, D8, D9, D10, D11, D12): `src/grammar/topic.ts`, the slot of the topic word in `src/parse/`, `docs/grammar/intermediate/topic.md`, their tests; then the story's checks and its landing.

## Open files

- `docs/meta/solver.md`: *Marks* and *Nouns and their kinds* are done for C1. Later clusters change *Words, times and people* (a word on `-r` that resumes nothing; `xan` and `xun` beside `xuon`), *Nouns and their kinds* (a named one of a kind, which covers which), and *Lists, joins and replies*.
- `src/interpret/translate-helpers.ts`: `RESERVED` took `by`, `source`, `at`, `steps`; a later cluster adds the names it writes.
- `src/interpret/word-test-lists.ts`: four harmless entries went, since the marks notice those words. A later fix may leave more that cover nothing; the word test names them.

## Facts

- `prose-claims.md` is gone (its epic landed), so *update the topic row of `prose-claims.md#found`* has nothing to update.
- What a word says beside its claim is a mark, one line in `marksOf` (`translate-marks.ts`), and needs no rule and no matcher change. A claim that is not said of now, or not claimed, needs a view: `Wrap` `{ kind: "view"; holder: string; … }` in `translate-types.ts`, as `unclaimedNow(tr: Translator, claim: Claim, ctx: Ctx): string | undefined` gives for `hunom`, `view(would(H), T)`. No rule takes a term in a view, and a plain denial does not clash with it.
- `hostedFact(tr: Translator, frame: Frame, source: (t: Term) => string): { fact: { when: "source"; S: string } | { when: "at"; When: string }; offset?: Detail } | "noRow" | undefined` (`translate-marks.ts`) is what a frame's `bl-` word says.
- A claim is kept from clashing with a denial that does not reach it by a line in `tr.bounded`, `apart(Q, B).`, as `beforeThat` and `boundedAlways` write.
- *Possibly* (1.12a): `hogugem` is the root `oguge` (*question-mark*, *possibility*) read as a plain detail, `unit:adverb`, with no job of its own, so the solver takes it for a manner of walking. It should read as MAY does, `may(T)`. A rule in `normalize.ts` would be too strong, since it would also make the two one sentence for `equal.ts` and the realizer. `hedgeOf` (`value.ts:314`) is where a word that takes something back is named, and `src/closed-roots.ts` is how code names a root (after an edit there: `npm run grammar-sets -- --write` and `npm test -- scripts/grammar-sets.test.ts`).
- What the pages say, for C3: `restrictors.md#always-hual` (*It can be true together with "Azozon is not walking"*, of `hual zazozon vowurol thomam.`); `sentence-linkers.md#sentence-linkers` (*After a statement, it blocks what the statement says*, of `xugohul`; a sentence on `xun` denies its own clause as `vul` does); `hooks.md#except-ul` (whether it holds for B is left open); `same-role-words.md#same-role-words` (when the sentence denies the part, neither of the two does it).
- A test of one conversation's question uses `readText(asked, tables)[0]!` with `follows`; a question that enters a scene (`theyum`) or has *we* needs `readQuestion(log, asked, tables, { speaker: "a" })[0]!`.
- A cluster's checks, in this order: `npm run -s typecheck`; the tests of `src/interpret/translate*`, `read*`, `solve*`, `word-test`, `accounting`, `view*` (globs unquoted); `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts`, its diff read; `npm run claims -- --solver` (3 min); `npm run word-test -- --jobs 4`; `npm run truth-check` (90 s, and the differences in `tmp/logs/truth-check.txt`); after a claim or a row changes, `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` and `npm run grammar-rows -- --render --write`; then `verify -- --changed`.
- A changed claim is compared by a reader that did not write it before `grammar-rows -- --check` passes: `npm run -s grammar-rows -- --claims --brief tmp/scratch/brief`, an `Explore` agent (`effort: low`) given `key.md`, `sentences.md` and `groups.md` alone, then `--confirm-claims PAGE#ID …`. Collect a phase's changed claims and have them read once.
- `yesFrom` of a `notFollows` claim is the sentence from which the question must be *yes*. With the channel asked for, `yesFrom` holds the channel too.

## Decisions settled

- A question asks for its channel too (review later, medium, `solver-wrong-answers-follow-ups-2026-12-28-1` in the agent decisions ledger): `evidentiality.md#forecast` says that the channel asks what the answer rests on. The truth rules of the channels in `src/grammar/knowing/channels.ts` asked for the act alone, and now ask for the grounds.
- A holder's seam word writes no mark (autonomous, following the design): how you know a holder's view is data (row 57, `via`), and the items speak of your own channel.
- PLAN's `-m` is a level of its own, and the other scales keep their middle with no mark (autonomous, stated by an owner): `intention.md#endings-how-much-of-the-plan-is-worked-out` says `-m` *for the steps*, while `knowing.md#when-unsure` makes `-m` the best guess elsewhere. So *a sketch* does not say *a plan with its steps*, and `thevul` still answers a question on `thevum`.
- A question with a motive asks only about the act (stated by an owner, `for-a-sake.md#whose-stake`): the solver's *yes* of 1.11h is right, so only the claim changed, to `untestable`.
- General fix or case by case (autonomous): the wrong answers where a word was noticed by neither the term nor a mark went to the marks in one table. The rest have a cause each.

## Decisions for the user

None.
