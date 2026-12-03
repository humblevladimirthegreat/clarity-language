# S1: positions in the parser

Every place the parser's enforce rules test a position, with the tree site, `file:line` and rejection id; then the proposed closed list, the rules that read across a clause or a fence, and the six P5d rulings. Surveyed at commit `f55ab64f`.

File names are short below: **ES** `src/parse/enforce-structure.ts`, **E** `src/parse/enforce.ts`, **EW** `src/parse/enforce-word.ts`, **EB** `src/parse/enforce-binding.ts`, **ER** `src/parse/enforce-rows.ts`, **EH** `src/parse/enforce-holder.ts`, **HJ** `src/parse/hook-jobs.ts`. `Wn` is witness n in [Witnesses](#witnesses), each quoted as `node scripts/parse.mjs --check-lexicon` printed it. The parser prints a rejection's summary and anchor, not its id: each id below is the one whose summary the witness printed.

Line numbers moved since the sources were written:

- The proposal's `structureVisitor` lines 476, 482 and 517 are **479** (left hooks), **485** (clause units) and **519** (`clauseCoord`) at this commit.
- Every `file:line` in `m1-parser.md` § Shapes is stale (`polarOrder` `enforce-structure.ts:495` is now ES:542, `linkerMidSentence` `enforce.ts:109` is now E:123). Use the lines here.

## Passes
<a id="passes"></a>

A position is tested in one of six passes. A rule's pass decides what it can see (tokens, or the tree with hook jobs).

| # | Pass | Called at | Sees |
|---|---|---|---|
| 1 | `enforceSpanClosers` E:94 | `parse-core.ts:24` | the text |
| 2 | `enforceTones` EW:60 | `parse-core.ts:25` | tokens, tone marks still in |
| 3 | `enforceTokens` E:104 | `parse-core.ts:27` | tokens, before the grammar runs |
| 4 | `diagnoseParseError` E:238 | `parse-core.ts:36` | tokens, only when the grammar failed |
| 5 | `assignHookJobs` HJ:159 | `sentence-parser.ts:33` | the tree; writes `unit.job` on each hook unit, which pass 6 reads |
| 6 | `enforceResult` E:138 | `parse-core.ts:45` | the tree: a body loop (E:139-161), `structureVisitor` (E:163, ES:454), a second walk (E:164-170), whole-result checks (E:171-177), a last walk (E:179-185) |

`src/parse/discourse-slots.ts` tests no position in a sentence: it is the table of state that crosses a period (9 slots, lines 100-227), read by `carry.ts` and the reader. It matters here only for [across a fence](#across).

## Sites
<a id="sites"></a>

### Hook positions (the pilot's ground)
<a id="hook-sites"></a>

A hook is in one of two tree places: on the left edge (`utterance.left.hook`, `utterance.left.moreHooks[i]`, `src/parse/types.ts:256-258`), or a unit `{ kind: "hook" }` at `units[i]` of a unit list. The grammar decides which. A unit hook gets a **job** (HJ:20) from pass 5, and almost every hook rule keys on the job, not on the site.

**Where the job `discourse` comes from** (HJ:159-197, no rejection of its own):

| Site | Test | `file:line` |
|---|---|---|
| after a clause join: node `clauseCoord`, `coord.links[i].clause`, when `coord.first` is set or `i > 0` | the clause is put in `afterJoin` | HJ:187-191 |
| after a linker: node `body`, `body.clause` when `body.linker` is set | the clause is put in `afterLinker` | HJ:186 |
| after a topic word: node `body`, `body.clause` when `body.linker` introduces or returns a topic | the clause is put in `afterTopic` | HJ:183-185 |
| `units[index]` of such a clause | `opensAfter` = after a join, or after a linker **and `units[index + 1]` is no `/b/` noun** | HJ:173 |
| `units[0]`, or `units[index]` right after a hook with job `discourse` | `opens` | HJ:174 |
| job order inside `hookJob` | `zone` HJ:133; `om` + `/b/` `genitive` / `stray` HJ:141-147; `span` HJ:148 (never when `opens`); `resume` HJ:150 (`-r`, never when `opens`); `extraNoun` HJ:151; else `discourse` when `opens`, else `clause` HJ:152 | HJ:130-153 |
| `island.units`, verb-list unit lists (`vpUnitLists`) | never `discourse` (`assign(units, false, false)`) | HJ:193-194 |
| left-edge hooks | always `discourse` | HJ:205 |

**Rules at hook positions:**

| Position tested | Tree site (node kind, index) | Rule `file:line` | Rejection id | Witness |
|---|---|---|---|---|
| left edge | `utterance`: `left.hook`, `left.moreHooks[i]` (loop ES:479) | ES:480 → `enforcePartnerRow("sameRoleSides", { before: undefined })` ER:80 | `sameRoleSides` | W4 |
| left edge | same | ES:481 → `enforceHookSlot(hook, "discourse")` ES:43 → ES:48 `enforceSlotRow("hookDiscourseStack")` | `hookDiscourseStack` | W2, W8 |
| left edge | same | ES:481 → ES:49, the six rows in `DISCOURSE_CALL_ROWS` ES:40 | `discourseHookCall` | W3 |
| a unit hook with job `discourse` (after a join, after a linker, after such a hook) | `clause`: `units[i]`, via `enforceUnitList` ES:414 (call ES:485) | ES:441 → ES:47-49 | `hookDiscourseStack`, `discourseHookCall` | W13, W14, W24, W23 |
| same, a same-role word | `clause`: `units[i]`, `reading === "sameRole"` | ES:431 → `enforceSameRoleWord` ES:341 → ES:350 (the row, when job `discourse`) | `sameRoleSides` | W15, W26, W17 |
| body start, token level: token 0, or right after a period, act word, polar word, call or reaction | tokens `[i - 1]` | E:253-256 | `sameRoleSides` | W11 |
| end of a clause before a clause join | `clauseCoord`: `coord.first` and `coord.links[0 … n-2].clause`, each `clause.units.at(-1)`, a hook with job `clause` | ES:524-526 → `enforceSlotRow("hookBeforeJoin")` ER:71 | `hookBeforeJoin` | W35, W36, W37 |
| a clause join with no clause after it | `clauseCoord`: `coord.links.at(-1)` with no `clause`, and `coord.first` set | ES:520-521 | `clauseSingleItem` | W46, W45 |
| a `-r` hook with a noun on its right | unit list: `units[i]` job `resume`, `units[i + 1].kind === "np"` | ES:442-445 | `hookResumeNoun` | W31, W33, W30 |
| between two phrases | unit list: `units[i]` job `clause`, `units[i - 1]`, `units[i + 1]` | ES:437 → `enforceSameRole` ES:314-320 (returns when either side is missing, or the left unit is a `clauseCoord`) | `hookSameRole` | W70 |
| same | unit list: `units[i]` job `clause`, vowels `ae` | ES:441 → ES:46 | `hookSameRoleStack` | W71 |
| between two range ends | unit list: `units[i]` job `span`, `units[i ± 1]` | ES:438 → `enforceSpanEnds` ES:358-362 | `rangeEndpointKind` | not probed |
| same, token level | tokens `[i - 1]` (skipping `/w/`), `[i + 1]` | EW:263-271 (`enforceStackedHookR`, call E:128) | `stackedHookResume` | W80 |
| a hook before a stand-in `/b/` | unit list: `units[i]`, `units[i + 1]` | ES:440 → `enforceHookStandIn` ES:365-372 | `hookStandIn` | W78 |
| `uom` + a stance | unit list: `units[i].zone` | ES:439 → `enforceZone` ES:298-303 | `zoneKind` ES:299, `channelOffsetSign` ES:170, `standInHost` ES:302 | not probed |
| `om` + `/b/` with no noun on its left | unit list: `units[i]` job `stray` (set from `units[i - 1]`, HJ:93-110) | ES:434 | `genitiveHost` | W76 |
| a hook pair inside a list, not on the last item | unit list: `units[i]` (`onLeft` or job `extraNoun`), `units[i - 1]` and `units[i + 2]` noun phrases of one role | ES:436 | `listHookNotLast` | W60 |
| a stacked `-r` hook after a phrase and before the verb | unit list: `units[i]` job `resume`; `units[i - 1]` a phrase; no `vp` in `units[0 … i-1]`, a `vp` in `units[i+1 …]` | ES:446-448, test ES:404-412 | `stackedPointBackBeforeVerb` | W72 |
| a same-role word, in the clause | unit list: `units[at]`, `units[at + 1]`; A is the nearest unit of B's role in `units[0 … at-1]`, or after a blank B in `units[at+2 …]` | ES:341-355 | `sameRoleExtraNoun` ES:347, `sameRoleSides` ES:351, ES:354 | W77 |

`enforceUnitList` runs on three unit lists: a clause's (`clause.units`, ES:485), a scope island's (`island.units`, ES:694) and a verb list's item and shared units (ES:499). So every unit-list rule above also runs inside an island and a verb-list item.

### Other positions
<a id="other-sites"></a>

| Position tested | Tree site (node kind, index) | Rule `file:line` | Rejection id | Witness |
|---|---|---|---|---|
| start of a sentence (the linker's slot) | tokens: a linker at `[i]`, `i > 0`, whose `[i - 1]` is not a linker, a period, an act or polar word, a call, a reaction, a greeting, a hook or a mention word | E:109-123 | `linkerMidSentence` | W67 |
| same | `body`: `body.linker` with an empty `body.clause.units` | E:144-146 | `linkerAlone` | W69 |
| same | `body`: `body.linker` a choice join | E:148 | `choiceJoinOpens` | W68 |
| the turn cluster | `utterance`: `left.polars` (count, and each polar's `.at` against the act word's) | ES:541-543 (`enforceForcePair`, call E:159) | `polarOrder` | W64 |
| same | `utterance`: `left.vocatives` | ES:538-539 | `turnSeriesCall` | not probed |
| same | `utterance`: `left.vocativeAdjs[i]`, `left.interjectionMods[i]` | ES:630-641 (call E:160) | `turnWordModifier` ES:632, ES:638 | not probed |
| same | `utterance`: the act word, with a `body.fragment` | E:152-155 | `citationTurn` | not probed |
| same, token level | tokens: an act word, polar words, then anything | E:262-266 | `checkBackBody` | W65 |
| a turn word after a body word | tokens `[at - 1]`, `[at]` | E:316-319 | `turnMidSentence` | W66 |
| first content unit of a clause | `clause`: the first unit that is a predicate, noun phrase or verb phrase is a predicate, and a `vp` follows anywhere | ES:560-566 (call E:168) | `predicateBeforeNoun` | W73 |
| right after the verb | `body.clause.units` only: `units[i]` a predicate, `units[i - 1]` a `vp`, `units[i + 1]` no noun phrase | ES:547-553 (call E:175) | `predicateAfterVerb` | W53 |
| a hinge right before a hosted stand-in | unit list: `units[index]` an `/h/` unit with a stand-in, `units[index - 1]` a bare hinge | ES:112-115, ES:126-131 (call ES:423) | `hingeStack` | W75 |
| the last unit of a clause, as the host of a dependent sentence | `clause`: `clause.units.at(-1)`, `clause.dependent.clause.units` | ES:378-390 (call ES:486) | `dependentStanceOnly` | W79 |
| first part of a list | `np`, `vp`, `g`: `coord.parts[0]` with no items and a join, and `parts.length >= 2` (not for `rankedUniversalFence` ES:698 or `deniedUniversalFence` ES:711) | ES:726-731 (calls ES:495, ES:500, ES:503) | `leftFence` | W59 |
| same, token level | tokens before the failed head | E:289-300, E:305-311 | `leftFence` E:296, `joinlessRun` E:297, E:299, E:310 | not probed |
| right before a list's join word | walk slot `joinModifier` (`ast-walk.ts:35`): a pairing word in any other slot | ES:458; tokens E:268-269; in the list ES:57-73 | `joinDetail` | W61 |
| right after a list's join word | `np`: `coord.parts[index].landmark` (walk `join`, ES:464) | ES:19-29 | `hookedJoinPointBackLandmark` ES:23, `hookedJoinLandmark` ES:26, `hookedJoinClause` ES:28 | not probed |
| same | `np`, `vp`: `coord.parts[index].shared[j]` | ES:87-102 (calls ES:465-466) | `pluralKindAfterUniversal` ES:92, `rankJoinNumberManner` ES:95, `tieDegree` ES:99 | not probed |
| same | `np`: `coord.parts[i].tag`, with `parts[i - 1].join` | ES:573-586 (call E:167) | `tagConstantBound` ES:580, `tagNegatedEvery` ES:583 | W63 |
| a hooked join outside a list head | walk slot not `head` | ES:460 → ES:26 | `hookedJoinLandmark` | not probed |
| the hosted slot, right after a host | `hUnit`: `unit.hosted.bound` | ES:514-517 | `hookedJoinLandmark`, `hookedJoinPointBackLandmark`, `hookedJoinClause` ES:23-28; `landmarkLateralBound` EB:67, `asOfResumeBound` EB:69, `asOfIntroduceBound` EB:70; `intentionHost` ES:294; `retiredDespiteHinge` `enforce-retired.ts:63`; `sayHost` ES:248 (call ES:425) | not probed |
| same | `gPackage`: `pkg.hosted.bound`, `pkg.asOf.bound`, `pkg.likeness.bound` | ES:506-511 | the three EB ids above, `asOfOffset` ES:509, `likenessIntroduceModel` EB:75 | not probed |
| same, token level | tokens: a `bl-` word whose previous word is no host; items of a hosted list | EW:159-184 (call E:133) | `blListItem` EW:177, `hookedJoinClause` EW:181, `blNoHost` EW:182 | W82 |
| same, token level | tokens `[i + 1]` is no `bl-` word | EW:277-282 (call E:129) | `looseIdentityNoLabel` | W81 |
| same, token level | the failed token is a hosted `/b/`, `[at - 1]` | E:258-260 | `slotlessHost` | W86 |
| the word right after (or before) a marker | tokens `[i + 1]`; for a `/ɡ/` marker `[i - 1]`, or `[i + 1]` on `gl-` | EW:291-320 (call E:130) | `unpickedHost` EW:298, `unpickedEnding` EW:299, EW:312, EW:319, `unpickedContent` EW:300, `unpickedStandIn` EW:310, EW:318, `unpickedJoin` EW:311 | W84 |
| the word a `/w/` word grades | the failed token is a `/w/` word | E:314 | `wNoHost` | W85 |
| the noun a `gl-` word leans on | tokens after the `gl-` word E:270-282; the tree's `npPackage.pkg.glAdj` and the turn words' `glAdj` ES:644-662 (call E:173) | E:279, ES:661 | `glNoNoun` | W83 |
| the token after a tone mark | tokens `[i + 1]` | EW:72-87 | `toneTarget` EW:75, EW:83; `toneStack` EW:71, EW:78, EW:87 | W87 |
| a tagged noun's head | `npPackage`: `pkg.head`, `pkg.tag` | ES:592-600 (call E:166) | `tagPronoun` | not probed |

## 1. The closed list
<a id="closed-list"></a>

Fifteen named positions, plus the default `anywhere`. Each name is a tree site; the token-level tests on the same place are listed with it. The last column is the nearest `PREFER_SLOTS` name (`src/grammar/types.ts:214`) **by name only**: S2 maps what those ten mean.

| # | Name | Sites it covers | Rules there today | Nearest `PREFER_SLOTS` name |
|---|---|---|---|---|
| 1 | `turn` | `utterance.left`: `vocatives`, `interjections`, `polars`, `force`, `leadForce` and their modifiers; tokens E:262-266, E:316-319 | `polarOrder`, `turnSeriesCall`, `turnWordModifier`, `citationTurn`, `checkBackBody`, `turnMidSentence` | none |
| 2 | `sentenceStart` | `body.linker` (and `body.topicMarker`); the linker token test E:109-123 | `linkerMidSentence`, `linkerAlone`, `choiceJoinOpens` | none |
| 3 | `leftEdge` | `utterance.left.hook` and `left.moreHooks[i]`, before or right after the act word (W1, W7, W6, W34) | `sameRoleSides` ES:480, `hookDiscourseStack`, `discourseHookCall` ES:481 | `hook` |
| 4 | `afterJoin` | the opening hook run of `clauseCoord.links[i].clause` (`coord.first` set or `i > 0`): `units[0]`, and each hook right after a hook with job `discourse` (HJ:174, HJ:187-191); W12, W20 | the job `discourse`; then ES:441, ES:350 | `hook` |
| 5 | `afterLinker` | the opening hook run of `body.clause` when `body.linker` is set, each hook only when the unit after it is no `/b/` noun (HJ:173, HJ:186); W22, W29 | the job `discourse`; then ES:441, ES:350 | `hook` |
| 6 | `afterTopic` | `units[0]` of `body.clause` when `body.linker` introduces or returns a topic (HJ:183-185, read at HJ:95 and HJ:175) | `om` + `/b/` there is `genitive`, so `genitiveHost` ES:434 does not fire | none |
| 7 | `clauseStart` | the first content unit of `clause.units`; tokens E:253-256 (token 0, or after a period or a turn word) | `predicateBeforeNoun` ES:565, `sameRoleSides` E:256 | `first` |
| 8 | `beforeVerb` | a unit of a unit list with no `vp` before it and a `vp` after it | `stackedPointBackBeforeVerb` ES:411, `predicateBeforeNoun` ES:564 | `beforeVerb` |
| 9 | `afterVerb` | `units[i]` with `units[i - 1].kind === "vp"` | `predicateAfterVerb` ES:549 | `afterVerb` |
| 10 | `beforeJoin` | `clause.units.at(-1)` of `clauseCoord.first` and of `links[0 … n-2].clause` (ES:524) | `hookBeforeJoin` ES:526 | none |
| 11 | `clauseEnd` | `clause.units.at(-1)` of any clause | no placement rule today; `dependentStanceOnly` reads it as the dependent's host ES:382 | `last` |
| 12 | `listFirst` | `coord.parts[0]` of an `np`, `vp` or `g` list, before any item | `leftFence` ES:729, E:296 | none |
| 13 | `listLast` | right before a list's join word: `part.joinModifiers` (walk slot `joinModifier`), and the list's last item | `joinDetail` ES:458, ES:63-70, E:269; `listHookNotLast` ES:436 | none |
| 14 | `afterListJoin` | `part.landmark`, `part.shared[j]`, `part.tag` of a list part; for a clause join, `links[i].clause` being there at all | the hooked-join landmark ids ES:23-28, `pluralKindAfterUniversal`, `rankJoinNumberManner`, `tieDegree`, `tagConstantBound`, `tagNegatedEvery`, `clauseSingleItem` ES:521 | none |
| 15 | `hosted` | the `/b/` right after a host: `hUnit.unit.hosted.bound` (`.grounds`, `.amount`), `gPackage.pkg.hosted.bound`, `.asOf.bound`, `.likeness.bound`; tokens EW:159-184, EW:277-282, E:258-260 | the as-of, likeness, hooked-join, `intentionHost`, `sayHost`, `standInHost`, `blNoHost`, `blListItem`, `looseIdentityNoLabel`, `slotlessHost` ids | `afterHost` |
| — | `anywhere` | `units[i]` of any unit list (clause, island, verb-list item), with its neighbours `units[i ± 1]` | the rest of the [hook table](#hook-sites): a `Partner` with `adjacent: true` already states these, so they need no position | none |

**Four facts a position name must carry to keep today's behaviour exactly:**

1. **The three opening positions are a site plus the job `discourse`, not the site alone.** At the front (where the grammar makes the pair `clause.units[0]`, not a left-edge hook), after a join and after a linker, a hook with a `/b/` after it is `extraNoun`, and the discourse rows do not run on it: W9, W19, W10, W18, W27 all parse. `om` + `/b/` (HJ:141) and `uom` + a stance (HJ:133) leave the position the same way.
2. **`afterJoin` and `afterLinker` differ on a hook + `/b/`** (the first known bug). After a join, `opens` stays true with a `/b/` next (HJ:173), so `hookJob` skips `resume` (HJ:150) and a `-r` hook + `/b/` is `extraNoun`: W32 parses. After a linker, and at the front (where the pair is `clause.units[0]` with no join), `opens` is false, the job is `resume`, and ES:444 raises `hookResumeNoun`: W30, W31. So `hookResumeNoun` runs at `anywhere` **except** `afterJoin`.
3. **`beforeJoin` is the last unit, a hook with job `clause`** (the second known bug). It is not `clauseEnd`: the last member of a clause join and a plain sentence are never checked, so W38, W39, W40 parse. It also skips a member that is only a discourse hook (job `discourse`, not `clause`): W41 parses. And it looks at `units.at(-1)` only, so a hook that ends an island at the end of the clause passes: W42 parses. A `-r` hook there is `resume`, not `clause`: W43 parses.
4. **A hook run's length is part of the position today.** The run goes on through HJ:174 (after a join or a linker) and through `left.moreHooks` (left edge): W5, W16, W25. After a linker each hook of the run is tested for a `/b/` on its own: in W28 the first hook is `discourse` and the second an extra noun.

**Scopes** (a second closed list, for a partner or a count): the code has seven.

| Scope | What the rule reads | Rules |
|---|---|---|
| `unitList` | `units` of a clause, an island or a verb-list item, top level only | `asOfPerHost`, `verbSharedOwn`, `joinlessRun`, `respectivePartner`, `sameRoleSides`, `stackedPointBackBeforeVerb` |
| `clause` | the clause's own `/h/` units' words (`clause.units` of kind `h`, EH:10): not a dependent sentence, an island, a bar or a hosted word | `holderTwice` |
| `mainClause` | `body.clause.units` only, not the member clauses of a clause join | `handDepthChannel`, `hingeOffsetWarrant`, `predicateAfterVerb`, `saySpeaker` |
| `listPart` | `coord.parts[i].items` | `barCount`, `barKind` |
| `island` | `island.units`, with nested islands for the binder | `emptyIsland`, `islandBinder`, `islandSlotRole`, `islandOneSlot` |
| `sentence` | tokens between two periods | `citationFragmentOnePhrase`, `citationInClause`, `islandUnclosed`, `islandStrayClose`, `sameRoleEnding`, a free tone mark's reach EW:120 |
| `talk` | what `resolve` bound across periods | the ids of `enforceBindings`, `enforceVerbless`, `wReplyHost` |

## 2. Rules that read across a clause or a fence
<a id="across"></a>

A partner anywhere in a span, or a count, with `file:line`. *Runs on* is the site the rule is called for.

| Rule | Rejection id | What it reads | Runs on | `file:line` |
|---|---|---|---|---|
| one holder in a clause | `holderTwice` | every other word the partner slot picks out among the clause's own stance words (W47, W48) | each `clause` node of the walk (so inside a clause join too: W49; not across the join W50, nor into a dependent W51) | EH:15 → ER:96-108, words EH:9-11, call ES:487 |
| a hand count with a first-hand channel | `handDepthChannel` | two `/h/` units anywhere in the list | `body.clause.units` only | ES:189-197, call E:157 |
| a signed offset on a time hinge needs a warrant | `hingeOffsetWarrant` | a channel or PLAN anywhere in the list, or a directive act word at the turn | `body.clause.units` only | ES:200-219 (ES:201, ES:207, ES:215-217), call E:156, act word E:141 |
| one as-of pair per host kind | `asOfPerHost` | a count of `/h/` and of `/th/` as-of units | each unit list | ES:418-419, ES:426-429, ES:450 |
| a joined verb's own and shared object | `verbSharedOwn` | `doubledVerbSlot(units)` (`verb-items.ts`) (W89) | each unit list | ES:415-416 |
| one phrase per role | `joinlessRun` | a count per role over the list, skipping a unit right after a hook (W74) | each clause, island and verb-list item | E:194-203, calls E:181-183 |
| an island holds one slot | `islandOneSlot`, `islandSlotRole`, `islandBinder`, `emptyIsland` | the distinct roles of `island.units`; a binder anywhere inside, nested islands included (W88) | each `island` | ES:688-693, binder ES:664-678 |
| a rank fence ranks one item against one bar | `barCount` | counts of bars and of other items in one list part (W62) | each `np` part | ES:236-238 |
| one polar word, after the act word | `polarOrder` | a count of `left.polars`, and each one's place against the act word | each `utterance` | ES:541-543 |
| a marked list needs a second list of its length | `respectivePartner` | the other and-lists of the same unit list | each unit list | ES:74-79 |
| a same-role word's A | `sameRoleSides` | the nearest unit of B's role before the word, or after a blank B | each unit list | ES:352-354 |
| a point-back hook before the verb | `stackedPointBackBeforeVerb` | any `vp` before, any `vp` after | each unit list | ES:411 |
| a leading predicate | `predicateBeforeNoun` | any `vp` later in the clause | each `clause` | ES:561-564 |
| the speaker's own say | `saySpeaker` | a speaker participant anywhere in the clause, a bare `v` say word on `-m`, and the turn's act word | `utterance.bodies[*].clause.units` only | ES:256-269, participant ES:272-281, call E:171 |
| a directive's remarks | `directiveMirative`, `directiveMay`, `directiveChannel` | the turn's act word, and the frames `resolve` put in scope over the main clause (a holder's stance excepted) | each scope of a body's clause | ES:609-624, call E:172 |
| the sentence after a stand-in | `dependentStanceOnly` | the dependent clause's units, from the host clause | each `clause` with a dependent | ES:378-390 |
| a `gl-` word leans on something | `glNoNoun` | the whole result: the set of words leaned on | the result | ES:644-662 |
| a rank place needs the superlative shape | `degreePlaceShape` | a rank word anywhere (ES:461) against the modifiers of a shared item on a lone-item `o` / `uo` part (ES:467-473) | the result | E:162, E:174 |
| a tag on a denied fence | `tagNegatedEvery` | the join of the part before | each `np` part | ES:581-584 |
| a citation is a sentence of its own | `citationFragmentOnePhrase`, `citationInClause` | every token of the sentence (W90) | tokens, on a grammar failure | E:326-341 |
| braces pair up in a sentence | `islandStrayClose`, `islandUnclosed` | a depth count up to the period | tokens, on a grammar failure | E:244-250 |
| nothing closes after a close-all | `closedSpanBracket` | a close-all anywhere earlier in the text | the text | E:94-101 |
| a hosted list's items | `blListItem` | a list state carried across tokens, and a `/b/` join that closes it | tokens | EW:159-184, EW:187-191 |
| a same-role root's ending | `sameRoleEnding` | whether the word's sentence is a clause | tokens | EW:136-152 |
| past a period: an antecedent, a fence's life | `tagBoundRebind`, `tagBoundExpired`, `numberResumeUnbound`, `tagNameHeld`, `tagPairMixed`, `tagUnbound`, `topicUnbound`, `hookedJoinUnbound`, `resumeUnbound` | `resolve.anaphors` | the result | EB:13-29 |
| same, role pointers | `pointerUnbound`, `pointerOwnSlot`, `pointerNewSpecial` and the pointer ids | `bind.antecedent`, `bind.ownSlot` | the result | EB:35-49 |
| past a period: the sentence before | `feelingNounNoVerb`, `shortReplyNoSentence`, `wReplyHostless` | the sentence before the reply, through a chain of replies | each body | ES:748-760, ES:808-831, ES:839-849 |

The fences a `talk` rule stops at (a quote, an aside, a speaker change, a goodbye) are not in the enforce files: `resolve` applies them and the cells are in `src/parse/discourse-slots.ts:100-227` (`quote`, `aside`, `kept`, `endedBy`). The enforce rules read only the result (`bind.antecedent`, `bind.boundExpired`).

**Three rules stop at a clause join today.** `predicateAfterVerb`, `handDepthChannel` and `hingeOffsetWarrant` are called on `body.clause.units`, whose one unit is the `clauseCoord` when the sentence joins clauses, so they never see a member clause:

| Rejected alone | Parses as a join member |
|---|---|
| W53 | W54 |
| W55 | W56 |
| W57 | W58 |

A row with scope `clause` would reject the right-hand three. Under *the rows keep today's positions exactly* these three rows take the scope `mainClause`; whether the gap is meant is not this unit's to settle (see [Differences](#differences)).

## 3. The six P5d rulings
<a id="rulings"></a>

The six rulings of `p5-gate.md` § 4 that needed engine lines, and whether a position (`at`) and a scope would have carried each as a row alone.

| # | Ruling | Engine lines today | Position | Scope | Row alone? |
|---|---|---|---|---|---|
| 1 | `-n` hooks rejected (front, after a join, after a linker) | ES:40 (`DISCOURSE_CALL_ROWS`) and ES:49, the loop in `enforceHookSlot` | `leftEdge`, `afterJoin`, `afterLinker` | none | **yes**. The six `hook.<v>n` rows already hold the words and the rejection; `at` naming the three positions replaces the id list and the loop. |
| 2 | Hook before a clause join rejected (`hookBeforeJoin`) | ES:522-527 | `beforeJoin` | none | **yes**, when the position (or the row) can say *job `clause`*: see fact 3 above. With the tree site alone the row would also reject W41, which parses today. |
| 3 | A hook after a linker is a discourse hook | HJ:161, HJ:163, HJ:172-174, HJ:186, HJ:192 | `afterLinker` | none | **not as an enforce row.** No rule changed: the ruling added a position to the job `discourse`. It is a row diff (add `afterLinker` to the `at` of the sixteen discourse rows) only if `assignHookJobs` takes the job from those rows' `at` too. It also needs the linker's own condition, *no `/b/` noun after the hook* (HJ:173), which `afterJoin` does not have. |
| 4 | A second hook after a join | HJ:174 (`prev?.kind === "hook" && prev.job === "discourse"`) | `afterJoin`, as a run | none | **not as an enforce row**, for the same reason as 3. As a row diff it is the run's `max` at the position going from 1 to none, if `assignHookJobs` reads it. |
| 5 | A seam on a non-host rejected (`holderHost`) | `seamHosts` `classify.ts:586`, `isNonHostSeam` `classify.ts:620`, registered ER:20 | none | none | **no.** The test is inside one word (W52): a lexicon lookup at each cut of the root. No position or scope reaches it; it stays a predicate. |
| 6 | Two holders in a clause (`holderTwice`) | `enforceClausePartnerRow` ER:96-108, `seam: "x"` ER:58, EH:9-16, call ES:487 | none | `clause` | **yes**. The row already holds it (`reach: "clause"`, `adjacent: false`); the engine lines were the reader and the word set (the clause's own `/h/` units). A scope field with one dispatcher that runs every clause-scoped row at each `clause` node carries the next such rule with no engine line. |

Counts: a position and scope field on the enforce rows carries **3 of 6** alone (1, 2, 6; 2 needs the job in the position). **2 more** (3, 4) follow only if the hook-job pass reads the same field. **1** (5) never.

## Fields
<a id="fields"></a>

What the tables above need that `src/grammar/types.ts` does not hold today (reported, not added):

- **`at`** on a `placement` or `partner` row: a list of the names in [the closed list](#closed-list).
- **A hook job on the position or on the slot.** Ten tests dispatch on `unit.job`, not on the site: ES:346, ES:350, ES:434, ES:436, ES:437, ES:438, ES:442, ES:446, ES:46-47 and ES:526. Two ways to hold it: each position name means *the site and the job* (`afterJoin` = an opening hook with job `discourse`, `beforeJoin` = a last-unit hook with job `clause`), or `Slot` gets a `job` field and positions stay tree sites. The second keeps positions the same for the parser and the hook-job pass, and it is what rulings 3 and 4 need. Recommendation: the `job` field (confidence: medium).
- **A scope** on a partner or a count, from the seven in the scope table; `holderTwice`'s `reach: "clause"` with `adjacent: false` is the one case today (ER:99).
- **A count with a key**: `asOfPerHost` counts per part-of-speech letter, `joinlessRun` per role, `islandOneSlot` distinct roles. `Partner.count` has no key.
- **A run length at a position** (`max` on the opening hook run), for ruling 4.
- **A condition on one position only**: *no `/b/` noun after the hook* holds at `afterLinker` and not at `afterJoin` (HJ:173).
- **An exception by position** on a row that runs `anywhere`: `hookResumeNoun` everywhere but `afterJoin` (fact 2).

## Differences
<a id="differences"></a>

Logged, not settled. The first two are the known bugs; the rest are new here.

- `ur bazozon zalazun vezuvel.` is `hookResumeNoun` and `zazozon vowurol xam ur bazozon zalazun vezuvel.` parses (W31, W32). Cause: HJ:173 and HJ:150 (fact 2).
- `zazozon vowurol al xam zalazun vezuvel.` is `hookBeforeJoin` and `zazozon vowurol bazozon al.` parses (W35, W39). Cause: ES:524 visits no last member and no plain clause (fact 3).
- `zazozon vowurol xam al xam zalazun vezuvel.` parses (W41): a clause-join member that is only a discourse hook. `hookBeforeJoin` tests job `clause`, and this hook's job is `discourse`. So does `zazozon vowurol xam al.` (W21).
- `zazozon { hogugem vowurol al } xam zalazun vezuvel.` parses (W42): the hook ends an island, and ES:525 reads only the clause's own last unit.
- `predicateAfterVerb`, `handDepthChannel` and `hingeOffsetWarrant` do not run inside a clause join: the three pairs in [section 2](#across). `saySpeaker` is called the same way (ES:260) and was not probed.
- `hookDiscourseStack`'s summary says *at the front of a sentence*, and it also fires after a join and after a linker (W13, W24). Wording only.
- A `-n` hook with a `/b/` after it parses in all three opening places, as an extra noun (W9, W19), while `discourseHookCall`'s summary names the places and not the job.

Not probed: `afterTopic` (no witness built), a clause join with no first clause (HJ:189, `coord.first` unset), `rangeEndpointKind`, `zoneKind`, `asOfPerHost`, `respectivePartner`, and the rows marked *not probed* above.

## Witnesses
<a id="witnesses"></a>

One `node scripts/parse.mjs --check-lexicon` run at `f55ab64f`, quoted as printed (`# Wn` lines are labels).

```
# W1
al zalazun vezuvel.
  additionally | z-Alazun | v-sleep
# W2
uel zalazun vezuvel.
  ERROR uel: at the front of a sentence only al el ol ul, aol and ael have a reading; for next, by the way, on the contrary use a linker — hooks.md#discourse-hooks
# W3
an zalazun vezuvel.
  ERROR an: a discourse hook ends in -l, -m or -r: `an` `on` `en` `un` `aon` `aen` (-n) have no reading at the front of a sentence, after a clause join or after a linker — discourse-hooks.md#discourse
# W4
al abam zalazun vowurol.
  ERROR abam: a same-role word goes between two phrases of one role (`zazozon abam zahelan vowurol.`); at the start of a body only with the blank it asks for (`yel abam zar zazozon vowurol.`), and never as glue — same-role-words.md#before-and-after
# W5
al el zalazun vezuvel.
  additionally | instead | z-Alazun | v-sleep
# W6
yal al zalazun vezuvel.
  y-statement | additionally | z-Alazun | v-sleep
# W7
al yal zalazun vezuvel.
  additionally | y-statement | z-Alazun | v-sleep
# W8
aor zazozon vowurol.
  ERROR aor: at the front of a sentence only al el ol ul, aol and ael have a reading; for next, by the way, on the contrary use a linker — hooks.md#discourse-hooks
# W9
an bazozon zalazun vezuvel.
  [in.named | b-Azozon] | z-Alazun | v-sleep
# W10
uel bazozon zalazun vezuvel.
  [through | b-Azozon] | z-Alazun | v-sleep
# W11
abam zahelan zazozon vowurol.
  ERROR abam zahelan: a same-role word goes between two phrases of one role (`zazozon abam zahelan vowurol.`); at the start of a body only with the blank it asks for (`yel abam zar zazozon vowurol.`), and never as glue — same-role-words.md#before-and-after
# W12
zazozon vowurol xam al zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | additionally | z-Alazun | v-sleep]
# W13
zazozon vowurol xam uel zalazun vezuvel.
  ERROR uel: at the front of a sentence only al el ol ul, aol and ael have a reading; for next, by the way, on the contrary use a linker — hooks.md#discourse-hooks
# W14
zazozon vowurol xam an zalazun vezuvel.
  ERROR an: a discourse hook ends in -l, -m or -r: `an` `on` `en` `un` `aon` `aen` (-n) have no reading at the front of a sentence, after a clause join or after a linker — discourse-hooks.md#discourse
# W15
zazozon vowurol xal abam zahelan vowurol.
  ERROR abam zahelan: a same-role word goes between two phrases of one role (`zazozon abam zahelan vowurol.`); at the start of a body only with the blank it asks for (`yel abam zar zazozon vowurol.`), and never as glue — same-role-words.md#before-and-after
# W16
zazozon vowurol xam al el zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | additionally | instead | z-Alazun | v-sleep]
# W17
zazozon vowurol xam al abam zahelan vowurol.
  ERROR abam zahelan: a same-role word goes between two phrases of one role (`zazozon abam zahelan vowurol.`); at the start of a body only with the blank it asks for (`yel abam zar zazozon vowurol.`), and never as glue — same-role-words.md#before-and-after
# W18
zazozon vowurol xam al bazozon zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | [in | b-Azozon] | z-Alazun | v-sleep]
# W19
zazozon vowurol xam an bazozon zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | [in.named | b-Azozon] | z-Alazun | v-sleep]
# W20
zazozon vowurol xam ur zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | never.mind.that | z-Alazun | v-sleep]
# W21
zazozon vowurol xam al.
  [z-Azozon | v-walk | x-and.open | additionally]
# W22
xahom al zalazun vezuvel.
  x-therefore | additionally | z-Alazun | v-sleep
# W23
xahom an zalazun vezuvel.
  ERROR an: a discourse hook ends in -l, -m or -r: `an` `on` `en` `un` `aon` `aen` (-n) have no reading at the front of a sentence, after a clause join or after a linker — discourse-hooks.md#discourse
# W24
xahom uel zalazun vezuvel.
  ERROR uel: at the front of a sentence only al el ol ul, aol and ael have a reading; for next, by the way, on the contrary use a linker — hooks.md#discourse-hooks
# W25
xahom al el zalazun vezuvel.
  x-therefore | additionally | instead | z-Alazun | v-sleep
# W26
xahom abam zahelan vowurol.
  ERROR abam zahelan: a same-role word goes between two phrases of one role (`zazozon abam zahelan vowurol.`); at the start of a body only with the blank it asks for (`yel abam zar zazozon vowurol.`), and never as glue — same-role-words.md#before-and-after
# W27
xahom al bazozon zalazun vezuvel.
  x-therefore | [in | b-Azozon] | z-Alazun | v-sleep
# W28
xahom al el bazozon zalazun vezuvel.
  x-therefore | additionally | [at | b-Azozon] | z-Alazun | v-sleep
# W29
xahom ur zalazun vezuvel.
  x-therefore | never.mind.that | z-Alazun | v-sleep
# W30
xahom ur bazozon zalazun vezuvel.
  ERROR ur: a resume hook (-r) points back and takes no noun on its right — in-clause-hooks.md#hook-resume
# W31
ur bazozon zalazun vezuvel.
  ERROR ur: a resume hook (-r) points back and takes no noun on its right — in-clause-hooks.md#hook-resume
# W32
zazozon vowurol xam ur bazozon zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | [from.there | b-Azozon] | z-Alazun | v-sleep]
# W33
zazozon vowurol ur bazozon.
  ERROR ur: a resume hook (-r) points back and takes no noun on its right — in-clause-hooks.md#hook-resume
# W34
ur zalazun vezuvel.
  never.mind.that | z-Alazun | v-sleep
# W35
zazozon vowurol al xam zalazun vezuvel.
  ERROR al: a hook on a later clause comes right after the clause join, not before it (`zazozon vowurol xam al zalazun vezuvel.`) — discourse-hooks.md#discourse-placements
# W36
zazozon vowurol xam zalazun vezuvel am xam zazozon vowurol.
  ERROR am: a hook on a later clause comes right after the clause join, not before it (`zazozon vowurol xam al zalazun vezuvel.`) — discourse-hooks.md#discourse-placements
# W37
zazozon vowurol al xam al zalazun vezuvel.
  ERROR al: a hook on a later clause comes right after the clause join, not before it (`zazozon vowurol xam al zalazun vezuvel.`) — discourse-hooks.md#discourse-placements
# W38
zazozon vowurol al.
  z-Azozon | v-walk | including
# W39
zazozon vowurol bazozon al.
  z-Azozon | v-walk | b-Azozon | including
# W40
zazozon vowurol xam zalazun vezuvel al.
  [z-Azozon | v-walk | x-and.open | z-Alazun | v-sleep | including]
# W41
zazozon vowurol xam al xam zalazun vezuvel.
  [z-Azozon | v-walk | x-and.open | additionally | x-and.open | z-Alazun | v-sleep]
# W42
zazozon { hogugem vowurol al } xam zalazun vezuvel.
  [z-Azozon | SCOPE[h-possibility | v-walk | including] | x-and.open | z-Alazun | v-sleep]
# W43
zazozon vowurol aor xam zalazun vezuvel.
  [z-Azozon | v-walk | with.it | x-and.open | z-Alazun | v-sleep]
# W44
zazozon vowurol aor.
  z-Azozon | v-walk | with.it
# W45
zazozon vowurol al xam.
  ERROR xam: a clause join goes between two clauses; to deny or focus one clause, put the join on its verb or noun (vul, zal) — joins.md#clause-joins
# W46
zazozon vowurol xul.
  ERROR xul: a clause join goes between two clauses; to deny or focus one clause, put the join on its verb or noun (vul, zal) — joins.md#clause-joins
# W47
zalazun theyomazozon thebamalazun vudurul.
  ERROR theyomazozon thebamalazun: a clause has one holder: for two people's views, use two clauses — holder.md#what-the-holder-covers
# W48
zalazun theyomazozon vudurul theyomalazun.
  ERROR theyomazozon theyomalazun: a clause has one holder: for two people's views, use two clauses — holder.md#what-the-holder-covers
# W49
zazozon vowurol xam zalazun theyomazozon thebamalazun vudurul.
  ERROR theyomazozon thebamalazun: a clause has one holder: for two people's views, use two clauses — holder.md#what-the-holder-covers
# W50
zalazun theyomazozon vudurul xam zalazun thebamalazun vezuvel.
  [z-Alazun | th-CLUES-Azozon | v-departure | x-and.open | z-Alazun | th-REPORTED-Alazun | v-sleep]
# W51
zalazun theyomazozon vudurul thahum blarl zalazun thebamalazun vezuvel.
  z-Alazun | th-CLUES-Azozon | v-departure | [th-because | bl-that-clause] | z-Alazun | th-REPORTED-Alazun | v-sleep
# W52
zalazun thagomazozon vudurul.
  ERROR thagomazozon: only an evidential or MAY stance takes a holder seam (`theyomazozon`, `thebamazozon`); other /th/ stances (`thagom`, `themem`, `theyum`) take none: someone else's plan goes through a holder (`theyomazozon thagom`) — holder.md#naming-a-holder
# W53
zalazun vudurul gadamul.
  ERROR gadamul: a /ɡ/ word right after the verb has no reading (no depictive or resultative); say the state in its own sentence, with `herom blarl`, or with the adjective as a verb under `thewom` — predication.md#property-is-adj
# W54
zazozon vowurol xam zalazun vudurul gadamul.
  [z-Azozon | v-walk | x-and.open | z-Alazun | v-departure | g-tired]
# W55
zalazun thugem throdol vudurul.
  ERROR thugem throdol: th#N counts hands between the event and you, so LIVE and MEMORY (first-hand channels) cannot take it — evidentiality.md#hand-depth
# W56
zazozon vowurol xam zalazun thugem throdol vudurul.
  [z-Azozon | v-walk | x-and.open | z-Alazun | th-LIVE | th-2nd-hand | v-departure]
# W57
zazozon vowurol habam blazurom grugel.
  ERROR habam blazurom: a signed offset on a time hinge needs a command, request, prohibition, PLAN, or channel in its clause — dated-channel.md#counting-from-now
# W58
zazozon vowurol xam zazozon vowurol habam blazurom grugel.
  [z-Azozon | v-walk | x-and.open | z-Azozon | v-walk | [h-before | [bl-day | g-minus-three]]]
# W59
zam zezedel zogozel.
  ERROR zam: a join word closes its conjuncts; it never comes before them — joins.md#right-close
# W60
zodozel om bahelan zogozel zal vowurol.
  ERROR om: a hook + `/b/` on a list item follows the last item, right before the join word: put the item with the hook last (`zogozel zodozel om bahelan zal`) — list-structure.md#a-word-for-the-whole-list
# W61
zazozon vayebel wubam guzemel dogozel.
  ERROR wubam: the only /w/ before a join word is respectively (`wubam`), and it goes only there, on a closed (-l) or open (-m) and-list; the one other is the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on -m — list-structure.md#respectively
# W62
zazozon zalazun thubom zol guzemel.
  ERROR thubom zol: a rank fence ranks one item against one bar; with a bar there is no second comparee, noun or bar — bars.md#bars
# W63
zual gogozel zul zwal vezuvel.
  ERROR zual zul zwal: a tag on the `zul` that denies a `zual` fence (`zual gogozel zul zwal`, not every cat) has no member to name; *some cat A does not …* is `zogozel zwal … vul` — universals-domains.md#bound-tags
# W64
yael yal.
  ERROR yael: a polar word is one answer or one check-back: not two in a row, and not before an act word (an answer and then a question are two turns) — questions.md#polar-particle
# W65
yol yael zazozon vowurol.
  ERROR yol yael: a check-back (`yel` and a polar word) is a turn of its own: end it with a period (`zazozon vowurol. yol yael.`) — polar-inventory.md#check-backs
# W66
yel al yol vowurol.
  ERROR al yol: a /y/ word starts a turn, before its body; end the sentence before it with a period — speech-moves.md#turn-y
# W67
zazozon xezem vowurol.
  ERROR xezem: a sentence linker or topic word comes only at the start of a sentence — sentence-linkers.md#sentence-linkers
# W68
xen zazozon vowurol.
  ERROR xen: `xen` / `xaen` can't open a sentence: a finished sentence can't become one of two options, so join the two clauses in one sentence (`zazozon vowurol xen zazozor veruvol.`) — sentence-linkers.md#continue-x-overview
# W69
xahom.
  ERROR xahom: a sentence linker joins the last sentence to the one it starts, so a clause follows it (`xezem zalazun veruvol.`) — sentence-linkers.md#sentence-linkers
# W70
zazozon al vowurol.
  ERROR zazozon al vowurol: an in-clause hook goes between two phrases in the same clause role (A HOOK B) — hooks.md#including-am-al
# W71
zuvayal ael zazozon.
  ERROR ael: between same-role words only the plain hooks (al el ol ul) and the range hooks (oel uel ual uol aol) have a reading; for such as, use am — hooks.md#including-am-al
# W72
zazozon aer grazal vayebel.
  ERROR aer: a stacked hook with -r that is not a range hook (`aer`) points back only after the verb, with no phrase on its left; right after a phrase before the verb it has no reading (only a range hook with -r stands for one value there, open-ranges.md#named-ranges) — in-clause-hooks.md#hook-resume
# W73
gonumul zodozel vowurol.
  ERROR gonumul: a plain /ɡ/ word describes the noun before it, so with no noun before it has no reading; to put the adjective first, use gl- (`glonumul zodozel`) — left-bound-adjectives.md#left-bound-adjectives
# W74
zazozon vowurol hadurom veruvol.
  ERROR vowurol … veruvol: two nouns of one role, or two verbs, in one clause close with a join word (`zazozon zalazun zal`); a new subject with its own verb starts a new clause, after a period or an /x/ join — joins.md#right-close
# W75
zazozon vowurol thahum theyom blarl zalazun vezuvel.
  ERROR thahum theyom: hinge stacks are `thebem thahum` (only because) and `thezem thohem` (even if) — because-and-iff.md#choosing-a-hinge
# W76
zazozon vowurol om buwen.
  ERROR om: `om` + `/b/` follows the noun B uses — social-ties.md#genitive
# W77
zazozon vowurol abam bahelan.
  ERROR abam bahelan: a same-role word takes no /b/ after it: B keeps A's /z/, /d/ or /v/; a landmark goes on the /h/ relation with bl- (`habam blohahal`) — same-role-words.md#before-and-after
# W78
zazozon vowurol uom barl zalazun vezuvel.
  ERROR uom barl: the only hook that takes a stand-in is `ul barl` (since); contrary to an event is `thezem blarl` — hooks.md#since
# W79
zazozon vowurol thezem blarl hwavul.
  ERROR blarl hwavul: the sentence after a stand-in names an event or a thing (`zazozon vowurol thahum blarl. zodozel gerulol.`), so stance words alone do not fill it — dependents.md#hinges
# W80
zazozon vowurol oer.
  ERROR oer: stacked range hook -r (oer / uar / uor) needs same-role words on both sides — ranges.md#ranges
# W81
zalazun gorem.
  ERROR gorem: `gorem` (basically the same as) takes its `bl-` label right after it (`zalazun gorem blazozon.`) — label-reach.md#identity-endings
# W82
thudathumem blazozon blalazun.
  ERROR blalazun: a bl- word completes the /ɡ/ /h/ or /th/ word right before it, so it needs one there (`hewem blazozon`); a recipient is a plain /b/ (`balazun`) — clause.md#extra-nouns
# W83
zazozon globulol.
  ERROR globulol: a gl- adjective describes the next noun, so a noun must follow it (`globulol zodozel`); with no noun after it, use a plain /ɡ/ word — left-bound-adjectives.md#left-bound-adjectives
# W84
zazozon wohevem yamul.
  ERROR wohevem yamul: the unpicked marker `wohevem` goes right before a /th/, /h/, /ɡ/ or /w/ word whose ending it leaves unclaimed; never before a /y/ act word, since how firmly you hold your own act is yours to set — knowing.md#when-unsure
# W85
zazozon wewom vowurol.
  ERROR wewom: a /w/ word grades the word right after it, such as an adjective; a noun or a verb takes none: describe a noun with /ɡ/ and the action with /h/ — clause.md#adjective-detail-w
# W86
zazozon thevum blagorum grugel blahelan vowurol.
  ERROR grugel blahelan: a measure amount or an equative's factor takes no bl- word after it; a plain /b/ there is the recipient — measures-and-percent.md#measure-phrases
# W87
zazozon vowurol ! .
  ERROR "!" before ".": a tone mark goes before a word, an island open {, or a span — tone-marks.md#showing-your-tone
# W88
zazozon { hogugem dodozel vayebel }.
  ERROR { … } (d + v): a scope island holds at most one phrase: /z/, /d/, /b/, /v/, or a /ɡ/ stack — scope-islands.md#scope-islands
# W89
zazozon dabedal vugudol vozedal val daledel.
  ERROR two objects for one verb: a joined verb with its own object or recipient takes no shared one: say it in that verb's item, or share it and drop the item's own — verb-and-stance-joins.md#vp-clause-forms
# W90
zazozon vowurol azozol.
  ERROR zazozon vowurol azozol: a word with no role letter fills no slot, so it is never part of a clause; it stands only as a sentence of its own (`azozon.`) — questions.md#fill-ask
```
