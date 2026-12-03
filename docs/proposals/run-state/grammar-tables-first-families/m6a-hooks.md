# M6a: hooks (hooks.md, extra-noun-hooks.md, in-clause-hooks.md, here-there.md) by engine and row shape

What this lists: every rule an engine applies to a hook on these four pages, with `file:line`, the row that would hold it and what is missing; the parser sets a row would name that `src/grammar/sets.generated.ts` lacks; what the parser gives each spelling of `unassigned-reserved.md` § *Hooks — in-clause*; then the worklist per page by engine. Surveyed at commit `f55ab64f`. Read-only: no source changed. Every witness was run through one `node scripts/parse.mjs --check-lexicon` batch at that commit; the gloss or error is quoted as printed (errors cut after the anchor).

## Coverage (`npm run grammar-rows -- --page PAGE`)

`ROW` = a row in `src/grammar/discourse-hooks.ts` names it today; `---` = no row (26 in all: hooks.md 8, extra-noun-hooks.md 9, in-clause-hooks.md 9, here-there.md 0).

| page | kind | id | anchor | row? | registered at |
|---|---|---|---|---|---|
| hooks.md | construction | `sentence.leftEdge.Hook` | `#discourse-hooks` | ROW `sentence.leftEdge.Hook` | `constructions.ts:68` |
| hooks.md | construction | `sentence.unit.hookUnit` | `#including-am-al` | --- | `constructions.ts:109` |
| hooks.md | construction | `sentence.hookUnit.Hook` | `#including-am-al` | ROW `sentence.hookUnit.Hook` | `constructions.ts:195` |
| hooks.md | construction | `token.hook` | `#including-am-al` | --- | `constructions.ts:234` |
| hooks.md | construction | `word.family.hook` | `#including-am-al` | --- | `constructions.ts:265` |
| hooks.md | construction | `hook.al` `hook.am` `hook.el` `hook.em` `hook.ol` `hook.om` `hook.ul` `hook.um` | `#including-am-al`, `#instead-el`, `#rather-ol`, `#except-ul`, `#closed-and-open-endings` | ROW (eachMember of `hook`, and `hook.el` `hook.em` `hook.ul` `hook.um`) | `HOOK_FORM_CONSTRUCTIONS` `constructions.ts:637-660` |
| hooks.md | rejection | `hookSameRoleStack` | `#including-am-al` | --- | `constructions.ts:882` |
| hooks.md | rejection | `hookDiscourseStack` | `#discourse-hooks` | ROW `hookDiscourseStack` | `constructions.ts:886` |
| hooks.md | rejection | `hookSameRole` | `#including-am-al` | --- | `constructions.ts:911` |
| hooks.md | rejection | `hookStandIn` | `#since` | --- | `constructions.ts:912` |
| hooks.md | class | `unit:hook` | `#including-am-al` | --- | `classes.ts:33` |
| hooks.md | class | `hookJob:discourse` | `#discourse-hooks` | ROW | `classes.ts:37` |
| hooks.md | class | `wordFamily:hook` | `#including-am-al` | --- | `classes.ts:58` |
| hooks.md | class | `edge:hook` | `#discourse-hooks` | ROW | `classes.ts:142` |
| extra-noun-hooks.md | construction | `hook.aol` `hook.aom` `hook.ael` `hook.aem` | `#extra-noun-stacked-vowels-and-loose-m` | ROW (eachMember of `hook`, discourse job only) | `constructions.ts:661-669` |
| extra-noun-hooks.md | construction | `hook.oel` `hook.oem` `hook.ual` `hook.uam` `hook.uol` `hook.uom` `hook.uel` `hook.uem` | same | --- | `constructions.ts:670-699` |
| extra-noun-hooks.md | class | `hookJob:extraNoun` | same | --- | `classes.ts:39` |
| in-clause-hooks.md | construction | `sentence.leftEdge.W` | `#hook-w` | --- | `constructions.ts:67` |
| in-clause-hooks.md | construction | `sentence.hookUnit.W` | `#hook-w` | --- | `constructions.ts:194` |
| in-clause-hooks.md | construction | `hook.ar` `hook.er` `hook.or` `hook.ur` | `#hook-resume` | ROW (discourse job only) | `constructions.ts:638-641` |
| in-clause-hooks.md | construction | `hook.aor` `hook.aer` `hook.uer` | `#hook-resume` | --- | `constructions.ts:642-644` |
| in-clause-hooks.md | rejection | `hookResumeNoun` | `#hook-resume` | --- | `constructions.ts:989` |
| in-clause-hooks.md | rejection | `stackedPointBackBeforeVerb` | `#hook-resume` | --- | `constructions.ts:990` |
| in-clause-hooks.md | class | `hookJob:clause` | `#in-clause` | --- | `classes.ts:38` |
| in-clause-hooks.md | class | `hookJob:resume` | `#hook-resume` | --- | `classes.ts:43` |
| here-there.md | — | none anchored | — | — | only `english-helper/detectors.ts:196` names `#place-indefinites` |

