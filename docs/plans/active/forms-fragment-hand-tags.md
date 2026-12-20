**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

Story `forms-fragment-hand-tags.md`: the sequence tag of decision 6, `--apply FILE` for hand tags, and a hand tag on every fragment the tagger leaves (`forms-from-rows.md#fragments`).

## Work map

- D1 (decision 6 in the retie and the site, a test each): C1, open.
- D2 (the log names candidates on every page): C2, open.
- D3 (`--apply FILE` and its four refusals, a test each): C2, open.
- D4 (`--tag-fragments --write` as a commit of its own): C3, open.
- D5 (each fragment left tagged by hand with `--apply`, per-page counts here): C4 and C5, open.
- D6 (`npm run forms -- --tag-fragments` leaves none): C6, open.
- D7 (no page's rendered text changes): C6, open.
- D8 (`npm run build` clean): C6, open.
- D9 (`npm run verify -- --changed` passes): C6, open.

- C1 (D1): landable.
- C2 (D2, D3): landable.
- C3 (D4): landable.
- C4 (D5, leaves H1 to H7): landable (a hand tag changes no rendered text and no check reads tags yet).
- C5 (D5, cheat sheets and level reviews, by the owner): landable.
- C6 (D6, D7, D8, D9 checked, the close): landable.

Forecast: 2 phases (phase 1: C1 to C4; phase 2: C5 and C6). The story's `size` is 3, within the trigger, so no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the sequence tag (D1).** `src/forms/form-tag.ts` (the part syntax and `tagParts`), `src/forms/fragments.ts` (`tagProblem` exported and reading a sequence), `src/forms/retie.ts` (`respellFragment` respells each member part), `docs/grammar/.vitepress/lib/form-tag-md.ts` (header only), tests `src/forms/form-tag.test.ts`, `src/forms/fragments.test.ts`, `src/forms/retie.test.ts`, `docs/grammar/.vitepress/lib/form-tag-md.test.ts`; `docs/meta/procedures/retie.md` (one sentence at the fragments bullet, line 27). Size ~33k.
2. **C2, the tagger for hand work (D2, D3).** `src/forms/tag-fragments.ts` (`applyTags` and its refusals, the candidates and two-part splits of every fragment left), `scripts/forms.ts` (`--apply FILE`, the log's last column), `src/forms/tag-fragments.test.ts`. Size ~17k.
3. **C3, the rule's tags (D4).** `npm run forms -- --tag-fragments --write`: 28 tags, 21 on `docs/grammar/intermediate/digitless-exponents.md`, 7 on `docs/grammar/advanced/numeric-derivation.md`, a commit of its own.
4. **C4, hand tags by leaves (D5).** Seven `worker` leaves, one unit worktree each, forked after C3; each writes an apply file, runs `--apply`, and the owner commits each leaf's pages as a commit of its own. Fragments left per page, measured 2026-12-20:
   - H1: `docs/grammar/advanced/singability.md` 78, `docs/grammar/beginner/phonology.md` 163, `docs/grammar/intermediate/phonotactics.md` 241, `docs/grammar/pitch-practice.md` 5
   - H2: `docs/grammar/finger-code.md` 162, `docs/grammar/intermediate/letter-names.md` 190, `docs/grammar/introduction.md` 2, `docs/grammar/lexicon.md` 2, `docs/grammar/pegs.md` 52
   - H3: `docs/grammar/say-questions.md` 74, `docs/grammar/say-tense.md` 36, `docs/grammar/terminology.md` 218
   - H4: `docs/grammar/english.md` 118, `docs/grammar/say-amounts.md` 87, `docs/grammar/say-people-places.md` 155, `docs/grammar/say-reasons.md` 87
   - H5: `docs/grammar/claritish/allowed-required-agreed.md` 18, `docs/grammar/claritish/can-and-cant.md` 28, `docs/grammar/claritish/cheat-sheet.md` 58, `docs/grammar/claritish/could-be.md` 19, `docs/grammar/claritish/decisions-and-tries.md` 9, `docs/grammar/claritish/feelings.md` 111, `docs/grammar/claritish/how-you-know.md` 15, `docs/grammar/claritish/labels.md` 35, `docs/grammar/claritish/oughts-and-motives.md` 39, `docs/grammar/claritish/thanks-and-sorry.md` 38, `docs/grammar/claritish/wants-and-plans.md` 9, `docs/grammar/claritish/what-a-feeling-wants.md` 41
   - H6: `docs/grammar/advanced/as-of.md` 1, `docs/grammar/advanced/generations.md` 14, `docs/grammar/advanced/hooked-joins.md` 19, `docs/grammar/advanced/initials.md` 4, `docs/grammar/advanced/join-limits.md` 4, `docs/grammar/advanced/numeric-derivation.md` 55, `docs/grammar/advanced/special-values.md` 47, `docs/grammar/advanced/stacked-markers.md` 17, `docs/grammar/advanced/stance-bars.md` 2, `docs/grammar/advanced/tail-suffixes.md` 2, `docs/grammar/advanced/usually-vs-must.md` 2, `docs/grammar/beginner/can-and-cant.md` 25, `docs/grammar/beginner/causation.md` 7, `docs/grammar/beginner/clause.md` 19, `docs/grammar/beginner/dependents.md` 11, `docs/grammar/beginner/digit-strings.md` 31, `docs/grammar/beginner/extra-noun-hooks.md` 7, `docs/grammar/beginner/fault.md` 5, `docs/grammar/beginner/fill-ask-jobs.md` 19, `docs/grammar/beginner/hooks.md` 23, `docs/grammar/beginner/how-you-feel.md` 19, `docs/grammar/beginner/intention.md` 4, `docs/grammar/beginner/joins.md` 6, `docs/grammar/beginner/knowing.md` 2, `docs/grammar/beginner/label-seams.md` 64, `docs/grammar/beginner/left-bound-adjectives.md` 20, `docs/grammar/beginner/numbers.md` 8, `docs/grammar/beginner/ought-for-a-sake.md` 2, `docs/grammar/beginner/plurality.md` 15, `docs/grammar/beginner/predication.md` 10, `docs/grammar/beginner/relations.md` 40, `docs/grammar/beginner/roles.md` 7, `docs/grammar/beginner/root-tails.md` 6, `docs/grammar/beginner/sakes.md` 22, `docs/grammar/beginner/social-ties.md` 23, `docs/grammar/beginner/spans.md` 6, `docs/grammar/beginner/thanks-and-sorry.md` 12, `docs/grammar/beginner/word-endings.md` 1
   - H7: `docs/grammar/intermediate/bars.md` 6, `docs/grammar/intermediate/because-and-iff.md` 2, `docs/grammar/intermediate/cause.md` 10, `docs/grammar/intermediate/collectives.md` 16, `docs/grammar/intermediate/comparative-arity.md` 6, `docs/grammar/intermediate/compound-families.md` 2, `docs/grammar/intermediate/contrary-to.md` 1, `docs/grammar/intermediate/conversation-length.md` 1, `docs/grammar/intermediate/dated-channel.md` 1, `docs/grammar/intermediate/digitless-exponents.md` 6, `docs/grammar/intermediate/discourse-hooks.md` 6, `docs/grammar/intermediate/evidentiality.md` 9, `docs/grammar/intermediate/feelings.md` 76, `docs/grammar/intermediate/for-a-sake.md` 28, `docs/grammar/intermediate/holder.md` 4, `docs/grammar/intermediate/in-clause-hooks.md` 15, `docs/grammar/intermediate/join-relations.md` 6, `docs/grammar/intermediate/label-reach.md` 3, `docs/grammar/intermediate/list-structure.md` 5, `docs/grammar/intermediate/list-verbs.md` 12, `docs/grammar/intermediate/locative-relations.md` 26, `docs/grammar/intermediate/longer-chains.md` 17, `docs/grammar/intermediate/measures-and-percent.md` 19, `docs/grammar/intermediate/more-hinges.md` 9, `docs/grammar/intermediate/more-turn-words.md` 4, `docs/grammar/intermediate/number-markers.md` 22, `docs/grammar/intermediate/number-roles.md` 21, `docs/grammar/intermediate/of-relations.md` 16, `docs/grammar/intermediate/permission-consent.md` 15, `docs/grammar/intermediate/place-name-roots.md` 4, `docs/grammar/intermediate/polar-inventory.md` 36, `docs/grammar/intermediate/proper-names.md` 6, `docs/grammar/intermediate/ranges.md` 9, `docs/grammar/intermediate/role-parts.md` 6, `docs/grammar/intermediate/same-role-words.md` 3, `docs/grammar/intermediate/scope-islands.md` 2, `docs/grammar/intermediate/spans-as-words.md` 17, `docs/grammar/intermediate/stand-in-vowels.md` 2, `docs/grammar/intermediate/tag-pronouns.md` 2, `docs/grammar/intermediate/try.md` 4, `docs/grammar/intermediate/universals-domains.md` 7, `docs/grammar/intermediate/verb-and-stance-joins.md` 4, `docs/grammar/intermediate/viewpoint.md` 2
5. **C5, hand tags on registry pages (D5), by the owner.** Cheat sheets and level reviews are registry files, so no leaf takes them (`conducting.md#running-with-subagents`): `docs/grammar/advanced/review-advanced.md` 1, `docs/grammar/beginner/review.md` 7, `docs/grammar/cheat-sheets/comparing.md` 17, `docs/grammar/cheat-sheets/consonants.md` 69, `docs/grammar/cheat-sheets/joins-hooks.md` 52, `docs/grammar/cheat-sheets/knowing-intending.md` 25, `docs/grammar/cheat-sheets/linking-clauses.md` 18, `docs/grammar/cheat-sheets/numbers.md` 88, `docs/grammar/cheat-sheets/people-pointing.md` 42, `docs/grammar/cheat-sheets/restrictors-spans.md` 6, `docs/grammar/cheat-sheets/roles.md` 35, `docs/grammar/cheat-sheets/sounds-spelling.md` 131, `docs/grammar/cheat-sheets/talking.md` 26, `docs/grammar/cheat-sheets/to-english.md` 9, `docs/grammar/cheat-sheets/vowels.md` 128, `docs/grammar/cheat-sheets/why-allowed.md` 75, `docs/grammar/cheat-sheets/word-shape-clause.md` 59, `docs/grammar/intermediate/review-intermediate.md` 2. About 14k tokens of fragment lines.
6. **C6, the close (D6, D7, D8, D9).** The tagger's dry run leaves none; a render check of every page the story changed (each page rendered as the site's Markdown renders it, `data-form` attributes dropped, equals the page with `stripFormTags` rendered); `npm run build`; the full `verify`; the hand-tag counts per page in this handoff.

## Open files

none.

## Facts

- The tagger's log is `tmp/logs/forms-tag-fragments.log`, tab-separated: kind, `page:line`, span, section (`(summary)` for an agent summary), and the tag or candidates. Measured 2026-12-20: 3,929 fragments left on 127 pages, 2,870 on pages no family file judges; 28 tags by the section rule.
- `bl-` and `gl-` are a role letter and a literal `l`: the parser's front is `spellRole(front[0]) + "l"` (`src/parse/word-codes.ts`), so no member owns that `l`.
- Decision 4's rule for a letter: a letter taught as a sound (how it is said, written, or which letters may follow it) is tagged `none` by hand; a letter that names a form (a role letter, an ending, a force or series vowel) takes that form's tag.
- Approach check: hand tags in page groups: kept, the story writes them per fragment by design (decisions 3, 4 and 6), and the one general change, a rule that decides more of them, is decision 4, which the user settled.

## Decisions settled

1. **The literal part's syntax.** Review later (the format every hand tag builds on, so up one class from code shape), medium. A literal part is its letters in single quotes, `` `bl-`{data-form=form.roleLetter.extraNoun+'l'} ``: markdown-it-attrs keeps a `'` whole anywhere in a value, while a `"` at a value's start opens a quoted value, and bare letters could not be told from a mistyped member reference.
2. **The apply file.** Autonomous, code shape. One tab-separated line per tag: `page:line` as the log writes it, the span as written, the tag. The lines for one span on one line tag that line's untagged fragments of that span in order; blank lines and lines starting with `#` are skipped.
3. **The fragment check reads a sequence tag.** Autonomous, following decision 6: `tagProblem` (`src/forms/fragments.ts`) compares the parts' joined spelling with the letters, so `--apply` and the build check of story `forms-fragment-check` share one test.
