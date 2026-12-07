# Ageben grammar audit: where the complexity sits (metrics)

Source: `GRAMMAR_FILES` (`src/grammar/index.ts`), set rows expanded with `expandRows`, family = `familyOf`. Counted by `tmp/scratch/grammar-audit/count-rows.ts` (rerun: `npx --no-install tsx tmp/scratch/grammar-audit/count-rows.ts`). Page words: `docs/grammar/{beginner,intermediate,advanced}/*.md` (whitespace words), H3 = `### ` lines, assigned to a family by its files' `prose.judged`. D-ids: rows of the *By design* table on `design-decisions.md` whose *Owning page* is one of the family's pages, plus D-ids named by its closed rows (union).

## Totals

| Measure | Count |
|---|---|
| Grammar files / families | 75 / 30 |
| Construction rows, as written → expanded | 814 → 968 (24 set rows write out 178) |
| Shapes (expanded) | word 686, placement 144, predicate 62, partner 61, reach 15 |
| Statuses (rows) | allowed 787 (of which 62 carry a rejection: *ruled*), unruled **0**, open 108, closed 73 |
| Rejection ids (`grammar-rows --statuses`) | 161: ruled 40, open 67, closed 52, no status 2 (`pointerOtherState`, `pointerOtherExtent`) |
| Word rules / their `exceptions` | 22 / 0 |
| `except` entries | partner `except` 7 (4 rows), template-item `except` 4 (hooks/discourse), family `textCites.except` 2, **pair exceptions 47** |
| Predicate rows / functions | 62 rows / 58 functions (classifier 3, reader 9, resolve 4, **field 42**: waiting on a missing field) |
| Prose verdicts | pending 155, noise 933 |
| D-ids in the *By design* table | 65 |
| Grammar pages / words / H3 | 126 / 405,308 / 539 (4 pages judged by no family: phonology, letter-names, phonotactics, singability) |

## 1. Per family

Rows are expanded. *Allowed (ruled)*: allowed rows, and in brackets those that enforce a rejection. *Exc p/x*: partner `except` entries / pair exceptions. *Pred r/f*: predicate rows / distinct functions. *D*: D-ids. *WR*: word rules.

