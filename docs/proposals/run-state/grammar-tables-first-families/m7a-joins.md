# M7a: joins (joins.md) by engine and row shape

What this lists: every rule an engine applies to a join taught on `joins.md`, with `file:line`, the row that would hold it and what is missing; the parser sets a row would name that `src/grammar/sets.generated.ts` lacks; what the parser gives each spelling of `unassigned-reserved.md` § *Joins* that belongs to this page; then the worklist by H3, in two parts (JN1: *And-lists* to *Negation*; JN2: *Everything* to *Clause joins*), by engine. Surveyed at commit `8632cfd8`. Read-only: no source changed. Every witness below was run through one `node scripts/parse.mjs --check-lexicon -` batch at that commit; the gloss or error is quoted as printed (errors cut before the anchor).

File abbreviations: `C` = `src/parse/constructions.ts`, `CL` = `src/interpret/classes.ts`, `S` = `src/parse/scope.ts`, `E` = `src/parse/enforce.ts`, `ES` = `src/parse/enforce-structure.ts`, `EW` = `src/parse/enforce-word.ts`.

## Coverage (`npm run grammar-rows -- --page joins.md`)

54 ids (37 construction, 5 rejection, 11 class, 1 pair); **none** has a row. Grouped by the H3 their anchor names.

| H3 (anchor) | kind | id | registered at |
|---|---|---|---|
| And-lists (`#and-lists-a`) | construction | `sentence.zCoord.zCoordPart`, `sentence.zCoordPart.npConjunct`, `sentence.zCoordPart.npJoinClose` | `C:121`, `C:124`, `C:130` |
| And-lists | construction | `sentence.npJoinClose.JoinZ` `JoinD` `JoinB` | `C:148-150` |
| And-lists | construction | `sentence.vpCoord.vpCoordPart`, `sentence.vpCoordPart.vJoinClose`, `sentence.vJoinClose.JoinV` | `C:156`, `C:159`, `C:167` |
| And-lists | construction | `sentence.gJoinClose.JoinG` | `C:178` |
| And-lists | construction | `token.join`, `word.reading.join` | `C:238`, `C:337` |
| And-lists | construction | `join.a` | `JOIN_SERIES_CONSTRUCTIONS` `C:545-546` |
| And-lists | class | `joinSeries:a` | `CL:99` |
| Right-close (`#right-close`) | construction | `sentence.dCoord.dCoordPart`, `sentence.bCoord.bCoordPart` | `C:122-123` |
| Right-close | construction | `sentence.dCoordPart.npConjunct` `.npJoinClose`, `sentence.bCoordPart.npConjunct` `.npJoinClose` | `C:132`, `C:138`, `C:140`, `C:146` |
| Right-close | construction | `sentence.npJoinClose.sharedAfterJoin`, `sentence.gCoordPart.gJoinClose`, `sentence.sharedAfterJoin.gPackage` | `C:153`, `C:172`, `C:227` |
| Right-close | rejection | `leftFence`, `joinlessRun` | `C:978`, `C:980` |
| Right-close | class | `unit:gCoord`, `lexReading:join`, `wordFamily:joinMarker` | `CL:36`, `CL:48`, `CL:60` |
| Choice (`#choice-e`) | construction / class | `join.e` / `joinSeries:e` | `C:562` / `CL:102` |
| How many items (`#standalone-phrase`) | construction | `sentence.zCoordPart.standaloneJoin` `dCoordPart.` `bCoordPart.` `vpCoordPart.standaloneJoin` | `C:131`, `C:139`, `C:147`, `C:160` |
| How many items | class | `slot:boundJoin` | `CL:136`, pattern `CL:223` |
| Negation (`#negation-u`) | construction | `sentence.unit.gCoord`, `sentence.gCoord.gCoordPart`, `sentence.gCoordPart.gPackage`, `join.u` | `C:107`, `C:170`, `C:171`, `C:554` |
| Negation | class | `joinSeries:u` | scope frame `S:97` (family `polarity`, reach `list`) |
| Everything (`#everything-ua`) | construction | `join.ua` | `C:555-560` |
| Everything | class | `joinSeries:ua`, `slot:newMember` | scope frames `S:108`, `S:110` (family `binder`, reach `clause`) |
| Everything | pair | `binder×binder` | profile `src/parse/scope-profiles.ts:226-232` (`self: true`, text order) |
| Rank (`#rank-o`) | construction / class | `join.o` / `joinSeries:o` | `C:547-552` / `CL:100` |
| Unspecified member (`#unspecified-member-r-phrase`) | construction | `join.plural` | `JOIN_PLURAL_CONSTRUCTIONS` `C:569-570` |
| Unspecified member | rejection | `joinPlural`, `retiredSomeone` | `C:956`, `C:974` |
| Clause joins (`#clause-joins`) | construction | `sentence.clause.midJoin`, `sentence.clauseItem.standIn`, `sentence.bodyClause.crossJoin` | `C:96`, `C:99`, `C:100` |
| Clause joins | rejection | `clauseSingleItem` | `C:977` |
| Clause joins | class | `unit:clauseCoord` | `CL:35` |

