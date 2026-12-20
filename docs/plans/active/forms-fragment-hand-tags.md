**Status:** IN PROGRESS, 2026-12-20, phase 1 ended.
**Landable cut:** C4: D1, D2, D3 and D4 hold through it, and D5 on every page but the cheat sheets, the level reviews and two spans of `terminology.md`.

Story `forms-fragment-hand-tags.md`: the sequence tag of decision 6, `--apply FILE` for hand tags, and a hand tag on every fragment the tagger leaves (`forms-from-rows.md#fragments`).

## Work map

- D1 (decision 6 in the retie and the site, a test each): C1, holds.
- D2 (the log names candidates on every page): C2, holds; C5a lists the hidden same-form members too.
- D3 (`--apply FILE` and its four refusals, a test each): C2, holds; C5a takes a span with an inner hyphen.
- D4 (`--tag-fragments --write` as a commit of its own): C3, holds.
- D5 (each fragment left tagged by hand with `--apply`, per-page counts here): C4 done; C5 open.
- D6 (`npm run forms -- --tag-fragments` leaves none): C6, open (792 left: C5's 790 and `terminology.md:381` `-e-` twice).
- D7 (no page's rendered text changes): C6, open (C4's pages differ from their parents only in tags, checked by stripping them).
- D8 (`npm run build` clean): C6, open (phase 1's full verify passed).
- D9 (`npm run verify -- --changed` passes): C6, open.

- C1 (D1): landable.
- C2 (D2, D3): landable.
- C3 (D4): landable.
- C4 (D5, leaves H1 to H7): landable.
- C5a (D2, D3, the tool's two gaps): landable.
- C5 (D5, cheat sheets and level reviews, by the owner): landable.
- C6 (D6, D7, D8, D9 checked, the close): landable.

## Done items that hold

- D1: C1, `src/forms/form-tag.test.ts`, `src/forms/fragments.test.ts`, `src/forms/retie.test.ts`, `docs/grammar/.vitepress/lib/form-tag-md.test.ts`.
- D2, D3: C2, `src/forms/tag-fragments.test.ts`.
- D4: C3's commit, 28 tags.

## Closed files

- `src/forms/form-tag.ts`
- `src/forms/retie.ts`
- `src/forms/form-tag.test.ts`
- `src/forms/retie.test.ts`
- `docs/grammar/.vitepress/lib/form-tag-md.test.ts`
- `docs/meta/procedures/retie.md`
- every page C4 tagged (listed with its count under **Facts**), but the terminology page (under **Open files**)

## Clusters left

1. **C5a, the tool's two gaps (D2, D3).** `src/forms/fragments.ts`, `src/forms/tag-fragments.ts`, `src/forms/tag-fragments.test.ts`, `src/forms/fragments.test.ts`. (1) `membersSpelled` keeps one member per form, so the log hides each member `same` as the one it shows: `form.wordMark.*`, `form.pluralMark.plural` and the one-letter `form.vowelSeries.*` behind `form.letter.*`, `parser.JOIN_SERIES` and `parser.RANK_SERIES` aliases. `leftCandidates` should name them, by form. (2) A span with a hyphen inside, `-e-` at `docs/grammar/terminology.md:381` (twice), is the written minus and the exponent-down mark (`form.writtenMarker.minus+form.writtenExponent.exponentDown`); `fragmentLetters` strips both hyphens, so `tagProblem` compares `-e` with `e` and refuses. Decide whether a sequence tag may spell a hyphen part, then tag the two spans.
2. **C5, hand tags on registry pages (D5), by the owner.** No leaf takes a cheat sheet or a level review (`conducting.md#running-with-subagents`). Fragments left: `docs/grammar/advanced/review-advanced.md` 1, `docs/grammar/beginner/review.md` 7, `docs/grammar/cheat-sheets/comparing.md` 17, `docs/grammar/cheat-sheets/consonants.md` 69, `docs/grammar/cheat-sheets/joins-hooks.md` 52, `docs/grammar/cheat-sheets/knowing-intending.md` 25, `docs/grammar/cheat-sheets/linking-clauses.md` 18, `docs/grammar/cheat-sheets/numbers.md` 88, `docs/grammar/cheat-sheets/people-pointing.md` 42, `docs/grammar/cheat-sheets/restrictors-spans.md` 6, `docs/grammar/cheat-sheets/roles.md` 35, `docs/grammar/cheat-sheets/sounds-spelling.md` 131, `docs/grammar/cheat-sheets/talking.md` 26, `docs/grammar/cheat-sheets/to-english.md` 9, `docs/grammar/cheat-sheets/vowels.md` 128, `docs/grammar/cheat-sheets/why-allowed.md` 75, `docs/grammar/cheat-sheets/word-shape-clause.md` 59, `docs/grammar/intermediate/review-intermediate.md` 2. About 14k tokens of fragment lines. Tag by the rules under **Facts**, written to a file and placed with `--apply`.
3. **C6, the close (D6, D7, D8, D9).** The dry run leaves none; check that each page the story changed differs from `main` only in tags (strip `\{data-form=[^ {}]+\}` from both and compare); `npm run build`; the full `verify`; the counts of C5 added to **Facts**.

## Open files

- `docs/grammar/terminology.md`: the two `-e-` at line 381 (C5a).
- `src/forms/fragments.ts`, `src/forms/tag-fragments.ts` and their tests: C5a's two edits.

## Facts

- The tag rules C4 settled, which C5 follows: tag the member the word grammar names for the part, by the shape rows (`src/grammar/shape-rows.ts`, each part's `set` and `jobs`) and the form tables (`src/grammar/forms/*.ts`), a member `same` as another included. `bl-` = `form.roleLetter.extraNoun+form.wordMark.hosted`, `gl-` = `form.roleLetter.adjective+form.wordMark.hosted` (the `l` is `form.wordMark.hosted`, `same` as `form.letter.lateral`); a `th` inside a word (reach, sake, label seam) = `form.wordMark.reachSeam` with its vowel from `form.vowelSeries.*`, a word's first `th` = `form.roleLetter.stance`; a compound or ability `x` = `form.wordMark.compoundSeam` (the ability vowel as `form.letter.*`, as `AbilityCompound.1` names it), the plural `-x` after an ending = `form.pluralMark.plural`, a word's first `x` = `form.roleLetter.joiner`; a role compound's `w` = `form.wordMark.roleMarker`; a two-vowel join word's vowels (polar words, list verbs) = `parser.JOIN_SERIES.*`, a seam, hook or urge vowel = `form.vowelSeries.*`; a letter or cluster taught as a sound = `none`; a letter's name = `form.letterName.*`; a letter no member owns = a quoted literal (`'r'`).
- The leaves' notes and correction pass: `tmp/scratch/hand-tag-brief.md` and `tmp/scratch/hand-tag-correction.md` in the run worktree (not tracked).
- Three spots C4 tagged as the page reads, though the page looks wrong: `english.md:195`, `:207` `ue` "reverse rank" (`none`; rank less is `uo`), `english.md:292`, `:306` direction `o` (facing teaches `th` + `e`), `say-people-places.md:430` `o` for the `/b/` party (`none`). A follow-up or a later story fixes the text and its tag.
- The tags `forms-fragment-tags` wrote by its rules name a same-spelled form in a few hundred places (joiner for plural or seam `x`, stance for seam `th`, `form.numberWord.groupSeparator` for sake `the`); logged in `docs/backlog/follow-ups.md`, not this story's work.
- Hand tags per page, C4 (`H1` … `H7`): `advanced/singability.md` 78, `beginner/phonology.md` 163, `intermediate/phonotactics.md` 241, `pitch-practice.md` 5, `finger-code.md` 162, `intermediate/letter-names.md` 190, `introduction.md` 2, `lexicon.md` 2, `pegs.md` 52, `say-questions.md` 74, `say-tense.md` 36, `terminology.md` 216, `english.md` 118, `say-amounts.md` 87, `say-people-places.md` 155, `say-reasons.md` 87, `claritish/allowed-required-agreed.md` 18, `claritish/can-and-cant.md` 28, `claritish/cheat-sheet.md` 58, `claritish/could-be.md` 19, `claritish/decisions-and-tries.md` 9, `claritish/feelings.md` 111, `claritish/how-you-know.md` 15, `claritish/labels.md` 35, `claritish/oughts-and-motives.md` 39, `claritish/thanks-and-sorry.md` 38, `claritish/wants-and-plans.md` 9, `claritish/what-a-feeling-wants.md` 41, `advanced/as-of.md` 1, `advanced/generations.md` 14, `advanced/hooked-joins.md` 19, `advanced/initials.md` 4, `advanced/join-limits.md` 4, `advanced/numeric-derivation.md` 55, `advanced/special-values.md` 47, `advanced/stacked-markers.md` 17, `advanced/stance-bars.md` 2, `advanced/tail-suffixes.md` 2, `advanced/usually-vs-must.md` 2, `beginner/can-and-cant.md` 25, `beginner/causation.md` 7, `beginner/clause.md` 19, `beginner/dependents.md` 11, `beginner/digit-strings.md` 31, `beginner/extra-noun-hooks.md` 7, `beginner/fault.md` 5, `beginner/fill-ask-jobs.md` 19, `beginner/hooks.md` 23, `beginner/how-you-feel.md` 19, `beginner/intention.md` 4, `beginner/joins.md` 6, `beginner/knowing.md` 2, `beginner/label-seams.md` 64, `beginner/left-bound-adjectives.md` 20, `beginner/numbers.md` 8, `beginner/ought-for-a-sake.md` 2, `beginner/plurality.md` 15, `beginner/predication.md` 10, `beginner/relations.md` 40, `beginner/roles.md` 7, `beginner/root-tails.md` 6, `beginner/sakes.md` 22, `beginner/social-ties.md` 23, `beginner/spans.md` 6, `beginner/thanks-and-sorry.md` 12, `beginner/word-endings.md` 1, `intermediate/bars.md` 6, `intermediate/because-and-iff.md` 2, `intermediate/cause.md` 10, `intermediate/collectives.md` 16, `intermediate/comparative-arity.md` 6, `intermediate/compound-families.md` 2, `intermediate/contrary-to.md` 1, `intermediate/conversation-length.md` 1, `intermediate/dated-channel.md` 1, `intermediate/digitless-exponents.md` 6, `intermediate/discourse-hooks.md` 6, `intermediate/evidentiality.md` 9, `intermediate/feelings.md` 76, `intermediate/for-a-sake.md` 28, `intermediate/holder.md` 4, `intermediate/in-clause-hooks.md` 15, `intermediate/join-relations.md` 6, `intermediate/label-reach.md` 3, `intermediate/list-structure.md` 5, `intermediate/list-verbs.md` 12, `intermediate/locative-relations.md` 26, `intermediate/longer-chains.md` 17, `intermediate/measures-and-percent.md` 19, `intermediate/more-hinges.md` 9, `intermediate/more-turn-words.md` 4, `intermediate/number-markers.md` 22, `intermediate/number-roles.md` 21, `intermediate/of-relations.md` 16, `intermediate/permission-consent.md` 15, `intermediate/place-name-roots.md` 4, `intermediate/polar-inventory.md` 36, `intermediate/proper-names.md` 6, `intermediate/ranges.md` 9, `intermediate/role-parts.md` 6, `intermediate/same-role-words.md` 3, `intermediate/scope-islands.md` 2, `intermediate/spans-as-words.md` 17, `intermediate/stand-in-vowels.md` 2, `intermediate/tag-pronouns.md` 2, `intermediate/try.md` 4, `intermediate/universals-domains.md` 7, `intermediate/verb-and-stance-joins.md` 4, `intermediate/viewpoint.md` 2.
- Approach check: hand tags in page groups: kept, the story writes them per fragment by design (decisions 3, 4 and 6), and the one general change, a rule that decides more of them, is decision 4, which the user settled.

## Decisions settled

1. **The literal part's syntax.** Review later, medium (ledger `forms-fragment-hand-tags-1`). A literal part is its letters in single quotes (`'r'`). Its example in the ledger, the `l` of `bl-`, was wrong: that `l` is `form.wordMark.hosted`.
2. **The apply file.** Autonomous, code shape. One tab-separated line per tag: `page:line` as the log writes it, the span as written, the tag. The lines for one span on one line tag that line's untagged fragments in order; blank lines and `#` lines are skipped.
3. **The fragment check reads a sequence tag.** Autonomous, following decision 6: `tagProblem` (`src/forms/fragments.ts`, exported) checks each part and compares the parts' joined spelling with the letters, for `--apply` and for the build check of story `forms-fragment-check`.
4. **A part takes the member the word grammar names.** Autonomous, following the grammar: where two members share a spelling as one form (`same`), the tag names the one the shape row names for the part, so a later split of the two forms respells it right.