| Family | Files | Rows written→exp. | Allowed (ruled) | Open | Closed | WR | Exc p/x | Pred r/f | Pending | Noise | D | Pages | Words | H3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| causation | 2 | 20→20 | 19 (0) | 1 | 0 | 0 | 0/0 | 1/1 | 13 | 51 | 1 | 4 | 9,894 | 12 |
| clause | 2 | 30→30 | 23 (0) | 6 | 1 | 0 | 0/0 | 5/2 | 2 | 9 | 4 | 5 | 9,914 | 19 |
| comparatives | 2 | 9→9 | 7 (1) | 1 | 1 | 0 | 0/0 | 3/3 | 5 | 29 | 3 | 4 | 11,903 | 21 |
| compounds | 1 | 3→3 | 3 (0) | 0 | 0 | 1 | 0/0 | 0/0 | 13 | 17 | 0 | 5 | 9,261 | 13 |
| dependents | 4 | 45→48 | 40 (4) | 3 | 5 | 0 | 4/0 | 5/5 | 6 | 42 | 6 | 6 | 20,507 | 21 |
| endings | 1 | 21→21 | 20 (0) | 1 | 0 | 1 | 0/0 | 1/1 | 5 | 6 | 0 | 3 | 7,096 | 14 |
| every-program | 1 | 0 | – | – | – | – | – | – | – | – | – | 0 | – | – |
| feelings | 2 | 5→5 | 4 (1) | 0 | 1 | 0 | 0/0 | 3/2 | 7 | 14 | 0 | 3 | 10,194 | 19 |
| fill-ask | 1 | 7→7 | 3 (0) | 1 | 3 | 0 | 0/0 | 5/4 | 6 | 8 | 3 | 2 | 6,254 | 11 |
| hinge | 1 | 0 | – | – | – | – | 0/12 | – | – | – | – | 0 | – | – |
| hooks | 4 | 62→76 | 57 (6) | 16 | 3 | 9 | 1/0 (+4 item) | 5/3 | 4 | 52 | 5 | 9 | 29,998 | 38 |
| intention | 2 | 15→23 | 19 (1) | 2 | 2 | 0 | 2/1 | 0/0 | 1 | 21 | 4 | 4 | 10,360 | 13 |
| joins | 7 | 112→148 | 135 (6) | 5 | 8 | 0 | 0/0 | 14/9 | 3 | 131 | 7 | 11 | 41,494 | 44 |
| knowing | 6 | 41→86 | 61 (4) | 6 | 19 | 1 | 0/22 | 10/9 | 12 | 117 | 15 | 7 | 30,989 | 31 |
| numbers | 6 | 51→51 | 36 (2) | 8 | 7 | 0 | 0/0 | 1/1 | 13 | 78 | 10 | 11 | 36,353 | 48 |
| numeric-prefixes | 1 | 44→44 | 30 (0) | 14 | 0 | 10 | 0/0 | 0/0 | 0 | 19 | 2 | 2 | 10,910 | 16 |
| plurality | 1 | 12→12 | 9 (1) | 2 | 1 | 0 | 0/0 | 3/3 | 2 | 10 | 1 | 2 | 6,946 | 11 |
| predication | 2 | 33→33 | 25 (1) | 6 | 2 | 0 | 0/0 | 1/1 | 2 | 25 | 2 | 3 | 8,362 | 12 |
| pronouns | 3 | 45→45 | 30 (8) | 11 | 4 | 0 | 0/0 | 2/2 | 6 | 21 | 5 | 3 | 14,707 | 17 |
| questions | 2 | 18→18 | 12 (0) | 2 | 4 | 0 | 0/0 | 6/5 | 3 | 42 | 3 | 2 | 9,479 | 12 |
| relations | 4 | 64→81 | 75 (6) | 2 | 4 | 0 | 0/0 | 2/2 | 8 | 42 | 3 | 7 | 22,405 | 22 |
| residue | 3 | 21→36 | 35 (1) | 0 | 1 | 0 | 0/12 | 2/2 | 3 | 45 | 2 | 5 | 10,830 | 16 |
| restrictors | 2 | 8→8 | 6 (0) | 2 | 0 | 0 | 0/0 | 0/0 | 6 | 27 | 0 | 2 | 7,730 | 12 |
| reviews | 1 | 0 | – | – | – | – | – | – | 0 | 21 | 0 | 3 | 6,379 | 3 |
| roles | 2 | 31→31 | 26 (3) | 4 | 1 | 0 | 0/0 | 1/1 | 4 | 20 | 1 | 3 | 13,195 | 20 |
| sakes | 3 | 35→51 | 45 (5) | 5 | 1 | 0 | 0/0 | 4/2 | 5 | 12 | 5 | 4 | 13,655 | 19 |
| spans | 3 | 31→31 | 26 (8) | 5 | 0 | 0 | 0/0 | 5/3 | 12 | 21 | 0 | 5 | 12,208 | 21 |
| speech | 4 | 47→47 | 38 (3) | 4 | 5 | 0 | 0/0 | 9/8 | 7 | 28 | 4 | 5 | 14,461 | 23 |
| topic | 1 | 4→4 | 3 (1) | 1 | 0 | 0 | 0/0 | 0/0 | 3 | 2 | 3 | 1 | 4,800 | 8 |
| word-reach | 1 | 0 | – | – | – | – | – | – | 4 | 23 | 0 | 1 | 5,745 | 6 |

Notes: `unruled` is unused (0 rows). `word-reach` judges a 5.7k-word page with **no rows** (4 pending); `reviews` likewise (3 pages). `compounds` has 13 pending verdicts against 3 rows, the worst pending-to-row ratio. 250 rows (26%) are `overlay.<sense>.<letter>` rows (102 by hand, 148 from 22 set rows; letters th 67, w 60, h 54, g 51, v 10, cite 8), which inflate the allowed counts of joins, knowing, relations, residue, sakes, intention.

## 2. Ratios and ranking