**One set row over `parser.JOIN_SERIES`**: `join.a` `join.o` `join.u` `join.ua` `join.e` (this page) are five members of one `eachMember` row over `parser.JOIN_SERIES` (members `a ae ao e o oe u ua ue uo`, `jobs` from `src/parse/series.ts:8-19`); the other five members are anchored on `rank-joins.md` and `set-joins.md`, so the set row names ten ids and needs a per-member anchor. The class keys `joinSeries:a` `:o` `:e` `:u` `:ua` are the same set row's reading (`wordKey` `src/interpret/read-context.ts:49` builds `joinSeries:<series>`), but `u` and `ua` also carry a scope frame with its own family and reach (`S:97`, `S:108`), so the set row needs per-member frame fields (see *Fields missing*). `parser.JOIN_SERIES_CONSTRUCTIONS` has the same members and is the same set.

## The engines today

### Parser: grammar and words

- **List shapes** (`np-rules.ts:116-133`, `vp-rules.ts:142`, `modifier-rules.ts:37-105`, `:243-253`): items, then the join (`npJoinClose`, `vJoinClose`, `gJoinClose`) at `listLast`; a standalone join (`standaloneJoin`, `np-rules.ts:133`, `vp-rules.ts:142`, `modifier-rules.ts:253`) is a part with no items; `sharedAfterJoin` is `afterListJoin`. Construction rows (`placement` on the shape) hold these; no slot rule today.
- **Join token per PoS** (`src/parse/tokens.ts:351-361` `JOIN_BY_POS`, read at `:439-440`): `z d b g w h th v x` → `JoinZ` … `JoinX`. The row field for "a join's first letter is its items' role" is missing.
- **Fence grouping** (`src/parse/sentence-build.ts:699` right-close parts from a flat run; clause lists `:860-884`, `joinClauseItems`; type note `src/parse/types.ts:383-389`): a repeated join word keeps one flat list, a new one closes everything before it as one group on the left. No field.
- **Clause joins** (`src/parse/grammar/clause-rules.ts:149` `midJoin` between clauses; `:143`, `:213` `crossJoin` at `sentenceStart`, the linker slot; stand-in item `sentence-build.ts:841`).
- **Universal + kind** (`zual godozel` → `[z-everything | g-dog]`): the `/ɡ/` after a `ua` fence is the fence's shared item (`afterListJoin`); its gloss switch is `JOIN_JOB_STANDALONE` `src/parse/morph-gloss-tables.ts:48-53` (`a: none`, `e: no-options`, `u: no`, `ua: everything`).

### Parser: rejections (with `at` and `scope`)

| id | site | shape | `at` | `scope` |
|---|---|---|---|---|
| `leftFence` | `enforceLeadingFence` `ES:726-731`, called `ES:495`, `:500`, `:503`; on a parse failure `diagnoseParseError` `E:294-296` | `placement`: a join on an empty first part of a list with 2+ parts | `listFirst` | — |
| `joinlessRun` | `enforceOnePerRole` `E:194-203` (calls `E:181-183`); on a failure `E:297`, `E:299`, `E:303-310` (a verb list that does not close) | `count`: each of `z d b` and `vp` once per unit list, a unit right after a hook not counted (`E:198`) | `anywhere` | `unitList` |
| `clauseSingleItem` | `ES:519-521` (`clauseCoord` with `first` and a last link with no clause) | `partner`: a clause join needs a clause after it | `afterListJoin` | `clause` |
| `joinPlural` | `enforceJoinPlural` `EW:482-487` | word shape: `-x` on a join only after `-r` on `z d b`, or on `v` | `anywhere` | — |
| `retiredSomeone` | `src/parse/enforce-retired.ts:21` (a `word:` predicate: neutral root + `-n`), closed D-69 | word shape (retired) | `anywhere` | — |
| `stackedJoinResume` (anchored on `verb-and-stance-joins.md`; the `-r` H3 teaches its rule) | `EW:228-232`, `/th/` under no question `src/parse/resolve.ts:997` | word shape: stacked series + `-r` on `z d b v x g h` | `anywhere` | — |

