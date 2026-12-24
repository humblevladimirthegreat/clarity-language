# Page and parser differences: handoff

**Status:** IN PROGRESS (2026-12-24), phase 3 done: C1, C2 and C3 finished.
**Landable cut:** C3: no Done item holds through it alone; of D1a, C1 to C3 settle every line but `zuwethun` / `zwuzuwen` and put one in the rulings idea, and C1 settles one line of D1c.

Every form of the story's tables was run again on 2026-12-24 at `70ec18ebf`, and each gave the result the story states.

## Work map

- D1: every line of `#refused`, `#accepted` and `#pages` settled, or in `docs/backlog/ideas/page-parser-rulings.md`. Open.
  - D1a: the lines of `#refused`: C1 (done), C2 (done), C3 (done), C4.
  - D1b: the lines of `#accepted`: C5, and `zeyen gradol` in C4.
  - D1c: the lines of `#pages`: C6, and *every short reply rebuilds* in C1 (done), *always `u`* in C4.
- D2: the ignored letters refused with advice, and listed as open: C7. Open.
- D3: `docs/meta/design-decisions.md` entries for the refusals with a reason: C4, C5. Open. C2 needed none: the one form it refuses is on a row with status `open`.
- D4: `npm run engine-diff -- --diff` changes only texts of the tables or of the search: every cluster, checked at each phase's end. Open.
- D5: no doc example breaks: every cluster. Open.
- D6: `npm run round-trip -- --check` and `npm run build`: the last cluster. Open.
- D7: `npm run verify -- --since origin/main`: the last cluster. Open.

- C1 (D1a, D1c): landable. Claims with no verb. Done in phase 1.
- C2 (D1a): landable. Short replies, pointers, tags and topics. Done in phase 2.
- C3 (D1a): landable. Lists and hooks between phrases. Done in phase 3.
- C4 (D1a, D1b, D1c, D3): landable. Reach and number on pronouns.
- C5 (D1b, D3): landable. The other forms accepted against a page.
- C6 (D1c): landable. Page and row wording, no engine change.
- C7 (D2, D3): landable. Endings whose letters the parser drops.

## Done items that hold

None whole. D4 held at the end of phase 3: `engine-diff -- --diff` showed added texts only.

The parts of D1 that C1 settled: `havem hodaxol` and its three neighbours, `yohumal ol blazozon.` before a sentence, two joined verbless claims, `ewem zahelan guzemel`, and what a command does after a statement. The noun and feeling word as a reply is line 1 of `page-parser-rulings.md`.

The parts that C2 settled, each with its witnesses on the row: `hewem bladozal` (`replyLetterMismatch`), `zar … zwuzer` (`pointerUnbound`), `zur zwal … zwar` (`tagBoundExpired`, `tagConstantBound`), `xezem wamezem` (`wReplyHostless`, `sentence.bodyClause.wReply`), `xewuhothazozon zanal gelazem` (`topicUnbound`), and `thahum blarl.` before a lone `hwuvol` or `thevemem` (`dependentStanceOnly`).

The parts that C3 settled, each with its witnesses on the row: `zuvayal gelazem ul` and `zexual blohahal ul` (`hookSameRole`), and `zalazun { zahelan zal } zam` (`sentence.subjectCoordPart.npConjunct`, with a reject on `joinlessRun` for a run no join closes).

## Closed files

- `src/parse/verbless.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/more-turn-words.md`
- `src/parse/resolve.ts`
- `src/parse/resolve-pointers.ts`
- `src/parse/linkers.ts`
- `src/parse/sentence-build.ts`
- `src/parse/grammar/clause-rules.ts`
- `src/interpret/reply-clause.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/topic.ts`
- `src/grammar/dependents/stand-ins.ts`
- `docs/grammar/beginner/dependents.md`
- `src/parse/enforce.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/hook-jobs.ts`
- `src/parse/grammar/np-rules.ts`
- `src/parse/grammar/unit-rules.ts`
- `src/parse/construction-trace.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/joins/lists.ts`
- `docs/grammar/beginner/hooks.md`
- `docs/grammar/intermediate/scope-islands.md`

## Clusters left

