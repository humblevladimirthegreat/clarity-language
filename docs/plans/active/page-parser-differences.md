# Page and parser differences: handoff

**Status:** IN PROGRESS (2026-12-24), phase 1 done: mapped, and C1 finished.
**Landable cut:** C1: no Done item holds through it alone; of D1a it settles four lines and puts a fifth in the rulings idea, and it settles one line of D1c.

Every form of the story's tables was run again on 2026-12-24 at `70ec18ebf`, and each gave the result the story states.

## Work map

- D1: every line of `#refused`, `#accepted` and `#pages` settled, or in `docs/backlog/ideas/page-parser-rulings.md`. Open.
  - D1a: the lines of `#refused`: C1 (done), C2, C3, C4.
  - D1b: the lines of `#accepted`: C5, and `zeyen gradol` in C4.
  - D1c: the lines of `#pages`: C6, and *every short reply rebuilds* in C1 (done), *always `u`* in C4.
- D2: the ignored letters refused with advice, and listed as open: C7. Open.
- D3: `docs/meta/design-decisions.md` entries for the refusals with a reason: C2, C4, C5. Open.
- D4: `npm run engine-diff -- --diff` changes only texts of the tables or of the search: every cluster, checked at each phase's end. Open.
- D5: no doc example breaks: every cluster. Open.
- D6: `npm run round-trip -- --check` and `npm run build`: the last cluster. Open.
- D7: `npm run verify -- --since origin/main`: the last cluster. Open.

- C1 (D1a, D1c): landable. Claims with no verb. Done in phase 1.
- C2 (D1a, D3): landable. Short replies, pointers, tags and topics.
- C3 (D1a): landable. Lists and hooks between phrases.
- C4 (D1a, D1b, D1c, D3): landable. Reach and number on pronouns.
- C5 (D1b, D3): landable. The other forms accepted against a page.
- C6 (D1c): landable. Page and row wording, no engine change.
- C7 (D2, D3): landable. Endings whose letters the parser drops.

## Done items that hold

None whole. The parts of D1 that C1 settled: `havem hodaxol` and its three neighbours, `yohumal ol blazozon.` before a sentence, two joined verbless claims, `ewem zahelan guzemel`, and what a command does after a statement. The noun and feeling word as a reply is line 1 of `page-parser-rulings.md`.

## Closed files

- `src/parse/verbless.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/more-turn-words.md`

## Clusters left

1. C2 (D1, D3, D4, D5), replies and pointing back. Files: `src/parse/resolve.ts`, `src/parse/enforce.ts`, `src/parse/enforce-binding.ts`, `src/parse/enforce-structure.ts` (`enforceDependentContent`), `src/grammar/fill-ask.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/pronouns/tags.ts`, `src/grammar/topic.ts`, `src/grammar/dependents/stand-ins.ts`, with their pages. `src/grammar/fill-ask.ts` is open for the short-reply rows only. Lines: `hewem bladozal`, `zar … zwuzer`, `zur zwal … zwar`, `xezem wamezem`, `xewuhothazozon zanal gelazem`, `blarl hwuvol`.
2. C3 (D1, D4, D5), lists and hooks. Files: `src/parse/enforce.ts` (`joinlessRun`), `src/parse/enforce-structure.ts` (`hookSameRole`), `src/grammar/hooks/core.ts`, `src/grammar/joins/structure.ts`, with their pages. Lines: `zuvayal gelazem ul`, `zexual blohahal ul`, `{ zahelan zal } zam`.
3. C4 (D1, D3, D4, D5), pronouns. Files: `src/parse/enforce-word.ts`, `src/grammar/predication/reach.ts`, `src/grammar/roles/core.ts`, `src/grammar/pronouns/resume.ts`, `docs/grammar/beginner/pronouns.md`, `docs/grammar/beginner/label-seams.md`, `docs/grammar/beginner/roles.md`. Lines: `zuwethun`, `zwuzuwen`, `zeyen gradol`, a role pointer *always uses `u`*.
4. C5 (D1, D3, D4, D5), the other accepted forms. Files: `src/grammar/dependents/linkers.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/numbers/roles.ts`, `src/forms/number-body.ts`, `src/grammar/spans/core.ts`, `src/grammar/comparatives/core.ts`, `src/grammar/relations/core.ts`, with their pages.
5. C6 (D1), wording. Files: `src/grammar/endings.ts` (the note of `reserved.joinNameInstance`), `data/closed-words.csv` and `docs/grammar/intermediate/sentence-linkers.md` (`xugohul`), and the pages on a command's doer.
6. C7 (D2, D3, D4, D5, D6, D7), dropped letters. Files: the ending rows of `src/grammar/endings.ts`, `src/parse/enforce-word.ts`, `docs/meta/unassigned-reserved.md`. First the search: each ending of the inventory on one word of each kind, a word that glosses the same as the word without the letter.

## Open files

None.

## Facts

