---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [
    "resume-antecedent-label"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine",
    "learner"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes nine follow-ups in what the parser and the reader make of a sentence, in how the realizer writes it back, and in the wizard game: a denied or listed adjective that is lost inside a hinge's clause, hooks that come back on another noun, a date written twice, and a game player whose body comes from their name.

Parts, in order: Part 1, A denied or listed adjective is the predicate in every clause; Part 2, What a genitive hook and a `/w/` restrictor's neighbour belong to; Part 3, A date on MAY and NOTIONAL, written back; Part 4, A test for a stance join's label; Part 5, The wizard game.

Readings settled from the pages, to check in review: a chain of two *used by* hooks nests (`social-ties.md#genitive`); a hook right after a list's join belongs to every item, in a hosted list too (`list-structure.md#a-word-for-the-whole-list`); *never very sleepy* and *very much never sleepy* differ by the order of the two words (`very-and-slightly.md#grading-a-quality`); and in the game a door is not the subject of its own opening, so *does the door open?* with the door as subject is something the game can't read (`no-subject.md`). One form stays as it is until the user settles it, in the idea `genitive-after-shared-adjective.md`.

`resume-antecedent-label` also edits `plainWord` in `src/realize/terms.ts` (Part 2 here changes the order of its words, that story the label of a resume) and `src/interpret/read.ts`. Neither waits on the other: the one built second reads the other's diff first.

## Part 1: A denied or listed adjective is the predicate in every clause

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** language, engine. **Effort:** `medium`.

**Items:**

- 2026-12-22 (`generic-ui-two-applications`, phase 1): inside a hinge's clause, a pointing word with a denied kind (`thebem blarl zwer ganozal gul.`, *only if E is not an animal*) reads with the denied list as a detail on the noun (`unit:gCoord`) and no predicate, so the clause claims nothing; alone, `zwer ganozal gul.` and, in the same clause, `zwer ganozal.` read with it on `/g/`. Put it on `/g/` there too, in the reader (`src/interpret/read.ts`; the site was not traced), then drop the workaround `conditionClaim` in `src/generic-ui/narrow.ts`.
- 2026-12-23 (`wizard-descriptions`, phase 1): a denied or listed adjective after a tag pronoun reads as a description and not as what is said: in `zwal dwol velobal thebem blarl zwor gelazem gul.` the hosted clause has an empty `predicate` and the *not* list as an adjective on `zwor`, where `zazozon gohovam gul.` has it as the predicate. `qualitiesOf` (`src/game/live.ts`) works around it. Read it as the predicate in `src/interpret/read.ts` when the clause has no verb and no other predicate, then drop the workaround.

**State at the refill:**

- Items 43 and 57 hold, and they are one gap, wider than either says: it is in the parser, not in `src/interpret/read.ts`, and neither the pointing word nor the tag pronoun matters. `node scripts/reading.mjs 'zazozon vowurol thebem blarl zalazun gelazem gul.'` gives the hinge's clause `z zalazun (named) {adjective unit:gCoord of list gul(…)}` and no predicate, with a plain name; so does `zuwen vudurul darn zalazun gelazem gul.`. Alone, `zazozon gohovam gul.` has it as the predicate.
- The same gap before a hinge refuses the sentence: `zazozon gohovam gul thebem blarl zalazun vowurol.` is rejected as a short reply with no subject and predicate, though `zazozon gohovam thebem blarl zalazun vowurol.` reads; and `zazozon gohovam gelazem gal thebem blarl …` takes the list as a detail of the noun.
- The cause: `mergeAdjLists` (`src/parse/sentence-build.ts:801`) puts every joined `/ɡ/` list after a noun on that noun's package, and only the first branch of `disambiguateClause` (line 123) takes it off again as the predicate. That runs in `splitClause` (line 248) over the whole unit run before it is split at the stand-in, so it misses a dependent's clause (`splitAtStandIn`, line 80, builds it with `splitResolved` alone) and a main clause that has a dependent after it. `markPredicateAdj` (line 309), which runs on each clause, skips a package with an `adjCoord`.
- `predication.md#property-is-adj` settles it: a noun and its `/ɡ/` word with no verb are the claim; no page makes a hosted clause differ.
- Tried on a scratch copy: all of the sentences above read with the list as `pred`, `zazozon vehohel thovam blarl zalazun gelazem gul hual.` reads as *never* (`read-never.ts`), each round-trips, and none of the 4,281 one-line sentences in backticks on the grammar pages changed its reading. With both workarounds dropped too, `two-applications.test.ts`, `descriptions.test.ts`, `host.test.ts` and `place.test.ts` passed.

**The change.**

1. In `src/parse/sentence-build.ts`, move the first branch of `disambiguateClause` (the verbless noun with an `adjCoord`, with only `/h/` and `/th/` words around it) into a function of its own over a clause's `units`, `splitPredicateList(clause)`, and call it in `splitResolved` (line 253) between `foldBlankAdjs` and `markPredicateAdj`. It then runs on each clause after the split, so one place covers a sentence, a dependent and a main clause before its dependent.
2. In what stays of `disambiguateClause`, return the units unchanged when the package has an `adjCoord` (at the test `pkg.adjs.length !== 1`): without that, a list with one member (`gelazem gul`) is split there and loses its join. Correct the comment on `markPredicateAdj` (line 305), which says a dependent's clause is not disambiguated.
3. Drop the workaround `conditionClaim` in `src/generic-ui/narrow.ts:91`: at its one call (line 109) keep only its guard, a claim with no verb, predicate or detail says nothing, so `about` returns undefined.
4. Drop the workaround `qualitiesOf` in `src/game/live.ts:46`: its one caller (`src/game/host.ts:389`) loops over `claim.predicate`, and the import at `host.ts:20` loses the name.
5. Tests: in `src/parse/parse.test.ts` (*parse — /ɡ/ join fences*, near line 449), that `zazozon vowurol thebem blarl zalazun gelazem gul.` has a `gCoord` unit in the dependent's clause and `zazozon gohovam gul thebem blarl zalazun vowurol.` one in the main clause. In `src/interpret/read-audit.test.ts`, beside the `predication.md#property-is-adj` cases (line 331), the predicate of both, of `zwal dwol velobal thebem blarl zwor gelazem gul.`, and of `zazozon vowurol thebem blarl zalazun gelazem guzemel gal.`.

**Files:** `src/parse/sentence-build.ts`, `src/generic-ui/narrow.ts`, `src/game/live.ts`, `src/game/host.ts`, `src/parse/parse.test.ts`, `src/interpret/read-audit.test.ts`.

## Part 2: What a genitive hook and a `/w/` restrictor's neighbour belong to

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** language, engine. **Effort:** `high`.

**Items:**

- 2026-12-23 (`realizer-new-member-walk`, phase 1): the realizer writes a genitive hook in another bracket than the parser's gloss, so the text fails as `gap:noSpell`, *gloss does not round-trip*, with a name or a new member as the owner: a chain of two (`zodozel om blazozon om blalazun vowurol.`: the parser glosses the hooks side by side, the realizer nests them), one after a hosted list's join (`zazozon vowurol el blodozel blogozel bal om blazozon.`: the view puts it on the last member, the gloss after the join), and one on a join with no items (`zal godozel om blazozon vowurol.`: the view puts it on the claim, the gloss in the subject's bracket). Settle from `social-ties.md#genitive` which noun each hook belongs to, then bring the reader (`src/interpret/`), the gloss and `termHook` (`src/realize/terms.ts`) in line.
- 2026-12-23 (`realizer-short-reply-said-parts`, phase 1): the realizer writes a `/w/` restrictor before a degree word in the other order, which reads differently: `zodozel wal welazem guzemel vowurol.` comes back as `zodozel welazem wal guzemel vowurol.` (verdict `different`), and so does the reply `zodozel guzemel vowurol. wal welazem.` The adjective's writer (`src/realize/terms.ts`) always puts its degree words before its restrictor, and the view keeps the two in separate lists (`details`, `frames`) with no order between them. Find what the reader tells apart, and keep it in the view.

**State at the refill:**

- Item 61 holds, all three forms. The chain (`zodozel om blazozon om blalazun vowurol.`) and the hosted list (`zazozon vowurol el blodozel blogozel bal om blazozon.`) give `gap:noSpell`; the join with no items (`zal godozel om blazozon vowurol.`) gives `gap:noRule`, *claim detail hookJob:genitive*, not `noSpell` as the item says. More forms of the same faults fail: a chain with an adjective (`zodozel om blazozon gelazem om blalazun vowurol.`) or after a list; `zual godozel om blazozon vowurol.`; a list hosted by a relation word (`zazozon hedam bledavol blezahol bal om blazozon vehohel.`); an extra-noun hook after a hosted list's join (`zazozon vowurol el blodozel blogozel bal el blohahal.`). The faults:
  - `attachLeft` (`src/parse/gloss-structure.ts:215`) puts each pair in the bracket of the last node, so a second pair stands beside the first. The reader (`leftDetails`, `src/interpret/read.ts:332`) and the realizer nest it.
  - `sharedHookList` (`src/interpret/read.ts:472`) looks only at lists in a claim role, and only when the hook is the very next word after the join. A hosted list's hook so falls to the last member (`leftDetails`), and one after `godozel` falls to the claim.
  - The reading is wrong too, not only the spelling. `node scripts/reading.mjs probe` today: after `zual godozel om blazozon vowurol.`, `yel zodozel om blalazun vowurol.` is **yes**; after the hosted list, `yel zazozon vowurol el blodozel om blazozon.` is **unknown**.
- Item 67 holds: both texts give `trip: different`. The two orders mean different things, and in a clause the view already tells them apart: in `welazem wal guzemel` the degree is a detail of the restrictor's frame, in `wal welazem guzemel` of the adjective (`modifier`, `src/interpret/read-terms.ts:416`). Only the writer loses it. In a reply of `/w/` words alone the reader loses it: `readWReply` (`src/interpret/read.ts:989`) reads each word with a holder of its own, so `welazem wal.` and `wal welazem.` have the same said view, and `werulal wal.` gives `gap:noSpell` because its occasion is not found.

**Which word each belongs to, as the pages settle it:**

- A chain nests: `om` "belongs to the nearest noun before it (after that noun's `/ɡ/` words)" (`social-ties.md#genitive`), so in `zodozel om blazozon om blalazun` Alazun uses Azozon. The view is right, the gloss wrong.
- After a join, a hosted list's too, the hook is SHARED, each item's: "A hook right after the join word is SHARED, like an adjective there, and belongs to every item", and a list as the second noun of a relation word or hinge "reads as it does in a role" (`list-structure.md#a-word-for-the-whole-list`). The gloss is right, the view wrong.
- After a join with no items it names the range, with the kind before it: "With no items, it names the range that the join covers" (the same section, rule 2, where a SHARED word is "a `/ɡ/` word, or a hook and its `/b/`"). `zal godozel om blazozon` is *no dog of Azozon's*. It is never the claim's: `om` goes with a noun (`social-ties.md#genitive`). `zual om blazozon` already reads so. The gloss is right, the view wrong.
- After a list's SHARED adjective (`zodozel zogozel zal gamahum om blahelan vowurol.`) no page says which noun `om` belongs to, so this story leaves that form as it is: it fails to round-trip today and goes on doing so, and the last assertion of the test at `src/interpret/read-audit.test.ts:262` stays. The choice is the user's, in the idea `genitive-after-shared-adjective.md`.
- "Before a restrictor (`/h/` or `/w/`) it grades the restrictor as it grades an adverb" (`very-and-slightly.md#grading-a-quality`, row `restrictor.degree`), and a degree word "grades the word right after it". So `welazem wal guzemel` is *never, very much so* and `wal welazem guzemel` is *never very sleepy*.

**The change.** All of it was tried together on a scratch copy: every form above came back `trip: ok`, `round-trip -- --check` held (ok 2474 → 2474), and of 17 test files near the change one assertion failed, the one the scratch copy also changed for a list's SHARED adjective, which this story leaves alone.

1. `src/parse/gloss-structure.ts`: in `unitListNodes` (276), keep the node of the hook pair just emitted and the unit index right after it. When the next unit is an `onLeft` pair at that index, `attachLeft` (215) puts it inside the landmark (last kid) of that pair, however deep the pair sits, by walking the last kids down to that very node. Compare by node identity, not by shape: `[z-dog | [g-like | bl-cat] | [used-by | bl-Azozon]]` must stay as it is. Any unit between the two pairs ends the chain.
2. `src/interpret/read.ts`, `sharedHookList`: take the unit and its clause. Find the join from the unit before the hook: the last part's join of a noun phrase, or the bound join of a word's hosted list. It is the hook's list when the hook is the very next word after that join, or, for a `genitive` job on a join with no items, when only that part's `shared` words (its kind and adjectives) stand between. On a join with items, an adjective between the two leaves the reading as it is now. Then look for the list term with that join among the claim's roles and predicate and, through `hosted`, list members and details, every term under them and under the claim's details (the unit before has already been read and placed there). Update the doc comment.
3. In `readHook` (435-438), when the list's `parts` carry `shared`, add the detail to the last part's `shared` as well as to `sharedDetails`; else `listGloss` stops at *a list whose SHARED words are not all on a part* (`src/realize/lists.ts:236`). The assertion at `src/interpret/read-audit.test.ts:274-276` does not change.
4. `src/realize/lists.ts:275-278` and `src/realize/terms-list.ts:76`: on a landmark list (`style.landmark`), write a SHARED extra-noun hook inside the list's bracket, not after it, and allow its `onLeft` there, as the parser glosses it (`[at | [bl-dog | bl-cat | b-and | [at | bl-house]]]`). Without this, step 2 turns the `el` form's `noSpell` into a `noRule`.
5. `src/realize/terms.ts:286` (`plainWord`): write `...restrictor` before `...degrees`. The restrictor's own degree words come from its frame (`restrictorOnAdjective`, 342). Reword that function's comment (338), which says the adjective's other `/w/` words go before the occasions.
6. `src/interpret/read.ts:989` (`readWReply`): one holder for all the words, its frames and details pushed once after the loop, so `modifier` sees the word before, as in a clause.
7. `src/realize/frames-occasion.ts`, for a `lexReading:restrictor:nextDescriber` frame, which stands in a clause only in such a reply: in `restrictorPieces` (58) return its degree words and leaf as separate pieces, with no bracket (the parser glosses the reply `w-very | w-never`), and write its occasions with `degreeLeaf`, not `occasionWord` (an `/h/` adverb's writer); in `occasionFrame` (105) push it to `slots.early`, since `loneDegree` (`src/realize/details-adverb.ts:42`) writes the adjective's degree word in `before`, ahead of `restrictors`. Line 115 then has no use.
8. Tests. In `src/parse/morph-gloss.test.ts`, the chain's gloss, with and without an adjective on the middle noun, and the `gewem blogozel om blazozon` gloss unchanged. In `src/interpret/read-audit.test.ts`, the hosted list, the relation word's list, and `zal` / `zual godozel om blazozon` as SHARED. In `src/realize/variants-genitive.test.ts`, every genitive form of *State at the refill* comes back as written. In `src/realize/terms-list.test.ts`, the `bal el blohahal` form. In `src/realize/replies.test.ts`, `zodozel guzemel vowurol.` with `wal welazem.`, `welazem wal.`, `werulal wal.` and `werulal wal welazem.`. In `src/realize/frames-occasion.test.ts`, `wal welazem guzemel`, `welazem wal guzemel` and `werulal wal welazem guzemel`.

Leave the solver as it is. It has no row for a kind with a further detail (`universalBody`, `src/interpret/translate-body.ts:79`, returns `noRow` when `instance.details` is not empty), so after step 2 `zual` / `zul` + kind + `om` is left as `noRow` and its questions answer `unknown`. That takes away the wrong *yes* above, and with it two right answers (*yes* to `yel zodozel om blazozon vowurol.` after `zual`, *no* to `yel zogozel om blazozon vowurol.` after `zul gogozel om blazozon vowurol.`). A row for it is work of its own, best after `solver-universal-set-step`, which reshapes that function; record it as a follow-up.

**Files:** `src/parse/gloss-structure.ts`, `src/parse/morph-gloss.test.ts`, `src/interpret/read.ts`, `src/interpret/read-audit.test.ts`, `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/realize/terms-list.test.ts`, `src/realize/terms.ts`, `src/realize/frames-occasion.ts`, `src/realize/frames-occasion.test.ts`, `src/realize/variants-genitive.test.ts`, `src/realize/replies.test.ts`

## Part 3: A date on MAY and NOTIONAL, written back

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** engine. **Effort:** `medium`.

**Items:**

- 2026-12-22 (`engine-follow-ups-2026-12-22`, phase 1): a date after MAY or NOTIONAL (`zazozon thomam bl_#22,7 vowurol.`, `zazozon theyum bl_#22,7 vowurol.`, dated-channel.md#counting-from-now) dates the event in the reader (`channelDate`, `DATED_STANCE_KEYS` in `src/interpret/read.ts`), but the realizer writes the date twice (`zazozon thomam bl_#22,7 h_#22,7 vowurol.`, `npm run realize -- view` gives `trip: different overlay:may:th`), since `channelDateDetails` in `src/realize/grounds-offset.ts` counts only channels and PLAN as dated frames; and the translator writes no `at(Id, When)` for them, since row 93 (`channelFacts`, `src/interpret/translate-say.ts`) is written for channels and PLAN only. Count MAY and NOTIONAL as dated frames in `channelDateDetails`, and decide whether row 93 covers them.

**State at the refill:**

- Item 19 holds: `npm run realize -- view 'zazozon thomam bl_#22,7 vowurol.'` writes `zazozon thomam bl_#22,7 h_#22,7 vowurol.`, `trip: different`, and the same for `theyum`; `reading.mjs probe --program` has no `at(…)` for either, where `zazozon thagom bl_#22,7 vowurol.` has `at("t:0.0",cd("22","7"))`.
- Row 93 covers them. `dated-channel.md#counting-from-now` says of both what it says of PLAN: "After MAY `thomam`, and after NOTIONAL, a date dates the event too". The fact is data that no rule reads, so writing it claims nothing.
- Tried on a scratch copy: both round-trip (`trip: ok`), both programs gain `at("t:0.0",cd("22","7"))` and nothing else, and `translate-holder.test.ts`, `translate.test.ts`, `grounds-offset.test.ts` and `frames-stance.test.ts` passed.

**The change.**

1. Export `DATED_STANCE_KEYS` from `src/interpret/read.ts:244` and use it in `channelDateDetails` (`src/realize/grounds-offset.ts:52`) in place of its test for `overlay:plan:stance`, so the reader and the realizer share one list. Files under `src/realize/` already import `../interpret/read.js`. Say MAY and NOTIONAL in that function's comment.
2. Tests: `zazozon thomam bl_#22,7 vowurol.`, `zazozon theyum bl_#22,7 vowurol.` and `zazozon thomam h_#22,7 vowurol.` in the texts of `src/realize/grounds-offset.test.ts:25`.

The item's other half, row 93's `at` fact for the two words, is a step of the group *The solver: sets and lists in one clause, and a denied landmark* (story `permissions-follow-ups-2026-12-23`, Part 2), which owns `src/interpret/translate.ts`. Neither half waits on the other.

**Files:** `src/interpret/read.ts`, `src/realize/grounds-offset.ts`, `src/realize/grounds-offset.test.ts`.

## Part 4: A test for a stance join's label

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** engine. **Effort:** `medium`.

**Items:**

- 2026-12-23 (retro of forms-opaque-codes.md): no test covers the label of a stance join in `src/interpret/labels.ts` (the `stance` case, through `standaloneJoinGloss`): it was looked up by letters with a job, so it always came back empty until phase 2 of the story fixed it. Add a case to `src/interpret/labels.test.ts` that reads a stance join's label from its series job.

**State at the refill:**

- Item 49 holds: the `stance` case of `fromValues` (`src/interpret/labels.ts:86-89`) ends in `standaloneJoinGloss(v["series"])`, and the two stance cases of `src/interpret/labels.test.ts` (*reported*, *likelihood*) return before that line. Run today, `zazozon vowurol thuel.` reads one stance frame, `joinSeries:anythingBut:standalone` with `series` `anythingBut`, and its label is `anything goes`.

**The change.**

1. In `src/interpret/labels.test.ts`, in the `cases` of *one frame of every family that reads from a sentence*, after the `likelihood` line, add `["zazozon vowurol thuel.", "stance", "anything goes", "joinSeries:anythingBut:standalone"],`. A lookup that comes back empty gives `stance`, so the case fails on the old fault. Use `thuel`, not another vowel: its label is also what `verb-and-stance-joins.md#standalone-stance-joins` says it means. The labels of `thal` (*none*), `thel` (*no options*) and `thual` (*everything*) are the noun join's readings, not the page's, and a test should not pin them.

**Files:** `src/interpret/labels.test.ts`

## Part 5: The wizard game

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none (`wizard-quest-models` is on `main`). **Areas:** learner. **Effort:** `medium`.

**Items:**

- 2026-12-23 (`wizard-log`, phase 2): *Is the door open?* asked with the door as the subject (`yel zoher vohel.`) gets *No* while the door is open: `isLive` in `src/game/host.ts` reads a state verb's thing only from the object, and takes the subject as a doer. Decide from `clause.md` whether a thing may be the subject of its own opening, then answer it from the thing's state or say the game can't read it.
- 2026-12-23 (`wizard-descriptions`, phase 1): the player's body in the wizard game comes from their name: `buildWorld` (`src/game/scene.ts`) gives the player's entity the root of the learner's name, and `traitsOf` (`src/game/objects.ts`) reads its traits from that root, so a learner named by a food can be eaten and one with no name set is no animal. Give the player's entity the person root and keep the name in `name`.
- 2026-12-23 (`wizard-quest-models`, phase 1): in the wizard game, what the player is depends on their name. `buildWorld` (`src/game/scene.ts`) makes the player's `root` their name root, or the speaker special when none is set, and `traitsOf` (`src/game/objects.ts`) reads traits from it, so *pay me*, said to the guard who holds the money, is refused with *You cannot take money* for a player with no name or one named by the hibiscus root, and works for one named by the `conjure` root. Give the player the root of what they are (`conjure`, as `src/game/descriptions.test.ts` and `src/game/quest-model.ts` do) and keep the name in `name`, then check that lines about the player still say *you* and their name.

**State at the refill:**

- Item 55 holds on `main`: after the guard opens the door, `yel vohel doher.` gets `yaol.` and `yel zoher vohel.` gets `yuol.` `isLive` (`src/game/host.ts:319`) takes a `THING_STATES` verb only with no subject (line 329), so the question goes to `happened` (line 353), which looks for an act of the door's.
- Item 56 holds on `main`: the player's traits are `animate` and `person` false with no name, with the name root of *hibiscus* and with that of *cookie*, which is `edible` too; with the `conjure` root both are true and `edible` is false. `buildWorld` (`src/game/scene.ts:73`) writes `root: playerRoot`.
- Item 68, added from `wizard-quest-models` while the refill ran, is item 56 met again, with the *pay me* case; one fix settles both.

**The change.**

1. (Item 55) A thing is not the subject of its own opening: `/z/` is who acts, and what is acted on keeps `/d/` when no one is named (`no-subject.md`, *Leaving out who acts*: *English makes the one acted on the subject; Ageben keeps their letter*). So `yel zoher vohel.` asks whether the door opens something, and the door's state is no answer to it. In `accepts` (`src/game/host.ts:574`), name a part the game cannot read when a question has a `THING_STATES` verb, a subject that is not animate (`traitsOf`), and no object; the part's text says that the thing opened goes under `/d/`. The turn is then beyond the game, which leaves the world as it was, in place of a *No* that a learner takes for the door's state. `Did the guard open?` with an animate subject stays with `happened`.
2. (Item 56) In `buildWorld`, give the player's entity `root: lex.root("conjure")` (the wizard, a `person` row) and keep `name: playerRoot`. Of the person roots take this one, as `descriptions.test.ts:143` and `quest-model.ts:98` already build their player with it, and it is what the player is. Rename the parameter to `playerName`, with its comment and the one at `src/game/engine.ts:48`; the engine's option keeps its name, which `WizardSandbox.vue` passes.
3. (Item 56) Check what read the player by the name root: a line about the player still says *you* in English and the name in Ageben (`generate.ts:96` to 105 read `name`), a noun for the wizard now finds the player (`byRoot`, `src/game/host.ts:164`), and the application's lookup by name still works (`application.ts:72`).
4. Tests in `src/game/engine.test.ts`: `yel zoher vohel.` is beyond and `yel vohel doher.` still *yes* on an open door; *pay me* said to the guard who holds the money works with no name and with the name roots of *hibiscus* and *cookie*, and *eat* on the player is refused with each.

**Files:** `src/game/host.ts`, `src/game/scene.ts`, `src/game/engine.ts`, `src/game/engine.test.ts`

## Definition of Done

- Part 1: `npm test -- src/parse/parse.test.ts src/interpret/read-audit.test.ts src/interpret/read-never.test.ts src/interpret/read-reply.test.ts`
- Part 1: `npm test -- src/generic-ui/two-applications.test.ts src/game/descriptions.test.ts src/generic-ui/host.test.ts` (unchanged, with the workarounds gone)
- Part 1: `npm run engine-diff -- --diff` (expected: only a verbless clause with a joined `/ɡ/` list, inside a dependent or before one; refused ones now parse)
- Part 1: `npm run round-trip -- --check`
- Part 2: `npm test -- src/parse/morph-gloss.test.ts src/interpret/read-audit.test.ts src/realize/terms-list.test.ts src/realize/frames-occasion.test.ts src/realize/variants-genitive.test.ts src/realize/replies.test.ts`: the new cases
- Part 2: `npm test -- src/interpret/read-degree.test.ts src/interpret/read-reply.test.ts src/interpret/solve-replies.test.ts src/interpret/match.test.ts src/interpret/translate.test.ts` pass with no edit
- Part 2: `npm run -s realize -- view` on the texts of *State at the refill*: `trip: ok` on each
- Part 2: `node scripts/reading.mjs probe FILE`: after `zazozon vowurol el blodozel blogozel bal om blazozon.`, both `yel zazozon vowurol el blodozel om blazozon.` and the same with `blogozel` are `yes`; after `zual godozel om blazozon vowurol.`, `yel zodozel om blalazun vowurol.` is `unknown`; after `zodozel om blazozon om blalazun vowurol.`, `yel zodozel om blalazun vowurol.` stays `unknown`
- Part 2: `npm run engine-diff -- --diff`: differences only in texts with a hook pair right after another pair (gloss), a hook right after a list's join, or after the kind of a join with no items (reading), or a `/w/` restrictor with another `/w/` word (reading of a reply, realization)
- Part 2: `npm run round-trip -- --check`
- Part 3: `npm test -- src/realize/grounds-offset.test.ts`
- Part 3: `npm run realize -- view 'zazozon thomam bl_#22,7 vowurol.' 'zazozon theyum bl_#22,7 vowurol.'` (`trip: ok`)
- Part 3: `npm run engine-diff -- --diff` (expected: `realize` values of sentences with a date on MAY or NOTIONAL; no `solve` verdict changes)
- Part 3: `npm run round-trip -- --check`
- Part 4: `npm test -- src/interpret/labels.test.ts` passes, and fails on the new case when line 89 of `labels.ts` is made to return `undefined`
- Part 5: `npm test -- src/game/engine.test.ts` the two behaviours above
- Part 5: `npm test -- src/game/descriptions.test.ts`, `npm test -- src/game/quest-model.test.ts`, `npm test -- src/game/application.test.ts` pass with no edit
- `npm run verify -- --changed`