1. C4 (D1, D3, D4, D5), pronouns. Files: `src/parse/enforce-word.ts`, `src/grammar/predication/reach.ts`, `src/grammar/roles/core.ts`, `src/grammar/pronouns/resume.ts`, `docs/grammar/beginner/pronouns.md`, `docs/grammar/beginner/label-seams.md`, `docs/grammar/beginner/roles.md`. Read whole, these files come to about 75k tokens (`outline --cluster`: ~244k of context), so grep the sites and read slices: `labelReachStem`, `roleCompoundStem`, `genericPlural`. Lines: `zuwethun`, `zwuzuwen`, `zeyen gradol`, a role pointer *always uses `u`*.
2. C5 (D1, D3, D4, D5), the other accepted forms. Files: `src/grammar/dependents/linkers.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/numbers/roles.ts`, `src/forms/number-body.ts`, `src/grammar/spans/core.ts`, `src/grammar/comparatives/core.ts`, `src/grammar/relations/core.ts`, with their pages.
3. C6 (D1), wording. `fill-ask-jobs.md` needs no edit for it. Files: `src/grammar/endings.ts` (the note of `reserved.joinNameInstance`), `data/closed-words.csv` and `docs/grammar/intermediate/sentence-linkers.md` (`xugohul`), and the pages on a command's doer.
4. C7 (D2, D3, D4, D5, D6, D7), dropped letters. Files: the ending rows of `src/grammar/endings.ts`, `src/parse/enforce-word.ts`, `docs/meta/unassigned-reserved.md`. First the search: each ending of the inventory on one word of each kind, a word that glosses the same as the word without the letter.

## Open files

- `src/grammar/joins/universals.ts`, `src/grammar/joins/clauses.ts`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/pronouns.md`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/intermediate/universals-domains.md` and `docs/grammar/intermediate/topic.md`: nothing of C2 is left in them, and a later cluster edits one only where its own line needs it (C4: the sentence *a role pointer always uses `u`* on the pronouns page).

## Facts

- `verblessKind` (`src/parse/verbless.ts`) returns `claim`, `kept`, `shortReply` or `undefined`. A join of verbless claims is a `claim` (`joinsClaims`), a subject with the ability word and words about the whole claim is `kept`, and a reply skips a reaction's target (`hasClause`).
- `sameRolePhrases(before, after)` and `phraseRole(unit)` (`src/parse/hook-jobs.ts`) say whether two units play one role: a noun phrase counts by its slot, whatever words follow its noun. `hookSameRole`, the range hook's job (`span`) and the same-role words use them.
- Two nouns or more and an island are one grammar unit (`subjectRun`, `npRunRule` in `src/parse/grammar/np-rules.ts`), which the build splits into the nouns and the island, and `mergeIslandJoins` folds into the list; `enforceOnePerRole` refuses a run that no join closes.
- Parser heap: putting an island among every list's items cost 128 MB over the doc corpus and ran a scoped test shard out of its 2 GB heap; the run unit costs 7 MB. Measure a grammar-rule change with `process.memoryUsage()` over the page examples before its scoped verify.
- Pages behind C4: `pronouns.md`, the table under `#role-pointers` (*a role pointer always uses `u`*), against `role-parts.md#reach` (`zwozer`, `dwozem`); the same page already says `wu` *is the same in every role pointer on this page*, which is the wording to use; `pronouns.md#generic-pronoun` (*takes no number and no `-x`*, row `genericPlural` in `src/grammar/pronouns/resume.ts`); `zuwethur` glosses as the speaker's, though it resumes `zuwethul` *microphone*.
- C5, by line, with the ruling to try first: `xahom xen` is refused by widening `choiceJoinOpens` (`src/grammar/dependents/linkers.ts`, D-90) to an `e` join after a linker. `hadurom blazozon` and `gonumul blazozon` get accept witnesses, and `clause.md#role-letters` a sentence on why they say nothing useful. `hewer blodozel` is refused, since `say-people-places.md` says no `bl-` word follows the resume. `th+e2` and `th+e3` are a band of 100 to 999 and of 1000 to 9999 percent (`digitless-exponents.md`), and `likelihoodOutOfRange` (`src/forms/number-body.ts`, row `number.reserved.stanceLikelihoodRange`) skips them, since it returns false on a `digitlessExp`, the field a bare exponent folds into; `th+e` (*certain*) must stay. `th(tree)` and `th(yul)`: `parse-core.ts` leaves an aside's rejection to the reader (`enforceAsideTopics`), and three rows of `src/grammar/spans/core.ts` accept `th(odoze)`, a root with no ending, so those witnesses change too. A tie with fewer than two names is still fine beside a stance bar (`zazozon hwuvol zoel gohedam.`). `thazozon`, `zodozel hwuvul.` and `hwudam` with no `/d/` go to the rulings idea unless their page sentence decides.
- C6: `reserved.joinNameInstance` (`src/grammar/endings.ts`) says in its `note` that a join word names no thing; `dan` names a list. The row for `xugohul` in `sentence-linkers.md` comes from `data/closed-words.csv` (`table-source: closed@sentence-linkers.md#sentence-linkers`), and its example follows a denial. `yol zazozon vowurol.` parses, and no page sentence on a command's doer was found in `speech-moves.md`.
- `thomarn` glosses as *thought*, and `gelazern` as *elephant*: `-rn` also drops the word's overlay and its abstract sense.
- `thomarl`, `thomarm`, `thahurl` and `thagorl` drop the last letter, while `xahorl`, `zodozerl` and `vowurorl` gloss as a pinned resume; `harl` and `harm` are refused (`standInRole`), and `xahomx` too (`pluralOnPos`), but `xahorx` is not.
- After C3, `engine-diff -- --diff` shows only added texts, built on the new page examples of C1 to C3.
- A lone `zar`, `zer`, `zor` or `zur` outside a question fills its role for a pointer (`Filler.unnamed` in `src/parse/resolve.ts`): `-r` and `-m` pointers reach it, a new one (`-l`) does not, and `zwuzur` still binds to it. `anchorOf(clause, asked)` takes whether the clause's joins on `-r` are blanks.
- `isQuantifierFence` is exported from `src/parse/resolve.ts`, and leaves out `u` on `-r`; `enforceFenceTag` calls it.
- A `/w/` reply parses after a polar word, a call, a discourse hook, a linker or a topic word (`BodyClause.wReply` with `linker`), and not after a sentence-initial `xan`.
- `stanceOnly(units)` in `src/parse/enforce-structure.ts` returns the words of a clause of `/h/` and `/th/` words alone, and `standInRightBefore` the stand-in that ends the sentence before; an act word, a call, a hook, a linker or another speaker makes the next sentence a turn of its own.
- `TOPIC_COMPOUNDS` in `src/parse/linkers.ts` lists the `xFamily` values a topic word may have; `lateral` was added.
- A new parser label needs a row: `sentence.<rule>.<label>` (`src/parse/construction-registry.test.ts`), with `idKey` when another row states its class.
- `npm run -s unassigned-rows -- --write` goes with every new reject witness; a claim's quote must be whole sentences, so a new sentence goes in a paragraph of its own.
- The forecast is five phases in all, for a size of 3 and phase 1's forecast of four: C2 took phase 2 and C3 phase 3; C4 with C6, then C5, then C7 with the landing are left, so the story may run to six.
- The start record of `engine-diff` is saved (`verify -- --baseline --harness`).

