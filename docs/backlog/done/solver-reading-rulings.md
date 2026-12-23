---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-universal-set-step",
    "permission-tool-word-roots"
  ],
  "related": [
    "although-beside-frames"
  ],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user for five rulings on what a listener may conclude from a sentence, then fixes the solver for them and for the readings the pages already state. Six of the sentences below get a wrong answer today, not only a missing one.

**Ideas:**

- `solver-readings-to-rule.md`, *Solver gaps that wait on a reading* (`although-beside-frames` takes its case 4):

  > Each case probes as stated on 2026-12-18 (`node scripts/reading.mjs probe`):
  >
  > 1. **Soft `zayam`.** The solver writes it exactly as `zayan` (`holds(owuro(z(we(0))))`), so the hedge on the shared act (`word.softWe`, `values.hedge`) is lost.
  > 2. **A bare forward stand-in.** In `zazozon vezuyol balazun darl. zodozel veruvol.` the translator does not read `darl`'s link to the next sentence (`left unused lexReading:standIn`), so the solver takes the next sentence as the speaker's own claim. The named stand-ins on `-rn` (`zarn.`, `varn.`) before a period raise the same question.
  > 3. **A `-r` predicate against an `-l` one.** After `zalazun vowurol. zazozon gowuror.` (*Azozon is that walk*, `g-←walk`), `zazozon gowurol.` is *unknown*.
  > 4. ***Even if* under a say word.** `hwovol … thezem thohem blarl …` (`src/interpret/translate.test.ts` near line 297, `src/spec/fixtures/lending.spec.ab:82`) takes the say-data path and leaves `thezem` unused, while the plain stack claims its outcome (`evenIf`, `src/interpret/translate-although.ts:25`).
  > 5. ***Can't* over a denied verb form.** Row 61 (`abilityOf`, `src/interpret/translate-ability.ts:81`) leaves an ability claim whose verb is a `u` list, so the self-answer check's denial of every verb-form ability is `denied:left` (`zazozon vozuyexal vul.`: `left noRow xFamily:ability`); since the normal pass reads `zazozon gozuyexal.` and `zazozon gayebexul` as their verb forms, their denials miss the same way (`denied:left plain` 234 → 238 at `gap-classes-normal-readings`).
  > 6. **A turn's speaker and the same person's name** (2026-12-22, `generic-ui-gate`). The solver writes the speaker of a turn as `sp("ahelan")` and the name as `ahela`, so `yazozon zawan d<src/a.ts> vobohal buwen hwubum.`, said by `ahelan`, does not hold on `zazozon d<src/a.ts> vobohal bahelan.` The permissions check, which gives a command's *me* a name, reports such a turn under `unread` (`missedBy`, `src/agent/permissions/check.ts`).

- `unsaid-part-terms.md`, *Solver terms for an unsaid part's filler and a content pointer*:

  > A pointer to a part a sentence left unsaid has no solver term of its own:
  >
  > - 2026-12-17 (`rulings-realizer-gaps`, phase 4): the solver writes a pointer to an unsaid part as the term of its event's verb, so after `dugedel vayebel. zwuzur veruvol.` the question `zayeber veruvol.` is answered *yes* (`node scripts/reading.mjs probe`); the reader now marks such a pointer (`names` `part`, interpreter.md reader rule 6) and equal readings keeps its part, but the translator has no term for the one who filled an unsaid part (a share's `part(E, P)` is the doing, not the doer), nor for a content pointer with no word to read (`dwuher`, `dwuger`).
  >
  > Still so on 2026-12-18: `node scripts/reading.mjs probe` on that log answers `zayeber veruvol.` (*the seeing ran*) `yes because t:0.1`, where `zwuzur` glosses `←episode-agent.unsaid` (*whoever saw it*). The doer of the cookie's seeing and the seeing itself get one term.

**State at the refill (2026-12-23)**, probed with `node scripts/reading.mjs probe`:

| Said | Asked | Answer today | Should be |
|------|-------|--------------|-----------|
| `zuwen vuorn. zodozel veruvol.` *I deny it: a dog runs.* | `zodozel veruvol.` | **yes** | *no*, as without the period (decision 2) |
| `zazozon vezuyol balazun darl. zodozel veruvol.` *Azozon tells Alazun that a dog runs.* | `zodozel veruvol.` | **yes** | *unknown*, as without the period |
| `zazozon gozuyexal gul.` *Azozon isn't able to sing.* | `zazozon gozuyel.` *is singing* | **no** | *unknown* |
| `zazozon gozuyexal gelazem gal.` *Azozon is able to sing, and big.* | `zazozon gozuyel.` | **yes** | *unknown* |
| `dugedel vayebel. zwuzur veruvol.` *Someone saw the cookie. Whoever it was ran.* | `zayeber veruvol.` *the seeing ran* | **yes** | *unknown* |
| `zazozon veruvol. zahelan dwuger vayebel.` *Ahelan sees the state it left Azozon in.* | `zahelan dazozon vayebel.` *sees Azozon* | **yes** | *unknown* |
| `zazozon vozuyexal vul.` *Azozon can't sing.* | *can he sing?* | left, `noRow` | *no* |
| `ahelan:` `zuwen vowurol.` *I walk.* | `zahelan vowurol.` *Ahelan walks* | *unknown* | decision 5 |

**What the pages already state**, so it needs no ruling:

- **A stand-in before a period.** `sentence-linkers.md#past-a-period`: "The clause can also be the next sentence: a period closes the main sentence right after the stand-in, and the sentence after the rest fills the stand-in's role." The reader already links `darl.` to the next sentence (`src/interpret/read-terms.ts:328`); the solver doesn't read the link.
- **A denied *can*.** `joins.md#negation-u`: "Because the denial is a join, it reaches only the items in its list, and the rest of the sentence stands." The one item is the verb with *can* in it, so the being able is what is denied.
- **An unsaid part.** `pronouns.md#whoever-it-was`: pointer vowel `u` "picks the latest sentence that left that part unsaid and points at whoever filled it, without saying who". `role-parts.md#content-of-the-event`: "If that clause named no manner word, `dwuher` is the event's own manner", and "A `g` pointer is the `/d/` participant's state when the event has one, and the `/z/` participant's otherwise." `interpreter.md#equal-readings` counts the unsaid doer, the one it happened to and the event as three referents.

**What the checks found wrong in the ideas:** case 3 as written is fixed (`zazozon gowurol.` is now *yes* there), and what is left of it is decision 3. Case 5 says that the denial of `zazozon gozuyexal.` is left; it is misread, with nothing left. `dwuger` collapses too, onto the person and not the event, and so do `dwuther` and `dwuwer`.

**Why `xhigh`:** the unsaid part is a new solver term with a new match, and a wrong one answers *yes* or *no* where no other check would notice.

## Open decisions

1. **What *we walk, if you're with me* lets you conclude.** Soft `zayam` "hedges whether you really share the act" (`collectives.md#addressing-several-people`). The solver writes `zayam vowurol.` exactly as `zayan vowurol.`, so the hedge is lost.
   - (a) *We walk* stands, and the hedge goes to the notes, as the soft statement word `yam` does.
   - (b) *I walk* stands, and whether you do is open: *do I walk?* is *yes*, *do we walk?* is *unknown*.
   - (c) Nothing stands, as with *maybe*: both are *unknown*.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (b). The page hedges whether you share the act, not the act. (a) answers *yes* to the one thing the speaker left to you, and (c) makes `zayam` the same as `thomam zayan`.

   **User decision (2026-12-23):** (b). The page hedges whether you share the act, not the act. (a) answers *yes* to the one thing the speaker left to you, and (c) makes `zayam` the same as `thomam zayan`.

2. **Whether *I deny:* takes the next sentence.** The speech-act verbs on `-rn` (`varn` *state*, `vuorn` *deny*, `vorn` *command* and the rest) take the sentence after them as their content. No page says whether they still do after a period, as `darl` does; the nouns `zarn` and `darn` are called stand-ins, so the page's rule covers them.
   - (a) Yes: `zuwen vuorn. zodozel veruvol.` denies that a dog runs.
   - (b) No: it is two sentences, *I deny something* and *a dog runs*, and the second is claimed.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). One rule then holds for every word that takes the sentence after it. Under (b), the length of a pause turns a denial into a claim. *I deny it*, with the thing denied said before, already has `darth`.

   **User decision (2026-12-23):** (a). One rule then holds for every word that takes the sentence after it. Under (b), the length of a pause turns a denial into a claim. *I deny it*, with the thing denied said before, already has `darth`.