*Rej/allowed* = (open + closed + ruled) / plain allowed rows. *Exc/row* = (partner except + pair exceptions) / rows. *Irreg/row* = (rejections + exceptions + predicate rows) / rows. *Words/constr.* = page words / plain allowed rows.

| Family | Composite | Rows+WR | Plain allowed | Rejections | Irregular | Unsettled (pending+open) | Rej/allowed | Exc/row | Irreg/row | Words/constr. | Words/page |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **knowing** | **4.19** | 87 | 57 | 29 | 61 | 18 | 0.51 | **0.25** | 0.70 | 544 | 4,427 |
| **joins** | **3.39** | 148 | 129 | 19 | 33 | 8 | 0.15 | 0 | 0.22 | 322 | 3,772 |
| **numbers** | **3.18** | 51 | 34 | 17 | 18 | **21** | 0.50 | 0 | 0.35 | 1,069 | 3,305 |
| **hooks** | **3.09** | 85 | 51 | 25 | 31 | 20 | 0.49 | 0.01 | 0.36 | 588 | 3,333 |
| **pronouns** | **2.21** | 45 | 22 | 23 | 25 | 17 | **1.05** | 0 | 0.56 | 669 | 4,902 |
| **relations** | **1.99** | 81 | 69 | 12 | 14 | 10 | 0.17 | 0 | 0.17 | 325 | 3,201 |
| **dependents** | **1.99** | 48 | 36 | 12 | 21 | 9 | 0.33 | 0.08 | 0.44 | 570 | 3,418 |
| **speech** | **1.80** | 47 | 35 | 12 | 21 | 11 | 0.34 | 0 | 0.45 | 413 | 2,892 |
| **sakes** | **1.73** | 51 | 40 | 11 | 15 | 10 | 0.28 | 0 | 0.29 | 341 | 3,414 |
| **numeric-prefixes** | **1.66** | 54 | 30 | 14 | 14 | 14 | 0.47 | 0 | 0.26 | 364 | 5,455 |
| spans | 1.61 | 31 | 18 | 13 | 18 | 17 | 0.72 | 0 | 0.58 | 678 | 2,442 |
| clause | 1.29 | 30 | 23 | 7 | 12 | 8 | 0.30 | 0 | 0.40 | 431 | 1,983 |
| causation | 1.14 | 20 | 19 | 1 | 2 | 14 | 0.05 | 0 | 0.10 | 521 | 2,474 |
| roles | 1.12 | 31 | 23 | 8 | 9 | 8 | 0.35 | 0 | 0.29 | 574 | 4,398 |
| predication | 1.10 | 33 | 24 | 9 | 10 | 8 | 0.38 | 0 | 0.30 | 348 | 2,787 |
| residue | 1.04 | 36 | 34 | 2 | 16 | 3 | 0.06 | **0.33** | 0.44 | 319 | 2,166 |
| questions | 0.98 | 18 | 12 | 6 | 12 | 5 | 0.50 | 0 | 0.67 | 790 | 4,740 |
| intention | 0.95 | 23 | 18 | 5 | 8 | 3 | 0.28 | 0.13 | 0.35 | 576 | 2,590 |
| comparatives | 0.93 | 9 | 6 | 3 | 6 | 6 | 0.50 | 0 | 0.67 | 1,984 | 2,976 |
| fill-ask | 0.88 | 7 | 3 | 4 | 9 | 7 | **1.33** | 0 | **1.29** | 2,085 | 3,127 |
| compounds | 0.87 | 4 | 3 | 0 | 0 | 13 | 0 | 0 | 0 | **3,087** | 1,852 |
| feelings | 0.69 | 5 | 3 | 2 | 5 | 7 | 0.67 | 0 | 1.00 | **3,398** | 3,398 |
| restrictors | 0.65 | 8 | 6 | 2 | 2 | 8 | 0.33 | 0 | 0.25 | 1,288 | 3,865 |
| endings | 0.64 | 22 | 20 | 1 | 2 | 6 | 0.05 | 0 | 0.09 | 355 | 2,365 |
| plurality | 0.62 | 12 | 8 | 4 | 7 | 4 | 0.50 | 0 | 0.58 | 868 | 3,473 |
| topic | 0.57 | 4 | 2 | 2 | 2 | 4 | 1.00 | 0 | 0.50 | 2,400 | 4,800 |
| hinge | 0.20 | 0 | 0 | 0 | 12 | 0 | – | – | – | – | – |