## Decisions settled

All autonomous (*pages and tools in line*, or *following the grammar*), by `grammar-tables.md#settling`, and each open to change when its cluster reads the code:

- Settled in C1: `havem hodaxol` and its neighbours are allowed: `can-and-cant.md#ability-fallback` says `/h/` says the same as `/v/`.
- Settled in C1 (the first two) and C2: `yohumal ol blazozon.` and two joined verbless claims, `xezem wamezem.`, `hewem bladozal.`, `zar … zwuzer`, `zur zwal … zwar` and the topic `xewuhothazozon` are allowed: a page's own rule covers each, and only the engine leaves it out.
- Settled in C3: a hook takes the whole phrase before it, on any role, and a range hook does too (`zodozel gelazem oel zogozel vowurol.`): `hooks.md#closed-open` calls A *the phrase right before the hook*. A list takes an island after two nouns or more: `scope-islands.md#scope-islands` says a join outside looks back past the island.
- Settled in C1: `zazozon ewem zahelan guzemel.` stays refused: a `/ɡ/` word describes the noun right before it, so the clause has no claim.
- Settled in C2: `thahum blarl.` followed by a lone `/h/` or `/th/` word is refused with the period as it is without one, for every stand-in (`darl` too). `yal thevemem.` after it is a turn of its own.
- `hadurom blazozon` and `gonumul blazozon` stay accepted (settling rule 2): plain roots such as `garolem` host a `bl-` word on the pages, and no word class tells the roots apart.
- `zuwethun` and `zwuzuwen` stay refused, and `zeyethun` and `zwuzuwer` are refused with them: `label-seams.md#reach-vowels` gives a special pronoun no reach vowel.
- `zeyen gradol` is refused: `pronouns.md#generic-pronoun` says it takes no number.