Note: the existing `hook.*` rows hold only the **discourse** job (`reads.edge: "edge:hook"`). The same ids, as in-clause, extra-noun and resume words, are named by those rows but no row states their in-clause reading; a later row needs a per-job field, or separate rows per job (see *Fields missing*).

## The engines today

### Parser: word, token, unit

| rule | code | row shape / fields |
|---|---|---|
| Hook word: vowels `a e o u ao ae oe ua uo ue` + ending `l m n` or `r`; no PoS, no `-x` | `HookForm` `word.peggy:579-581`, `hook` `:571-577` | `word` row over a set *hook forms* (missing, see Sets) |
| Extra-noun hook prefix vowels (same ten) | `HookPrefixVowels` `word.peggy:738-739` | same set, vowel part |
| Fused hook after a citation: the 20 `-l`/`-m` extra-noun hooks | `EXTRA_NOUN_HOOKS` `word.peggy:136` (copy of `hook-compounds.ts:6`) | set (`parser.HOOK_EXTRA_NOUN` is the gloss table, 37 members incl. `-n`/`-r`; not this list) |
| Token: every hook is `HookPlain`; `markContext` retypes it `HookHosting` when a `/b/` (B, JoinB, OdoB, TagB, WritingSpanB) or, after `uom`, a stance follows | `classifyTokenBranch` `tokens.ts:419`; `hostsAhead` `mark-context.ts:533-537`, applied `:473` | `token.hook` id; a `partner` field *next is /b/* would hold it |
| Unit: `/w/` details, then the hook; `Open`/`Closed` take a zone (`uom` + stance) | `hookUnitRule` `grammar/modifier-rules.ts:372-385`; unit kinds `grammar/unit-rules.ts:223-225` | `placement` row `sentence.unit.hookUnit` / `sentence.hookUnit.W` with a `w` repeat slot before the hook (as in `sentence.leftEdge.Hook`) |
| Left-edge `/w/` on a hook | `sentence.leftEdge.Hook` row already has `{ name: "detail", slot: { letters: ["w"] }, min: 0 }` | `sentence.leftEdge.W` id not named by it |

### Parser: hook job (`src/parse/hook-jobs.ts`)

One decision tree gives every hook unit a job; each row of the classification table keys on it.

| order | job | condition | code |
|---|---|---|---|
| 0 | `extraNoun` (+`fromTo`) | closes *from X to Y* | `closesFromTo` `:121`, set in `assignHookJobs` `:165-169` |
| 1 | `zone` | `uom` with a stance | `:133` |
| 2 | `genitive` / `stray` | `om` + `/b/` after a noun / nothing (social-ties.md, not these pages) | `genitiveHost` `:93`, `:141-146` |
| 3 | `span` | not extra-noun, not after a join, range vowels `oe ue ua uo ao` between same-PoS words | `isSpanHook` `:50-53` (`SPAN_VOWELS` `:47`) |
| 4 | `resume` | ending `-r`, not after a join | `:150` |
| 5 | `extraNoun` | next unit is `/b/`, and prev is not `/b/` or ends in a landmark | `:138`, `endsInLandmark` `:74` |
| 6 | `discourse` / `clause` | after a join (or first hook after a linker, not before `/b/`; or right after a discourse hook) / otherwise | `:152`; `opens` `:173-174` |

Row shape: none today. Each job is a classification row key (`hookJob:*`); the conditions are positions (*after a clause join*, *after a linker*, *next is /b/*, *prev is /b/ landmark*, *between same-PoS words*). This is S1's position list; the order (first match wins) has no field.

### Parser: rejections (`src/parse/enforce-structure.ts`, `enforceUnitList` `:414-449`)

| id | rule | code | row shape | held? |
|---|---|---|---|---|
| `hookSameRole` | a `clause`-job hook between two units whose edge words (skipping `/w/`) differ in PoS; skipped after a `clauseCoord` or at a list edge | `enforceSameRole` `:314-320`, called `:437` | `partner` (before/after same letter) | no: *same PoS on both sides, skipping /w/* is no partner field |
| `hookSameRoleStack` | a `clause`-job hook with vowels `ae` | `enforceHookSlot` `:46`, called `:441` | `placement` with `at: clause-hook`, slot set *ae hooks* | needs the job as a position and a vowel set |
| `hookStandIn` | a hook (not zone) + `/b/` stand-in: only `ul` + series-`a` stand-in (`barl`) | `enforceHookStandIn` `:365-372`, called `:440` | `partner` (next = stand-in), exception `ul`+`barl` | no field for *next is a stand-in of series a* |
| `hookResumeNoun` | `resume`-job hook with `-r` and a noun phrase next | `:442-445` | `partner` (next ≠ np) | position: only where the job is `resume` (see Differences 1) |
| `stackedPointBackBeforeVerb` | `resume` hook, vowels length 2, not range vowels, prev unit not hook/linker, no vp before, a vp after | `stackedPointBackBeforeVerb` `:404-412` (`RANGE_HOOK_VOWELS` `:398`), raised `:446-448` | `placement` with *before the verb* and *prev is a phrase* | no field for *before the clause's verb* |
| `hookDiscourseStack` (row exists) | discourse job + member outside the slot set | `enforceSlotRow` `:48` | `placement`, done | yes |
| `discourseHookCall` rows (`hook.an` … `hook.aen`) | `-n` discourse hooks | `DISCOURSE_CALL_ROWS` `:40`, loop `:49` | rows exist; the list of ids is code | a row field *runs at the discourse position* would drop the list |
| `listHookNotLast` (anchored on list-structure.md) | extra-noun / on-left hook between same-role nps | `:436` | `partner` | not these pages' id |

Rules with no id on these pages: the job tree above; *a hook + `/b/` right after a landmark describes that landmark* (`:137`); the `HookHosting` retype.

### Reader (`src/interpret/read.ts`, `classes.ts`)

| key | class | code | note |
|---|---|---|---|
| `hookJob:discourse` | link | `readHook` `read.ts:308-310` | row exists |
| `hookJob:resume` | link `hookResume` | `read.ts:311-313` | no row |
| `hookJob:clause`, `hookJob:extraNoun` (and span, genitive) | detail, kind from the class (`detail:hook`, `detail:place`) | `read.ts:336-345` (values `onLeft`, `fromTo`, `titleLeft`) | no row |
| `hookJob:clause` on a `/g/` predicate hosts the adjective | `read.ts:449-454` | no row |
| `unit:hook` | unread `unplaced` when the job is unset | `read.ts:333-334` | no row |
| `wordFamily:hook` | derived from the construction id `word.family.hook` | `classes.ts:270` | no row |
| extra-noun details a later `-r` resumes | `read.ts:966` | no row |

### Solver (`src/interpret/translate-links.ts`, `translate.ts`)

| rule | code |
|---|---|
| A resume hook adds the extra-noun detail it resumes, with its own vowels and that hook's ending, on the resumed term | `resumedDetails` `translate-links.ts:84-101` |
| Discourse `kept`/`withdraw`/`except` jobs from the `hook.*` rows | `hookJobs` `translate-rows.ts:30`, used `translate-links.ts:23-27,136` (row-driven already) |
| `hookJob:extraNoun`/`clause` details are written generically as `dt(key, form, root, w)` | fixtures `solve-links.lp:274-301`, `solve-numbers.lp:126-131` (no hook-specific rule) |

Probe (`reading.mjs probe`, 8 cases: `el bar`, `em buwen`, `al bohahal`, `ar`, `al` same-role, `ul barl`, `uom hwuvul`, `oel bohahal`): all `no clash`; case `zazozon vowurol ar.` prints `left t:0.0 unused hookJob:resume` (nothing to resume; expected).

### here-there.md

No id. The page composes rules owned elsewhere: extra-noun job (`hook-jobs.ts:151`) + standalone `/b/` join (`el bar`, `el bal`, `el bual`, joins.md) or a special pronoun (`em buwen`, `um bayan`); a hook on the noun before it (`onLeft`, `hook-jobs.ts:177`); `yel … el bar` as the *where?* blank. Rows: cite-only accept witnesses on the `hookJob:extraNoun` row; no new rule.

## Parser sets missing from `sets.generated.ts`

Present: `closed.discourseHook`, `parser.HOOK_EXTRA_NOUN` (gloss table keys), `parser.HOOK_FORM_CONSTRUCTIONS`.

| set a row would name | today in code |
|---|---|
| all hook forms (10 vowel groups × `l m n r`) | `HookForm` `word.peggy:579-581` (grammar, not a constant) |
| hook vowels (10) | `HookForm`, `HookPrefixVowels` `word.peggy:738`, `SeamVowel` `:742` (same list three times) |
| range hook vowels `oe ue uo ua ao` | `SPAN_VOWELS` `hook-jobs.ts:47` and `RANGE_HOOK_VOWELS` `enforce-structure.ts:398` (same five twice) |
| extra-noun hooks (20, `-l`/`-m`) | `EXTRA_NOUN_HOOKS` `hook-compounds.ts:6` and `word.peggy:136` (twice) |
| in-clause hooks (`al am an ol om on el em en ul um un`) | `HOOK_IN_CLAUSE` `morph-gloss-tables.ts:116` (gloss table) |
| same-role-stack hooks (`ae` + any ending) | inline `vowels === "ae"` `enforce-structure.ts:46` |
| discourse `-n` call rows | `DISCOURSE_CALL_ROWS` `enforce-structure.ts:40` (row ids, not a set) |

## Unassigned-reserved § Hooks — in-clause: the parser today

Lines 155-162 are generated from `discourse-hooks.ts` rows (already rows). Lines 165-172 are hand entries.

| line | status / decision | row kind it becomes | advice | spelling | parser today |
|---|---|---|---|---|---|
| 155 | open, row `reserved.discourseStackedR` | (row) | — | `aor zazozon vowurol.` | `ERROR aor: at the front of a sentence only al el ol ul, aol and ael have a reading; … — hooks.md#discourse-hooks` |
| | | | | `aer zazozon vowurol.` | `ERROR aer: at the front of a sentence only al el ol ul, aol and ael have a reading; … — hooks.md#discourse-hooks` |
| | | | | `uor zazozon vowurol.` | `ERROR uor: stacked range hook -r (oer / uar / uor) needs same-role words on both sides — ranges.md#ranges` |
| 156 | open, row `reserved.discourseZoneHooks` | (row) | — | `oel zalazun vezuvel.`, `uem zalazun vezuvel.`, `uon zalazun vezuvel.` | each `ERROR <hook>: at the front of a sentence only al el ol ul, aol and ael have a reading; … — hooks.md#discourse-hooks` |
| 157-162 | open, rows `hook.an` … `hook.aen` | (rows) | — | `an zalazun vezuvel.`, `zazozon vowurol xam an zalazun vezuvel.`, `xahom aen zalazun vezuvel.` | each `ERROR …: a discourse hook ends in -l, -m or -r: … — discourse-hooks.md#discour…` |
| 165 | closed D-84 | `partner` rejection `listHookNotLast` (list-structure.md) | put the item with the hook last | `zodozel om bahelan zogozel zal vowurol.` | `ERROR om: a hook + `/b/` on a list item follows the last item, right before the join word: … — list-structure.md#a-word-for-the-who…` |
| | | | | `zodozel aol bohowel zogozel zal vowurol.` | `ERROR aol: …` (same) |
| 166 | open, no decision | `placement` rejection `hookSameRoleStack` | use `am` for *such as* | `zazozon ael zalazun vowurol.` / `aem` / `aen` (built here; the entry gives none) | each `ERROR …: between same-role words only the plain hooks (al el ol ul) and the range hooks (oel uel ual uol aol) have a reading; for such as, use am — hooks.md#including-am-al` |
| | | | | `zazozon vowurol ael zalazun.` | `ERROR vowurol ael zalazun: an in-clause hook goes between two phrases in the same clause role (A HOOK B) — hooks.md#including-am-al` (`hookSameRole` fires first, `:437` before `:441`) |
| 167 | open, no id | none (no rejection: the form has another reading) | `ul bX oel bY` for *from X to Y* | `zazozon vowurol al bohahal oel bohowel.` | `z-Azozon | v-walk | [in | [b-house | [toward | b-hammer]]]` (the *in X toward Y* reading the entry states; not a difference) |
| | | | | `zazozon vowurol ul bohahal oel bohowel.` | `z-Azozon | v-walk | [from | b-house | toward | b-hammer]` |
| 168 | closed D-63 | `partner` rejection `rangeEndpointKind` (ranges.md) | — | `zragel oel zrodol`, `zrodol oel zrawal`, `zragel oel zrodol vowurol.` | each `ERROR …: two number ends of a range share one line: … — ranges.md#ranges` |
| 169 | open | `placement` rejection `stackedPointBackBeforeVerb` | say it after the verb | `zazozon aer grazal vayebel.`, `zazozon dodozel zalazun aer vayebel.`, `zazozon dogozelx gragel aer grazal vayebel.` | each `ERROR aer: a stacked hook with -r that is not a range hook (`aer`) points back only after the verb, …` |
| | | | | advice `zazozon grazal vayebel aer.` | `[z-Azozon | g-five] | v-see | on.it` |
| 170 | open | `partner` rejection `hookStandIn`, exception `ul barl` | *contrary to* an event is `thezem blarl` | `zazozon vowurol al barl zalazun vezuvel.`, `zazozon vowurol uom barl zalazun vezuvel.` (built here) | each `ERROR … barl: the only hook that takes a stand-in is `ul barl` (since); … — hooks.md#since` |
| | | | | `zazozon vowurol ul barl zalazun vezuvel.` | `z-Azozon | v-walk | [from | b-that-clause] | z-Alazun | v-sleep` |
| 171 | open | `partner` rejection `zoneKind` (contrary-to.md) | INTUITION, PATTERN, `thudathum blalazun` | `zazozon vowurol uom hwuvem.` | `ERROR uom hwuvem: the stance after uom says what the event goes against: … — contrary-to.md#contrary-to-stance` |
| 172 | closed D-49 | same, `zoneKind` | — | `zamozal dobedol vozedal uom hwuvam.`, `zazozon vowurol uom hwudam.`, `zazozon vowurol uom hwuzal.` | each `ERROR uom hwu…: the stance after uom says what the event goes against: …` |

Accepted today among the hand entries' spellings: 0 (the two accepted forms under 167 and 169-170 are the stated alternatives).

## Differences seen (not hunted)

1. **`hookResumeNoun` position** (in-clause-hooks.md#hook-resume): `ur bazozon zalazun vezuvel.` → `ERROR ur: a resume hook (-r) points back and takes no noun on its right — in-clause-hooks.md#hook-resume`, while `zazozon vowurol xam ur bazozon zalazun vezuvel.` → `[z-Azozon | v-walk | x-and.open | [from.there | b-Azozon] | z-Alazun | v-sleep]`. After a join the job tree skips `resume` (`hook-jobs.ts:150` `!afterJoin`) and gives `extraNoun`. Known bug (proposal); the row keeps it.
2. **`hookBeforeJoin` position**: `zazozon vowurol bazozon al.` → `z-Azozon | v-walk | b-Azozon | including` (a trailing hook with nothing after it parses; `zazozon vowurol al xam zalazun vezuvel.` is rejected). Known bug.
3. **`hookSameRoleStack` message vs check**: the message lists the allowed hooks (*plain and range*), but the check rejects only vowels `ae` (`enforce-structure.ts:46`); `aom`, `uam`, `oem` etc. between same-role words are not tested here. Seen in code, not run.

## Fields missing

- **Per-job reading on a word row**: `hook.*` rows carry one `reads` (the discourse job). The same form's in-clause (`HOOK_IN_CLAUSE`), extra-noun and resume readings need either a `jobs` map on the word row or one row per (form, job).
- **Job selection order**: the first-match tree in `hookJob` (`hook-jobs.ts:130-153`) has no field; positions alone (S1) do not say which wins when two match (e.g. `-r` + `/b/` after a join).
- **Edge-word partner, skipping `/w/`**: `hookSameRole` compares the PoS of the last word before and the first after (`edgeWord` `enforce-structure.ts:306`), not the unit kind.
- **Before the clause's verb**: `stackedPointBackBeforeVerb` needs *no vp before, a vp after*.
- **Next is a stand-in of a series**: `hookStandIn` exception `ul` + series `a`.
- **Vowel-part slot**: rows name hooks by form; `ae*`, range vowels and `-r` need a slot on the vowel part and the ending separately.

## Worklist

### hooks.md
- **Rows to write**: `sentence.unit.hookUnit` / `token.hook` / `word.family.hook` (one `placement`+`word` row pair for the in-clause unit, `/w/` repeat before the hook); `hookSameRole` (`partner`); `hookSameRoleStack` (`placement`, set *ae hooks*, at the clause-hook position); `hookStandIn` (`partner`, exception `ul barl`); in-clause readings of `al am el em ol om ul um` (and `an on en un`, `HOOK_IN_CLAUSE`); class keys `unit:hook`, `wordFamily:hook`.
- **Parser rules to move**: `enforceSameRole` `:314`, `enforceHookSlot` `:43-50` (`ae` test and `DISCOURSE_CALL_ROWS` `:40`), `enforceHookStandIn` `:365`; `hookJob` `clause`/`discourse` branch `hook-jobs.ts:152`.
- **Reader keys**: `hookJob:clause` default path `read.ts:336`; `/g/` host `read.ts:449`; `unit:hook` unread `read.ts:333`.
- **Solver**: none (generic `dt`).

### extra-noun-hooks.md
- **Rows to write**: `hook.oel` `hook.oem` `hook.ual` `hook.uam` `hook.uol` `hook.uom` `hook.uel` `hook.uem` (word rows, extra-noun job); extra-noun job reading for the 12 already named by the discourse row; `hookJob:extraNoun` class row (job conditions `hook-jobs.ts:137-138,151`, `closesFromTo` `:121`).
- **Parser rules to move**: extraNoun branch of `hookJob`; `hostsAhead` `mark-context.ts:533`; `EXTRA_NOUN_HOOKS` (two copies) to one set.
- **Reader keys**: `hookJob:extraNoun` (`read.ts:336-345`, values `onLeft` `fromTo` `titleLeft`); `read.ts:966`.
- **Solver**: none hook-specific.

### in-clause-hooks.md
- **Rows to write**: `sentence.leftEdge.W`, `sentence.hookUnit.W` (the `/w/` slot; the left-edge one can be named by `sentence.leftEdge.Hook`, which already has the slot); `hook.aor` `hook.aer` `hook.uer` and resume readings of `ar er or ur`; `hookResumeNoun` (`partner`, at the resume position, today's position kept: Difference 1); `stackedPointBackBeforeVerb` (`placement`); class rows `hookJob:clause`, `hookJob:resume`.
- **Parser rules to move**: resume branch `hook-jobs.ts:150`; `enforce-structure.ts:442-448`, `stackedPointBackBeforeVerb` `:404`, `RANGE_HOOK_VOWELS` `:398` with `SPAN_VOWELS` `hook-jobs.ts:47` as one set.
- **Reader keys**: `hookJob:resume` link `read.ts:311`.
- **Solver rules**: `resumedDetails` `translate-links.ts:84-101` (a `solve` field on the resume row: *copy the resumed detail with own vowels + its ending*; no field holds it today).

### here-there.md
- **Rows**: none of its own; accept witnesses `zodozel vezuvel el bar.`, `zodozel em buwen vehohel.` on the extra-noun row (both read `no clash`).
- **Parser / reader / solver**: none.

## Counts

- Ids on the pages: hooks.md 21 (13 with a row, 8 without); extra-noun-hooks.md 13 (4 / 9); in-clause-hooks.md 13 (4 / 9); here-there.md 0. Total 47, 26 without a row.
- Unassigned § Hooks — in-clause: 16 entries (8 generated, already rows; 8 hand); spellings that parse today: 0 of the entries' rejected spellings.
- Parser sets missing: 7 (table above).
- Differences: 3 (2 known, 1 seen in code).