3. **Whether *is walking* means *walks*.** `zazozon gowurol.` says that Azozon is in the middle of a walk, and `zazozon vowurol.` "reports the walking without saying it's under way" (`predication.md#in-progress`). Neither answers the other today, and *is walking* beside *doesn't walk* is no clash.
   - (a) One way: *is walking* gives *walks*, and clashes with *doesn't walk*. *Walks* doesn't give *is walking*.
   - (b) Neither gives the other, as today.
   - (c) Both ways.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). By the page, `/ɡ/` reports the same event and adds that it is under way, and (c) would drop what it adds. This story only states the rule on the page. The solver also needs to know which roots name an event (*walk*, not *dog*), and no column of the lexicon says so, so the build goes to a story that this story's owner writes with `npm run backlog -- new` from the main checkout.

   **User decision (2026-12-23):** (a). By the page, `/ɡ/` reports the same event and adds that it is under way, and (c) would drop what it adds. This story only states the rule on the page. The solver also needs to know which roots name an event (*walk*, not *dog*), and no column of the lexicon says so, so the build goes to a story that this story's owner writes with `npm run backlog -- new` from the main checkout.

4. **Whether *not able* clashes with doing it.** *Can't for now* and *can't yet* never clash with a stated act, and *can never* does (`can-and-cant.md#ability`). `zazozon vozuyexal vul.` doesn't say which *can't* it is, and someone then says `zazozon vozuyel.`, *Azozon sings*.
   - (a) They clash: he isn't able, and he did it.
   - (b) No clash: he may only have been unable for now.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (b). A bare *not able* then claims no more than the weakest *can't*, and a speaker who means *never* has a vowel for it. (a) would report a contradiction the speaker didn't state.

   **User decision (2026-12-23):** (b). A bare *not able* then claims no more than the weakest *can't*, and a speaker who means *never* has a vowel for it. (a) would report a contradiction the speaker didn't state.

5. **Whether a speaker's label is their name.** In a conversation, `ahelan: zuwen vowurol.` has Ahelan say *I walk*. The solver keeps the speaker *ahelan* and the name *Ahelan* apart, so *does Ahelan walk?* is *unknown*, and a later `zahelan vowurol vul.` is no clash. A ban on sending a file to *me* doesn't cover sending it to Ahelan.
   - (a) They are one person, when the label spells a name word. `policy`, `a` or `Bea` stay labels.
   - (b) A label only keeps speakers apart, as today.
   - (c) They are one person only once the talk ties them: a self-introduction, or a call that is answered.

   **Class:** review later, Meanings.
   **Recommendation (high):** (a). The view of a conversation already calls such a speaker by that name (`src/interpret/view.ts:28`), and a person called by name is already the one who hears *you*. (b) misses a plain contradiction, and a ban that was given to *me*.

   **User decision (2026-12-23):** (a). The view of a conversation already calls such a speaker by that name (`src/interpret/view.ts:28`), and a person called by name is already the one who hears *you*. (b) misses a plain contradiction, and a ban that was given to *me*.

## The change

Written for the recommended picks. Each step stands alone, so take them in this order and commit each.

