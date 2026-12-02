# M1: parser rules by shape

What this lists: every rejection id in `REJECTIONS` ([constructions.ts](../../../../src/parse/constructions.ts), lines 839-1043; 151 ids, the six `retired*` ids among them, raised from `RETIRED` in [enforce-retired.ts](../../../../src/parse/enforce-retired.ts)), sorted by the shape its rule would take as data, with the line that raises it. Then, per pilot page, every construction id and rejection id anchored on the page (and the nearest ids anchored elsewhere that the page's rules hit). Surveyed at commit `bb72fba1`. Read-only: no source was changed.

Raise sites are `file:line` under `src/parse/` with the enclosing function; files: [enforce.ts](../../../../src/parse/enforce.ts), [enforce-word.ts](../../../../src/parse/enforce-word.ts), [enforce-structure.ts](../../../../src/parse/enforce-structure.ts), [enforce-binding.ts](../../../../src/parse/enforce-binding.ts), [enforce-retired.ts](../../../../src/parse/enforce-retired.ts), plus [resolve.ts](../../../../src/parse/resolve.ts) (`replyLetterMismatch` only). Every rejection is thrown as `new ConstructionError(id, detail)` (class at `enforce.ts:76-87`). The *word-slots row* column says the id already names a row of [word-slots.csv](../../../../data/word-slots.csv) (22 rows: feature, rejection, letters), read through `slotAllows` (`word-slots.ts:95`).

## Shapes

- **word**: one word's letters, endings, family or root decide it (part-of-speech letter, ending, `-x`, seam vowel, a root from a named set).
- **partner**: a word needs, forbids, or takes at most one partner, usually adjacent (the `bl-` word after a host, the noun after `gl-`, the clause after a linker), or the partner must come from a set. Often conditioned on the host's ending (`-r` takes no partner: `hookedJoinPointBackLandmark`, `asOfResumeBound`, `hookResumeNoun`).
- **placement**: where a word may stand in a sentence, clause, list or island template, or how many of a kind a slot holds.
- **reach**: depends on what else is in force over a span: an antecedent earlier in the talk, a fence's lifetime, a co-occurring word anywhere in the clause, or the sentence before (short replies).
- **predicate**: none of these; a named test stays a function.

| shape | count |
|---|---|
| word | 54 |
| partner | 42 |
| placement | 29 |
| reach | 24 |
| predicate | 2 |
| total | 151 |

### Five examples each

- word: `pluralOnPos` `enforce-word.ts:320`; `sakeSlot` `enforce-word.ts:355`; `hookedJoinPointBack` `enforce-word.ts:26`; `tagEnding` `enforce-word.ts:451`; `retiredSomeone` `enforce-retired.ts:21`.
- partner: `hookedJoinLandmark` `enforce-structure.ts:24`; `looseIdentityNoLabel` `enforce-word.ts:271`; `glNoNoun` `enforce-structure.ts:614`; `asOfIntroduceBound` `enforce-binding.ts:70`; `barCount` `enforce-structure.ts:219`.
- placement: `linkerMidSentence` `enforce.ts:109`; `polarOrder` `enforce-structure.ts:495`; `hookDiscourseStack` `enforce-structure.ts:42,43`; `islandOneSlot` `enforce-structure.ts:646`; `listHookNotLast` `enforce-structure.ts:399`.
- reach: `tagUnbound` `enforce-binding.ts:22`; `pointerUnbound` `enforce-binding.ts:44`; `directiveMay` `enforce-structure.ts:571`; `hingeOffsetWarrant` `enforce-structure.ts:202`; `shortReplyNoSentence` `enforce-structure.ts:710`.
- predicate (only two): `rangeEndpointKind` `enforce-structure.ts:341` (two range ends must share a number kind: amount, rank or label); `saySpeaker` `enforce-structure.ts:247` (a bare `v` say word on `-m` in a non-question whose clause has the speaker as a participant; `isSpeakerParticipant` `enforce-structure.ts:254-263`).

### Shape is data, but the set or test is code today

These rows sort as word, partner or reach, but the set they test lives in a function or a parser constant; each needs an inventory entry before the row can be a literal:

- `POINT_BACK_HOOKS`, `TIME_HOOKS`, `TIME_JOINS` (`series.ts:35-41`): `hookedJoinPointBack`, `hookedJoinTime`, `hookedJoinRestrictor`.
- `HOLDER_HOST_KINDS` (`classify.ts:561`, evidential, may, notional) and the host test in `holderSeam` / `isHolderSeamW`: `word.xFamily.holder`, `holderSeamW`.
- `isBarStance` (`classify.ts:465`), `isZoneStance` (`classify.ts:491`): `barKind`, `zoneKind`.
- `isWarrant` (`enforce-structure.ts:147`): `hingeOffsetWarrant`.
- `rolePronounRoots()`, `arrowRoots()` (imported into enforce-word.ts): `labelReachStem`, `roleCompoundStem`, `labelReachArrow`, `pointerNewSpecial`.
- The discourse-slot vowel list `["oe", "ua", "uo", "ue"]` and the `-r` two-vowel test (`enforce-structure.ts:42-43`): `hookDiscourseStack`; the clause-slot `ae` test (`:41`): `hookSameRoleStack`.
- `isLexiconStemResume` (`enforce-binding.ts:56`): `resumeUnbound` (published root, listed compound, or hook compound on a published root).
- Named exceptions to a word-slots row, inline in `enforceWord` (`enforce-word.ts:316-321`): a holder seam and a topic word take `-x` though `/x/` is not in the `plural -x` row.
- `RETIRED` (`enforce-retired.ts:19-52`) is already a table of `{ decision, word | hUnit }` rows, but each test is a closure over a root constant and an ending; as data it is `{ letter, root, ending (or not-ending), decision }`, and `retiredDespiteHinge` is a partner rule on `/h/` `whereas` (`enforce-retired.ts:44-51`).

## All rejection ids by shape

### word (54)

| id | raised at | anchor | word-slots row |
|---|---|---|---|
| `turnSeriesCall` | `enforce-structure.ts:492` `enforceForcePair` | `speech-moves.md#vocative` | yes |
| `toneStack` | `enforce-word.ts:70,77,86` `enforceTones` | `tone-marks.md#showing-your-tone` |  |
| `pluralOnPos` | `enforce-word.ts:320` `enforceWord` | `plurality.md#associative` | yes |
| `pluralInterjection` | `enforce-word.ts:341` `enforceWord` | `collectives.md#vocatives-y` | yes |
| `sakeSlot` | `enforce-word.ts:355` `enforceWord` | `sakes.md#sake-inventory` | yes |
| `emotionTail` | `enforce-word.ts:358` `enforceWord` | `how-you-feel.md#feeling-word` | yes |
| `sakeEnding` | `enforce-word.ts:361,365` `enforceWord` | `sakes.md#word-shape` | yes |
| `sakeStackedVowel` | `enforce-word.ts:356` `enforceWord` | `sakes.md#word-shape` |  |
| `prescriptionSlot` | `enforce-word.ts:360` `enforceWord` | `ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake` | yes |
| `labelReachSlot` | `enforce-word.ts:368` `enforceWord` | `label-seams.md#reach-vowels` | yes |
| `labelReachStem` | `enforce-word.ts:370` `enforceWord` | `label-seams.md#reach-vowels` |  |
| `roleCompoundSlot` | `enforce-word.ts:379` `enforceWord` | `roles.md#role-compounds` | yes |
| `hookPrefixSlot` | `enforce-word.ts:386` `enforceWord` | `hook-compounds.md#hook-prefixes` | yes |
| `hookedJoinSlot` | `enforce-word.ts:25` `enforceHookedJoinWord` | `hooked-joins.md#hooked-joins` | yes |
| `hookedJoinPointBack` | `enforce-word.ts:26` `enforceHookedJoinWord` | `hooked-joins.md#hooked-joins-point-back` |  |
| `hookedJoinRestrictor` | `enforce-word.ts:28` `enforceHookedJoinWord` | `hooked-joins.md#hooked-joins-time` |  |
| `hookedJoinTime` | `enforce-word.ts:29` `enforceHookedJoinWord` | `hooked-joins.md#hooked-joins-time` |  |
| `roleCompoundStem` | `enforce-word.ts:382` `enforceWord` | `roles.md#role-compounds` |  |
| `abilitySlot` | `enforce-word.ts:390` `enforceWord` | `can-and-cant.md#ability` | yes |
| `labelReachArrow` | `enforce-word.ts:369` `enforceWord` | `viewpoint.md#landmark-facing` |  |
| `stackedJoinResume` | `enforce-word.ts:226` `enforceStackedJoinR` | `verb-and-stance-joins.md#vp-clause-forms` |  |
| `spanSlot` | `enforce-word.ts:206,209` `enforceSpanSlot` | `spans.md#pos` | yes |
| `ySpanType` | `enforce-word.ts:346` `enforceWord` | `spans.md#y-spans` |  |
| `nameInstanceSlot` | `enforce-word.ts:215,218` `enforceNameInstance` | `proper-names.md#name-instance--ln` | yes |
| `standInRole` | `enforce-word.ts:234` `enforceStandInRole` | `stand-in-vowels.md#stand-in` |  |
| `standInClause` | `enforce-word.ts:241` `enforceClauseStandIn` | `stand-in-vowels.md#stand-in` |  |
| `sequenceSeries` | `enforce-word.ts:249` `enforceSequenceSeries` | `clause-sequence.md#clause-sequence` |  |
| `sameRoleEnding` | `enforce-word.ts:149` `enforceSameRoleEndings` | `same-role-words.md#before-and-after` |  |
| `stanceNumber` | `enforce-word.ts:411` `enforceStanceNumber` | `number-roles.md#number-as-stance-by-marker` |  |
| `handDepth` | `enforce-word.ts:416` `enforceStanceNumber` | `evidentiality.md#hand-depth` |  |
| `degreeNumber` | `enforce-word.ts:442` `enforceDegreeNumber` | `number-roles.md#number-as-degree` |  |
| `tagSlot` | `enforce-word.ts:450` `enforceTag` | `tag-pronouns.md#naming-with-a-tag` | yes |
| `tagEnding` | `enforce-word.ts:451` `enforceTag` | `tag-pronouns.md#naming-with-a-tag` |  |
| `tagPairAssign` | `enforce-word.ts:452` `enforceTag` | `tag-pronouns.md#tag-pairs` |  |
| `tagPlural` | `enforce-word.ts:453` `enforceTag` | `tag-pronouns.md#naming-with-a-tag` |  |
| `joinPlural` | `enforce-word.ts:464` `enforceJoinPlural` | `joins.md#unspecified-member-r-phrase` |  |
| `holderSeamSpeaker` | `enforce-word.ts:330` `enforceWord` | `holder.md#what-the-holder-covers` |  |
| `holderSeamW` | `enforce-word.ts:328` `enforceWord` | `holder.md#naming-a-holder` |  |
| `thousandsGroup` | `enforce-word.ts:431` `enforceThousandsGroups` | `digitless-exponents.md#group-separator` |  |
| `numberPlural` | `enforce-word.ts:338` `enforceWord` | `digit-strings.md#plural-labels` |  |
| `pointerSlot` | `enforce-binding.ts:37` `enforcePointer` | `pronouns.md#role-pointers` | yes |
| `pointerOtherState` | `enforce-binding.ts:42` `enforcePointer` | `role-parts.md#content-of-the-event` |  |
| `pointerOtherExtent` | `enforce-binding.ts:43` `enforcePointer` | `role-parts.md#content-of-the-event` |  |
| `pointerShareSelf` | `enforce-binding.ts:38` `enforcePointer` | `pronouns.md#share` |  |
| `pointerSharePlural` | `enforce-binding.ts:39` `enforcePointer` | `pronouns.md#share` |  |
| `pointerNewUnsaid` | `enforce-binding.ts:40` `enforcePointer` | `pronouns.md#a-new-one` |  |
| `genericPlural` | `enforce-word.ts:336` `enforceWord` | `pronouns.md#generic-pronoun` |  |
| `retiredSomeone` | `enforce-retired.ts:21` `RETIRED` | `joins.md#unspecified-member-r-phrase` |  |
| `topicOfTopic` | `enforce-word.ts:325` `enforceWord` | `topic.md#topic-pronoun` |  |
| `retiredIntentionRoot` | `enforce-retired.ts:34` `RETIRED` | `intention.md#plan` |  |
| `retiredNotYet` | `enforce-retired.ts:41` `RETIRED` | `already-still-yet.md#stage-of-change` |  |
| `retiredPurposeHinge` | `enforce-retired.ts:39` `RETIRED` | `dependents.md#so-that` |  |
| `retiredChannelRoot` | `enforce-retired.ts:23` `RETIRED` | `evidentiality.md#evidentiality` |  |
| `retiredDeonticRoot` | `enforce-retired.ts:28` `RETIRED` | `permission-consent.md#say-words` |  |

### partner (42)

| id | raised at | anchor | word-slots row |
|---|---|---|---|
| `toneTarget` | `enforce-word.ts:74,82` `enforceTones` | `tone-marks.md#showing-your-tone` |  |
| `linkerAlone` | `enforce.ts:131` `enforceResult` | `sentence-linkers.md#sentence-linkers` |  |
| `looseIdentityNoLabel` | `enforce-word.ts:271` `enforceLooseIdentity` | `label-reach.md#identity-endings` |  |
| `hookedJoinLandmark` | `enforce-structure.ts:24` `enforceHookedJoinLandmark` | `hooked-joins.md#hooked-joins` |  |
| `hookedJoinPointBackLandmark` | `enforce-structure.ts:21` `enforceHookedJoinLandmark` | `hooked-joins.md#hooked-joins-point-back` |  |
| `hookedJoinClause` | `enforce-structure.ts:26` `enforceHookedJoinLandmark`; `enforce-word.ts:180` `enforceLocks` | `hooked-joins.md#hooked-joins-clause` |  |
| `pluralKindAfterUniversal` | `enforce-structure.ts:86` `enforceShared` | `universals-domains.md#universals-domains-generics` |  |
| `stackedHookResume` | `enforce-word.ts:260` `enforceStackedHookR` | `ranges.md#ranges` |  |
| `barKind` | `enforce-structure.ts:212` `enforceBars` | `bars.md#bars` |  |
| `barCount` | `enforce-structure.ts:219` `enforceBars` | `bars.md#bars` |  |
| `rankJoinNumberManner` | `enforce-structure.ts:89` `enforceShared` | `comparative-arity.md#manner-scale` |  |
| `tieDegree` | `enforce-structure.ts:93` `enforceShared` | `comparatives.md#equatives-oe-shared-scale` |  |
| `zoneKind` | `enforce-structure.ts:281` `enforceZone` | `contrary-to.md#contrary-to-stance` |  |
| `hookSameRole` | `enforce-structure.ts:301` `enforceSameRole` | `hooks.md#including-am-al` |  |
| `hookStandIn` | `enforce-structure.ts:351` `enforceHookStandIn` | `hooks.md#since` |  |
| `blNoHost` | `enforce-word.ts:181` `enforceLocks` | `clause.md#extra-nouns` |  |
| `blListItem` | `enforce-word.ts:176` `enforceLocks` | `clause.md#extra-nouns` |  |
| `predicateBeforeNoun` | `enforce-structure.ts:518` `enforceLeadingPredicate` | `left-bound-adjectives.md#left-bound-adjectives` |  |
| `glNoNoun` | `enforce-structure.ts:614` `enforceGlLeans`; `enforce.ts:229` `diagnoseParseError` | `left-bound-adjectives.md#left-bound-adjectives` |  |
| `standInHost` | `enforce-structure.ts:105,115,118` `enforceHostedStandIn`; `enforce-structure.ts:284` `enforceZone` | `dependents.md#dependent-clauses` |  |
| `standInHostUndo` | `enforce-structure.ts:118` `enforceHostedStandIn` | `stand-in-vowels.md#stand-in` |  |
| `hingeStack` | `enforce-structure.ts:108,124` `enforceHostedStandIn` | `because-and-iff.md#choosing-a-hinge` |  |
| `sameRoleSides` | `enforce-structure.ts:331,334` `enforceSameRoleWord`; `enforce-structure.ts:440` `structureVisitor`; `enforce.ts:206` `diagnoseParseError` | `same-role-words.md#before-and-after` |  |
| `sameRoleExtraNoun` | `enforce-structure.ts:329` `enforceSameRoleWord` | `same-role-words.md#before-and-after` |  |
| `tagPronoun` | `enforce-structure.ts:551` `enforceTagHost` | `tag-pronouns.md#naming-with-a-tag` |  |
| `slotlessHost` | `enforce.ts:209` `diagnoseParseError` | `measures-and-percent.md#measure-phrases` |  |
| `landmarkLateralBound` | `enforce-binding.ts:67` `enforceAsOfWord` | `viewpoint.md#landmark-facing` |  |
| `asOfIntroduceBound` | `enforce-binding.ts:70` `enforceAsOfWord` | `as-of.md#as-of` |  |
| `likenessIntroduceModel` | `enforce-binding.ts:75` `enforceLikenessPair` | `relations.md#likeness` |  |
| `asOfResumeBound` | `enforce-binding.ts:69` `enforceAsOfWord` | `as-of.md#as-of` |  |
| `hookResumeNoun` | `enforce-structure.ts:407` `enforceUnitList` | `in-clause-hooks.md#hook-resume` |  |
| `asOfOffset` | `enforce-structure.ts:196` `enforceOffsets`; `enforce-structure.ts:468` `structureVisitor` | `as-of.md#as-of` |  |
| `intentionHost` | `enforce-structure.ts:276` `enforceIntentionHost` | `want-and-decide.md#whose-intention` |  |
| `channelOffsetSign` | `enforce-structure.ts:164` `enforceChannelSign` | `dated-channel.md#counting-from-now` |  |
| `retiredDespiteHinge` | `enforce-retired.ts:44` `RETIRED` | `dependents.md#hinges` |  |
| `sayHost` | `enforce-structure.ts:230` `enforceSayHost` | `permission-consent.md#permission` |  |
| `unpickedHost` | `enforce-word.ts:288` `enforceUnpicked` | `knowing.md#when-unsure` | yes |
| `unpickedEnding` | `enforce-word.ts:289` `enforceUnpicked`; `enforce-word.ts:302` `enforceUnpickedJoin`; `enforce-word.ts:309` `enforceUnpickedStandIn` | `knowing.md#when-unsure` |  |
| `unpickedJoin` | `enforce-word.ts:301` `enforceUnpickedJoin` | `list-structure.md#respectively` | yes |
| `unpickedStandIn` | `enforce-word.ts:300` `enforceUnpickedJoin`; `enforce-word.ts:308` `enforceUnpickedStandIn` | `stand-in-vowels.md#stand-in` | yes |
| `unpickedContent` | `enforce-word.ts:290` `enforceUnpicked` | `knowing.md#when-unsure` |  |
| `wNoHost` | `enforce.ts:264` `diagnoseParseError` | `clause.md#adjective-detail-w` |  |

### placement (29)

| id | raised at | anchor | word-slots row |
|---|---|---|---|
| `verbSharedOwn` | `enforce-structure.ts:379` `enforceUnitList` | `verb-and-stance-joins.md#vp-clause-forms` |  |
| `genitiveHost` | `enforce-structure.ts:397` `enforceUnitList` | `social-ties.md#genitive` |  |
| `listHookNotLast` | `enforce-structure.ts:399` `enforceUnitList` | `list-structure.md#shared-after-the-join` |  |
| `polarOrder` | `enforce-structure.ts:495` `enforceForcePair` | `questions.md#polar-particle` |  |
| `checkBackBody` | `enforce.ts:215` `diagnoseParseError` | `polar-inventory.md#check-backs` |  |
| `sentenceEndMark` | `enforce.ts:93` `enforceTokens` | `tone-marks.md#showing-your-tone` |  |
| `choiceJoinOpens` | `enforce.ts:134` `enforceResult` | `sentence-linkers.md#continue-x-overview` |  |
| `linkerMidSentence` | `enforce.ts:109` `enforceTokens` | `sentence-linkers.md#sentence-linkers` |  |
| `hookSameRoleStack` | `enforce-structure.ts:41` `enforceHookSlot` | `hooks.md#including-am-al` |  |
| `hookDiscourseStack` | `enforce-structure.ts:42,43` `enforceHookSlot` | `hooks.md#discourse-hooks` |  |
| `turnWordModifier` | `enforce-structure.ts:585,591` `enforceTurnWordMods` | `more-turn-words.md#describe-turn-word` |  |
| `predicateAfterVerb` | `enforce-structure.ts:504` `enforceVerbPredicate` | `predication.md#property-is-adj` |  |
| `citationInClause` | `enforce.ts:289` `enforceCitationSentences` | `questions.md#fill-ask` |  |
| `citationTurn` | `enforce.ts:141` `enforceResult` | `questions.md#fill-ask` |  |
| `citationFragmentOnePhrase` | `enforce.ts:288` `enforceCitationSentences` | `questions.md#fill-ask` |  |
| `degreePlaceShape` | `enforce.ts:160` `enforceResult` | `comparative-arity.md#place-on-a-scale` |  |
| `clauseSingleItem` | `enforce-structure.ts:480` `structureVisitor` | `joins.md#clause-joins` |  |
| `leftFence` | `enforce-structure.ts:682` `enforceLeadingFence`; `enforce.ts:246` `diagnoseParseError` | `joins.md#right-close` |  |
| `joinlessRun` | `enforce.ts:247,249,260` `diagnoseParseError` | `joins.md#right-close` |  |
| `emptyIsland` | `enforce-structure.ts:642` `enforceIsland` | `scope-islands.md#scope-islands` |  |
| `islandOneSlot` | `enforce-structure.ts:646` `enforceIsland` | `scope-islands.md#scope-islands` | yes |
| `islandSlotRole` | `enforce-structure.ts:645` `enforceIsland` | `scope-islands.md#scope-islands` |  |
| `islandBinder` | `enforce-structure.ts:643` `enforceIsland` | `scope-islands.md#scope-islands` |  |
| `asOfPerHost` | `enforce-structure.ts:410` `enforceUnitList` | `as-of.md#as-of` |  |
| `joinDetail` | `enforce-structure.ts:57,60,64` `enforceRespectively`; `enforce-structure.ts:418` `structureVisitor`; `enforce.ts:219` `diagnoseParseError` | `list-structure.md#respectively` |  |
| `feelingNounNoVerb` | `enforce-structure.ts:709` `enforceVerbless` | `predication.md#existence` |  |
| `turnMidSentence` | `enforce.ts:268` `diagnoseParseError` | `speech-moves.md#turn-y` |  |
| `islandUnclosed` | `enforce.ts:198,200` `diagnoseParseError` | `scope-islands.md#scope-islands` |  |
| `islandStrayClose` | `enforce.ts:197` `diagnoseParseError` | `scope-islands.md#scope-islands` |  |

### reach (24)

| id | raised at | anchor | word-slots row |
|---|---|---|---|
| `hookedJoinUnbound` | `enforce-binding.ts:24` `enforceBindings` | `hooked-joins.md#hooked-joins-point-back` |  |
| `directiveMirative` | `enforce-structure.ts:570` `enforceDirectiveRemarks` | `mirative.md#mirative` |  |
| `directiveChannel` | `enforce-structure.ts:573` `enforceDirectiveRemarks` | `evidentiality.md#carry-forward` |  |
| `directiveMay` | `enforce-structure.ts:571` `enforceDirectiveRemarks` | `knowing.md#may` |  |
| `dependentStanceOnly` | `enforce-structure.ts:369` `enforceDependentContent` | `dependents.md#hinges` |  |
| `handDepthChannel` | `enforce-structure.ts:181` `enforceHandDepthChannel` | `evidentiality.md#hand-depth` |  |
| `numberResumeUnbound` | `enforce-binding.ts:19` `enforceBindings` | `number-markers.md#number-endings` |  |
| `tagUnbound` | `enforce-binding.ts:22` `enforceBindings` | `tag-pronouns.md#naming-with-a-tag` |  |
| `tagConstantBound` | `enforce-structure.ts:533` `enforceFenceTag` | `universals-domains.md#bound-tags` |  |
| `tagBoundExpired` | `enforce-binding.ts:18` `enforceBindings` | `universals-domains.md#bound-tags` |  |
| `tagBoundRebind` | `enforce-binding.ts:16` `enforceBindings` | `universals-domains.md#bound-tags` |  |
| `tagNegatedEvery` | `enforce-structure.ts:536` `enforceFenceTag` | `universals-domains.md#bound-tags` |  |
| `tagNameHeld` | `enforce-binding.ts:20` `enforceBindings` | `tag-pronouns.md#naming-with-a-tag` |  |
| `tagPairMixed` | `enforce-binding.ts:21` `enforceBindings` | `tag-pronouns.md#tag-pairs` |  |
| `resumeUnbound` | `enforce-binding.ts:26` `enforceBindings` | `pronouns.md#resume-r` |  |
| `pointerUnbound` | `enforce-binding.ts:44` `enforcePointer` | `pronouns.md#role-pointers` |  |
| `pointerNewSpecial` | `enforce-binding.ts:47` `enforcePointer` | `pronouns.md#a-new-one` |  |
| `topicUnbound` | `enforce-binding.ts:23` `enforceBindings` | `topic.md#topic-pronoun` |  |
| `pointerOwnSlot` | `enforce-binding.ts:41` `enforcePointer` | `pronouns.md#themself` | yes |
| `hingeOffsetWarrant` | `enforce-structure.ts:202` `enforceOffsets` | `dated-channel.md#counting-from-now` |  |
| `respectivePartner` | `enforce-structure.ts:71` `enforceRespectively` | `list-structure.md#respectively` |  |
| `wReplyHostless` | `enforce-structure.ts:789` `rebuiltGradable`; `enforce-structure.ts:795,801` `wReplyHost` | `fill-ask-jobs.md#short-replies` |  |
| `replyLetterMismatch` | `resolve.ts:1280` `fillAnswers` | `fill-ask-jobs.md#short-replies` |  |
| `shortReplyNoSentence` | `enforce-structure.ts:710` `enforceVerbless` | `fill-ask-jobs.md#short-replies` |  |

### predicate (2)

| id | raised at | anchor | word-slots row |
|---|---|---|---|
| `rangeEndpointKind` | `enforce-structure.ts:341` `enforceSpanEnds` | `ranges.md#ranges` |  |
| `saySpeaker` | `enforce-structure.ts:247` `enforceSaySpeaker` | `permission-consent.md#permission` |  |

## Pilot pages: coverage list

For R1 to R3 (coverage) and E1 (worklist). *Anchored* means the id's `anchor` is on the page. Construction ids come from `CONSTRUCTIONS` (`constructions.ts:783-811`) and, for `overlay.<sense_form>.<pos>`, from `constructionRegistry` over [lexicon-overlays.csv](../../../../data/lexicon-overlays.csv) (`construction-trace.ts:12-13`). Shapes are as above; a construction's shape is the row it would become.

### join-relations.md

Page anchors: `#with-and-without`, `#join-relations`, `#intermediate-practice` and its four practice anchors.

Anchored on `#join-relations`:

| id | kind | shape | enforced or recognised by |
|---|---|---|---|
| `token.joinRelationG` | construction | word (`/ɡ/` + overlay kind `join_relation`), partner optional | `classifyTokenBranch` `tokens.ts:444-445` (function 416-477); traced by `addToken` `construction-trace.ts:133-138` |
| `token.joinRelationH` | construction | word (`/h/` or `/th/` + `join_relation`), partner optional | `classifyTokenBranch` `tokens.ts:446` |
| `sentence.hUnitRule.boundJoinTail` | construction | placement (hosted `/b/` slot on `/h/` filled by a join) | `joinedHosted` `grammar/modifier-rules.ts:358-362`; rule `boundJoinTail` `grammar/package-rules.ts:71-74`; built by `buildBoundJoin` `sentence-build.ts:294-298` |
| `sentence.gPackage.boundJoinTail` | construction | placement (the same on `/ɡ/`) | as above |
| `sentence.boundJoinTail.B` | construction | placement (later `/b/` members) | `boundJoinTail` `grammar/package-rules.ts:72` |
| `sentence.boundJoinTail.JoinB` | construction | placement (the `/b/` join word closing the slot) | `boundJoinTail` `grammar/package-rules.ts:73` |
| `overlay.{an,on,aon,un,uan,uon,en,aen,oen,uen}.{g,h}` (20 ids) | construction | word (inventory row: sense form × letter, job = the English) | rows `lexicon-overlays.csv:143-171` (kind `join_relation`); gloss table `JOIN_RELATION` `morph-gloss-tables.ts:68` |

Rejection ids anchored here: none. The page's rejects fail with ids anchored elsewhere: a word between the pair, a second `bl-` word, and `gal` / `gam` / `gar` + `bl-` all raise `blNoHost` (partner, `clause.md#extra-nouns`, `enforceLocks` `enforce-word.ts:181`). The partner itself is not enforced: a join-relation with no `bl-` after it parses (pilot `pilot-join-relations.md` D1, D2), so the row's partner is `required: false`.

### discourse-hooks.md

Page anchors: `#in-fact-and-anyway`, `#discourse`, `#stacked-discourse`, `#discourse-placements`, `#intermediate-practice` and its four practice anchors.

Anchored on the page: no construction id and no rejection id. The page's rules are enforced under ids anchored on `hooks.md#discourse-hooks` and the hook-form pages; these are E1's worklist for this page (re-anchor or cite):

| id | kind | anchor today | shape | enforced or recognised by |
|---|---|---|---|---|
| `sentence.leftEdge.Hook` | construction | `hooks.md#discourse-hooks` | placement (left-edge slot: optional `/w/`s, one `HookPlain`, among turn and polar words) | `leftEdgeRule` `grammar/clause-rules.ts:167-203` (the `glue` slot at 169-173); rule name traced by `traceRule` `construction-trace.ts:151` |
| `hookDiscourseStack` | rejection | `hooks.md#discourse-hooks` | placement (discourse slot × vowel set: two-vowel `-r`, and `oe` `ua` `uo` `ue`) | `enforceHookSlot` `enforce-structure.ts:38-44`, called from `structureVisitor` `enforce-structure.ts:441` (function 414-486) |
| `sameRoleSides` | rejection | `same-role-words.md#before-and-after` | partner (a same-role word in the discourse slot has no left side) | `structureVisitor` `enforce-structure.ts:440`; also `enforceSameRoleWord` `:331` when `unit.job === "discourse"` |
| `hook.al` `hook.am` `hook.el` `hook.em` `hook.ol` `hook.om` `hook.ul` `hook.um` | construction | `hooks.md#…` (per hook) | word (hook form; the job is `HOOK_JOB`) | `HOOK_FORM_CONSTRUCTIONS` `constructions.ts:636-699`; job set `HOOK_JOB` `morph-gloss-tables.ts:81`, in-clause glosses `HOOK_IN_CLAUSE` `:101` |
| `hook.aol` `hook.aom` `hook.ael` `hook.aem` | construction | `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` | word | as above |
| `hook.ar` `hook.or` `hook.er` `hook.ur` | construction | `in-clause-hooks.md#hook-resume` | word | as above |

Which job a hook gets (discourse at the left edge or after a clause join, else clause) is `hookJob` `hook-jobs.ts:129-152` (`"discourse"` at 151): a placement fact the row's slot template states. No partner is enforced (`al.` parses alone). `aon` / `aen` / `an` / `on` / `en` / `un` pass `enforceHookSlot` at the front (pilot `pilot-discourse-hooks.md` D1, F2).

### holder.md

Page anchors: `#whose-view`, `#naming-a-holder`, `#holder-plans-and-motives`, `#what-the-holder-covers`, `#intermediate-practice` and its four practice anchors.

| id | kind | anchor | shape | enforced or recognised by |
|---|---|---|---|---|
| `word.xFamily.holder` | construction | `holder.md#naming-a-holder` | word (`/th/` + a host overlay of kind evidential, may or notional + its seam `-l`/`-m`/`-r` + a name root starting with a vowel) | `holderSeam` `classify.ts:567-583` (hosts `HOLDER_HOST_KINDS` `classify.ts:561`); frames `holderFrames` `scope.ts:253-261`, profile `scope.ts:63`; family row `scope-profiles.ts:194` (`order: "covers"`) |
| `holderSeamW` | rejection | `holder.md#naming-a-holder` | word (host + seam + `w`: a tag as holder, D-56) | `isHolderSeamW` `classify.ts:589-597`, raised in `enforceWord` `enforce-word.ts:328` (function 312-392) |
| `holderSeamSpeaker` | rejection | `holder.md#what-the-holder-covers` | word (holder root is the microphone root, D-68) | `enforceWord` `enforce-word.ts:330` |

Also on the page, no id of their own: the holder's plural exception to `pluralOnPos` (`enforce-word.ts:316,319`); `#holder-plans-and-motives` is enforced by `intentionHost` (partner, anchored `want-and-decide.md#whose-intention`, `enforceIntentionHost` `enforce-structure.ts:276` (function from 270)). *One holder per clause* (`#what-the-holder-covers`) has no rejection: two seam words nest (pilot `pilot-holder.md` D2).

Checked at `bb72fba1` with `node scripts/parse.mjs --check-lexicon`: `zugedal gal bluwedal.`, `zugedal gan bluwedal blalazun.`, `zazozon han vowurol blalazun.` → `blNoHost` (`clause.md#extra-nouns`); `zugedal gan bluwedal.` parses; `oel zalazun vezuvel.` → `hookDiscourseStack`; `zalazun theyomwar vudurul.` → `holderSeamW`.
