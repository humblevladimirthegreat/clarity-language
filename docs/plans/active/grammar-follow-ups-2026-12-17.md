# Handoff: grammar-follow-ups-2026-12-17

**Status:** IN PROGRESS, 2026-12-18, phase 1 done.
**Landable cut:** C10: D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D28, D29, D30, D31, D32, D33, D34 and D35 hold through it.

Story: `grammar-follow-ups-2026-12-17.md`. Phase 1 did C11 (the shape respell) itself, ran C1, C2 with C3, C5 with C6, and C7 to C10 as leaves, merged them, ran the generators and the full verify, and fixed what it found. C4 (Part 9) is not merged: its wider check fails on one row whose fix is a realizer change, now cluster C12. Left: C4 with C12, C13 (Part 10's leftover verdict entries), and the close.

## Work map

The `D` ids follow the story's `## Definition of Done` bullets in order.

- D1, D2, D3 (Part 1): C1, hold.
- D4, D5, D6 (Part 2): C1, hold.
- D7, D8, D9, D10 (Part 3): C11, hold.
- D11, D12, D13, D14 (Part 4): C7, hold.
- D15, D16 (Part 5): C1, hold.
- D17, D18, D19 (Part 6): C3, hold.
- D20, D21, D22 (Part 7): C8, hold.
- D23, D24, D25 (Part 8): C7, C8, C9, C10, hold.
- D26, D27 (Part 9): C4 with C12, open.
- D28, D29 (Part 10): C2, hold; C13 drops the verdict entries the new split left redundant.
- D30, D31, D32 (Part 11): C5, hold.
- D33, D34, D35 (Part 12): C6, hold.
- D36 (`verify --changed`): C14, the close, open.

- C1 (D1, D2, D3, D4, D5, D6, D15, D16): landable.
- C2 (D28, D29): landable.
- C3 (D17, D18, D19): landable.
- C4 (D26, D27): not landable (its prefer test fails until C12's realizer fix).
- C5 (D30, D31, D32): landable.
- C6 (D33, D34, D35): landable.
- C7 (D11, D12, D13, D14): landable.
- C8 (D20, D21, D22, D23, D24): landable.
- C9 (D25): landable.
- C10 (D25): landable.
- C11 (D7, D8, D9, D10): landable.
- C12 (D26, D27, with C4): landable.
- C13 (D29 clean-up): landable.
- C14 (D36, the close): landable.

## Done items that hold

- D1, D2: the leaf C1's `--check` runs (`1 files, 13 rows, 0 findings`; `75 files, 1173 rows, 0 findings`), and the phase's full verify.
- D3, D4, D9, D16, D25, D31, D34: the phase's full verify (its test job); only the reader sweep failed there, fixed and rerun green (`src/interpret/sweep.test.ts`).
- D5: `grep -rc 'the rule rejects a shape'` prints 0 for every file, after `unassigned-rows --write` and `--render --write`.
- D6, D10, D14, D18: `grammar-rows --render` up to date, every stale stamp confirmed (phase 1's last render).
- D7: the greps print no shape use. D8, D11, D17: the full verify's grammar rows job.
- D12, D13, D21, D23: the leaves' `--prose` and `--teaching` runs (0 with no verdict, 0 quoted cites with no teaching witness); `dependents.md` lost no absolute sentence when its added example came out again.
- D15: `node scripts/parse.mjs --rejections 'zogozelx g+2%,300 vehohel.'` prints `ERROR [percentNotLast]`.
- D19, D32, D35: `npm run engine-diff -- --diff` shows no changed reading, only added or removed doc examples (the `yel` cells of `fill-ask-jobs.md`); the item 23 sentence is in no doc example.
- D20: the three `yel … blar` probes give `bl-wh`. D22: `lint:ageben` on the two pages.
- D24: the three `pending` entries are cites; `src/grammar/intention/core.ts:315` reads `pending: []`.
- D28, D29: `grammar-absolutes.test.ts` passes; `grammar-rows -- --rulings --check --render --prose` exits 0.
- D30: `grep -c ',point-back-hook,' data/closed-words.csv` prints 7. D33: the `darl … varn` sentence glosses with no error.

## Closed files

- `src/grammar/check.ts`
- `src/grammar/check.test.ts`
- `scripts/grammar-rows.ts`
- `src/grammar/render-reserved.ts`
- `src/grammar/render-reserved.test.ts`
- `src/grammar/render.ts`
- `src/grammar/render.test.ts`
- `src/grammar/types.ts`
- `src/grammar/expand.test.ts`
- `src/parse/number-body.ts`
- `src/parse/number-body.test.ts`
- `src/parse/invalid-forms.test.ts`
- `src/parse/enforce-rows.test.ts`
- `src/parse/enforce-word.ts`
- `src/parse/enforce-bind-rows.test.ts`
- `src/grammar/numbers/measures.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/numbers/core.ts`
- `src/grammar/numbers/markers.ts`
- `src/grammar/numbers/special-values.ts`
- `src/lint/grammar-absolutes.ts`
- `src/lint/grammar-absolutes.test.ts`
- `data/closed-words.csv`
- `docs/grammar/intermediate/in-clause-hooks.md`
- `src/parse/sentence-build.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/parse.test.ts`
- `docs/grammar/advanced/stand-in-roles.md`
- `src/grammar/topic.ts`
- `src/grammar/dependents/linkers.ts`
- `src/grammar/spans/words.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/restrictors/core.ts`
- `src/grammar/feelings/more.ts`
- `src/grammar/endings.ts`
- `src/grammar/spans/islands.ts`
- `docs/grammar/beginner/fill-ask-jobs.md`
- `docs/grammar/beginner/joins.md`
- `docs/grammar/beginner/dependents.md`
- `docs/grammar/cheat-sheets/talking.md`
- `src/grammar/joins/lists.ts`
- `src/grammar/dependents/stand-ins.ts`
- `src/grammar/comparatives/core.ts`
- `src/grammar/sakes/bars.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/plurality.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/relations/core.ts`
- `src/grammar/relations/same-role.ts`
- `src/grammar/sakes/core.ts`
- `src/grammar/feelings/core.ts`
- `src/grammar/predication/core.ts`
- `src/grammar/speech/turns.ts`
- `src/grammar/spans/core.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/pronouns/tags.ts`
- `src/grammar/roles/core.ts`
- `src/grammar/comparatives/arity.ts`
- `src/grammar/joins/universals.ts`
- `src/grammar/hooks/joined.ts`
- `src/grammar/hooks/discourse.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/relations/as-of.ts`

## Clusters left

1. **C4 with C12: Part 9 and the realizer fix it needs (D26, D27).** `src/round-trip/prefer-witnesses.ts` and `src/round-trip/prefer-witnesses.test.ts` (C4's change, committed as `65b1e7b25` on the branch `unit/grammar-follow-ups-2026-12-17.C4`, worktree `/workspaces/clarity-language/tmp/worktrees/grammar-follow-ups-2026-12-17.C4`, kept for this: take it with `npm run unit-worktree -- merge C4`, or redo it from **Facts** if it is gone), `src/realize/replies.ts` (`saidPart`), `scripts/lib/test-doc-reads.json` (generated). Then `npm run -s round-trip -- --prefer` over every file (0 failing), `npm run round-trip -- --lower`, `npm run test-doc-reads -- --write src/round-trip/prefer-witnesses.test.ts`, and the decision's commit and ledger line (**Decisions settled**).
2. **C13: Part 10's leftover verdict entries (D29).** Drop the entries listed under **Open files** and **Facts** from `src/grammar/fill-ask.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/residue/core.ts`, `src/grammar/knowing/moods.ts`, then run `npm run -s grammar-rows -- --rulings --check --render --prose` and `--summaries`.
3. **C14: the close (D36).** The style tail on the prose this story wrote (`joins.md#right-close`'s new sentence, the sentence after line 151 of `stand-in-roles.md`), then the landing.

Left to another story: the two `noTeaching` reasons of `src/grammar/questions/core.ts` (lines 72 and 190) and its two `summaries.noise` entries the split left redundant (a follow-up), since `realizer-follow-ups-2026-12-17` edits that file.

## Open files

- `src/grammar/fill-ask.ts`: C13 drops the `summaries.noise` entries quoting ``(`yel zodozel om blar vowurol.`).`` (about line 295) and ``(`yel hewem blar zazozon vowurol.`).`` (about line 298). C12 edits no row here: `reading.shortReply` (line 37) is right, the realizer is wrong.
- `src/grammar/knowing/holder.ts`: C13 drops the second `prose.noise` entry that judges the same joined sentence (line 487 at `d75b1f9c1`, a few lines later since C8 added a cite to `holderSeamSpeaker`).

## Facts

- **C4's change** (`src/round-trip/prefer-witnesses.ts`): `preferWitnesses` takes every candidate that trips to itself (`candidates.filter`); `PreferRow.preferred` is `string[]` (`[]` on a problem row); each preferred form has its own `self` case, and every other accept witness a `toPreferred` case to the first preferred form it reads the same as; `preferLines` prints every preferred form; the header comment says so. `scripts/round-trip.ts` reads no `preferred`. The test adds a `written` stub with two self-tripping witnesses that read differently (both preferred, each its own `self` case, a third going `toPreferred` to the right one); the same-pair test expects `["zodozel vowurol."]`. With it, `round-trip --prefer speech/turns.ts` gives `sentence.leftEdge.Force` 20 cases and 10 preferred forms.
- **C12's bug.** With C4's change the wider check fails one row of 156: `reading.shortReply` (`src/grammar/fill-ask.ts:37`). Its `same` pair (about line 129) makes `zodozel om blalazun veruvol. zodozel om blazozon veruvol.` a preferred form; the accept witness `zodozel om blalazun veruvol. om blazozon.` reads the same, but the realizer writes it `… zodozel om blazozon.`, which reads differently and whose own trip is `gap:noSpell slot:newMember`. The cause is `saidPart` (`src/realize/replies.ts`): an `om` + `bl-` reply that replaces the earlier one must be written bare (`om blazozon.`). The same bug writes `yel zodozel om blar vowurol. om blazozon.` as `… zodozel om blazozon.` and `zodozel veruvol. zodozel om blazozon. om blalazun.` as `… zodozel om blalazun.`. The prefer test file fails (2 `toPreferred` cases) until the fix.
- **C13's other entries** (lines at `d75b1f9c1`): in `src/grammar/numbers/exponents.ts`, the `summaries.noise` entries quoting `(phone, room).` (about line 193) and ``(`yel hrar zodozel veruvol.`).`` (about line 195); the second `prose.noise` entry judging the same joined sentence in `src/grammar/residue/core.ts` (about line 284) and `src/grammar/knowing/moods.ts` (about line 141). Each joined sentence is backed, so each entry settles nothing; the checks pass with them, so this is clean-up. `src/grammar/hooks/in-clause.ts:498`'s `pending` entry stays (**Decisions settled**).
- **Landed names:** `CheckDeps.families?: readonly FamilyRow[]` (`src/grammar/check.ts`), passed by `scripts/grammar-rows.ts` from `GRAMMAR_FILES`; the no-spelling line *No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness.*; `Shape` holds `"binding"` for the antecedent-binding rows; `NumberBody.percentNotLast?: true` and the row `number.percentNotLast` (`src/grammar/numbers/measures.ts`, teaching witness `zogozelx g+25% vehohel.`), applied by `enforceWordRow` in `src/parse/enforce-word.ts`; the `point-back-hook` rows `inThere`, `there`, `fromThere`, `forThat` in `data/closed-words.csv`, and both point-back tables of `in-clause-hooks.md` marked `<!-- table-source: closed.pointBackHook -->`.
- `grep -c 'pending' src/grammar/comparatives/core.ts` counts lines holding the word (2 at the fork and now), so D24's *3 fewer* holds as the three entries gone.
- `src/parse/word-codes.ts` no longer has `HOOK_CODE_SETS` or `hookWordCode`; the code table (`src/parse/code-table.ts:83-84`) reads `closed.discourseHook` before `closed.pointBackHook`, so `er` keeps its code and gloss.
- A row's first cite sets the anchor of its class key, and `fillFromRows` fails when rows sharing a key differ, so the step 4 leaves kept most early cites (`classAnchor` on a row keeps the key's anchor when its first cite moves).
- **Part 8 step 4 record**, one line per reason judged (63 of 65; the two of `questions/core.ts` are left):
  - measures.ts sentence.hUnitRule.G clause.md#extra-nouns: kept: the quote states what a host is, which clause.md#extra-nouns is where the rule is stated; measures-and-percent.md#measure-phrases (already cited twice) shows the signed amount on a hosted `bl-` word but never restates the hosting rule, so no section there says the same rule to move it to.
  - measures.ts number.percent digitless-exponents.md#exponents: kept: the quote is the exponents section's own statement of `yo` and `yu` in its marker list; measures-and-percent.md#percent-and-percentage-points already carries the row's `yo` / `yu` quotes, so a move would only drop the cite, and the digitless-exponents sentence would lose its only verdict, which would then have to live in another file (numbers/exponents.ts).
  - spans/words.ts sentence.bodyClause.topicMarker topic.md#topic: moved to quote-contents.md#topic-quotes: the topic.md sentence only says where an `/x/` word goes; "A word as spelling takes the mention marker first: `glegol x[odoze] zalen gamezem.` …" shows the row's own form with its witness (spans-as-words.md#mention already cited); no other row needed the topic.md sentence, which has no absolute; `taughtAt` dropped, now the first cite
  - spans/islands.ts tone.scope.island tone-marks.md#showing-your-tone: moved to scope-islands.md#scope-islands: the section's cites already quote the island-mark sentence that shows `!{ hogugem zodozel gerulol }`; the tone-marks sentence stays backed by the speech/tone.ts rows; `taughtAt` dropped, now the first cite
  - endings.ts sentence.npPackage.Citation proper-names.md#name-instance--ln: moved to word-endings.md#named-n-beginner: "To make a name from a root, end the citation with `-n`." states the `-n` named reading in the section whose example is the bare name `azozon`; the proper-names sentence has no absolute and no other cite; `taughtAt` dropped, now the first cite
  - topic.ts resolve.topic.bound topic.md#topic: kept: what sets a topic (*only way*, *no other word*, *no voice of its own*) is stated at #topic; the four quoted sentences have no verdict but this row's, and #topic-pronoun does not restate them
  - topic.ts resolve.topic.bound topic.md#topic-question: kept: "Only `/x/` sets the topic" is stated there and backed by this row alone
  - topic.ts resolve.topic.bound universals-domains.md#generic-neighbors: kept: that `xeyen` makes the topic pronoun mean *one* is stated only there; topic.md#topic-pronoun shows no `xeyen` sentence
  - topic.ts topicUnbound topic.md#topic: kept: when no topic is set (start of talk, after a clear, one topic at a time) is stated at #topic, and its absolute sentences (*No topic at the start.*, *The middle sentence has no topic.* …) have no other verdict
  - topic.ts topicUnbound sentence-linkers.md#sentence-linkers: kept: the linker summary sentence (which linkers clear the topic) is where the inventory states it, and this cite is its only verdict on a page whose summaries linkers.ts judges; #topic-pronoun's restatement is already cited
  - clause/modifiers.ts sentence.turnWord.glAdj speech-moves.md#vocative: kept: where a call goes is stated at #vocative; left-bound-adjectives.md#left-bound-adjectives shows a call after `gl-` but does not say where it goes
  - clause/modifiers.ts sentence.gPackage.gPackage clause.md#adjectives-ɡ: kept: the first cite gives the class key `slot:adj` its anchor, which every `slot:adj` row must share (classes.ts throws "the grammar rows disagree" when it moves); longer-chains.md#complex-chaining already holds the row's own form
  - clause/modifiers.ts sentence.hUnitRule.gPackage clause.md#adjectives-ɡ: kept: same as sentence.gPackage.gPackage (shared `slot:adj` anchor)
  - feelings/more.ts reading.feelingStake how-you-feel.md#urge-landmark: kept: `a` has no landmark is stated there, and the section defers the `bl-` after `a` ("That use comes later"); its three quoted sentences have no other verdict
  - feelings/more.ts reading.feelingStake feelings.md#emotion-compose: kept: that `ae` and `ue` take no landmark is stated there; both quoted sentences have no other verdict
  - feelings/more.ts reading.feelingStake how-you-feel.md#urges: kept: the Directed column is stated at #urges; the summary sentence has no other verdict
  - spans/islands.ts islandClauseNested scope-islands.md#scope-islands: moved to scope-islands.md#clause-groups: #clause-groups already quotes "It is still the clause's one island, so none of the clauses inside holds braces of its own."; the general one-island sentence stays backed by the two other rows of islands.ts that cite it
  - src/grammar/joins/lists.ts sentence.gCoordPart.gJoinClose joins.md#right-close: moved to joins.md#negation-u: negation-u shows the row's own form (`gamahum gul`, a `/ɡ/` list closed by its join) as its teaching witness; the right-close sentence keeps its verdict through `sentence.unit.gCoord`, `gCoordPart` and `gPackage`; `classAnchor: "joins.md#right-close"` added so the class anchor stays where it was.
  - src/grammar/joins/lists.ts sentence.sharedAfterJoin.gPackage clause.md#adjectives-ɡ: moved to joins.md#right-close: the new right-close sentence *A `/ɡ/` word right after the join describes every item before the join* states the row's placement rule where its form is taught; the clause.md sentence stays backed by four rows of `clause/modifiers.ts`; `classAnchor: "clause.md#adjectives-ɡ"` added so the class anchor stays where it was.
  - src/grammar/joins/lists.ts sentence.unit.gCoord joins.md#right-close: kept: right-close is where the rule is stated (a row of stacking words needs no join, only the join shows a list); negation-u shows `gamahum gul` but does not state that rule.
  - src/grammar/joins/lists.ts sentence.gCoord.gCoordPart joins.md#right-close: kept: right-close states both quoted rules (only the join shows a list; a single denied word is a list of one with its join right after it); no later section restates them.
  - src/grammar/joins/lists.ts sentence.gCoordPart.gPackage joins.md#right-close: kept: *A row of them needs no join* is this row's own rule (a joinless `/ɡ/` row), stated only at right-close.
  - src/grammar/comparatives/core.ts sentence.npJoinClose.W joins.md#right-close: kept: right-close is where *the join is the only word that says how the items combine* is stated; comparatives.md#equatives-oe-shared-scale teaches the `/w/` marker but says nothing on what a join does.
  - src/grammar/plurality.ts word.plural.v plurality.md#associative: kept: the base rule (no -x means one) is stated only there; collectives.md#verbs-v says a plain verb leaves together or separately open, a different rule.
  - src/grammar/plurality.ts word.plural.g plurality.md#associative: kept: the base rule is stated only there; collectives.md#adjectives-g's "Without -x" sentence says the adjective leaves each or pile open, a different rule.
  - src/grammar/plurality.ts word.plural.y plurality.md#associative: kept: the base rule is stated only there; collectives.md#vocatives-y has no sentence on a call without -x.
  - src/grammar/plurality.ts word.plural.x plurality.md#associative: kept: the base rule is stated only there; topic.md#topic-groups says only what -x on the topic word does.
  - src/grammar/plurality.ts word.plural.x collectives.md#where-x-sits: moved to topic.md#topic-groups: "`-x` on the topic word makes the group the topic" says the same rule and the row already cites it, so the where-x-sits cite and its reason (a copy of the associative one) are gone; the where-x-sits sentence holds no absolute and needs no verdict.
  - src/grammar/plurality.ts word.plural.th plurality.md#associative: kept: the base rule is stated only there; holder.md#naming-a-holder says only how a holder word ends.
  - src/grammar/plurality.ts word.plural.th collectives.md#where-x-sits: moved to holder.md#naming-a-holder: "The holder word ends the way a noun for that person would:" (with its associative -x table row) says the same rule and the row already cites it, so the where-x-sits cite and its reason are gone.
  - src/grammar/plurality.ts shared.collective collectives.md#verbs-v: moved to collectives.md#adjectives-g: the section's "**Related form:** who is in the set uses -x on the noun" gives the noun half of the noun-versus-verb contrast for the adjective, beside the -x-as-one-unit sentence the row already cites (medium confidence: the verbs-v sentence also names the verb, which this row does not use).
  - src/grammar/dependents/hinges.ts overlay.erom.g dependents.md#hinges: kept: the hinge family rule (a hinge attaches a clause as a reason, a contrast or a time) is stated only there; more-hinges.md#time-hinge-on-noun states only the `g` swap and that the hinge describes the noun before it.
  - src/grammar/dependents/hinges.ts overlay.arum.g dependents.md#hinges: kept: as overlay.erom.g.
  - src/grammar/dependents/hinges.ts overlay.uvahum.g dependents.md#hinges: kept: as overlay.erom.g.
  - src/grammar/dependents/hinges.ts overlay.abam.g dependents.md#hinges: kept: as overlay.erom.g.
  - src/grammar/dependents/hinges.ts overlay.alam.g dependents.md#hinges: kept: as overlay.erom.g.
  - src/grammar/dependents/stand-in-vowels.ts standIn.o dependents.md#dependent-clauses: kept: the stand-in's shape (it holds the next sentence's place, role letter + vowel + `-rl`) is stated only there; stand-in-vowels.md#stand-in states the vowel and the ending, which the row already cites.
  - src/grammar/dependents/stand-in-vowels.ts standIn.u dependents.md#dependent-clauses: kept: as standIn.o.
  - src/grammar/relations/core.ts overlay.eham.h relations.md#likeness: kept: "Every hosted relation follows this rule" (joined subject, no `bl-` word → the other members are the model) is stated only there; relations.md#exchange does not restate it.
  - src/grammar/relations/core.ts overlay.eham.g relations.md#likeness: kept: as overlay.eham.h.
  - src/grammar/relations/core.ts overlay.anem.h relations.md#likeness: kept: as overlay.eham.h; relations.md#proxy does not restate it.
  - src/grammar/relations/core.ts overlay.ewel.h clause.md#extra-nouns: kept: a relation word needs a second noun is stated there, and the cite is the row's first (its home); relations.md#like-nothing-else states only what `-l` closes.
  - src/grammar/relations/same-role.ts token.sameRole hooks.md#closed-open: kept: the general A rule (A the phrase right before the word, same role as B) is stated there and restated only at same-role-words.md#same-role-words, itself without a witness; before-and-after gives only the verb case and "B fills the same role", already cited.
  - src/grammar/relations/same-role.ts token.sameRole same-role-words.md#same-role-words: kept: its nine cites state the general same-role rules (no role letter, B a second member, the A rule, chains), which before-and-after does not restate.
  - src/grammar/sakes/core.ts word.xFamily.sake sakes.md#sake-inventory: kept: the closed nine-root set is stated only there (sakes.md#met and #word-shape do not say it), and both inventory sentences hold an absolute ("no other root") whose only verdict is this row's cite.
  - src/grammar/sakes/core.ts word.reading.sake sakes.md#sake-inventory: kept: sakes.md#word-shape says the same rule ("Without mid-word `th`, the root keeps its everyday sense", its summary sentence already cited), but both inventory sentences hold "only" and this row's cite is their only verdict, which no noise or pending entry could truly give.
  - src/grammar/feelings/core.ts emotionTail sakes.md#word-shape: kept: "never `-n`" is stated only there; how-you-feel.md#feeling-word and feelings.md#emotion-compose give the last ending's meaning but not its limit.
  - src/grammar/predication/core.ts sentence.gPackage.B clause.md#extra-nouns: kept: the cite is the row's first, its home by design (the row's comment: homed where `slot:hosted` is anchored); predication.md#identity's "A `bl-` word goes right after the word it completes" says the rule for `gorel` and is already cited.
  - src/grammar/speech/turns.ts sentence.sentence.leftEdge clause.md#who-acts-and-the-action: kept: the rule that a period ends a statement is stated at clause.md; speech-moves.md#vocative says nothing of the period, and the row's own form is already cited there.
  - src/grammar/speech/turns.ts sentence.sentence.edgeBody clause.md#who-acts-and-the-action: kept: the period rule is stated at clause.md; #speech-act-statement-question-command says only that a period lets `yal` go, a different rule.
  - src/grammar/speech/turns.ts sentence.sentence.edgeBody speech-moves.md#turn-y: moved to speech-moves.md#speech-act-statement-question-command: "you put it immediately before the body" says the same order where the act words are taught; `yol vowurol.` marked teach there (turnMidSentence still backs the #turn-y sentence).
  - src/grammar/speech/turns.ts turnMidSentence speech-moves.md#turn-y: kept: #turn-y is where the rule (a /y/ word after a finished body starts the next turn) is stated; the row sits there, and #turn-edge and #continue-x only point back to it.
  - src/grammar/spans/core.ts token.writingSpanSlot spans.md#writing: kept: the cite's shape (role letter + square brackets) is stated at #writing, and the row covers a cite in a non-noun slot too (`v[vezohul]` uses it); its first cite is also the anchor of `wordFamily:writingSpan`, which the other span rows state and must agree on.
  - src/grammar/spans/core.ts span.mark.~ spans.md#writing: kept: the cite shape a mark sits on is stated at #writing; #exact-approximate-proper only adds the mark's place (already cited); first cite = the shared `wordFamily:writingSpan` anchor.
  - src/grammar/spans/core.ts span.mark.@ spans.md#writing: kept: as span.mark.~.
  - src/grammar/pronouns/resume.ts resolve.number.bound pronouns.md#resume-r: kept: the resume rule every -r shares is stated at #resume-r; the first cite is the anchor of `anaphor:number`.
  - src/grammar/pronouns/resume.ts resolve.role.bound pronouns.md#resume-r: kept: as above; first cite = the `anaphor:role` anchor, which resolve.role.unbound states too and must agree with.
  - src/grammar/roles/core.ts resolve.role.unbound pronouns.md#resume-r: kept: as above (the `anaphor:role` anchor, agreeing with resolve.role.bound).
  - src/grammar/comparatives/arity.ts sentence.sharedAfterJoin.scale list-structure.md#a-word-for-the-whole-list: kept: the rule (a SHARED word after a rank join is the scale) is stated there; #time-scale only places `bral`; first cite = the `shared:scale` anchor that joins/structure.ts shared.scale states too.
  - src/grammar/comparatives/arity.ts sentence.npJoinClose.factor list-structure.md#a-word-for-the-whole-list: kept: as above; #factor states only the factor's place.
  - src/grammar/joins/universals.ts resolve.tag.each tag-pronouns.md#naming-with-a-tag: kept: #bound-tags states the same rule, but the tag-pronouns sentence (an *only*) has this cite as its only verdict, and its replacement verdict would go in src/grammar/pronouns/tags.ts (tag-pronouns.md's judging file); the first cite is also the `anaphor:tag` anchor.
  - src/grammar/hooks/joined.ts resolve.landmark.bound hooked-joins.md#hooked-joins: kept: the leaf moved it to #hooked-joins-point-back, but homed there its family went unpracticed in the advanced drill (lint ageben), so the owner reverted the move.
  - src/grammar/hooks/discourse.ts hook.ur hooks.md#discourse-hooks: kept: the glue rule (what was said = A, the new sentence = B) is stated at hooks.md#discourse-hooks; discourse-hooks.md#discourse only says the hook ties to what was said; first cite = the `edge:hook` anchor the other glue hook rows state.
  - src/grammar/fill-ask.ts sentence.gCoordPart.standaloneJoin joins.md#right-close: kept: the rule (the join alone says how the items combine) is stated at #right-close; #what-kind has no sentence on it; first cite = the `wordFamily:joinMarker` anchor about 20 join rows state.

## Decisions settled

- **Part 9's realizer fix** (review later; *Following the grammar*, raised one class by the tie rule since the story said to stop on a realizer change): fix `saidPart` in this story as C12, since `reading.shortReply`'s own accept witness is the form the realizer must write, no other story edits `src/realize/replies.ts`, and the alternative drops Part 9. Confidence medium. It lands with its own commit, *`grammar-follow-ups-2026-12-17`: decide the short-reply realizer fix (agent, medium)*, and a line of `docs/backlog/agent-decisions.tsv`, made by the phase that makes the fix.
- **Part 11 step 4, no `complete` mark** (autonomous, *Pages and tools in line*): the two point-back tables of `in-clause-hooks.md` each hold part of the set, and `complete` is checked per table, so each is marked `closed.pointBackHook` without it; a follow-up asks for a check that reads a page's same-source tables together.
- **Part 8 item 133, a plain witness** (autonomous, *Pages and tools in line*): the reader sweep misses `gamahum` on `darl` (`slot:adj`), so `zazozon vayebel darl gamahum zalazun vowurol.` stays a plain witness of `word.reading.standIn` and not an example on `dependents.md`, as the story allows; a follow-up names the reader gap.
- **`resolve.landmark.bound` keeps its `#hooked-joins` cite** (autonomous): homed at `#hooked-joins-point-back`, its family had no item in the advanced drill; a follow-up names the Practice item that would let it move.
- **`hooks/in-clause.ts:498` keeps its `pending` entry** (autonomous): its quote still lies in the summary and the gap it names is still open; only its sentence joined a backed one.
- The story's own choices stand: the shape name `binding`, one no-spelling sentence, the boolean `percentNotLast`, `yel` in the table cells, the `joins.md` example kept with a sentence after it.