1. Run `npm run engine-diff -- --save --reuse` first. Turn the table above into tests, each beside the tests of the file its step changes.
2. **A quality in a list** (no ruling). `unrowed` (`src/interpret/translate.ts:586`) passes an adjective whose one frame is an ability, though `predicateAbility` (`src/interpret/translate-ability.ts:63`) reads it only on a lone predicate, so *able to sing* is written as *singing*. Stop passing it on a member of a list with no row: `zazozon gozuyexal gelazem gal.` is then left, not misread.
3. **A denied *can*** (decision 4). `verbAbility` and `predicateAbility` look through a list of one item under `vul` or `gul` (`verbDenial`, `src/interpret/translate-links.ts:305`, finds it on a verb), and `abilityOf` (87) lets such a list past the check that returns `bad`. Write `neg(able(V, T))` by the row for a denial. A stated act gives `able(open, T)` today, which alone would make the clash of (a), so under (b) that rule stays off a denied *can*. `vozuyexal vul` answers *can he sing?* with *no* and *can he never sing?* with *unknown*, and `vozuyexul vul` the other way round. `zazozon hodaxal vul.`, where the act has no name, stays left. Row 61 is in `src/grammar/intention/ability.ts:159`; the reading goes on `can-and-cant.md#ability`.
4. **A stand-in before a period** (decision 2). In `src/interpret/read-terms.ts`, the `standInNamed` case (333) links to the next sentence as the `standIn` case does (328), and so does `verbOf` for a verb on `-rn` with no sentence after it. In `src/interpret/translate.ts`, the `pronoun` case of `Translator.term` (332) writes the linked sentence as the `standInBack` branch beside it does, `verbContent`'s caller (501) takes it as the verb's content, so that the speech-act rows apply unchanged (`ownActOf`, `src/interpret/translate-speech-acts.ts:95`), and `Translator.reading` (672) no longer claims a sentence that a stand-in stands for. A later `darth` must still reach it. State the reading for the verbs on `stand-in-roles.md#speech-act-verbs`. Under (b), only `darl`, `zarn` and `darn`.
5. **The speaker's name** (decision 5). `speakerId` (`src/interpret/log.ts:435`) returns `name(root)` for an id that spells a name word, and `sp("…")` for any other; test the word, not its last letter. Every other writer goes through it. In `src/agent/permissions/check.ts:187`, `missedBy` keeps *us* and drops *me*, with its test (`command.test.ts:107-114`) and the line of `docs/meta/agent-permissions.md` that lists it (168). Say it under `docs/meta/solver.md#encoding`. Goldens whose speakers have name words may move.
6. **Soft `zayam`** (decision 1). In the reading's own rule, not only in the `we` case of `Translator.term` (328): the claim with the speaker's own term, and `may(..)` over the claim with *we*, when `values.hedge` is `share`. The row is `word.softWe` (`src/grammar/plurality.ts:361`). State it on `collectives.md#addressing-several-people`. Under (a), a note alone.
7. **An unsaid part.** One term for an event and a part of it, beside the share's `part(E, P)` (`src/interpret/translate.ts:339`) and apart from it, with the part's letter as its argument, so that doer, patient, manner and state stay apart. A constant for each pointer would need a rule that two of them are one, and the share's `part` is by its row "not the participant".
   - `src/interpret/read-terms.ts:128`: `shareEvents` stores the event's reading on these pointers too (`names` `part`, 63; the field in `src/interpret/types.ts`). For a `g` pointer, the bound word is the participant.
   - `throughAntecedent` (`src/interpret/steps.ts:29`) turns the pointer into the event's verb before anyone looks. It has 46 call sites, so add a second function that stops at such a pointer, and use it in `translate.ts` (284, 293, 481) and `src/interpret/match.ts` (323-324).
   - `match.ts:389`: a third branch, the same part of the same event, as the share's branch does it. Without it a question's `zwuzur` would not fit the log's.
   - The functor joins `RESERVED` (`src/interpret/translate-helpers.ts:18`), and the row goes beside `pointer.share` (`src/grammar/pronouns/pointers.ts:246`), with one for the content pointers in `src/grammar/roles/parts.ts`.
   - After `dugedel vayebel. zwuzur veruvol.`, a later `zwuzer` is the same person, and `zayeber veruvol.` is *unknown*.
8. ***Is walking*** (decision 3). State the rule on `predication.md#in-progress`, and write the story that builds it. Under (b), say on the page that neither gives the other, and write no story.
9. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/interpret/translate.ts`, `src/interpret/translate-ability.ts`, `src/interpret/translate-speech-acts.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/read-terms.ts`, `src/interpret/types.ts`, `src/interpret/steps.ts`, `src/interpret/match.ts`, `src/interpret/log.ts`, `src/agent/permissions/check.ts`, `src/agent/permissions/command.test.ts`, `src/grammar/intention/ability.ts`, `src/grammar/plurality.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/roles/parts.ts`, `src/grammar/predication/core.ts`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/beginner/predication.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/meta/solver.md`, `docs/meta/agent-permissions.md`, and the test beside each.

## Definition of Done

- Each row of the table under *State at the refill* is a test with the answer in its last column, decisions 2 and 5 as ruled
- `npm test -- src/interpret/translate-ability.test.ts src/interpret/translate-speech-acts.test.ts src/interpret/match.test.ts src/interpret/log.test.ts src/agent/permissions/command.test.ts`
- Each ruling is stated on its grammar page, and a page's section stamp is confirmed
- `npm run engine-diff -- --diff` changes only the sentences of these cases
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`
