# A row quotes whole sentences

**Status:** IN PROGRESS, 2026-12-26, phase 1 done.

**Landable cut:** C2: D1, D2, D3, D4 and D7 hold through it

## Work map

- D1: the row check fails a quote that is no whole sentence, table row or list item, with a test of each: C1, holds.
- D2: a script widened the quotes, its diff alone in a commit: C1, holds.
- D3: every row's quote passes: C1, holds.
- D4: every quote that left out more than an example or a word or two was looked at, and the limiting ones are listed: C2, holds.
- D5: each of those rows says as much as its sentence, or the difference is settled: C3, open.
- D6: no sentence loses its verdict, and no generated block or summary changes but where a row did: C3, holds so far and is checked again after its rows.
- D7: `docs/meta/grammar-tables.md#verdicts` says what a row may quote: C1, holds.
- D8: `npm run engine-diff -- --diff` shows no changed reading: C3, open.
- D9: `npm run build` passes: C3, open.
- D10: `npm run verify -- --since origin/main` passes: C3, open.

- C1 (D1, D2, D3, D7): landable. The check, the widening and the page. Built.
- C2 (D4): landable. The reading of the 326 quotes that had left out more than two words. Built, the list is under *Facts*.
- C3 (D5, D6, D8, D9, D10): landable. The 26 sentences of the list against their rows, and the landing. About 80k: about 60 rows and page sections, and one batch of probes.

## Done items that hold

- D1: `src/grammar/cites.test.ts` and `src/grammar/check.test.ts`.
- D2: commit e28f76f4b.
- D3: `npm run grammar-rows -- --check` has no finding.
- D4: the list under *Facts*.
- D7: the page.

## Closed files

- `src/grammar/cites.ts`
- `src/grammar/cites.test.ts`
- `src/grammar/check.ts`
- `src/lint/prose-sentences.ts`
- `src/lint/claim-sentences.ts`
- `src/lint/grammar-absolutes.ts`
- `src/interpret/word-test-quotes.ts`
- `src/grammar/every-program.ts`
- `docs/meta/solver.md`

## Clusters left