**Composite.** Sum of five shares, each the family's value over the largest family's (range 0 to 5): size (rows + word rules), irregularity (rejections + `except` entries + pair exceptions + predicate rows), unsettledness (pending verdicts + open rows), decision load (D-ids), teaching load (page words). It ranks by **absolute payoff**: a simplification in a family scoring high touches many rows, many exceptions and many words at once. Size and words are each one fifth, so a big but regular family (relations, joins) is held down by low irregularity.

**Top 10 by composite:** knowing, joins, numbers, hooks, pronouns, relations, dependents, speech, sakes, numeric-prefixes (spans 11th, 1.61).

**Density view** (irregular/row + pending/page ÷ 5 + D/page), for small families that are irregular for their size: topic 4.10, fill-ask 3.39, knowing 3.19, pronouns 2.62, questions 2.47, sakes 1.79, comparatives 1.67, dependents 1.64, speech 1.53, numbers 1.50. **knowing** and **pronouns** lead on both views.

What drives each top family:

| Family | Main driver |
|---|---|
| knowing | 22 pair exceptions (frame composition by exception), 19 closed rows, 15 D-ids, 9 predicate functions |
| joins | sheer size: 148 rows, 48 placement rows, 14 predicate rows, 41k words |
| numbers | most unsettled (8 open + 13 pending), 10 D-ids, 1,069 words per construction |
| hooks | 16 open rows, 9 word rules, 4 template-item excepts, 38 H3 |
| pronouns | more rejections than plain constructions (23 vs 22), 8 ruled rejections, 11 open |
| relations | size (81 rows) with low irregularity |
| dependents | 4 partner `except` entries, 5 closed, 5 predicate functions |
| speech | 9 predicate rows over 8 functions (most code-bound per row) |
| sakes | 16 set-row expansions; slot/ending/stacked-vowel twins |
| numeric-prefixes | 14 open rows, 10 word rules, all `noWord`-style shapes |

## 3. Structurally duplicated rules across families

Grouped by row skeleton (shape, partner side/need/adjacency/scope, count, `at`, `bind`, `reach`, slot keys), by partner slot content, and by recurring rule names. Groups that span families are candidates for one trait-level rule.