### Reader (`src/interpret/`)

- `joinSeries:<series>` key `read-context.ts:46-49` (`joinSeries:u:standalone` on a `/th/` with no items); fence values per part `read-terms.ts:493`; `-r` member `read-terms.ts:43`; `/ɡ/` list `read-terms.ts:319`, `unit:gCoord` detail `read-terms.ts:333-334`; `slot:boundJoin` host `read-terms.ts:263-267` (`blal`).
- `u` denial order: each `u` list over the clause's denials `read-joins.ts:29`; clause-list `xun` denial `read-clauses.ts:22-45`; clause list grouping `read-clauses.ts:51`.
- Binders: reach into a stand-in's sentence `read.ts:629-638`; an earlier clause-join member's new member reaches later members `read.ts:693`; new member frames `read-context.ts:323-345`; frame placement `S:436-468` (`slot:newMember` `S:439`, `ua`/`uo` binder `S:460-462`); binder copied to the end of the sentence `S:529-538`; boundary cells `src/parse/boundaries.ts:72`, `:86`, `:100`, `:114`, `:128` (`UA`) and `:67-68` (`CLAUSE_JOINS`).

### Solver (`src/interpret/`)

- *Not P?* as P with the answer flipped `solve.ts:410-416`; two `u` lists deny every pairing `solve.ts:560`; denials and universal `translate.ts:462`, `:491`, `:718-774`, `:804-806`; or-lists `translate-conditions.ts:377`; `ua` / `u:kind` fence `translate-say.ts:156`, `translate-helpers.ts:356`; new member in a statement `run.ts:207`, in a command `host.ts:199`; question new-member binder `ask.ts:42-47`, `solve.ts:360`, `:804`.

## Parser sets missing from `sets.generated.ts`

| set | where today | rows that would name it |
|---|---|---|
| `JOIN_PLURAL_CONSTRUCTIONS` (`plural`) | `C:569-570` | `join.plural` |
| join token per PoS | `JOIN_BY_POS` `tokens.ts:351-361` | `token.join`, the `npJoinClose.Join*` / `JoinV` / `JoinG` rows |
| standalone join readings | `JOIN_JOB_STANDALONE` `morph-gloss-tables.ts:48-53` | the *How many items* and *Everything* readings |
| binder series (`ua`, `uo`) | inline `S:460` | `joinSeries:ua` (and `uo` on `rank-joins.md`) |
| stacked `-r` PoS (`z d b v x g h`) | inline `EW:231` | `stackedJoinResume` |
| `-x` join PoS (`z d b` after `-r`; `v`) | inline `EW:484-485` | `joinPlural` |
| phrase slots (heads + join per slot) | `PHRASE_SLOTS` `E:216-223` (used `E:289-305`) | `leftFence`, `joinlessRun` diagnoses |

Not checked: whether `parser.ENDINGS` equals the join's eight endings (`JOIN_ENDINGS` `src/parse/gloss-inverse.ts:27`).

## Unassigned-reserved § Joins: the parser today

Three entries belong to this page; the other five go with other pages (`stanceJoinNamed` → `join-limits.md`; `sequenceSeries` → `clause-sequence.md`; D-47 `verbSharedOwn` → `verb-and-stance-joins.md`; the rank-threshold entry has no id and goes with the rank and set join pages; D-83 `tieDegree` → `comparatives.md`).

| entry | row kind | status | advice | spellings → parser today |
|---|---|---|---|---|
| stacked **-r** on `z d b v x g h` joins | rejection, word shape (`stackedJoinResume`, anchored on `verb-and-stance-joins.md`) | open | none: no statement or question wants it | `zuar vowurol.`, `vaer.`, `xuar.`, `zazozon gaer.`, `zazozon vowurol haer.`, `zazozon vowurol huar.` → all `ERROR …: stacked join vowels take no -r …`. The *under a question* spellings were not run. |
| single-item clause join | rejection, `partner` (`clauseSingleItem`) | closed D-39 | deny or focus one clause on its verb or noun (`vul`, `zal`) | `zazozon vowurol xul.` → `ERROR xul: a clause join goes between two clauses …`. `A xal` not run. See Difference 1. |
| **-x** on a join `-l` / `-m` / `-n` off `/v/` | rejection, word shape (`joinPlural`) | open | none: no job yet | `zalx vowurol.`, `zamx vowurol.`, `zanx vowurol.` → all `ERROR …: a join takes -x after -r on /z/ /d/ /b/ …`; allowed `zarx vowurol.`, `darx vayebel.`, `zazozon varx.` parse. |

