# M6b: hooks worklist, second half (ranges, abstract landmarks, hook compounds, hooked joins)

What this lists: every rule an engine applies for `ranges.md`, `abstract-landmarks.md`, `hook-compounds.md` and `hooked-joins.md`, with `file:line`, the row that would hold it and what is missing; the parser sets a row would name that `sets.generated.ts` lacks; what the parser gives each spelling of `unassigned-reserved.md` § *Hook compounds*, § *Hook prefixes*, § *Hooked joins*; the worklist per page by engine. Surveyed at commit `f55ab64f`. Read-only: no source changed. Every witness was run through one `node scripts/parse.mjs --check-lexicon -` call at that commit (input `tmp/scratch/m6b-forms.txt`); the gloss or error it printed is quoted.

Kinds (as M5): **C** construction row, **Q** rejection row (`status` + `note` or `decision`), **P** placement/partner row (slot rule with a rejection), **K** reader class key (`classes.ts`), **U** unruled. No row in `src/grammar/` cites any of the four pages today (`grep` of `src/grammar/*.ts`: none).

## Coverage (`npm run grammar-rows -- --page PAGE.md`)

| page | ids | construction | rejection | class | named by a row | named by no row |
|---|---|---|---|---|---|---|
| `ranges.md` | 10 | 5 | 2 | 3 | 1 (`stackedHookResume`, only as a witness's `rejection` in `discourse-hooks.ts:249-251`, `:264`; it has no row of its own) | 9 |
| `abstract-landmarks.md` | 0 | 0 | 0 | 0 | 0 | 0 |
| `hook-compounds.md` | 5 | 2 | 1 | 2 | 0 | 5 |
| `hooked-joins.md` | 13 | 3 | 8 | 2 | 0 | 13 |
| total | 28 | 10 | 11 | 7 | 1 | 27 (10 rejections with no row; 11 counting `stackedHookResume`) |

Note: `--page` needs the `.md` suffix (`--page ranges` prints 0 ids).

## Rules by page

### ranges.md

| # | id | engine, code | kind, fields | cite | accept | reject |
|---|---|---|---|---|---|---|
| R1 | `rangeMember.oer` `.uer` `.uar` `.uor` `.aor` (`constructions.ts:703-712`) | parser trace `construction-trace.ts:471` (job `span` + ending `r`); job from `hook-jobs.ts:148` (`isSpanHook`, `SPAN_VOWELS` `:47`) | C, `eachMember` over a range-member set (`parser.RANGE_MEMBER_CONSTRUCTIONS` exists); partner both sides same role (no field: *same role as the other side*) | `ranges.md#ranges` | `zazozon oer zahelan vezuvel.` → `z-Azozon \| some.through \| z-Ahelan \| v-sleep`; `uer` → `some.through-excluding`; `uar` → `some.outside`; `uor` → `some.strictly-between`; `aor` → `some.taking-turns` | see R3 |
| R2 | `rangeEndpointKind` (`constructions.ts:883`) | `enforce-structure.ts:358-362` (`enforceSpanEnds`), called `:438` in the clause-unit walk; `mixedSpanEnds` `hook-jobs.ts:56`, `spanEndpointKind` `:42` | P partner on a `span` hook, both sides; needs a field *endpoint kind equal* (marker → line map `SPAN_ENDPOINT_KIND`, no set) | `ranges.md#number-ranges` line 217: "Both ends are the same kind of number." | `zragel oel zrazal vezuvel.` → `z-three \| through \| z-five \| v-sleep`; `zrogel oel zrozal vezuvel.` → `z-3rd \| through \| z-5th \| v-sleep` | `zragel oel zrogel vezuvel.` → `ERROR zragel oel zrogel: two number ends of a range share one line: amounts (and ±∞), ranks (and first / last place), or labels; an amount through a rank has no reading — ranges.md#ranges` |
| R3 | `stackedHookResume` (`constructions.ts:881`; witness-only today) | `enforce-word.ts:263-271` (`enforceStackedHookR`), called `enforce.ts:128` in the token walk; exempts `ao` `ae` `ue` (`:265`, literal) | P partner `side: both`, same PoS before and after, skipping `/w/` (`:267`); exemption as `notRoots` | `ranges.md#ranges` line 137: "A range hook on `-r` always has a word on each side." | `zazozon oer zahelan vezuvel.`; `zazozon vowurol uer.` → `z-Azozon \| v-walk \| through.there` (point-back, exempt) | `oer zalazun vezuvel.` → `ERROR oer: stacked range hook -r (oer / uar / uor) needs same-role words on both sides — ranges.md#ranges` |
| R4 | `hookJob:span` (`classes.ts:42`, cls `detail:range`) | reader | K on the range hook row (`reads.classKey`) | `ranges.md#ranges` | `zazozon oel zahelan vowurol.` → `z-Azozon \| through \| z-Ahelan \| v-walk`; `uel` `ual` `uol` `aol` likewise (`through-excluding`, `outside`, `strictly-between`, `taking-turns`); `zazozon oen zahelan vezuvel.` → `NAME[z-Azozon \| through \| z-Ahelan] \| v-sleep` | — |
| R5 | `word:rangeMember` (`classes.ts:160`, mapped `:306-307`) | reader | K on R1 | `ranges.md#ranges` | as R1 | — |
| R6 | `reading:fromTo` (`classes.ts:155`) | parser sets `unit.fromTo` `hook-jobs.ts:168`; construction `fromTo` anchored on `digit-strings.md#time` (`constructions.ts:426`); reader `read.ts:341`; realizer `details-place.ts:25,41` | K; the construction row belongs to `digit-strings.md`, not this page | `ranges.md#ranges` (class anchor) vs `digit-strings.md#time` (construction): two anchors | not probed | — |
| — | no id: a hook + `/b/` after a landmark describes the landmark, never a range | `hook-jobs.ts:148` (`!extraNoun && !afterJoin`) | job order, stays code | `ranges.md#ranges` line 169 | — | — |

### abstract-landmarks.md

No id. The page teaches the free extra-noun hooks (`hooks.md`, `extra-noun-hooks.md`, M6a's pages) on abstract `/b/` nouns: no engine rule is specific to it. Witnesses: `zazozon vowurol am babowum.` → `z-Azozon \| v-walk \| [amid \| b-catastrophe]`; `zazozon vowurol uom bonam.` → `z-Azozon \| v-walk \| [contrary-to \| b-policy]`. Worklist: none (a row cite at most, on M6a's extra-noun rows).

### hook-compounds.md

| # | id | engine, code | kind, fields | cite | accept | reject |
|---|---|---|---|---|---|---|
| H1 | `word.family.hookCompound` (`constructions.ts:266`, via `prefixed("word.family", …)` `:788`) | `classify.ts:362-375` (`classifyHookCompound`; `readHookCompound` `hook-compounds.ts:116`); trace `construction-trace.ts:37` | C shape `word`; needs an in-word template (five-letter root + its `-l`/`-m` + hook from `parser.HOOK_EXTRA_NOUN`) and a *published root* test (lexicon, no set) | `hook-compounds.md#hook-compounds` line 64: "The left word is always a five-letter root from the dictionary." | `vowurolul` → `v-leave`; `zazozon vowurolul.` → `z-Azozon \| v-leave` | — |
| H2 | `wordFamily:hookCompound` (`classes.ts:59`, cls `label`) | reader | K on H1 | `#hook-compounds` | as H1 | — |
| H3 | (D-50) three-letter root + ending + hook | `hook-compounds.ts:78` `parseHookCompoundCite`, `:116` | Q `closed`, `decision: "D-50"`; no rejection id (the word reads as a five-letter root) | design-decisions D-50; page line 64: "Three-letter roots never fuse, so a word that starts with one is never a hook compound." | — | `vanalul` → `not in the lexicon: vanalul` (no gloss line, no ERROR); `banalul` → same |
| H4 | `word.xFamily.hookPrefix` (`constructions.ts:289`) | `word.peggy:722-735` (`HookPrefix`), vowels `:738` (`HookPrefixVowels`) | C shape `word`, in-word template (hook vowels, optional `m`, `x`, roots, optional `th`+vowel reach, ending, plural) | `#hook-prefixes` | `guoxuvuvul` → `g-against-x-fight`; `gexohahal` → `g-at-x-house` | — |
| H5 | `xFamily:hookPrefix` (`classes.ts:66`, cls `label`) | reader; `read-context.ts:370` `BUILT_X` | K on H4 | `#hook-prefixes` | as H4 | — |
| H6 | `hookPrefixSlot` (`constructions.ts:868`) | `enforce-word.ts:398-399` via `slotAllows(slots, "hook prefix", …)`; letters in `data/word-slots.csv:8` (`g z d b h`) | Q / word rule with `slots[0].letters` (from the word-slots row) | `#hook-prefixes` | `guoxuvuvul` | `vuoxuvuvul` / `wuoxuvuvul` / `thuoxuvuvul` / `xuoxuvuvul` / `yuoxuvuvul` → `ERROR …: a hook prefix goes on /ɡ/, /z/, /d/, /b/, or /h/; not on /v/, /w/, /th/, /x/, or /y/ — hook-compounds.md#hook-prefixes` |
| H7 | no id: a hook prefix's `-r` resumes the whole word | `resolve.ts:174-175` | resolve rule, stays code (or a `reach` field) | `#hook-prefixes` | `zuexavuvur` → `z-through-x-avuvu` + `not in the lexicon: zuexavuvur` | — |

### hooked-joins.md

| # | id | engine, code | kind, fields | cite | accept | reject |
|---|---|---|---|---|---|---|
| J1 | `word.hookedJoin` | `word.peggy:854-861` (`hookedJoin`: `HookPrefixVowels`, `[mr]?`, `x`, `JoinSeries`, `[lmr]`); trace `construction-trace.ts:34` | C shape `word`, in-word template | `#hooked-joins` line 25: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." | `zexual blohahal vezuvel.` → `[z-at-x-everything \| bl-house] \| v-sleep`; `zemxual blohahal vezuvel.` → `[z-near-x-everything \| bl-house] \| v-sleep`; `zuoxual bluwen vezuvel.` → `[z-against-x-everything \| bl-speaker] \| v-sleep` | — |
| J2 | `sentence.npJoinClose.joinLandmark` (`constructions.ts:154`) | `grammar/np-rules.ts:166` (`OPTION3 … HostedB`, label `joinLandmark`); `sentence-build.ts:423`; `resolve.ts:1002` | C shape `partner` (`side: after`, `adjacent`, one `bl-` word, never a list `mark-context.ts:481`) | `#hooked-joins` | as J1 | — |
| J3 | `hookedJoinSlot` (`constructions.ts:869`) | `enforce-word.ts:26` via `slotAllows(slots, "hooked join", …)`, letters `data/word-slots.csv:9` (`z d b h`), plus `word.bl` | Q / word rule, `slots[0].letters`; *never hosted* needs a `notBl` field | `#hooked-joins` | `zexual blohahal vezuvel.` | `gexual`, `zazozon gexual vezuvel.`, `blexual`, `vexual` → `ERROR …: a hooked join goes on /z/, /d/, /b/, or /h/; not on /ɡ/, /v/, /w/, /th/, /x/, or /y/, and never as a hosted bl- word — hooked-joins.md#hooked-joins` |
| J4 | `hookedJoinPointBack` (`constructions.ts:871`) | `enforce-word.ts:27`, set `POINT_BACK_HOOKS` `series.ts:33` | Q word rule: hook ends `r` and not in set; needs the set | `#hooked-joins-point-back` | `zazozon vehohel el bohahal. zerxual vezuvel.` → `z-Azozon \| v-sit \| [at \| b-house] . z-there-x-everything \| v-sleep` | `zoerxual vezuvel.` → ``ERROR zoerxual: r before the seam is a hook that points back on its own (`ar` `aor` `or` `ur` `uer` `er` `aer`) — hooked-joins.md#hooked-joins-point-back`` |
| J5 | `hookedJoinLandmark` (`constructions.ts:870`) | `enforce-structure.ts:26` (`enforceHookedJoinLandmark` `:19-29`), called `:460` (visitor `word`, slot ≠ head), `:464` (visitor `join`, np site), `:514` (`hUnit`) | P partner `side: after`, `need: required` when hook ends `l`/`m` | `#hooked-joins` line 25 (as J1) | `zexual blohahal vezuvel.` | `zexual vezuvel.` → `ERROR zexual: a hooked join on hook -l or -m takes its landmark: the bl- word right after it — hooked-joins.md#hooked-joins` |
| J6 | `hookedJoinPointBackLandmark` (`constructions.ts:872`) | `enforce-structure.ts:23`, same three call sites | P partner `side: after`, `need: forbidden` when hook ends `r` | `#hooked-joins-point-back` line 169-ish: "write `r` before the seam and leave out the `bl-` word" | as J4 | `zerxual blohahal vezuvel.` → `ERROR zerxual blohahal: a hooked join on hook -r points back to the landmark in play, so no bl- word follows it — hooked-joins.md#hooked-joins-point-back` |
| J7 | `hookedJoinUnbound` (`constructions.ts:873`) | resolve: `enforce-binding.ts:24` (bind kind `landmark`, from `resolve.ts:1014`; landmarks in play `resolve.ts:72`, `:1002-1003`) | resolve/binding rule; no row shape holds *antecedent in play*; stays code or a binding row | `#hooked-joins-point-back` | as J4; `zazozon vowurol halam blozulul. zawan vebal hurxal.` → `z-Azozon \| v-walk \| [h-after \| bl-storm] . z-listener \| v-hear \| h-since.then-x-never` | `zerxual vezuvel.` → `ERROR zerxual: a hooked join on hook -r needs a landmark in play (on /h/, a time landmark) — hooked-joins.md#hooked-joins-point-back` |
| J8 | `resolve.landmark.bound` (`constructions.ts:395`) | trace `construction-trace.ts:333` (generic `resolve.${kind}.bound`) | C (resolve) | `#hooked-joins` | as J4 | — |
| J9 | `hookedJoinClause` (`constructions.ts:874`) | two sites: `enforce-structure.ts:28` (landmark is a stand-in, join not `/h/`) and `enforce-word.ts:181` (`enforceLocks`, `enforce.ts:133`: a `bl-` stand-in after a hooked join that took no host); `/h/` allowance `enforce-structure.ts:119-120` | P partner on J2's landmark with `notSet`/stand-in test unless `letters: ["h"]`; two sites → one row | `#hooked-joins-clause` line 277: "put the stand-in `blarl` after an `/h/` hooked join" | `zawan vebal huxal blarl zayan vavobol al bohahal.` → `z-listener \| v-hear \| [h-from-x-never \| bl-that-clause] \| z-interlocutors \| v-go \| [in \| b-house]` | `zexual blarl zazozon vowurol.` → `ERROR zexual blarl: only an /h/ hooked join takes blarl: the time the next sentence names — hooked-joins.md#hooked-joins-clause`; `zoxual blarl zazozon vowurol.` → same with `zoxual blarl` |
| J10 | `hookedJoinRestrictor` (`constructions.ts:875`) | `enforce-word.ts:29`, set `TIME_JOINS` `series.ts:39`, plus `word.reading === "restrictor"` | Q word rule on `letters: ["h"]`, needs a set of series+ending | `#hooked-joins-time` line 196: "On `/h/`, the join part of a hooked join is a bare restrictor." | `zawan vebal huxam blozulul.` → `z-listener \| v-hear \| [h-from-x-never.open \| bl-storm]` | `zawan vebal huxoel blozulul.` → ``ERROR huxoel: an /h/ hooked join's join is a bare restrictor (`al` `am` `ual` `uam` `ar` `or` `ur` `er`) — hooked-joins.md#hooked-joins-time``; `huxel` → same |
| J11 | `hookedJoinTime` (`constructions.ts:876`) | `enforce-word.ts:30`, set `TIME_HOOKS` `series.ts:36` | Q word rule on `letters: ["h"]`, `notSet` on the hook | `#hooked-joins-time` | as J10 | `hoxal` / `humxal` / `huemxal` (in `zawan vebal … blozulul.`) → ``ERROR …: an /h/ hooked join takes a hook with a time reading: `a` `e` `u` `oe` `ue`, the zones `am` `em` `oem`, or point-back `ar` `er` `ur` — hooked-joins.md#hooked-joins-time`` |
| J12 | `anaphor:landmark` (`classes.ts:111`, cls `link`) | reader | K on J7/J8 | `#hooked-joins` | as J4 | — |
| J13 | `word:hookedJoin` (`classes.ts:159`, cls `detail:bound`; mapped `:208` from `npJoinClose.joinLandmark`, `:277`) | reader | K on J1/J2 | `#hooked-joins` | as J1 | — |

## Unassigned-reserved: the parser today

`docs/meta/unassigned-reserved.md` lines 174-206.

| § | entry | row kind, status | spellings | parser |
|---|---|---|---|---|
| Hook compounds (:178) | three-letter root + `-l`/`-m` + hook | Q `closed`, D-50 (H3) | none given (no *Parser:* line); probed `vanalul`, `banalul` | parses, `not in the lexicon` (agrees: "reads as a five-letter root + ending, or as nothing") |
| Hook prefixes (:184) | non-hook vowel pair before `x`/`mx` | Q `open`, note | `geaxavuvul`, `gouxavuvul` | `ERROR word "geaxavuvul": Expected [aeouhwdybgzmnvlr] but "x" found.` (both; agrees: no word) |
| Hook prefixes (:185) | `n` between hook vowels and seam | Q `open` | `guenxavuvul` | `ERROR word "guenxavuvul": Expected [aeouhwdybgzmnvlr] but "x" found.` (agrees) |
| Hook prefixes (:186) | `r` before seam | Q `closed`, design-decisions `#hooked-joins` (no D id) | `gorxawahal` | `ERROR word "gorxawahal": Expected [lmr] but "w" found.` (agrees: no word; the error comes from the `hookedJoin` alternative) |
| Hook prefixes (:187) | `lx` after hook vowels | Q `closed`, D-57 | `guelxavuvul` | `ERROR word "guelxavuvul": Expected [aeouhwdybgzmnvlr] but "x" found.` (agrees) |
| Hook prefixes (:188) | on `/v/ /w/ /th/ /x/ /y/` | Q `open` = H6 `hookPrefixSlot` | `vuoxuvuvul` (+ `wuo…`, `thuo…`, `xuo…`, `yuo…`) | `hookPrefixSlot` (agrees) |
| Hook prefixes (:189) | inside a larger word / with ability | Q `open` | `gaxawahaxal` | `ERROR word "gaxawahaxal": Expected [aeou] but end of input found.` (agrees) |
| Hooked joins (:196, generated) | join after a numeric seam | already row `numeric.joinAfterSeam` | `zragexual vayebel.` | `ERROR word "zragexual": Expected [hwdybgzmnvlr] but "a" found.` (agrees) |
| Hooked joins (:199) | join `-n` / hook `-n` / stand-in coda | Q `open` | `zoxuan`, `zonxual`, `zoxarl` | `ERROR word "zoxuan": Expected [lmr] but "n" found.`; `ERROR word "zonxual": Expected [aeou], [aeouhwdybgzmnvlr], or [hwdybgzmnvlr] but "x" found.`; `ERROR word "zoxarl": Expected "x" or [aeou] but "l" found.` (agree) |
| Hooked joins (:200) | `l` before seam | Q `closed`, D-57 | `zolxual` | `ERROR word "zolxual": Expected [aeou], [aeouhwdybgzmnvlr], or [hwdybgzmnvlr] but "x" found.` (agrees) |
| Hooked joins (:201) | on `/ɡ/ /v/ /w/ /th/ /x/ /y/` or hosted `bl-` | Q `open` = J3 | `gexual`, `blexual` | `hookedJoinSlot` (agrees) |
| Hooked joins (:202) | `r` on a non-point-back hook | Q `open` = J4 | `zoerxual` | `hookedJoinPointBack` (agrees) |
| Hooked joins (:203) | `blarl` after `/z/ /d/ /b/` | Q `open` = J9 | `zoxual blarl` | `hookedJoinClause` (agrees) |
| Hooked joins (:204) | `/h/` hook with no time reading | Q `open` = J11 | `hoxal`, `humxal`, `huemxal` | `hookedJoinTime` (agrees) |
| Hooked joins (:205) | `/h/` join not a bare restrictor | Q `open` = J10 | `huxoel`, `huxel` | `hookedJoinRestrictor` (agrees) |
| Hooked joins (:206) | role-compound stem + `x` + join | Q `closed`, design-decisions `#hooked-joins` | `zwazuduyexual` | `ERROR word "zwazuduyexual": Expected "rl", "rm", "rn", [hwdybgzmnvlr], or [lmnr] but "a" found.` (agrees) |

16 entries (1 + 6 + 9); 0 accepted today; 6 are rejection ids (`hookPrefixSlot` and five `hookedJoin*`), 9 no word (PEG failure, no id; the M5 *no rejection id for no word* gap), 1 (D-50) a different word.

## Parser sets missing from `sets.generated.ts`

| set a row would name | where it lives today | used by |
|---|---|---|
| point-back hooks `ar aor er ur uer or aer` | `POINT_BACK_HOOKS` `series.ts:33` | J4 |
| time hooks `al el ul oel uel em am oem ar er ur` | `TIME_HOOKS` `series.ts:36` | J11 |
| time joins `al am ual uam ar er ur or` (series + ending) | `TIME_JOINS` `series.ts:39` | J10 |
| range hook vowels `oe ue ua uo ao` | `SPAN_VOWELS` `hook-jobs.ts:47` and again `RANGE_HOOK_VOWELS` `enforce-structure.ts:398` (duplicate) | R1, R4, `stackedPointBackBeforeVerb` |
| stacked `-r` exempt from R3: `ao ae ue` | literal `enforce-word.ts:265` | R3 |
| range endpoint line by marker | `SPAN_ENDPOINT_KIND` (`hook-jobs.ts`, read `:44`) — a map, not a set | R2 |
| hook-prefix vowels `ao ae oe ua ue uo a e o u` | `HookPrefixVowels` `word.peggy:738` (in-word, not a word set) | H4, J1 |
| hook-prefix / hooked-join letters | `data/word-slots.csv:8-9` (a `WordSlots` feature, not a set) | H6, J3 |

`parser.HOOK_EXTRA_NOUN`, `parser.JOIN_SERIES`, `parser.RANGE_MEMBER_CONSTRUCTIONS`, `parser.WORD_FAMILY_CONSTRUCTIONS`, `parser.WORD_XFAMILY_CONSTRUCTIONS` exist.

## Worklist by page and engine

| page | rows to write | parser rules to move | reader keys | solver |
|---|---|---|---|---|
| `ranges.md` | C R1 (5 members, `eachMember`); P R2; P R3 (own row for `stackedHookResume`, now witness-only); K R4, R5 on those rows; R6 cite only (construction lives on `digit-strings.md`) | `enforceSpanEnds` (`enforce-structure.ts:358`, call `:438`); `enforceStackedHookR` (`enforce-word.ts:263`, call `enforce.ts:128`) | `hookJob:span`, `word:rangeMember`, `reading:fromTo` | none (no non-test `src/interpret/solve*.ts` names `detail:range`) |
| `abstract-landmarks.md` | none | none | none | none |
| `hook-compounds.md` | C H1, Q H3 (D-50), C H4, Q H6; K H2, H5 | `hookPrefixSlot` (`enforce-word.ts:398`); H1/H4 stay in `classify.ts` / `word.peggy` until an in-word template exists; H7 stays in `resolve.ts:174` | `wordFamily:hookCompound`, `xFamily:hookPrefix` | none |
| `hooked-joins.md` | C J1, C J2, Q J3, Q J4, P J5, P J6, P J9 (one row for both sites), Q J10, Q J11, C J8; K J12, J13; J7 stays a binding rule | `enforceHookedJoinWord` (`enforce-word.ts:23-31`, from `enforceWord` `:324`); `enforceHookedJoinLandmark` (`enforce-structure.ts:19`, calls `:460`, `:464`, `:514`); `hookedJoinClause` in `enforceLocks` (`enforce-word.ts:181`) | `anaphor:landmark`, `word:hookedJoin` | none |

Positions for S1 (where these run): word check `enforceWord` (`enforce-word.ts:324`, `:398`); token walk `enforce.ts:128` (R3), `:133` (J9 second site); clause-unit walk `enforce-structure.ts:438` (R2); `structureVisitor` `word` `:460`, `join` `:464`, `hUnit` `:514` (J5, J6, J9); binding `enforce-binding.ts:24` (J7).

## Differences seen (not hunted)

None between a page and an engine. Two doc/code notes:

- **N1** `unassigned-reserved.md:178` (§ Hook compounds, D-50) gives no spelling and no *Parser:* line, unlike its neighbours; `vanalul` parses as an unknown five-letter-root word.
- **N2** `reading:fromTo` is anchored on `ranges.md#ranges` (`classes.ts:155`) while its construction `fromTo` is anchored on `digit-strings.md#time` (`constructions.ts:426`).

## Fields missing

- **In-word template** for H1, H4, J1 (same gap as M5).
- **No rejection id for *no word*** (9 unassigned entries, as M5).
- **Endpoint-kind equality** between a partner's two sides (R2), and **same PoS on both sides skipping `/w/`** (R3).
- **Partner `need: forbidden`** keyed on the hook's ending (J6), and a **stand-in test** on a partner (J9).
- **Binding in play** (J7): no row shape holds *a landmark antecedent in play* (on `/h/`, a time one).
- **`notBl`** on a word slot (J3: never a hosted `bl-` word).

## Counts

| | count |
|---|---|
| ids on the four pages | 28 (ranges 10, abstract-landmarks 0, hook-compounds 5, hooked-joins 13) |
| with a row / without | 1 (witness only) / 27 |
| rejections without a row | 10 (11 with `stackedHookResume`) |
| unassigned entries | 16; 0 parse today |
| parser sets missing | 6 sets (point-back, time hooks, time joins, range vowels, `-r` exemption, hook-prefix vowels) + 1 map + 2 word-slot features |
| rules with no id | 2 (ranges line 169 job order; H7 `-r` resume) |
