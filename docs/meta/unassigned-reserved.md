# Unassigned and reserved forms

Editor inventory of **spellings with no reading**. Not learner text, not parser authority, and not linked from grammar pages. This page answers **is this spelling taken?** The reasons behind closed rows live in [design-decisions.md](design-decisions.md).

Each entry has a status:

- **open:** nothing in the design stands against a reading, but none is natural yet: no English job asks for it, the guesses compete, or no learner would reach for the form. The parser may still reject the form. The short note says why it stays open.
- **closed (D-nn, or a named design-decisions section):** a reading would cost something (a collision with a live reading, a broken invariant, the project's aims). That entry says what.

Repeating another route is never a reason to keep a form out. When a spelling has an intuitive reading that would arise naturally, assign it even if another form already says the same thing, and close it only for a cost ([two ways to say one thing](design-decisions.md)).

Grammar docs under `docs/grammar/` teach **defined** readings only. A spelling that already has a reading does not belong here.

## How to use

| Action | Where |
|--------|--------|
| Assign a reading to an **open** cell | Teach it in the grammar subsystem page; delete the entry here |
| Close a cell for a reason | Add the reason to [design-decisions.md](design-decisions.md); mark the entry **closed** with the D-id |
| Reopen a **closed** cell | Retire or narrow the D-row first |
| Defer a speculative feature | [TODO.md](../../TODO.md) |
| Parser / drill guard | [drill-generation.md](procedures/drill-generation.md): do not drill cells listed here |

Number cells are **open** unless marked **closed**. Most extend advanced forms, and no learner job has asked for them.

## Numbers — free forms

Source: [numbers.md](/numbers), [numeric-derivation.md](/numeric-derivation)

### `w` + `o` / `e` in a number body

- **closed (D-52):** `wo` in a number body. It is a hard confusion pair with digit 6 `vo`.
- **closed (D-52):** `we` in a number body. It is a hard confusion pair with digit 7 `re`.

### Mantissa `0` + named exp `0` (`…0e0`)

- **`g+0e0`**, **`v+0e0`**, **`h+0e0`**, **`y+0e0`**, ordinal **`#0e0`**, overlays, …: mantissa **`0`** + named exp **`0`**. Zero is zero at every magnitude, so asserting the ones place on it changes nothing.

### Other `±0eN` / `±0e-N` for `N≠1`

- Positive **`…0eN`** and other **`±0eN`** / **`±0e-N`** bands. Only **`±0e-1`** is assigned ([zero × exponent](/special-values#zero-exponent)); no job has asked for a wipe or residue at another named scale.

### Short digit groups in a count

- **closed (D-91):** **`g+1,5`**: a count's group with no exponent after the first in its run of such groups must have three digits; `g+1,5` would read as a decimal comma. For *1.5* write `g+1.5` ([group separator](/digitless-exponents#group-separator)).

### Codes (`_`)

- **closed (D-60):** **`x`** as a code character (`_1xzy`).
- **closed (D-61):** an exponent on **`_`** (`_e`, `_e-`, `_1e`, `_5e3`, zero×exp, in free words and numeric prefixes) and percent on **`_`** (`_5%`, `_5%*`). In a code `e` is the vowel letter, `wa` is the letter `w`, and `yu` is the letter `y`.
- **closed (D-62):** letters on **`+`**, **`-`**, **`#`**, **`#-`**, the stacks **`#_`** and **`+-`**, and the date **`_#`**.

### Overlay `/y/` — no-mantissa digitless exp

- **open:** **`y-e`** (`yruwal`) and soft **`y~-e`**, a cheer at −∞ or at a huge deficit. Readers' guesses pull apart: *never!*, *rock bottom!*, *down forever!*
- **open:** **`y_…`**. In a code `e` is a letter, not an exponent (D-61), so there is no special value to cheer with.
- **open:** the rest beyond the defined table (the `-n` and `-r` endings on `/y/`, …). A named or resumed special value is a thing to point at, and a cheer points at nothing; no cheer has needed them.

### Overlay `/y/` — zero-exp

- Beyond the defined zero×exp table (**`y-0e-`**, **`y_0e`**, …): no cheer job.

### Overlay `/x/`

- No-mantissa digitless-exp beyond start / last / *just before that*: **`x+e`**, **`x-e`**, … (**`x-e-`** *just before that:* is defined). No discourse job for an unbounded list item.
- Digitless-exp on end-relative marker **`#-`** / **`rue`**. Counting from the end has no far landmark of its own: the two ends are **`#e`** and **`#e-`**.
- Zero×exp under `/x/` (**`x+0e`**, **`x±0e-1`**, …). No discourse job; discourse nesting uses [generation](/generations#generation-counting).
- Ordinal zero×digitless under `/x/` (**`x#0e`**, *struck point*; its twins on other hosts are defined). No list has needed a struck item: a dropped point is `ur …`.

### Digitless-exp / hyperbole on `#-`

- **open:** a special value on the end-relative **`#-`** (`ruo`): any `#-` stem with no digit groups and a digitless exponent: a bare `wa` / `wu` (`gruowal`, `gruowul`, `g#-e`, `g~#-e-`, `yruowul`), zero × exponent (`vruomowal` `#-0e`), a bare band (`gruowamol` `#-e0`, `g#-e3`) and hyperbole (`gruobawal` `#-1e`). [special-values.md](/special-values#special-values) gives these from `ra`, `ru` and `ro` only; counting from the end flips which landmark the form points at, so no reading is guessable. A `#-` number with digit groups stays (`g#-3e3`, [digitful generation](/generations#generation-counting) `gruowamoyabal`). Parser: `specialValueMarker`.

### Number markers on `/w/`, `/th/`, and stacks

- **open:** **`w+N`**, **`w-N`**, **`w_N`** (a count or fraction on `/w/`). Not guessable: before an adjective a count could be a ratio (*twice as big*) or a difference (*bigger by two*). A factor is `hradol` / `hrudol` on `/h/` ([factor](/comparative-arity#factor)).
- **open:** **`w#-N`**, **`w#1`**, and `w#N` outside a single-name `zol` / `zuol` frame. No learner reaches for them: English never says *the first biggest* (first place is the plain superlative) or counts a scale *from the end* (*second smallest* is `zuol` + `w#2`), and `w#N` needs one name before the fence to rank within.
- **closed (D-38):** **`th#1`** as *first-hand*.
- **closed (D-41):** **`th#N`** in a clause with LIVE or MEMORY (`thugem throdol`).
- **open:** **`th-N`**, **`th#-N`**, and digitless non-blank **`th#`**. A minus on a likelihood (`th-30`: *30% unlikely*, or *30 points less likely*?) and an end-relative count of tellers have no guessable reading; digitless **`th#`** would say only *passed on to me*, with no depth, and no job has asked for that.
- **open:** marker stacks **`rao`** (`+_`) and **`rae`** (`+#`). No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words.

## Numbers — numeric prefixes {#numeric-prefixes}

Source: [numeric-derivation.md](/numeric-derivation).

<!-- generated:unassigned-rows numeric-prefixes -->
- **closed ([D-58](design-decisions.md)):** Write the number body first and the kind last, joined by `x` (`zragexezuyel`). Spellings: `zolamalrawal vayebel.`; parser: no word. Row `numeric.rootFirst`.
- **closed ([D-57](design-decisions.md)):** Plain `x` already spells an exact number (`zragexezuyel`). Spellings: `zragelxezuyel vayebel.`; parser: no word. Row `numeric.seamLx`.
- **open:** A named or resumed number inside a kind has no job yet. Spellings: `zragenxezuyel vayebel.`, `zragerxezuyel vayebel.`; parser: no word. Row `numeric.seamNxRx`.
- **open:** A stem is at least three letters, so this is no numeric prefix, and no other reading is guessable. Spellings: `zragexal vayebel.`, `zragemxal vayebel.`; parser: no word. Row `numeric.oneVowelStem`.
- **open:** Not guessable which piece the number or the hook would cover; a separate word says it. Spellings: `zragexezuyethel vayebel.`, `zragexezuyexal vayebel.`, `guexragexezuyel zazozon vayebel.`, `zragexuexavuvul vayebel.`, `zwazragexezuyel vayebel.`; parser: no word. Row `numeric.nesting`.
<!-- /generated -->


The cells below are all **open**.

| Shape | Note |
|-------|------|
| **`+e0xROOT`** | Kind twin of free ones-band **`g+e0`**: a kind has no ones band |
| **`+0e0xROOT`** | Kind twin of free **`…0e0`**: zero at any magnitude is zero |
| **`+Ne0xROOT`** | Kind twin of free scale-assert **`Ne0`**: a numeric prefix has no ambient magnitude to break out of |
| **`#0e0xROOT`** / free **`#0e0`** | Ordinal prefix: no job |
| **`±0eNxROOT`** for **`N≠1`** | Only **`±0e-1`** assigned; no job for a wipe at another scale |
| **`-e-0xROOT`** | Two guesses compete: anti-null (**`-0xROOT`**) and micro-residue (**`-0e-xROOT`**) |
| **`-e-3xROOT`…`-e-9`** | No job: *quasi-* with a part count past two (*as-if three-part*) has not come up; bare **`-e-xROOT`** or ordinary wording covers it |

## Restrictors (`/h/` / `/w/`)

Source: [restrictors.md](/restrictors)

<!-- generated:unassigned-rows joins -->
- **open:** `/w/` is never a phrase-list item, so there is no package to name. A join-relation goes on `/ɡ/` or `/h/` (`zugedal gan bluwedal.`, `zazozon han blalazun vowurol.`). Spellings: `zazozon wan vowurol.`, `zugedal wan.`; parser: no word. Row `reserved.wJoinRelation`.
<!-- /generated -->

- **open:** bare restrictors beyond `hal` / `hual` / `har` / `her` / `hur` / `hor`: **`hel` / `hem`**, **`hael` / `haem`**, **`hul` / `hum`**, **`huel` / `huem`**, **`hol` / `hom`**, **`haol` / `haom`**. With no occasions two readings compete: the restrictor's empty list (*never* / *always*) and the matching standalone join (`zel` *no options*, `zael` *nothing more needed*, `zuel` *anything goes*, `zol` *no favorite*, `zaol` *in no particular order*), so none is guessable.
- **open:** further `/w/` bare forms beyond **`wal` / `wam` / `wual` / `wuam` / `war` / `wer` / `wur` / `wor`** and the non-bare Intermediate core: the same competing readings.
- **open:** **`wubam`** before **-r** / **-n**. *Respectively something* has no reading.
- **open:** other join spellings under `/h/` / `/w/` beyond the [defined restrictor core](/more-occasions#defined-core-full) and the join-relations, such as stacked **-r** (`haer`, `huar`; parser: `stackedJoinResume`): a stacked blank has no statement job. See also [phrase join inventory](/join-limits#phrase-reserved-forms).

## Joins

Source: [joins.md](/joins), [verb-and-stance-joins.md](/verb-and-stance-joins#stance-joins)

- **open:** **`/th/`…-n**. Join-relations frame a noun or an event, and a stance is neither, so no reading composes. A `/th/` join takes `-l`, `-m` or `-r` ([join-limits.md](/join-limits#allowed-joins-by-pos)). Parser: `stanceJoinNamed`.
- **open:** stacked **-r** outside a question on `/th/` (`thaer` … `thuor` are fill-asks only), and on `/z/` `/d/` `/b/` `/v/` `/x/` `/ɡ/` `/h/` joins (`zuar`, `vaer`, `xuar`, `gaer`, `haer`, `huar`), under a question too except on `/th/`. No statement wants a stacked blank, and no question has asked for one on these joins. Parser: `stackedJoinResume`.
- **open:** clause sequence **-n** beyond `xan` `xen` `xun` `xaen` `xuon` (`xuan`, `xuen`, `xon`, `xaon`, `xoen`). No reading is guessable: `xon` and `xaon` put rank or order into a sequence that is already ordered, `xoen` could be *at the same time* or *in either order*, and `xuan` / `xuen` (*everything but* / *anything but*) have no clause job. `xon` is also a departure mark after a name. Parser: `sequenceSeries`.
- **closed (D-47):** a shared `/d/` or recipient `/b/` (before the subject or after the join) on a joined verb that has its own (`dabedal vugudol vozedal val daledel`).
- **closed (D-39):** a single-item clause join (`A xul` *not the case that A*, `A xal` *only A happened*).
- **open:** **-x** on a join **-l** / **-m** / **-n** off `/v/` (`zalx`, `zanx`). On an empty set it contradicts the **-l** (*several nobodies*), and on a universal it repeats it; a named package with associates has no job yet. Parser: `joinPlural`.
- **open:** a rank or route join (`e` / `ue` / `ae`) with a number as a threshold, and a SHARED continuum word. In a rank or route fence a number is one of the items, so a threshold reading is not guessable. Ranges use hooks and [rays](/open-ranges#rays).
- **closed (D-83):** a `/w/` word between a tie (`zoel` / `zoem`) and its adjective (`zazozon zalazun zoel wohalal gamahum.`). A tie has no gap to size ([comparatives.md](/comparatives#equatives)). Parser: `tieDegree`.

## Comparison bars

Source: [bars.md](/bars#bars)

- **open:** a stance that sets no value as a bar: clause hinges, MAY, MIRATIVE, DECISION, ATTEMPT, RESIDUE, CAUSE, and a say word's no or *their call* (`hwuvul`, `hwudum`, `hwuvem`). None sets a level to rank against: a decision or an attempt commits to an act, a ban or a refusal only says no, and *their call* sets nothing. *Than decided* is PLAN. Parser: `barKind`.
- **open:** a second comparee next to a bar (`barCount`). A bar fence ranks one item against one bar, so a second item has nothing to rank against. A holder word right before a PLAN or WANT bar is that bar's holder and no second comparee (`bars.md#bars`); a holder word before any other bar, or after the bar, is still a second bar.

## Hosted relations

Source: [relations.md](/relations)

- **open:** a rank number in `/b/` right after a channel word or PLAN (`zazozon thebam blrol vowurol.`, `zazozon thebam blrogel vowurol.`, `zazozon thevum blruol vowurol.`, as a bar `zazozon thevum blrol zol guzemel.`). After a channel the number is the offset, a signed time measure ([dated-channel.md](/dated-channel#counting-from-now)); a rank counts no time from now. A label (`blrel`, `bl_#22,7`), a measure (`blagorum grugel`), and any number after an as-of word (`henam blrogel`) stay. Parser: `channelRankOffset`.
- **open:** likeness on `/w/` with no `/b/` model (`wewem gelazem`). With no model there is nothing to be as big as; *alike in size* would have to guess the model from context. Parser: `likenessIntroduceModel`.
- **closed (D-34):** a social tie on `/h/` (`hamayam blazozon` *as a friend of Azozon*).
- **open:** `gorem` with no `bl-` label after it (`zalazun gorem.`). A loose match needs the other side to match ([label-reach.md](/label-reach#identity-endings)); *the same as each other* would have to guess it. Parser: `looseIdentityNoLabel`.

## Hooks — in-clause

Source: [hooks.md](/ranges#ranges), [sakes.md](/contrary-to#contrary-to-stance)

<!-- generated:unassigned-rows hooks -->
- **open:** Extra-noun point-back is assigned; as sentence glue they have no guess (*For example, anyway?* *In fact, as I said?*). Spellings: `aor zazozon vowurol.`, `aer zazozon vowurol.`, `oer zazozon vowurol.`, `uar zazozon vowurol.`, `uor zazozon vowurol.`; parser: `hookDiscourseStack`, `stackedHookResume`. Row `reserved.discourseStackedR`.
- **open:** *Toward*, *out of*, *through* and *against* give no guessable sentence-to-sentence glue. Spellings: `oel zalazun vezuvel.`, `oem zalazun vezuvel.`, `oen zalazun vezuvel.`, `ual zalazun vezuvel.`, `uam zalazun vezuvel.`, `uan zalazun vezuvel.`, `uel zalazun vezuvel.`, `uem zalazun vezuvel.`, `uen zalazun vezuvel.`, `uol zalazun vezuvel.`, `uom zalazun vezuvel.`, `uon zalazun vezuvel.`; parser: `hookDiscourseStack`. Row `reserved.discourseZoneHooks`.
- **open:** A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue. Spellings: `an zalazun vezuvel.`, `zazozon vowurol xam an zalazun vezuvel.`, `xahom an zalazun vezuvel.`; parser: `discourseHookCall`. Row `hook.an`.
- **open:** A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue. Spellings: `on zalazun vezuvel.`, `zazozon vowurol xam on zalazun vezuvel.`, `xahom on zalazun vezuvel.`; parser: `discourseHookCall`. Row `hook.on`.
- **open:** A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue. Spellings: `en zalazun vezuvel.`, `zazozon vowurol xam en zalazun vezuvel.`, `xahom en zalazun vezuvel.`; parser: `discourseHookCall`. Row `hook.en`.
- **open:** A discourse hook takes `-l`, `-m` or `-r`; on `-n` it gives no guessable sentence-to-sentence glue. Spellings: `un zalazun vezuvel.`, `zazozon vowurol xam un zalazun vezuvel.`, `xahom un zalazun vezuvel.`; parser: `discourseHookCall`. Row `hook.un`.
- **open:** *In fact* and *for example* take `-l` or `-m`; on `-n` they give no guessable sentence-to-sentence glue. Spellings: `aon zalazun vezuvel.`, `zazozon vowurol xam aon zalazun vezuvel.`, `xahom aon zalazun vezuvel.`; parser: `discourseHookCall`. Row `hook.aon`.
- **open:** *In fact* and *for example* take `-l` or `-m`; on `-n` they give no guessable sentence-to-sentence glue. Spellings: `aen zalazun vezuvel.`, `zazozon vowurol xam aen zalazun vezuvel.`, `xahom aen zalazun vezuvel.`; parser: `discourseHookCall`. Row `hook.aen`.
- **open:** A hook between two phrases of different roles has no reading: *including*, *rather*, *instead* and *except* each add to, restate, replace or take from a phrase in the same role. Spellings: `zazozon al gadamul vowurol.`, `zazozon ol vowurol.`, `zazozon vowurol ael zalazun.`; parser: `hookSameRole`. Row `hookSameRole`.
- **open:** The candidates (*throughout*, *next to*, *wrapping*, *midway*, *for example*, *namely*) have no guessable cue, and *somewhere between* is already `oer` / `uor`; extra-noun and discourse uses are unaffected. For *such as*, use `am`. Spellings: `zazozon ael zalazun vowurol.`, `zazozon aem zalazun vowurol.`, `zazozon aen zalazun vowurol.`; parser: `hookSameRoleStack`. Row `hookSameRoleStack`.
- **open:** A hook + `barl` other than `ul` mostly has no guess (*in that…*, *at that…*), and no job has turned up for `uom barl`. For *contrary to* an event, use `thezem blarl`. Spellings: `zazozon vowurol al barl zalazun vezuvel.`, `zazozon vowurol el barl zalazun vezuvel.`, `zazozon vowurol uom barl zalazun vezuvel.`, `zazozon vowurol ul berl zalazun vezuvel.`, `al barl zalazun vezuvel.`; parser: `hookStandIn`. Row `hookStandIn`.
- **open:** A hook with `-r` points back to a landmark already named; with a noun on its right it has no reading. Spellings: `ur bazozon zalazun vezuvel.`, `zazozon vowurol ar bohahal.`, `zazozon ur bazozon vowurol.`, `xahom ur bazozon zalazun vezuvel.`; parser: `hookResumeNoun`. Row `hookResumeNoun`.
- **open:** A point-back hook comes after the verb with no phrase on its left, and only a range hook with `-r` stands for one value between two phrases; `aer` there would be *somewhere on*, *on some …*, or a point-back before the verb, with no guess between them. Say it after the verb (`zazozon grazal vayebel aer.`). Spellings: `zazozon aer grazal vayebel.`, `zazozon dodozel zalazun aer vayebel.`, `zazozon dogozelx gragel aer grazal vayebel.`; parser: `stackedPointBackBeforeVerb`. Row `stackedPointBackBeforeVerb`.
- **open:** A range hook on `-r` stands for one member between two ends; with no word on a side it names no range, and `oe`, `ua` and `uo` on `-r` have no point-back reading. Spellings: `oer zalazun vezuvel.`, `zazozon oer vezuvel.`, `zazozon vowurol oer.`; parser: `stackedHookResume`. Row `stackedHookResume`.
- **closed ([D-63](design-decisions.md)):** Spellings: `zragel oel zrogel vezuvel.`, `zragel oel zrodol vowurol.`, `zragel oel zrodol`, `zrodol oel zrawal`; parser: `rangeEndpointKind`. Row `rangeEndpointKind`.
- **closed ([D-84](design-decisions.md)):** Put the item with the hook last. Spellings: `zodozel om bahelan zogozel zal vowurol.`, `zodozel aol bohowel zogozel zal vowurol.`; parser: `listHookNotLast`. Row `reserved.listHookNotLast`.
- **open:** `uom` before a stance with no content an event can contradict: a say word's *their call* (`hwuvem`; it sets nothing), MIRATIVE (it already says *against expectation*), MAY, NOTIONAL, RESIDUE, FORMER, sake words, clause hinges, CAUSE, ATTEMPT, ability, and stance numbers. There is nothing for the event to go against. For NOTIONAL use INTUITION, for *unlike before* a PATTERN frame, and for *against Alazun's interest* `thudathum blalazun`. Spellings: `zazozon vowurol uom hwuvem.`; parser: `zoneKind`. Row `reserved.zoneKind`.
- **closed ([D-49](design-decisions.md)):** Spellings: `zamozal dobedol vozedal uom hwuvam.`, `zazozon vowurol uom hwudam.`, `zazozon vowurol uom hwuzal.`; parser: `zoneKind`. Row `reserved.zoneKindSayYes`.
<!-- /generated -->

- **closed (D-84):** any extra-noun hook + `/b/` after a list item that is not the last (`zodozel om bahelan zogozel zal vowurol.`, `zodozel aol bohowel zogozel zal vowurol.`); put the item with the hook last ([list-structure.md](/list-structure#a-word-for-the-whole-list)). Parser: `listHookNotLast`.
- **open:** same-role **`ael`** (and **`aem`** / **`aen`** / **`aer`**) between two words. The candidates (*throughout*, *next to*, *wrapping*, *midway*, *for example*, *namely*) have no guessable cue, and *somewhere between* is already `oer` / `uor`. The parser rejects it (`hookSameRoleStack`); extra-noun and discourse uses are unaffected.
- **open:** a range of named landmarks (`al bX oel bY` as *in everything from X through Y*). A hook and a `/b/` right after a landmark are an extra noun on it, so `al bX oel bY` is *in X toward Y*, and no English job asks for more. A range on a landmark's number is read: `al burahal g_3 oel g_5` is *in rooms 3 through 5* ([ranges of numbers](/ranges#number-ranges)). For *from X to Y* use `ul bX oel bY`. A scope island cannot help: a hook is never a binder.
- **closed (D-63):** a range between two numbers of different kinds (`zragel oel zrodol`, `zrodol oel zrawal`). Parser: `rangeEndpointKind`.
- **open:** a stacked hook with **-r** that is not a range hook (**`aer`**) right after a phrase and before the verb (`zazozon aer grazal vayebel.`, `zazozon dodozel zalazun aer vayebel.`, `zazozon dogozelx gragel aer grazal vayebel.`). A point-back hook comes after the verb with no phrase on its left ([in-clause-hooks.md](/in-clause-hooks#hook-resume)), and only a range hook (`oer`, `uer`, `uor`, `uar`, `aor`) with `-r` stands for one value between two phrases ([open-ranges.md](/open-ranges#named-ranges)); `aer` there would be *somewhere on*, *on some …*, or a point-back before the verb, with no guess between them. Say it after the verb (`zazozon grazal vayebel aer.`). Parser: `stackedPointBackBeforeVerb`.
- **open:** a hook + `barl` other than `ul` (`hookStandIn`). Most have no guess (*in that…*, *at that…*). *Contrary to* an event is `thezem blarl`, and no job has turned up for `uom barl`.
- **open:** `uom` before a stance with no content an event can contradict (`zoneKind`): a say word's *their call* (`hwuvem`; it sets nothing), MIRATIVE (it already says *against expectation*), MAY, NOTIONAL (held by no one as true; use INTUITION), RESIDUE, FORMER (use a PATTERN frame for *unlike before*), sake words (*against Alazun's interest* is `thudathum blalazun`), clause hinges, CAUSE, ATTEMPT, ability, and stance numbers. There is nothing for the event to go against.
- **closed (D-49):** `uom` before a say word's yes (`uom hwuvam`, `uom hwudam`, `uom hwuzal`) (`zoneKind`).

## Hook compounds

Source: [hooks.md](/hook-compounds#hook-compounds)

<!-- generated:unassigned-rows hooks -->
- **closed ([D-50](design-decisions.md)):** A three-letter root takes the free hook as its own word (`ul banal`). Spellings: `zazozon vanalul.`; parser: no word. Row `reserved.hookCompound.threeLetterRoot`.
<!-- /generated -->

- **closed (D-50):** a three-letter root + **-l** / **-m** + an extra-noun hook (*map* + *from*). It reads as a five-letter root + ending, or as nothing.

## Hook prefixes {#hook-prefixes}

Source: [hooks.md](/hook-compounds#hook-prefixes)

<!-- generated:unassigned-rows hooks -->
- **open:** No hook to read. Spellings: `zazozon geaxavuvul.`, `zazozon gouxavuvul.`; parser: no word. Row `reserved.hookPrefix.noHookVowels`.
- **open:** It would need a job of the hook's **-n** inside a word. Spellings: `zazozon guenxavuvul.`; parser: no word. Row `reserved.hookPrefix.n`.
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** Spellings: `zazozon gorxawahal.`; parser: no word. Row `reserved.hookPrefix.r`.
- **closed ([D-57](design-decisions.md)):** Plain `x` already spells the hook's `-l` reading (`guoxuvuvul`). Spellings: `zazozon guelxavuvul.`; parser: no word. Row `reserved.hookPrefix.lx`.
- **open:** Not guessable which piece the hook would cover. A separate `/ɡ/` word says it. Spellings: `zazozon gaxawahaxal.`; parser: no word. Row `reserved.hookPrefix.nested`.
- **open:** No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?). Spellings: `zazozon vuoxuvuvul.`, `zazozon wuoxuvuvul.`, `zazozon thuoxuvuvul.`, `zazozon xuoxuvuvul.`, `yuoxuvuvul.`; parser: `hookPrefixSlot`. Row `hookPrefixSlot`.
<!-- /generated -->

- **open:** a vowel pair that is no hook (`ea`, `eo`, `eu`, `oa`, `ou`, `au`, …) before **`x`** or **`mx`** (`geaxavuvul`, `gouxavuvul`). No hook to read. Parser: no word.
- **open:** **`n`** between hook vowels and the seam (`guenxavuvul`). It would need a job of the hook's **-n** inside a word. Parser: no word.
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** **`r`** between hook vowels and the seam (`gorxawahal`). The stem is the landmark, so nothing is left unsaid to point back to. Parser: no word.
- **closed (D-57):** `lx` after hook vowels (`guelxavuvul`). Plain **`x`** already spells the **-l** reading. Parser: no word.
- **open:** a hook prefix on `/v/` / `/w/` / `/th/` / `/x/` / `/y/` (`vuoxuvuvul`). No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?). Parser: `hookPrefixSlot`.
- **open:** a hook prefix inside a larger word: as a piece of an ordinary compound (*an anti-war house*), as a role-compound stem, or with ability after its stem (`gaxawahaxal`). Not guessable which piece the hook would cover; a separate `/ɡ/` word says it. Parser: no word.

## Hooked joins {#hooked-joins}

Source: [hooks.md](/hooked-joins#hooked-joins)

<!-- generated:unassigned-rows hooks -->
- **open:** A named bounded set, or a named hook inside a word, has no job yet. Spellings: `zoxuan blohahal vezuvel.`, `zonxual blohahal vezuvel.`, `zoxarl blohahal vezuvel.`; parser: no word. Row `reserved.hookedJoin.nEnding`.
- **closed ([D-57](design-decisions.md)):** Plain `x` already spells the hook's `-l` reading (`zoxual`). Spellings: `zolxual blohahal vezuvel.`; parser: no word. Row `reserved.hookedJoin.lx`.
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** A role compound after a join is a SHARED `/ɡ/` word (`zual gwuzeduyol`). Spellings: `zwazuduyexual zalazun vezuvel.`; parser: no word. Row `reserved.hookedJoin.roleCompoundStem`.
- **open:** An adjective, act, stance, clause, or call has no set a landmark could bound. Spellings: `zazozon gexual vezuvel.`, `zazozon blexual vezuvel.`, `zazozon vexual.`; parser: `hookedJoinSlot`. Row `hookedJoinSlot`.
- **open:** Those hooks' **-r** is a range. Spellings: `zoerxual vezuvel.`; parser: `hookedJoinPointBack`. Row `hookedJoinPointBack`.
- **open:** Another join bounded by a time has no reading yet. Spellings: `zawan vebal huxoel blozulul.`, `zawan vebal huxel blozulul.`; parser: `hookedJoinRestrictor`. Row `hookedJoinRestrictor`.
- **open:** *Away from*, *by way of*, or *over* a time has no reading a reader could guess. Spellings: `zawan vebal hoxal blozulul.`, `zawan vebal humxal blozulul.`, `zawan vebal huemxal blozulul.`; parser: `hookedJoinTime`. Row `hookedJoinTime`.
- **open:** No reading for a set bounded by a clause yet. Spellings: `zexual blarl zazozon vowurol.`, `zoxual blarl zazozon vowurol.`; parser: `hookedJoinClause`. Row `hookedJoinClause`.
<!-- /generated -->

<!-- generated:unassigned-rows numeric-prefixes -->
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** Spellings: `zragexual vayebel.`; parser: no word. Row `numeric.joinAfterSeam`.
<!-- /generated -->

- **open:** join **-n** or hook **-n** on a hooked join (`zoxuan`, `zonxual`), and a stand-in coda after the join (`zoxarl`). A named bounded set, or a named hook inside a word, has no job yet. Parser: no word.
- **closed (D-57):** `l` before the seam (`zolxual`). Plain **`x`** already spells the hook's **-l** reading. Parser: no word.
- **open:** a join after the seam on `/ɡ/` (`gexual`), `/v/`, `/w/`, `/th/`, `/x/`, or `/y/`, or as a hosted `bl-` word (`blexual`). An adjective, act, stance, clause, or call has no set a landmark could bound. Parser: `hookedJoinSlot`.
- **open:** `r` before the seam on a hook whose free **-r** does not point back (`oe`, `ua`, `ue`: `zoerxual`). Those hooks' **-r** is a range. Parser: `hookedJoinPointBack`.
- **open:** `blarl` after a `/z/` `/d/` `/b/` hooked join (`zoxual blarl`). No reading for a set bounded by a clause yet. Parser: `hookedJoinClause`.
- **open:** on `/h/`, a hook with no time reading (`ua`, `ao`, `e`, `ae`, `ue`: `hoxal`), or hook **-m** other than `am`, `em`, `oem` (`humxal`, `huemxal`). *Away from*, *by way of*, or *over* a time has no reading a reader could guess. Parser: `hookedJoinTime`.
- **open:** on `/h/`, a join other than a bare restrictor (`huxoel`, `huxel`). Parser: `hookedJoinRestrictor`.
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** a role-compound stem before **`x`** + a join (`zwazuduyexual`). Parser: no word.

## Label reach

Source: [label-seams.md](/label-seams#reach-vowels)

- **open:** label reach on `/w/` / `/th/` / `/x/` / `/y/` (`wowurothul`, `thowurothul`). Label reach labels a content word, and these slots hold a degree, a stance, a topic or a call; on a sake root the **`th`** spot is the sake's own stance. Parser: `labelReachSlot`.

## Role compounds

Source: [roles.md](/roles), [compounds.md](/compounds)

- **open:** a role compound on `/v/` / `/w/` / `/th/`. A role compound names a participant or a quality of an event, and these slots take none: it fills `/z/` `/d/` `/b/` `/ɡ/`, sets a topic under `/x/`, calls under `/y/`, and on `/h/` takes a slot part for [acting as](/role-parts#acting-as). Parser: `roleCompoundSlot`.
- **open:** a content-part compound on `/h/` (`hwuhowurol`). The manner of an event as an adverb is the ordinary `/h/` word (`howurol`); a person-as-adverb on `/h/` is acting as, which needs a slot part. Parser: `roleCompoundSlot`.
- **closed:** **`v`** in a role compound (`zwavowurel`). The event noun is the stem itself (`dowurol`). Parser: no word.
- **closed ([hooked parts](design-decisions.md#hooked-parts-and-the-result)):** a role word for a hooked part (scene, instrument, goal, source, path, bearer) or a separate result. No part consonant names one. Parser: no word.
- **closed ([reach written once](design-decisions.md#role-reach-at-the-front)):** a **`th`** reach after a role word's stem (`zwazuduyethel`). Parser: no word.
- **open:** a role compound as a piece of an ordinary compound, or two part consonants in a word. Not guessable: an inner `w` + vowel + part reads as part of the stem. *Noun + agent* is the role compound's own stem (`zwuzodozexowurol`).
- **open:** a special pronoun (root + **-n**) as a role-compound stem or a label-reach host (`zwuzuwen`, `zuwethun`). It is neither an event nor a label. Parser: `roleCompoundStem`, `labelReachStem`.
- **open:** ability (`x` + vowel) on a `/z/` / `/d/` / `/b/` noun, a name, a pronoun, `/h/`, `/w/`, `/th/`, `/x/`, or `/y/` (`zodozexal`, `wowuroxal`). *Can* belongs to an act or a quality, and a noun, an adverb, a degree, a stance, a topic or a call is none of those. Ability is on `/v/` and `/ɡ/` (plus hostless `oda`). Parser: `abilitySlot`.
- **open:** name + `x` + vowel + **-n** in a clause body (`zalazun zazozoxon veruvol.`). A bid is said to someone when arriving or leaving; inside a clause it has no job. That shape is a conversation-length bid only as a citation or a `/y/` call.

## Role pointers

Source: [pronouns.md](/pronouns#role-pointers)

<!-- generated:unassigned-rows holder -->
- **closed ([pointers in a seam](design-decisions.md#pointers-in-a-seam)):** Resume the person instead (`theyomazozor`). Spellings: `zalazun theyomwuzer vudurul.`; parser: `holderSeamW`. Row `reserved.holderSeamPointer`.
- **closed ([pointers in a seam](design-decisions.md#pointers-in-a-seam)):** Resume the person instead (`hewuhothazozor`). Spellings: `zalazun howuhethwuzer vudurul.`; parser: no word. Row `reserved.holderSeamPointer.lateral`.
<!-- /generated -->

- **open:** a role pointer on `/v/` / `/ɡ/` / `/w/` / `/th/` (`vwuzer`, `thwuzer`). A pointer picks a participant, and these slots take none; *does so* and *such* are whole-stem **-r**. Parser: `pointerSlot`. On `/h/` the pointer shape is a [say word](/permission-consent#say-words) (`hwuzam`).
- **closed (D-24):** a role pointer on `/y/` / `/x/`.
- **open:** a new-one pointer (**-l**) with pointer vowel `u`, or after a special, topic or generic pronoun (`zwuzul`). A new-one pointer copies a kind, and an unsaid filler or a conversation role has none. Parser: `pointerNewUnsaid`, `pointerNewSpecial`.
- **open:** a share (**-m**) with pointer vowel `o` or with **-x** (`zwuzom`, `zwuzemx`). A share is a part of an event, so it names no group and cannot be the very event it describes. Parser: `pointerShareSelf`, `pointerSharePlural`.
- **closed:** `dwugar`, `dwuwar`. No clause names a resulting state or an amount for *the other* to differ from. Parser: `pointerOtherState`, `pointerOtherExtent`.

## Tag pronouns

Source: [pronouns.md](/tag-pronouns#naming-with-a-tag)

<!-- generated:unassigned-rows holder -->
- **closed ([D-56](design-decisions.md)):** Spellings: `zalazun theyomwar vudurul.`; parser: `holderSeamW`. Row `reserved.holderSeamTag`.
<!-- /generated -->

- **closed (D-24):** a tag on `/y/` / `/x/` (`ywar`, `xwar`).
- **open:** a tag on `/v/` / `/ɡ/` / `/h/` / `/w/` / `/th/`, or with `gl-` (`vwar`). A tag names a participant, and these slots take none. Parser: `tagSlot`.
- **open:** the stand-in endings on a tag (`zwarl`, `zwarm`). No job yet. Parser: `tagEnding`.
- **open:** **-x** on a tag **-l** or **-m** (`zwalx`, `zwamx`). A share is a part, not a group; a group is tagged through its plural phrase (`zodozelx zwal`). Parser: `tagPlural`.
- **open:** a tag on a word that is already a fixed pronoun: a special pronoun, the generic or topic pronoun, or another tag (`zuwen zwal`, `zalen zwal`, `zwar zwel`). It already has one short form, and a second label for the same pronoun would only rename it. Parser: `tagPronoun`.
- **open:** a tag pair with **-l** (`zwael`). After a two-item list it could tag the items in order or the group as one, so neither reading is guessable; each tag is assigned on its own. Parser: `tagPairAssign`.
- **open:** **-x** on a tag pair **-m** (`zwaemx`), as on any share.
- **closed (D-71):** a tag **-n** right after a `zual` / `zuam` / `zul` fence (`zual gogozel zwan`). A pseudonym is a constant, and a tag on such a fence binds each member in turn; use **-l**. Parser: `tagConstantBound`.
- **closed (D-72):** a recall of a tag after its bound reach ended, with no earlier holder (`zual gogozel zwal vezuvel. zwar guzemel.`), and assigning a tag a fence bound while it is live (`zual gogozel zwal … zodozel zwal` inside the reach). The variable is out of scope, or would end early; keep the recall inside the reach, or use another tag. Parser: `tagBoundExpired`, `tagBoundRebind`.
- **closed (D-73):** a tag on the `zul` that denies a `zual` fence (`zual gogozel zul zwal`). The denial leaves no member to name; *some cat A does not …* is `zogozel zwal … vul`. Parser: `tagNegatedEvery`.
- **closed (D-70):** a bare tag **-n** while a **-l** assignment holds that tag (`zodozel zwal vowurol. zwan vayebel.`), and a pair or **-x** on **-n** over such a tag (`zwaon`, `zwanx`), also when the pair's other tag is free. Parser: `tagNameHeld`.
- **closed (D-74):** a pair on **-n** with one tag free and one held by a `zwan` (`zeyel zwan vowurol. zwaon veruvol.`). A pair's two tags are in the same state: both free (it brings two people in) or both held by a `zwan` (it recalls them); *A and a new person O* is `zwan zeyel zwon zam`. Parser: `tagPairMixed`.

## Role letter + `w` + vowel + consonant

Source: [roles.md](/role-parts#content-of-the-event)

- **open:** role letter + `w` + reach + a consonant that is not a part + vowel(s) + ending (`zweyual`, `hweral`). The part consonants are **`z`** **`d`** **`b`** **`h`** **`g`** **`th`** **`w`** **`y`** **`x`** **`v`**. Parser: no word.

## Say words

Source: [feelings.md](/permission-consent#say-words)

- **closed ([D-46](design-decisions.md)):** `/th/` on the green, no-entry, or memo root, any ending but **-n** (`tholom`, `thegul`, `thonam`). Parser: `retiredDeonticRoot`.
- **closed (D-46):** a bare **`v`** say word on **-m** in a statement whose speaker is a participant (`zuwen vowurol hwuvam.`). It would be the speaker's say over their own act, which is their part (`hwuzom`). Parser: `saySpeaker`.
- **open:** **-x** on a say word (`hwuvamx`). A group's say comes from a group in the clause, and no other reading is guessable. Parser: `pluralOnPos`.
- **open:** **-n** on a say word (`hwuvan`), as on other closed families. Parser: no word.
- **closed (D-78):** a `bl-` word after a participant's say (`z` / `d` / `b`) without pair reach **`e`** (`hwudam blalazun`). The participant is already in the clause, and a participant's say never passes to someone else; the yes of someone who holds no role is `v` with a `bl-` word (`hwevam blalazun`). Parser: `sayHost`.

## Pronouns and plurality

Source: [pronouns.md](/pronouns), [plurality.md](/plurality)

<!-- generated:unassigned-rows holder -->
- **closed ([D-68](design-decisions.md)):** Your own view needs no holder. Spellings: `zalazun theyomuwen vudurul.`, `zalazun theyomuwenx vudurul.`; parser: `holderSeamSpeaker`. Row `reserved.holderSeamSpeaker`.
<!-- /generated -->

- **open:** **-x** on `/h/` / `/w/` and the six linkers. An adverb, a degree word, or a linker names no group.
- **closed (D-37):** **-x** on a `/th/` stance word.
- **closed (D-42):** `/th/` on the record or scroll root (`thegem`, `thonom`, any ending but **-n**). Parser: `retiredChannelRoot`.
- **open:** **-x** on an interjection (`/y/` **-l** / **-m**). An interjection addresses no one.
- **closed (D-69):** **-n** on the neutral root in any slot (`umen`, `zumen`, `zumenx`, `xumen`). *Someone* is `zeyel zar`, or `zwal` when you will return to them. Parser: `retiredSomeone`.
- **open:** the topic pronoun as a topic word or a resume (`xalen`, `zaler`). The topic pronoun is the topic itself, so there is nothing to set or return to.

## Name instances (`-ln`)

Source: [proper-names.md](/proper-names#name-instance--ln)

- **open:** **-ln** on `/ɡ/` / `/v/` / `/h/` / `/w/` / `/th/` (`gazozoln`, `vazozoln`). **-ln** names one thing that fills a role, and these slots take no participant. Parser: `nameInstanceSlot`.

## Holder seams

Source: [holder.md](/holder#naming-a-holder)

<!-- generated:unassigned-rows holder -->
- **open:** A holder on NOTIONAL (an imagined scene as someone else sees it) has no reading yet. Spellings: `zalazun theyumazozon vudurul.`; parser: `holderHost`. Row `reserved.holderHostNotional`.
<!-- /generated -->

## Identity (`IDENTITY`)

Source: [predication.md](/predication)

- **closed (D-33):** `goren` / `gorer` as identity.
- **open:** **-x** on `gorel`. No guessable reading (*the same as a group*?); on a joined subject, plain `gorel` already compares the members.
- **open:** a `/z/` or `/d/` as the second identity label. The label is a hosted `/b/`; a `/z/` or `/d/` there is a new participant.
- **closed (D-33):** a bare `/ɡ/` right after the verb (depictive / resultative).
- **open:** a plain `/ɡ/` ahead of every noun in a clause with a verb (`gonumul zodozel vowurol.`). A plain `/ɡ/` describes the noun before it, and the `gl-` word puts an adjective first ([left-bound-adjectives.md](/left-bound-adjectives#left-bound-adjectives)). Parser: `predicateBeforeNoun`.

## Closed-root endings

Source: [causation.md](/because-and-iff#choosing-a-hinge), [relations.md](/relations), [dependents.md](/dependents#dependent-clauses), [knowing.md](/residue-and-former#residue)

An **-r** grade on a closed root without its own **-r** would take away the live whole-stem resume ([design-decisions § Closed-root endings](design-decisions.md#closed-root-endings)). **-l** on a closed root follows its family. On words that take a B (hooks, same-role words, clause hinges) it is the closed ending, *B is the whole of it*, except *because* (`thahul`, *broke a norm*). It is *strongest* on *exactly like* (`hewel`), and the settled end of the [settled-to-passing scale](/knowing#settled-to-passing) on the phasals and channels (`havel`, `ubol`).

- **closed (closed-root -r):** clause-hinge **-r** as a grade on *iff* (`ewu`), *although* (`eze`), *while* (`ero`), *before* (`aba`), *after* (`ala`), *until* / *by* (`aru`), and the result hinge (`aho`).
- **closed (closed-root -r):** clause-hinge **-r** as *one of several* on *if* (`thoher`), *only if* (`theber`) and *so that* (`hovar`). The resume is the only route to *in that case* (`thoher`); *partly because* is `thahur`.
- **closed (closed-root -r):** CAUSE **-r** as *one contributing push* (`thewor`); RESIDUE and FORMER **-r** as *for now* (`tharar`, `thelar`); likeness **-r** as *a bit like* (`hewer`, `gewer`).
- **open:** clause-hinge **-l** on *until*, *by*, *before*, *after*, *so* (result), *although*, *whereas* and the as-of hinges. The closed reading meets no English job on these.
- **open:** CAUSE **-l** as *compel* (`thewol`). **-l** is not guessable here, and refused consent plus CAUSE ([consent](/permission-consent#consent)) says more: it names whose will was overridden.
- **open:** RESIDUE and FORMER **-l** (`tharal`, `thelal`). Two guesses compete: *for good*, the settled end, as on the phasals and channels (`havel`, `ubol`), and *strongest*, as on *exactly like* (`hewel`).
- **open:** **-l** on exchange (`eha`), proxy (`ane`), the of-relations, the locatives, stimulus (`oyo`), and *respectively* (`uba`). *Strongest* is the only guess, and none of these has needed it (*exactly between*?).

## Stand-ins and dependents

Source: [dependents.md](/stand-in-vowels#stand-in)

- **closed (D-32):** a stand-in on `/ɡ/` (`garl`).
- **closed (D-82):** a forward stand-in on `/x/` (`xarl`, `xorl`, `xerl`, `xurl`, and `xarm` … `xurm`). `/x/` marks no role, so the clause would have nowhere to sit; clause *and* is `xal` / `xan`. Parser: `standInClause`.
- **open:** forward, back and named stand-ins (`-rl` `-rm` `-rth` `-rn`) on `/h/` `/w/` `/th/` (`harth`, `tharn`) and on `/y/`, and back and named stand-ins (`-rth` `-rn`) on `/x/`. Not guessable: a sentence filling an adverb slot could be its manner, its time, or its condition, and `/x/` and `/y/` words already open sentences. *Such* is whole-stem **-r** and *like that* is `hewem blarth`. Parser: `standInRole`.
- **open:** **-x** on a stand-in. A stand-in stands for what a sentence says, which is not a group.
- **open:** a stance-only dependent (`dependentStanceOnly`): the sentence after a stand-in needs a noun or a verb, except a lone sake word. A lone stance there adds nothing: `thezem blarl hwavul` says what `uom hwuvul` says.

## Sentence linkers (`/x/`)

Source: [dependents.md](/sentence-linkers#sentence-linkers)

- **closed (D-32):** a linker and a topic word in one sentence (`xezem xazozon …`).
- **closed (D-90):** `xen` or `xaen` at the start of a sentence (`zazozon vowurol. xen zazozor veruvol.`). A finished, asserted sentence can't become one of two options; join the clauses in one sentence. Parser: `choiceJoinOpens`.
- **open:** a linker with no clause after it (`xezem.`, a numbered point `xrodol.`). A linker joins the last sentence to the one it starts, so alone it links to nothing; *however* as a reply of its own has not come up. The clearing linkers `xevewom` and `xavedam` stand alone, since clearing the topic is a move of its own. Parser: `linkerAlone`.
- **open:** firm **-l** on *meanwhile* (`xugorol`), *next* (`xevewol`), and *by the way* (`xavedal`). Not guessable: firmness fits a link that can hold more or less surely (*it follows that*, *nevertheless*, *on the contrary*), and *meanwhile*, *next* and *by the way* claim no such link. The parser rejects them.

## Turn words (`/y/`)

Source: [speech-moves.md](/firm-soft#firm-or-soft-act), [stacked act words](/more-turn-words#stacked-acts), [describing a call or reaction](/more-turn-words#describe-turn-word), [questions.md](/polar-inventory#polar-endings)

- **closed (closed-root endings):** act and polar series with **-n** (`yan` / `yen` / `yon` / `yun`, `yaon` / …). On `/y/`, **-n** calls someone. Parser: `turnSeriesCall`.
- **closed (D-59):** a third opening act word (`yul yul yul`), and anything between two [stacked act words](/more-turn-words#stacked-acts) (`yel al yol`).
- **closed (closed-root endings):** a fill-ask blank for the act itself (*are you asking or telling?*). `yar` / `yer` / `yor` / `yur` are the [for-now acts](/firm-soft#act-for-now).
- **closed (D-31):** a polar word before an act word, or two polar words in a row; a topic-only question.
- **open:** a check-back with a body after it (`yol yael zazozon vowurol.`). The check-back asks about the sentence before it and is a turn of its own; a body after it would be a second move in the same turn, and no question has asked for one. Parser: `checkBackBody`.
- **closed (D-77):** MIRATIVE on the clause of a command, request or prohibition (`themem`, `themel`, `themer` after `yol` / `yom` / `yor` / `yul` / `yum`). An order is not news. Parser: `directiveMirative`.
- **closed (D-77):** MAY on the clause of a command, request or prohibition (`thomam`, `thomal`, `thomar`). An order is not a claim. Parser: `directiveMay`.
- **closed (D-77):** a channel other than REPORTED on the clause of a command, request or prohibition (`thugem`, `thevum`, `thubom`, `theyom`, `thanam`, `thabem`, any strength). An order is not a claim; REPORTED is a relayed order. Parser: `directiveChannel`.
- **closed (D-43):** a `/b/` hosted by a call or reaction; `yahumal bazozon` is a reaction and then a body with a recipient.
- **open:** `/w/` on a call (`welazem yalazun`). The person called is not more or less called. Parser: `turnWordModifier`.
- **open:** `/w/` on an act word or a polar word (`welazem yel`). Firm / soft already grades the act, and the polar particle has its own strengths. The parser rejects them.
- **open:** `gl-`, `/ɡ/`, or `/w/` on a number cheer or a `/y/` span (`yrawagel gelazem`, `y<…> gelazem`). A number cheer already carries its own size, and a span's inside is not graded. Parser: `turnWordModifier`.
- **open:** a mention or an aside under `/y/` (`ySpanType`). A mention talks about a word and an aside comments on the sentence, so neither calls nor reacts.

## Spans

Source: [spans.md](/spans)

- **open:** an aside under `/z/` `/d/` `/b/` `/v/` (`d(…)`); a cite, opaque or mention under `/th/` (`th[…]`). An aside comments and fills no slot of the verb, and no job has asked for a quoted or foreign stance word: a foreign phrase goes in an aside or a `/y/` interjection. Parser: `spanSlot`.
- **open:** an aside under `/x/` (`x(…)`). An aside comments and sets no topic. Parser: `spanSlot`.
- **open:** a span resume (`d[=]`). The shape is not guessable, and a span is an ordinary noun for role pointers (`dwuder`).
- **open:** a resume pronoun for a span in a `/v/` slot (`v[vezohul]`). A verb span echoes wording, so there is no stem to resume.

## Values and sakes

Source: [sakes.md](/sakes)

- **open:** forced listener / third-person possessives on sake ascription. A `/ɡ/` sake already means the speaker's belonging ([personal possession](/sakes#personal-possession)); anyone else's noun is **`goyom`** or ownership (`gegunum`), so a second possessive reading would compete.
- **open:** a sake word on `/z/` `/d/` `/b/` `/v/` `/h/` `/x/` `/y/` (`sakeSlot`). A sake word is a stance on a belonging, an unowned noun, or the clause, and these slots are none of those. *Walks healthily* is the clause stance (`thobatham`).
- **open:** prescription **`the`** on a noun (`gawethel`, `wawethel goyom`). Its endings are the warrant for a move, and a noun is not a move; what a noun is for is **`tho`** (`gawethom`). Parser: `prescriptionSlot`.
- **closed (D-36):** **-n** on a sake word.
- **closed ([feeling words](design-decisions.md#feeling-words)):** a second `bl-` word after a feeling word (`thudathumem blazozon blalazun`, `blNoHost`). The one `bl-` is the landmark or whose stake; someone else's stake with a landmark urge is a sentence of its own (`thunathul blazozon. thudathumoem blazozon.`).

## Role-letter structure

Source: [clause.md](/clause)

- **open:** a `gl-` adjective with no noun after it (`zazozon globulol.`, `zazozon dedavol globulol vayebel.`). It describes the next noun, and there is none; an adjective on the noun before it is a plain `/ɡ/` word. Parser: `glNoNoun`.
- **open:** a `bl-` word with no `/ɡ/`, `/h/`, or `/th/` host right before it (`zazozon varal blazozon.`). It completes the word before it, and that word names no relation; the recipient is a plain `/b/`. Parser: `blNoHost`.
- **open:** a plain `/b/` item in a hosted list (`hazam blodahal bozedel bal`). Every item of the hosted slot takes `bl-`. Parser: `blListItem`.
- **open:** lean **`l`** on any role letter but `/ɡ/` and `/b/`: `zl-` / `dl-` / `vl-` / `hl-` / `thl-` / `wl-`. No job: a noun modifying a noun is mid-word **`x`** ([compounds](/compound-families#ordinary-compound-order)); an event root on `/ɡ/` or in `gl-` is already an act [in progress](/predication#in-progress); `/h/` and `/th/` already go anywhere; `/w/` already sits before its host.
- **open:** `/w/` before `/z/`, `/d/`, `/b/`, or `/v/`. Not guessable: *very* on a verb could mean how intensely, how often, or how fully, and an `/h/` adverb says which (a degree word before a manner adverb); degree on a noun goes through an adjective.
- **closed (D-22):** a `bl-` word after `/z/`, `/d/`, `/v/`, or `/w/`.
- **closed (D-46):** a `bl-` person after WANT or PLAN (`thalom blalazun`, `thagom blalazun`), and any `bl-` word after DECISION (`thogem blalazun`, `thogem blral`). Someone else's want, plan or decision goes through a holder. Parser: `intentionHost`.
- **closed (D-48):** `/h/` on the map or check root (`hagom`, `hogem`, any ending but **-n**). Parser: `retiredIntentionRoot`.
- **closed (D-64):** `/h/` on the goal root with **-m** (`hovam`), as the purpose hinge or anything else, and a letterless same-role `ovam`. Purpose is `thovam`. Parser: `retiredPurposeHinge`.
- **closed (D-76):** `/h/` `hezem` + a `bl-` noun (`zazozon vowurol hezem blalazun.`). `hezem blarl` is *whereas*, and *despite* is `thezem` + a `bl-` noun. Parser: `retiredDespiteHinge`.
- **closed (D-76):** `/h/` on the seedling root, any ending but **-n** (`helom`, `helol`, `helor`). NOT YET waits on an expectation, so it is `/th/` (`thelom`). Parser: `retiredNotYet`.
- **closed (D-65):** a word with no role letter inside a clause (`zazozon vowurol azozol.`), other than a listed same-role word. A citation stands only as a sentence of its own, or as a turn after a statement, question or prohibition word or a call (`yal azozon.`, `yel azozon.`, `yul azozon.`, `yalazun azozon.`). Parser: `citationInClause`.
- **closed (D-66):** a same-role word without a phrase of B's role on each side (`zazozon abam vowurol.`, `zazozon abam.`), at the front of a body before anything but the blank it asks for (`abam zahelan zazozon vowurol.`, `yel abam zahelan zazozon vowurol.`), or as glue after a clause join (`zazozon vowurol xal abam zahelan vowurol.`). A lone listed word is the root's own citation (`abam.`). Parser: `sameRoleSides`.
- **closed (D-66):** a same-role word followed by `/b/` (`zazozon vowurol abam bahelan.`, `bazozon abam bahelan.`). A landmark goes on the `/h/` relation (`habam blahelan`). Parser: `sameRoleExtraNoun`.
- **closed (D-67):** a same-role form of any other relation (`zazozon vowurol ahom vezuvel.`, `zazozon arum zahelan vowurol.`, `zazozon anem zahelan vowurol.`, `zazozon ezem zahelan vowurol.`, `zazozon edam zahelan vowurol.`, `zazozon eham zahelan vowurol.`). The list is the four words of D-66. Parser: `citationInClause`.
- **open:** **-n** / **-r** on a same-role word in a clause (`zazozon aban zahelan vowurol.`, `zazozon ewer zahelan vowurol.`). No reading yet: **-m** is open and **-l** closed. Parser: `sameRoleEnding`.
- **open:** a citation after the command word (`yol azozon.`). A request needs one action, and a bare noun does not name it: *Coffee!* can be *bring me coffee*, *I want coffee* or *make coffee*. Parser: `citationTurn`.
- **closed (D-65):** a bare fragment of more than one phrase (`azozon ewem ahelan.`, `azozon ahelan al.`, `azozon odozel.`). One citation with its adjectives, or a full name, is one phrase. Parser: `citationFragmentOnePhrase`.
- **closed (D-79):** a reply that fills a question's blank with a word of another letter (`yel bar zahelan vowurol. zazozon.`, `yel war guzemel zazozon. hanurul.`). A blank answer keeps its blank's letter. Parser: `replyLetterMismatch`.
- **closed (D-80):** a reply of `/w/` words alone with no host before it: nothing before (`welazem.`), no `/ɡ/`, `/h/` or `/th/` word in the sentence before (`yel zazozon vowurol. welazem.`), or two or more and no blank or claim to pick one (`yel zazozon guzemel gelazem vowurol. wal.`). The host is written after it (`wal guzemel.`). Parser: `wReplyHostless`.
- **open:** nouns with a feeling or sake word and no verb (`zalazun thudathumum.`). No claim and no short reply; existence is `zalazun vuzuvem thudathumum.`. Parser: `feelingNounNoVerb`.
- **closed (D-81):** a short reply with no sentence before it (`hanurul.` alone, `zevelal thohem blerulal.` as the first sentence): a verbless body that is not a claim and not a kept reading. Give it the sentence it answers, a verb, or a subject + predicate. Parser: `shortReplyNoSentence`.
- **open:** a lone `/b/` noun with nothing before it (`bazozon.`, as on a gift tag: *For Azozon.*). Rejected for now as a short reply with no sentence (`shortReplyNoSentence`); no reading of its own is assigned.

## Vowel series and tone marks

Source: [speech-moves.md](/tone-marks#showing-your-tone), [intention.md](/can-and-cant#ability)

- **open:** stacked vowels after ability **x** (`xua`, …) and after sake **th** as a second stance (`guwathaol`). Not guessable (*can again*? *it depends*?): *it depends* is MAY or a sentence (polar `oe` is *decline to answer*), and *can again* is `xa` plus a sentence. Label reach uses those stacks ([predication](/label-seams#reach-stacks)). Stacked feeling urges still come after the horizon letter (`guwathamel`). The parser rejects a stacked sake stance and stacked ability.
- **open:** a new tone mark (whisper, sarcasm, …). No voice job is left: `;` `%` `?` already cover quiet, sarcasm and hesitation.
- **closed (D-23):** `~` as a tone mark, and a third copy of a mark (`!!!`).

## Phonology

Source: [phonology.md](/phonology)

- **closed ([stacked vowels](design-decisions.md#stacked-vowels)):** reversed vowel stacks (`au`, `ou`, `eu`, `oa`, `ea`, `eo`) and same-vowel pairs. Stacks keep the order **u**, **a**, **o**, **e**, and each reversal is a near twin of a standard stack by ear.

## Related meta

| Page | Role |
|------|------|
| [design-decisions.md](design-decisions.md) | Why a cell is closed; rejected alternatives |
| [grammar-docs.md](grammar-docs.md) | Grammar prose: unused slots do not earn a stage |
| [drill-generation.md](procedures/drill-generation.md) | Do not drill cells listed here |
| [TODO.md](../../TODO.md) | Speculative features, open lexicon |