No spelling of these entries parses today.

## Differences seen (not hunted)

1. **A clause join before one clause** (Clause joins): the page says *A clause join never sits on one clause alone*, and `zazozon vowurol xul.` is rejected, but `xul zazozon vowurol.` → `x-not | z-Azozon | v-walk` (read as `crossJoin`, linking a prior sentence, with none before it). The row follows the engine.
2. **Anchor of `stackedJoinResume`**: `C:887` anchors it on `verb-and-stance-joins.md#vp-clause-forms`, while its check's comment (`EW:224`) and the page's `-r` H3 place the rule on `joins.md#unspecified-member-r-phrase`. Seen in code; no behavior differs.

Every page example run parses with the gloss the page prints (31 witnesses, `zodozel zogozel zal` … `zazozon vowurol xol xur.`).

## Fields missing

- **Per-member frame on a set row**: `join.*` over `parser.JOIN_SERIES` is one row, but `u` carries a `polarity` frame reaching its list and `ua` a `binder` frame reaching the clause (`S:97`, `S:108`); the row needs a per-member `frame` (family, reach) or overrides, and a per-member anchor.
- **Join PoS = items' PoS**: the token per PoS (`JOIN_BY_POS`) and "the join's first letter matches its items" have no field.
- **Fence grouping**: a repeated join word keeps one flat list, a new one closes everything before it as a group on the left (`sentence-build.ts:699`, `:860-884`). No field.
- **Readings by arity and ending**: list / single-item / standalone × `-l` / `-m` (the *How many items* and cheat-sheet tables) — today `JOIN_JOB_STANDALONE` and gloss code; a reading keyed by (series, ending, arity) has no field.
- **Count with an exception**: `joinlessRun` counts per role over `unitList` but skips a unit right after a hook (`E:198`).
- **Rejections raised on a parse failure**: `leftFence` and `joinlessRun` are also named by `diagnoseParseError` from token runs (`E:286-310`); a row has no field for "the diagnose path names this id".
- **Word shape with ending + PoS conditions**: `joinPlural` (plural, ending `r`, PoS `z d b`, or PoS `v`); `retiredSomeone` (root + ending, today a `word:` function).
- **New-member phrase**: which phrases bring in a member (`newMemberHead` `S:337-345` and the page's table) — a predicate today; a row needs a flag on phrase kinds.
- **Clause-join position**: `midJoin` sits *between* clauses; none of S1's positions names *between two clauses* (`afterJoin` / `beforeJoin` are relative to it); `crossJoin` is `sentenceStart`.

## Worklist

### Part 1 (JN1): *And-lists* to *Negation*

#### And-lists (`a`)
- **Rows to write**: one list-shape row family for `z`/`d`/`b` (`zCoord.zCoordPart`, `zCoordPart.npConjunct`, `zCoordPart.npJoinClose`, `npJoinClose.JoinZ/D/B`) — can be one row over the three noun roles; `vpCoord.vpCoordPart`, `vpCoordPart.vJoinClose`, `vJoinClose.JoinV`; `gJoinClose.JoinG`; word rows `token.join`, `word.reading.join`; the **`join.*` set row over `parser.JOIN_SERIES`** (holds `join.a` and its class `joinSeries:a`).
- **Parser rules to move**: `JOIN_BY_POS` `tokens.ts:351`; `JOIN_SERIES` `series.ts:8` (already a set).
- **Reader keys**: `joinSeries:a` `read-context.ts:49`; fence values `read-terms.ts:493`.
- **Solver**: list as one role filler (generic); none join-specific beyond `reply.ts:111`.

#### Right-close fence
- **Rows to write**: `dCoord.dCoordPart`, `bCoord.bCoordPart` and their `npConjunct` / `npJoinClose` (same row family as above); `npJoinClose.sharedAfterJoin`, `sharedAfterJoin.gPackage` (`afterListJoin`); `gCoordPart.gJoinClose`; `leftFence` (`placement`, `at: listFirst`); `joinlessRun` (`count`, `scope: unitList`, hook exception); class rows `unit:gCoord`, `lexReading:join`, `wordFamily:joinMarker`.
- **Parser rules to move**: `enforceLeadingFence` `ES:726-731`; `enforceOnePerRole` `E:194-203`; diagnose paths `E:286-310` with `PHRASE_SLOTS`; `mark-context.ts:540` (hosted `/b/` as a list's first item).
- **Reader keys**: `unit:gCoord` `read-terms.ts:333`; `/ɡ/` list `read-terms.ts:319`.
- **Solver**: none.

#### Choice (`e`)
- **Rows**: `join.e` / `joinSeries:e` are members of the set row. **Solver**: or-lists `translate-conditions.ts:377`, `translate.ts:737`, `:806`.

#### How many items
- **Rows to write**: `zCoordPart` / `dCoordPart` / `bCoordPart` / `vpCoordPart.standaloneJoin` (one row family, a part with no items); `slot:boundJoin` class row (`hosted`, `blal`); standalone and single-item readings (needs the arity field).
- **Parser rules to move**: `JOIN_JOB_STANDALONE` `morph-gloss-tables.ts:48`.
- **Reader keys**: `slot:boundJoin` `CL:223` → `read-terms.ts:263`.
- **Solver**: none join-specific.

#### Negation (`u`)
- **Rows to write**: `unit.gCoord`, `gCoord.gCoordPart`, `gCoordPart.gPackage` (clause-level `/ɡ/` list); `join.u` and `joinSeries:u` as a set-row member with its frame (`polarity`, reach `list`).
- **Parser rules to move**: frame table entry `S:97`.
- **Reader keys**: `joinSeries:u` order `read-joins.ts:29`; `xun` clause denial `read-clauses.ts:22-45`.
- **Solver rules**: `solve.ts:410-416` (*not P?*), `solve.ts:560` (two `u` lists), `translate.ts:718-774`, `translate-helpers.ts:164-198`, `match.ts:89`, `:313`.

### Part 2 (JN2): *Everything* to *Clause joins*

#### Everything (`ua`)
- **Rows to write**: `join.ua` / `joinSeries:ua` as a set-row member with its `binder` frame (reach `clause`); `slot:newMember` class row; pair row `binder×binder` (text order, `self`).
- **Parser rules to move**: binder placement `S:436-468`; `newMemberHead` `S:337`; reach to the end of the sentence `S:529-538`; binder series `ua`/`uo` inline `S:460`; boundary cells `UA` `boundaries.ts:72-128`.
- **Reader keys**: `read.ts:629-638`, `read.ts:693`, `read-context.ts:323-345`.
- **Solver rules**: universal `translate.ts:491`, `translate-say.ts:156`, `translate-helpers.ts:356`; new member `run.ts:207`, `host.ts:199`, `ask.ts:42-47`, `solve.ts:360`, `:804`.

#### Rank (`o`)
- **Rows**: `join.o` / `joinSeries:o`, set-row members. **Parser / reader / solver**: none beyond the set row.

#### Unspecified member (`-r`)
- **Rows to write**: `join.plural` (word row; set `JOIN_PLURAL_CONSTRUCTIONS`); `joinPlural` (word shape, ending + PoS); `retiredSomeone` (closed D-69, root + ending); the `-r` reading per series (*something*, *anything*, *whatever ranks highest*, *something else*).
- **Parser rules to move**: `enforceJoinPlural` `EW:482-487`; `enforce-retired.ts:21`; `memberJoin` `S:331-334`.
- **Reader keys**: `read-terms.ts:43`.
- **Solver**: none found.

#### Clause joins (`/x/`)
- **Rows to write**: `clause.midJoin` (between clauses: needs a position), `clauseItem.standIn`, `bodyClause.crossJoin` (`sentenceStart`); `clauseSingleItem` (`partner`, `at: afterListJoin`, closed D-39; today's acceptance of Difference 1 kept); class row `unit:clauseCoord`.
- **Parser rules to move**: `ES:519-521`; `clause-rules.ts:143-149`, `:213`; `sentence-build.ts:841`, `:860-884`; `enforceSameRole` skip on a `clauseCoord` (`ES:315-316`); boundary cells `CLAUSE_JOINS` `boundaries.ts:67-68`.
- **Reader keys**: `read-clauses.ts:51`.
- **Solver**: none join-specific found.

## Counts

- Ids on the page: 54 (37 construction, 5 rejection, 11 class, 1 pair), 0 with a row, 54 without. Part 1 (And-lists … Negation): 40; Part 2 (Everything … Clause joins): 14.
- Worklist: rows to write 50 ids (the 5 `join.*` and 5 `joinSeries:*` ids as one set row) plus `stackedJoinResume` if its row is filed here; parser rules to move 20 sites; reader keys 14 sites; solver rules 17 sites.
- Unassigned § Joins: 8 entries, 3 for this page; spellings that parse today: 0.
- Parser sets missing: 7.
- Differences: 2 (1 behavior, Clause joins; 1 anchor, Unspecified member).