| Duplicate shape | Rows / families | Example ids | Trait that could replace it |
|---|---|---|---|
| **Overlay sense × letter**: `overlay.<sense>.<letter>`, `word` rows | 250 / 13 | `overlay.aen.g`, `overlay.omal.th`, `overlay.aram.h` | a sense's letter set (22 set rows already do this; 102 rows are still by hand) |
| **Seat letters**: `word` row with `slotsList: allowed` letters, plus a `reserved.` twin listing the other letters | 23 / 8 (11 rule ids) | `pointerSlot` + `reserved.pointerSlot`; `sakeSlot`, `tagSlot`, `labelReachSlot`, `roleCompoundSlot`, `abilitySlot`, `prescriptionSlot`, `spanSlot.*`, `hookPrefixSlot`, `hookedJoinSlot`, `reserved.nameInstanceSlot` | "fills role seats L" on the word kind; the rest are reserved by default |
| **X / reserved.X twins** (one rule cut into an allowed half and a reserved complement) | 16 pairs | `pluralOnPos`, `tagEnding`, `sakeEnding`, `barKind`, `sameRoleSides`, `stackedJoinResume` | same as above: one allowed set with the complement implied |
| **Plural**: who takes `-x` | 22 / 6 | `word.plural.{z,d,b,v,g,y}`, `pluralOnPos`, `joinPlural`, `tagPlural`, `pointerSharePlural`, `numberPlural`, `reserved.sayPlural`, `reserved.identityPlural` | a `plural` trait per word kind (yes / no / reserved) |
| **Anaphor binding**: `resolve.<kind>.bound` (`reach: antecedent`), `resolve.<kind>.unbound` (`reach: none`), `<kind>Unbound` (`bind`) | 21 / 5 | `resolve.{content,number,role,tag,topic,landmark}.bound`, `resumeUnbound`, `numberResumeUnbound`, `topicUnbound`, `pointerUnbound` | one anaphor trait: kind → reach + unbound behaviour |
| **Introduce / resume next word**: partner `after/required/adjacent` with an empty slot (needs a next word), and `after/forbidden/adjacent` empty (nothing may follow) | 7 / 4 and 4 / 4 | `asOfIntroduceBound`, `likenessIntroduceModel`, `landmarkLateralBound`, `hookedJoinLandmark`, `clauseSingleItem`; `asOfResumeBound`, `hookedJoinPointBackLandmark`, `intentionHost`, `retiredDespiteHinge` | an `-m` introduces / `-r` resumes trait on the ending |
| **Retired roots**: `closed` `word` row, letters + root (+ `notEndings: n`), own rejection id each | 7 / 5 | `retiredDeonticRoot`, `retiredChannelRoot`, `retiredNotYet`, `retiredPurposeHinge`, `retiredIntentionRoot`, `retiredSomeone` | one `retired` list (7 rejection ids → 1) |
| **Ending rules** for closed words | 7 / 5 | `tagEnding`, `sakeEnding`, `reserved.identityEnding`, `reserved.sameRoleEnding`, `unpickedEnding` | allowed endings on the word kind |
| **Host rules** (a word needs, or may not have, a host) | 11 / 6 | `holderHost`, `sayHost`, `reserved.blNoHost`, `wNoHost`, `standInHost`, `slotlessHost`, `asOfPerHost`, `intentionHost` | a `hosts` / `hostedBy` trait |
| **Hosted `/b/` amount or offset sign** (`amount`, `grounds`, `body.sign`) | 7 field uses / 5 files | `channelOffsetSign{,.live,.plan}`, `asOfOffset`, `intentionHost`, `standInHostUndo` | one offset-sign trait (D-10 already states it once) |
| **Shared item after a list join**: partner `before/required/adjacent`, host by letter, partner by set, `at: afterListJoin` | 7 / 3 | `shared.scale`, `shared.ordinary`, `shared.kind`, `shared.distribute`, `shared.equative`, `shared.collective`, `rankJoinNumberManner` | one shared-item rule keyed by series |
| **Placement at one site**: `at(hosted)` bound join tail; `at(turn)` turn-word placement; `at(sentenceStart)` | 9 / 3; 9 / 3; 5 / 3 | `sentence.*.boundJoinTail`; `sentence.turnWord.*`, `reading.bareQuestion`; `sentence.bodyClause.*` | position traits on the unit kind |
| **Stacked vowels / stacks** | 2 / 2 (vowel), 8 / 4 (stack) | `sakeStackedVowel`, `reserved.abilityStackedVowel`; `hookDiscourseStack`, `sentence.leftEdge.ForceStack`, `hingeStack` | a stacking trait |
| **One rejection id raised from several families** | 3 ids | `pluralOnPos` (plurality, knowing), `blNoHost` (clause, feelings), `specialValueMarker` (numbers, numeric-prefixes) | already trait-like: one message, several sites |
| **One predicate function across families** | 11 functions | `classifySharedRole` (joins, plurality), `enforceLocks` (clause, feelings), `enforceVerbless` (predication, fill-ask), `enforceDirectiveRemarks` (knowing, residue) | candidates for the first fields a trait adds |

Recurring id words (camelCase parts, ≥3 families), a rough map of concepts spread across families: slot 9 fams / 29 rows; role 9 / 46; ending 7 / 28; bound 7 / 21; resume 7 / 10; plural 6 / 22; host 6 / 11; stance 6 / 10; stacked 6 / 8; retired 5 / 7; unbound 5 / 8.

## 4. Fields that already behave like traits

Rows are expanded rows (968). A field counts as trait-like when it states a behaviour (scope, position, reach, binding, composition) by value rather than by a one-off slot.