- `verblessKind` (`src/parse/verbless.ts`) returns `claim`, `kept`, `shortReply` or `undefined`. A join of verbless claims is a `claim` (`joinsClaims`), a subject with the ability word and words about the whole claim is `kept`, and a reply skips a reaction's target (`hasClause`).
- A reply of `/w/` words is built by `buildWReply` (`src/parse/sentence-build.ts`), whose body has no linker field. By probe: `wamezem.` and `yal wamezem.` are replies, and `xezem wamezem.`, `xahom wamezem.` and `yuol wamezem.` raise `wNoHost`, while `xezem hanurul.` is a reply. The grammar rule that calls it was not read.
- By probe, `zwuzer` after `zeyel zar vowurol.` is bound and after `zar vowurol.` is unbound; where the resolver leaves `zar` out was not read. After `yel`, the same word is a blank, and a pointer to it stays unbound.
- `xewuhothazozon` is read as a citation because `isTopicCompound` (`src/parse/linkers.ts`) takes the `xFamily` values `role`, `compound` and `numeric` only, not a root with a `th` seam and a name. `zewuhothazozon` is a noun and `xazozon` a topic.
- Pages behind C3: `hooks.md#including-am-al` (*between the two phrases, which must play the same role*), `joins.md#right-close` (a join takes every item back to the last fence). `zuvayal ul zazozon gelazem vezuvel.`, `zazozon { zahelan zal } zam vowurol.` and `zazozon { zalazun zahelan zal } zam vowurol.` parse.
- Pages behind C4: `pronouns.md` line 257 (*a role pointer always uses `u`*) against `role-parts.md` line 56 (`zwozer`, `dwozem`); `pronouns.md#generic-pronoun` (*takes no number and no `-x`*, row `genericPlural` in `src/grammar/pronouns/resume.ts`); `zuwethur` glosses as the speaker's, though it resumes `zuwethul` *microphone*.
- C5, by line, with the ruling to try first: `xahom xen` is refused by widening `choiceJoinOpens` (`src/grammar/dependents/linkers.ts`, D-90) to an `e` join after a linker. `hadurom blazozon` and `gonumul blazozon` get accept witnesses, and `clause.md#role-letters` a sentence on why they say nothing useful. `hewer blodozel` is refused, since `say-people-places.md` says no `bl-` word follows the resume. `th+e2` and `th+e3` are a band of 100 to 999 and of 1000 to 9999 percent (`digitless-exponents.md`), and `likelihoodOutOfRange` (`src/forms/number-body.ts`, row `number.reserved.stanceLikelihoodRange`) skips them, since it returns false on a `digitlessExp`, the field a bare exponent folds into; `th+e` (*certain*) must stay. `th(tree)` and `th(yul)`: `parse-core.ts` leaves an aside's rejection to the reader (`enforceAsideTopics`), and three rows of `src/grammar/spans/core.ts` accept `th(odoze)`, a root with no ending, so those witnesses change too. A tie with fewer than two names is still fine beside a stance bar (`zazozon hwuvol zoel gohedam.`). `thazozon`, `zodozel hwuvul.` and `hwudam` with no `/d/` go to the rulings idea unless their page sentence decides.
- C6: `reserved.joinNameInstance` (`src/grammar/endings.ts`) says in its `note` that a join word names no thing; `dan` names a list. The row for `xugohul` in `sentence-linkers.md` comes from `data/closed-words.csv` (`table-source: closed@sentence-linkers.md#sentence-linkers`), and its example follows a denial. `yol zazozon vowurol.` parses, and no page sentence on a command's doer was found in `speech-moves.md`.
- `zazozon vowurol thahum blarl. thevemem.` parses today, though `dependents.md#hinges` says it is no sentence.
- `thahum blalazun.` is accepted as a reply to `yel thahum blar …`, and `hewem blalazun.` is refused as a reply to `yel hewem blar …`.
- `zur zwal` expires because `isQuantifierFence` (`src/parse/resolve.ts`) takes the `u` series on any ending, `-r` included; `zar`, `zer` and `zor` with a tag keep it.
- `thomarn` glosses as *thought*, and `gelazern` as *elephant*: `-rn` also drops the word's overlay and its abstract sense.
- `thomarl`, `thomarm`, `thahurl` and `thagorl` drop the last letter, while `xahorl`, `zodozerl` and `vowurorl` gloss as a pinned resume; `harl` and `harm` are refused (`standInRole`), and `xahomx` too (`pluralOnPos`), but `xahorx` is not.
- After C1, `engine-diff -- --diff` shows only added texts, each built on C1's two new page examples.
- The forecast is four phases in all, for a size of 3, under the trigger, so the story keeps its size: C2 and C3, then C4 and C5, then C6 and C7 with the landing.
- The start record of `engine-diff` is saved (`verify -- --baseline --harness`).

## Decisions settled

All autonomous (*pages and tools in line*, or *following the grammar*), by `grammar-tables.md#settling`, and each open to change when its cluster reads the code:

- Settled in C1: `havem hodaxol` and its neighbours are allowed: `can-and-cant.md#ability-fallback` says `/h/` says the same as `/v/`.
- `yohumal ol blazozon.` and two joined verbless claims (both settled in C1), `xezem wamezem.`, `hewem bladozal.`, `zar … zwuzer`, `zur zwal … zwar` and the topic `xewuhothazozon` are allowed: a page's own rule covers each, and only the engine leaves it out.
- Settled in C1: `zazozon ewem zahelan guzemel.` stays refused: a `/ɡ/` word describes the noun right before it, so the clause has no claim.
- `thahum blarl.` followed by a lone stance word is refused with the period as it is without one.
- `hadurom blazozon` and `gonumul blazozon` stay accepted (settling rule 2): plain roots such as `garolem` host a `bl-` word on the pages, and no word class tells the roots apart.
- `zuwethun` and `zwuzuwen` stay refused, and `zeyethun` and `zwuzuwer` are refused with them: `label-seams.md#reach-vowels` gives a special pronoun no reach vowel.
- `zeyen gradol` is refused: `pronouns.md#generic-pronoun` says it takes no number.
