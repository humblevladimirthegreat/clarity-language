# M7b: joins (list-structure.md, rank-joins.md, set-joins.md, universals-domains.md, join-limits.md, named-phrases.md) by engine and row shape

What this lists: every rule an engine applies on these six pages, with `file:line`, the row that would hold it and what is missing; the parser sets a row would name that `src/grammar/sets.generated.ts` lacks; what the parser gives the spellings of `unassigned-reserved.md` § *Joins* that belong here; then the worklist per page by engine. Surveyed at `8632cfd8`. Read-only: no source changed. Witnesses ran through one `node scripts/parse.mjs --check-lexicon --constructions` batch and one follow-up; errors are quoted cut after the first clause. Abbreviations: ES `src/parse/enforce-structure.ts`, EW `enforce-word.ts`, E `enforce.ts`, EB `enforce-binding.ts`, C `constructions.ts`, CL `src/interpret/classes.ts`.

## Coverage (`npm run grammar-rows -- --page PAGE`)

No id on these pages is named by a row today (34 in all: list-structure.md 14, rank-joins.md 5, set-joins.md 4, universals-domains.md 10, join-limits.md 1, named-phrases.md 0). The unit text says 33; the tool prints 34.

| page | kind | id | anchor | registered at | engine site today | row shape (`at` / `scope`) |
|---|---|---|---|---|---|---|
| list-structure.md | construction | `sentence.vJoinClose.W` | `#respectively` | C:166 | grammar rule (`wubam` before a `/v/` join), `unit-rules.ts:29`; class regex CL:204 → `wordFamily:joinMarker` | `placement` at `listLast` (the joinModifier slot) |
| list-structure.md | construction | `sentence.gJoinClose.W` | `#respectively` | C:177 | `modifier-rules.ts:43,58` (`GInRespList`, `tokens.ts:62-88`); CL:204 | `placement` at `listLast` |
| list-structure.md | construction | `sentence.npCoordPart.itemHook` | `#a-word-for-the-whole-list` | C:206 | `np-rules.ts:117` (hook + `/b/` right before the join word or a rank fence's bar); `mark-context.ts:458`, `tokens.ts:243`; CL:218 → `unit:hook` | `placement` at `listLast`, hosted `/b/` |
| list-structure.md | construction | `sentence.npCoordPart.itemHookBound` | same | C:207 | same; CL:218 | the `/b/` of the above, at `hosted` |
| list-structure.md | construction | `overlay.ubam.w` | `#respectively` | closed overlay row (`overlay.pairing` set exists) | E:268-269, ES:458, ES:63-70 | `word` row (overlay `pairing:w`) |
| list-structure.md | rejection | `listHookNotLast` | `#a-word-for-the-whole-list` | C:847 | ES:436 (`unit.onLeft` or job `extraNoun`, and `sameRoleNps(units[i-1], units[i+2])` ES:393) | `partner` at `anywhere`, scope `unitList`; partner two units on (skips the hosted `/b/`) |
| list-structure.md | rejection | `joinDetail` | `#respectively` | C:1005 | three sites: token E:268-269 (`wubam` not before `JoinZ JoinD JoinB JoinG JoinV`); walk ES:458 (slot ≠ `joinModifier`); per part ES:63 (a modifier not `pairing`), ES:66 (series ≠ `a` or < 2 items), ES:70 (ending ≠ `-l`/`-m`) | `placement` at `listLast` + `partner` on the join word (series `a`, ending `l`/`m`) + item count ≥ 2 |
| list-structure.md | rejection | `unpickedJoin` | `#respectively` | C:1017 | EW:311 (called EW:297): `wohevem` before a join word that is neither a hooked join nor `oe` | `partner` at `listLast`, partner the next word, set *unpicked join hosts* |
| list-structure.md | rejection | `respectivePartner` | `#respectively` | C:1029 | ES:74-79 (in `enforceRespectively` ES:57, called ES:417): no other `a` list of the same length | count at `listLast`, scope `unitList` (S1 § 2 row) |
| list-structure.md | class | `overlay:pairing:w` | `#respectively` | CL:94 | reader `read-joins.ts:57-72` (`pairing` link), partners `read.ts:864-874` from resolve `resolve.ts:1183` | class row, reads `link pairing` |
| list-structure.md | class | `shared:distribute` | `#a-word-for-the-whole-list` | CL:114 | role from `classifySharedRole` `resolve.ts:204-211` (`a` + not plural `/ɡ/`) | class row, condition on join series |
| list-structure.md | class | `shared:scale` | same | CL:116 | `resolve.ts:206` (`SCALE_SERIES`); CL:205-206 | same |
| list-structure.md | class | `shared:equative` | same | CL:117 | `resolve.ts:207` (`oe`) | same |
| list-structure.md | class | `shared:ordinary` | same | CL:119 | `resolve.ts:210` (fallback); CL:207 | same |
| rank-joins.md | construction | `join.ao` | `#route-ao` | `JOIN_SERIES_CONSTRUCTIONS` C:553 | word family | `word` row (eachMember of `parser.JOIN_SERIES`) |
| rank-joins.md | construction | `join.uo` | `#invert-u-stacks` | C:561 | same | same |
| rank-joins.md | construction | `join.ue` | `#invert-u-stacks` | C:565 | same (`ue` is anchored on rank-joins, its class on set-joins) | same |
| rank-joins.md | class | `joinSeries:ao` | `#route-ao` | CL:101 | `scope.ts` stance families; solver `match.ts:508` (`inOrder`) | class row |
| rank-joins.md | class | `joinSeries:uo` | `#invert-u-stacks` | `scope.ts:111` (binder, reach clause), made `scope.ts:460-462` | solver `match.ts:507` (`ranked`, last first) | scope row (binder) |
| set-joins.md | construction | `join.ae` | `#and-or-and-denying-a-whole-list` | C:563 | word family | `word` row |
| set-joins.md | class | `joinSeries:ae` | `#set-joins-with-one-item-or-none` | CL:103 | solver `translate-conditions.ts:370` (or list) | class row |
| set-joins.md | class | `joinSeries:oe` | same | CL:104 | solver `match.ts:509` (`equal`) | class row |
| set-joins.md | class | `joinSeries:ue` | `#and-or-and-denying-a-whole-list` | `scope.ts:112` (polarity, reach list) | solver `translate.ts:462,718,726,728`, `match.ts:506` (`excluded`), `solve.ts:449,554` | scope row (polarity) |
| universals-domains.md | construction | `resolve.tag.each` | `#bound-tags` | `construction-trace.ts:334` | `resolve.ts:732,741` (`-l` tag right after a `isQuantifierFence` join `resolve.ts:763`) | resolve row (bound tag) |
| universals-domains.md | construction | `reading.kind` | `#kind-reference` | `READING_CONSTRUCTIONS.kind` C:418; trace `construction-trace.ts:455` | `isKindReference` `ast-walk.ts:109` (`zuan`, no items, shared kind) | `reading` row |
| universals-domains.md | rejection | `pluralKindAfterUniversal` | `#universals-domains-generics` | C:880 | ES:91-92 in `enforceShared` ES:87, called ES:465-466 | `partner` at `afterListJoin`: join in `parser.KIND_SERIES`, shared `/ɡ/` plural |
| universals-domains.md | rejection | `tagConstantBound` | `#bound-tags` | C:945 | ES:580 in `enforceFenceTag` ES:573, called E:167 | `partner` at `afterListJoin` (part.tag): join `ua` not `-n`, or `u`; tag ending `-n` |
| universals-domains.md | rejection | `tagBoundExpired` | `#bound-tags` | C:946 | EB:18; flag set `resolve.ts:866`, reach ends `resolve.ts:775-790` | scope `talk` (S1 § 2), resolve cell `grounds.boundTag` |
| universals-domains.md | rejection | `tagBoundRebind` | `#bound-tags` | C:947 | EB:16; flag set in `resolve.ts` reach (`BoundReach` `:67`) | scope `talk` |
| universals-domains.md | rejection | `tagNegatedEvery` | `#bound-tags` | C:948 | ES:582-583 | `partner` at `afterListJoin`, scope `listPart`… but reads the **previous** part's join (`ua`) and this part's 0 items |
| universals-domains.md | class | `shared:kind` | `#universals-domains-generics` | CL:118 | `resolve.ts:208` (`KIND_SERIES`); reader `read-terms.ts:458` (after *no K*) | class row |
| universals-domains.md | class | `reading:kind` | `#kind-reference` | CL:149 | no reader site emits it (Difference 2) | class row |
| universals-domains.md | class | `joinSeries:u:kind` | `#universals-domains-generics` | `scope.ts:109`, made `scope.ts:463-466` (`isNoKindFence` `ast-walk.ts:143`) | reader `read-joins.ts:51-54`; solver `translate.ts:491,764,774`, `translate-say.ts:156`, `steps.ts:87-88` | scope row (binder, inner denial) |
| join-limits.md | rejection | `stanceJoinNamed` | `#allowed-joins-by-pos` | C:926 | EW:259 (`enforceStanceJoinEnding` EW:258, called EW:366) | `word` rejection: pos `th`, family joinMarker, ending `n`; at `anywhere` |
| named-phrases.md | — | none anchored | — | — | `-n` on a `/z/ /d/ /b/` join: `NAME[…]` only in the gloss (`gloss-structure.ts:126-127`); no construction id; reader gives `list zan(…)` with no name reading | needs an id and a `reading` row (Difference 3) |

Rules on these pages with no id of their own: the join-ending table of join-limits.md (`-r` on one vowel, `-x`, `/w/` has no join) is held by `stackedJoinResume` (EW:231, `resolve.ts:997`), `joinPlural` (EW:486) and `sequenceSeries` (EW:254), all anchored on other pages (`verb-and-stance-joins.md`, `joins.md`, `clause-sequence.md`); the § Constraints table restates `joinlessRun` (E:194-203), `leftFence` (ES:729) and `verbSharedOwn` (ES:415), also anchored elsewhere. They are M7a's or the owning page's, not rows here.

## The engines today

### Parser
- **Word**: `stanceJoinNamed` EW:259; `unpickedJoin` EW:311 (host test `isUnpickedJoinHost` EW:303).
- **Token**: `joinDetail` E:268-269 (the `WPairing` token not before a join token): the one token-level rule.
- **Unit list / walk**: `enforceRespectively` ES:57-80 (`joinDetail` ×3, `respectivePartner`), `listHookNotLast` ES:436, `joinDetail` ES:458, `enforceShared` ES:87-95 (`pluralKindAfterUniversal`; `rankJoinNumberManner` there is comparative-arity's), `enforceFenceTag` ES:573-586, `deniedUniversalFence` ES:711 and `rankedUniversalFence` ES:698 (exceptions to the one-list check ES:494).
- **Resolve**: shared roles `classifySharedRole` `resolve.ts:204-211`; bound tags `resolve.ts:732-741`, `:763-790`, `:866`; respectively partners `resolve.ts:1183`; scope frames `scope.ts:109-112`, `:455-467`.
- **Bindings**: `tagBoundRebind` EB:16, `tagBoundExpired` EB:18.

### Reader (`src/interpret/`)
- `joinModifiers` `read-joins.ts:57-72`: `pairing` link or unpicked detail, else `unread`.
- `noKindBinder` `read-joins.ts:51-54`: the `u:kind` binder takes the denial as `inner`.
- Respectively partners `read.ts:864-874`; a hook right after the join is SHARED `read.ts:356-362`; shared words `read-terms.ts:423-460`.
- Class keys `joinSeries:<series>` from `join.<tail>` CL:293.

### Solver
- Denials and universals `translate.ts:462, 491, 718-738, 764-774`; `translate-say.ts:156`.
- Stance-list series meanings `match.ts:502-509` (`excluded` `ua`/`ue`, `ranked` `o`/`uo`, `inOrder` `ao`, `equal` `oe`).
- Membership, respectively and universals `match.ts:32-40`; shared words `match.ts:161`; hook shared by a list `match.ts:378`.
- Questions over a denied list `solve.ts:449, 554`; or-lists `translate-conditions.ts:370`.
- Member steps `steps.ts:51, 79, 87-88`; distribute `translate-helpers.ts:289-292`; R4c-5 / R4d-10 `translate.ts:1042-1044, 1169`.

## Parser sets missing from `sets.generated.ts`

Present: `parser.JOIN_SERIES`, `parser.JOIN_SERIES_CONSTRUCTIONS`, `parser.KIND_SERIES`, `parser.RANK_SERIES`, `parser.SCALE_SERIES`, `parser.BAR_SERIES`, `overlay.pairing`, `overlay.unpicked`.

| set a row would name | today in code |
|---|---|
| quantifier fences a tag binds on (`ua` not `-n`, `u`) | `isQuantifierFence` `resolve.ts:763` and inline ES:578 (same test twice) |
| unpicked join hosts (hooked join or `oe`, on `-m`) | `isUnpickedJoinHost` EW:303 (predicate) |
| join tokens a `/w/` may precede (`JoinZ JoinD JoinB JoinG JoinV`) | inline E:268 |
| respectively host endings (`l`, `m`) | inline ES:69 |
| shared-role map (series → `scale` / `equative` / `kind` / `distribute`/`collective` / `ordinary`) | `classifySharedRole` `resolve.ts:204-211` (a table in code) |

## Unassigned-reserved § Joins: the entries that belong here

| entry | status / decision | row kind it becomes | advice | spelling | parser today |
|---|---|---|---|---|---|
| `/th/` join `-n` | open, no decision; parser `stanceJoinNamed` | `word` rejection (join-limits.md) | use `-l` / `-m` / `-r` | `zazozon vowurol thomam thelom than.` (built here) | `ERROR than: a /th/ join takes -l, -m or -r; it has no -n form — join-limits.md#allowed-joins-by-pos` |
| | | | | advice `… thomam thelom thal.` | `z-Azozon \| v-walk \| [th-MAY \| th-not-yet \| th-and]` |
| rank or route join (`e` / `ue` / `ae`) with a number as a threshold | open, no id | `partner` rejection at `afterListJoin` (rank-joins.md / set-joins.md), new id | ranges use hooks and rays | `zodozel zogozel zel gragel vowurol.`, `… zuel gragel …`, `… zael gragel …` (built here) | **accepted**: `[z-dog \| z-cat \| z-or-exactly-one \| g-three] \| v-walk` (and `z-anything-but`, `z-and/or`), traced `number.marker.scalarPos` (Difference 1) |

The other § Joins entries are anchored elsewhere: `stackedJoinResume` (verb-and-stance-joins.md), `sequenceSeries` (clause-sequence.md), D-47 `verbSharedOwn`, D-39 `clauseSingleItem` and `joinPlural` (joins.md), D-83 `tieDegree` (comparatives.md). join-limits.md restates the first, fifth and sixth in its table; their rows go with their anchors.

## Differences seen (not hunted)

1. **Number after `e` / `ue` / `ae`** (§ Joins, open entry *a rank or route join with a number as a threshold*): `zodozel zogozel zel gragel vowurol.` → `[z-dog | z-cat | z-or-exactly-one | g-three] | v-walk`; the same for `zuel`, `zael`. The entry says no reading is guessable, and the parser accepts the number as a shared `/ɡ/`. No id rejects it.
2. **`reading:kind` is never read** (universals-domains.md#kind-reference): `zuan gedobal vuzuvem.` traces `reading.kind`, but the reader gives `frame binder joinSeries:ua "zuan" … shared kind` and `link shared shared:kind`; no reader site emits the CL:149 key.
3. **Named list has no id and no reading** (named-phrases.md#named-phrase-n): `zobodel zubudal zan` glosses `NAME[z-bread | z-butter | z-and]` (from `gloss-structure.ts:126`), traces only `join.a` like `zal`; `zobodel zubudal zan vowurol.` reads `z list zan(zobodel, zubudal)`, with no name mark.

Seen in comments only: ES:56 and ES:456 cite `joins.md § Respectively`; the anchor is `list-structure.md#respectively`.

## Fields missing

- **Partner two units on**: `listHookNotLast` compares `units[i-1]` and `units[i+2]` (skipping the hook's hosted `/b/`); `adjacent` covers ±1 only.
- **List part item count**: `joinDetail` (ES:66, ≥ 2 items), `tagNegatedEvery` (0 items), `respectivePartner`.
- **Equal-length partner**: `respectivePartner` needs *another `a` list in the unit list with the same item count*: a count compared between two lists, not a count against a number.
- **The previous list part's join**: `tagNegatedEvery` reads `parts[i-1].join` (series `ua`) from part `i`; no partner points back across a fence.
- **Condition on the hosting join's series and ending** for a slot at `listLast` / `afterListJoin` (`joinDetail`, `unpickedJoin`, `pluralKindAfterUniversal`, `tagConstantBound`): the partner is the list's join word, not a neighbouring unit.
- **Resolve state as a condition**: `tagBoundExpired` / `tagBoundRebind` read flags `resolve` sets from a bound reach; a row can name the scope `talk` but no field states *bound by a quantifier fence, still live*.
- **Shared-role table**: the series → shared-role map has no row field (a class row's condition on its join series).
- **Name reading of a list on `-n`**: no field and no id hold it (Difference 3).

## Worklist

### list-structure.md
- **Rows to write**: `placement` rows `sentence.vJoinClose.W`, `sentence.gJoinClose.W`, `sentence.npCoordPart.itemHook` (+ `itemHookBound`, at `hosted`), all at `listLast`; `word` row `overlay.ubam.w`; `joinDetail` (`placement` at `listLast`, partner the join, series `a`, ending `l`/`m`, items ≥ 2); `unpickedJoin` (`partner`, set *unpicked join hosts*); `respectivePartner` (count, scope `unitList`); `listHookNotLast` (`partner` at `anywhere`, scope `unitList`); class rows `overlay:pairing:w`, `shared:distribute`, `shared:scale`, `shared:equative`, `shared:ordinary`.
- **Parser rules to move**: `enforceRespectively` ES:57-80, ES:436, ES:458, E:268-269, EW:309-313; `classifySharedRole` `resolve.ts:204-211`; grammar rules `np-rules.ts:117`, `unit-rules.ts:29`, `modifier-rules.ts:43,58`.
- **Reader keys**: `overlay:pairing:w` (`read-joins.ts:57-72`, partners `read.ts:864-874`); `shared:*` (`read-terms.ts:423-460`); SHARED hook `read.ts:356`.
- **Solver**: `match.ts:32-40, 161, 378`; `translate.ts:1042-1044, 1169`; `translate-helpers.ts:289-292`; `steps.ts:79`.

### rank-joins.md
- **Rows to write**: `word` rows `join.ao`, `join.uo`, `join.ue` (eachMember of `parser.JOIN_SERIES`); class row `joinSeries:ao`; scope row `joinSeries:uo` (binder); the open threshold rejection if one is decided (Difference 1, not this survey's).
- **Parser rules to move**: scope frame `scope.ts:460-462`.
- **Reader keys**: `joinSeries:ao`, `joinSeries:uo` (CL:293).
- **Solver**: `match.ts:506-509`.

### set-joins.md
- **Rows to write**: `word` row `join.ae`; class rows `joinSeries:ae`, `joinSeries:oe`; scope row `joinSeries:ue` (polarity, reach list).
- **Parser rules to move**: `scope.ts:112` table entry.
- **Reader keys**: `joinSeries:ae`, `joinSeries:oe`, `joinSeries:ue`.
- **Solver**: `translate.ts:462, 718-738`; `solve.ts:449, 554`; `translate-conditions.ts:370`; `match.ts:505-506`.

### universals-domains.md
- **Rows to write**: `reading` rows `reading.kind`, `resolve.tag.each`; `pluralKindAfterUniversal`, `tagConstantBound`, `tagNegatedEvery` (`partner` at `afterListJoin`); `tagBoundExpired`, `tagBoundRebind` (scope `talk`); class rows `shared:kind`, `reading:kind`; scope row `joinSeries:u:kind`.
- **Parser rules to move**: ES:87-95 (the `pluralKindAfterUniversal` half), ES:573-586, ES:698-720; `isQuantifierFence` `resolve.ts:763` with ES:578 as one set; `isKindReference` / `isNoKindFence` `ast-walk.ts:109,143`; EB:16-18.
- **Reader keys**: `joinSeries:u:kind` (`read-joins.ts:51-54`); `shared:kind` (`read-terms.ts:458`); `reading:kind` (no site: Difference 2).
- **Solver**: `translate.ts:491, 764-774`; `translate-say.ts:156`; `steps.ts:51, 87-88`; `match.ts:37-40`.

### join-limits.md
- **Rows to write**: `stanceJoinNamed` (`word` rejection, status `open`, no decision).
- **Parser rules to move**: EW:258-260.
- **Reader / solver**: none.

### named-phrases.md
- **Rows**: none possible today: the named list has no id (Difference 3). Witnesses for a later row: `zobodel zubudal zan`, `zalazun zahelan zan` (both parse, `NAME[…]`), `zobodel zubudal zal` (plain list).
- **Parser**: `gloss-structure.ts:126-127` (gloss only). **Reader / solver**: none.

## Counts

- Ids on the pages: list-structure.md 14 (0 with a row / 14 without); rank-joins.md 5 (0 / 5); set-joins.md 4 (0 / 4); universals-domains.md 10 (0 / 10); join-limits.md 1 (0 / 1); named-phrases.md 0. Total 34, all without a row.
- Unassigned § Joins: 9 entries; 2 belong here (1 with parser id `stanceJoinNamed`, rejected; 1 with no id, accepted: Difference 1).
- Parser sets missing: 5 (table above).
- Differences: 3 (1 accepted reserved form, 2 reading gaps), plus 2 stale anchor comments.