| Field | Rows | Families | Values (rows) |
|---|---|---|---|
| `reads` (any) | 570 | 26 | – |
| `reads.family` | 191 | 11 | stance 57, phase 24, hinge 24, sake 21, attitude 15, intention 12, other 38 |
| `reads.reach` | 187 | 12 | clause 118, adjective 52, noun 10, nested 3, list 2, word 2 |
| `reads.attaches` | 24 | 3 | noun 11, clause 11, word 2 |
| `placement` template | 125 | 18 | scope list 49, clause 42, sentence 25, word 9 |
| `solve` | 84 | 19 | – |
| `at` | 71 | 11 | afterListJoin 21, listLast 13, hosted 9, turn 9, sentenceStart 6, afterJoin 4, afterLinker 4, beforeJoin 4, leftEdge 3, listFirst 2, 4 others 1 each; `afterTopic` and `anywhere` unused |
| `notAt` / `atOnly` | 0 / 4 | 0 / 3 | `notAt` unused (and unread by the parser) |
| `partner` | 59 | 13 | after/forbidden/adj 18, after/required/adj 15, before/required/adj 12, other 14 |
| `partner.scope` | 5 | 3 | clause 2, mainClause 2, unitList 1 |
| `partner.agree` / `skip` / `except` | 3 / 3 / 4 | 1 / 1 / 3 | – |
| `count` | 6 | 2 | scope unitList 3, island 3; key perLetter 2, distinctRoles 2 |
| `reach` (row) | 35 | 6 | none 13, antecedent 13, priorSentence 5, fence 3, clause 1 |
| `bind` | 10 | 4 | one row per kind/state: tag ×5, pointer ×2, content, number, topic |
| `noWord` / `wordShape` / `noSpelling` | 38 / 32 / 5 | 11 / 9 / 3 | – |
| slot `job` / slot `unit` | 35 / 2 | 4 / 2 | – |
| `onFailure` / `whenAct` | 7 / 3 | 5 / 1 | – |
| `compare` / `prefer` | 19 / 3 | 3 / 3 | – |
| Family rows (`families`) | 21 rows | 10 | seat body 19, edge 2; order text 19, covers 1, commutes 1 |
| family `forms[].reach` | 69 forms | 10 | clause 50, adjective 10, noun 3, nested 3, list 2, word 1 |
| family `wrap` | 3 | 2 | view 2, say 1 |
| family `composesWith` | 4 | 3 | one lists 8 refs |
| family `members` / member `cases` / `escapes` | 14 / 5 / 2+1 | 7 / 3 / 3 | – |
| family `textCites` / `boundaryCells` / `carries` | 14 / 7 / 3 | 8 / 1 / 2 | – |
| **`pairExceptions`** | **47** | 4 | knowing 22, hinge 12, residue 12, intention 1 |

Readings:

- **Scope is a trait in fact, not in the parser.** `reads.reach` (187 rows) and family `forms[].reach` (69) state scope by value for 256 rows and forms; the parser-side scope fields barely run: `partner.scope` 5 rows, `count` 6 rows, `notAt` 0.
- **Frame composition is exception-led.** Families state 3 `wrap`s and 4 `composesWith` lists, against 47 pair exceptions (about 7 exceptions per composition rule), 46 of them in knowing, hinge and residue. This is the largest single block of structural exceptions in the grammar, and the strongest case for a scope or wrap trait that decides pair order.
- **Binding already has a trait shape.** `bind` and `reach` cover about 45 rows with a closed value set (7 kinds × 6 states, 5 reaches); the 21-row anaphor group in §3 would fold into one table keyed by kind.
- **Position is half-trait.** `at` covers 71 rows, 34 of them list sites (afterListJoin 21, listLast 13), and no site calls `listLast` yet (grammar-tables.md, positions).
- **42 of 58 predicate functions stay code only for a missing field.** Each such field is a trait waiting to exist; the functions shared across families (11) show which fields would pay back in more than one family first.

## Not covered

- Witness counts were counted (joins 639, knowing 709, hooks 455) but not used in the ranking.
- D-ids from the *Rejected alternatives* sections (no D-ids there) and decisions given as anchors rather than D-ids were not attributed.
- Page words count whole pages, including examples and generated blocks. No page is judged by two families (122 pages, 122 family-page pairs).