1. C3 (D5, D6, D8, D9, D10): the rows of the list, found by `grep -rn 'id: "ROW"' src/grammar`, with their pages under `docs/grammar/`. For each: do the row's fields, witnesses or another row that cites the sentence say the left-out part? Probe the left-out part's forms in one `parse.mjs` call and one `reading.mjs probe` file. Where nothing says it, add the witness, the exception or the cite, or settle it by `docs/meta/grammar-tables.md#settling`. One that would change what the parser accepts goes under `prose-claims.md#found` for the user. Then the landing, which also takes the two items of `docs/backlog/follow-ups.md` that C1 settled (`solver-truth-check`, phase 1, on two functions that ask for whole sentences; `solver-truth-rest`, phase 2, on `quoteProblem`'s splits) out of that file.

## Open files

None.

## Facts

- `partQuote(cite, sectionsOf)` in `src/grammar/cites.ts` is the check, after `citeProblem`. Its message gives the whole text to quote. `quoteUnits`, `quotesSentences`, `quotesRow` and `widenQuote` are its parts, and claims and truth rules use `quotesSentences` alone, so they quote no table row.
- The splitter (`proseSentences`) now leaves out `<a id>` lines and `:::` lines, and ends a sentence inside italics before a capital.
- `git show e28f76f4b` is the widening: 450 quotes in 65 files, 394 different ones, and 10 cites dropped because they then repeated another of their row. 68 of the 394 had left out two words or fewer.
- The widening changed no stamp: quotes are in no row hash. A row field changed in C3 does.
- A cite added to a row needs a teaching witness in that section or a `noTeaching` reason, then `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, `npm run grammar-rows -- --render --write` and `npm run page-readers -- --write`.
- **The sentences whose left-out words can limit or add to the rule,** by section and by the rows that quoted a part of them. In all the others the rest was an example, a reason, a cue, a link, or a clause that another row states (the three endings of *already*, the hooks of one table row):

| Section | Rows | Left out |
|---|---|---|
| `can-and-cant.md#ability` | `abilitySlot` | *apart from the special word in* When there is no single verb |
| `dated-channel.md#counting-from-now` | `sentence.hookUnit.zone` | only *after `uom` and a channel or PLAN* does the sign rule still hold |
| `dated-channel.md#now` | `channelOffsetSign.live` | on MEMORY the event is in the part already passed, on PLAN in the part to come |
| `digit-strings.md#time` | `number.reserved.dateFields` | the year and the zeros are optional, and a date may stop after the day |
| `discourse-hooks.md#discourse-placements` | `hookBeforeJoin`, `sentence.hookUnit.Hook` | only on a later clause of an `/x/` join, and before that clause's body |
| `fill-ask-jobs.md#short-replies` | `reading.shortReply` | *that is not one of the claims without a verb* |
| `fill-ask-roles.md#blank-in-dependent` | `standIn.whether.blank` | only *under a statement* |
| `hooked-joins.md#hooked-joins-hooks` | `word.hookedJoin` | only the hooks *in the extra-noun grid* |
| `hooked-joins.md#hooked-joins-point-back` | `hookedJoinLandmark` | with `r`, a landmark that has already been named |
| `in-clause-hooks.md#hook-resume` | `stackedPointBackBeforeVerb` | with no verb, the hook comes after what English puts after *is* |
| `join-limits.md#constraints` | `joinlessRun` | one list per role in a clause, and every item starts with the join's letter |
| `joins.md#right-close` | `sentence.npJoinClose.sharedAfterJoin`, `sentence.sharedAfterJoin.adjectivePackage` | *back to the last fence* |
| `label-seams.md#reach-vowels` | `word.reading.restrictor` | the circumstance words go on `/w/` too |
| `left-bound-adjectives.md#left-bound-adjectives` | `wNoHost` | a `bl-` word that completes the adjective still follows it |
| `list-structure.md#respectively` | `unpickedJoin` | `wubam` goes nowhere else, and no other `/w/` word before a join word |
| `locative-relations.md#locative-relations` | `blListItem`, `sentence.boundJoinTail.B`, `sentence.boundJoinTail.JoinB` | a plural fills the landmark too, and `bl-` on the join is also correct |
| `measures-and-percent.md#percent-and-percentage-points` | `number.percentNotLast` | the whole order: integer digits, `ye` and the fraction, `yo` or `yu`, the ending |
| `numeric-derivation.md#limit-polarity-stage` | `numeric.body.quasi` | `-e-1x` and `-e-2x` are quasi-N |
| `numeric-derivation.md#longer-part-count` | `numeric.body.rankGroups` | each group after the first has three digits |
| `open-ranges.md#rays` | `rangeEndpointKind` | a rank runs to the last place, so *2nd through +∞* has no reading |
| `permission-consent.md#say-words` | `say` | only beside an *if*, a *because*, a *maybe* or a *contrary to* |
| `phonology.md#vowels` | `sound.undoVowel` | only where a word gives the four vowels to choose from |
| `phonology.md#word-edges` | `sound.syllableStart` | only in a word with no seam, no prefix and no foreign cluster |
| `pronouns.md#a-new-one` | `reserved.pointerNewUnsaid` | none after a special pronoun such as *I* or *you* either |
| `roles.md#the-extra-b-party-b` | `role.instance` | with nothing earlier to match, it names the participant of a known event |
| `spans.md#exact-approximate-proper` | `span.mark.@` | needed when a role letter or an ending is part of the title |

## Decisions settled

- **An example or a code line is no quote** (autonomous, following the story): the check fails it as the Done item says. One example (`joins.md#negation-u`) and four rules in the code block of `solver.md#encoding` were quoted. The first five rows quote a sentence of the section, and the rules become list items on `solver.md`, each with what it says.
- **One general change** (autonomous): the widening is one script over every quote, and the check is one function for rows, claims and truth rules. The reading of what the widened sentence says is one row at a time, since only reading finds it.
