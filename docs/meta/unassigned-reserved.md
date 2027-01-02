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
| Defer a speculative feature | An [idea](../../.runner/node_modules/story-runner/docs/ideas.md) |
| Any of these for a family with [grammar rows](grammar-tables.md#families) | The entry is a reservation row in `src/grammar/`: assign, close or reopen it by a [row change](grammar-tables.md#changing), then run `npm run unassigned-rows -- --write` |
| Parser / drill guard | [drill-generation.md](procedures/drill-generation.md): do not drill cells listed here, nor a form `npm run unassigned-rows -- --taken FORM` finds |

Number cells are **open** unless marked **closed**. Most extend advanced forms, and no learner job has asked for them.

## Numbers — free forms

Source: [numbers.md](/numbers), [numeric-derivation.md](/numeric-derivation)

<!-- generated:unassigned-rows knowing -->
- **closed ([D-38](design-decisions.md)):** First-hand is a channel word (`thugem`, `thevum`); count the hands from 2 (`throdol`). Spellings: `zazozon throbal vowurol.`, `zazozon thanar throbal vowurol.`, `zazozon th#2,3 vowurol.`; parser: `handDepth`. Row `handDepth`.
- **open:** Digitless `th#` would say only *passed on to me*, with no depth, and no job has asked for that. Give the count (`throdol`), or ask it with the blank `thror` under a question. Spellings: `zazozon throl vowurol.`, `zazozon throwar vowurol.`; parser: `handDepth`. Row `handDepth.digitless`.
- **closed ([D-41](design-decisions.md)):** A first-hand channel needs no count: drop `th#N` (`zazozon thevum vowurol.`). Spellings: `zazozon thevum throdol vowurol.`, `zazozon thevur throgel vowurol.`; parser: `handDepthChannel`. Row `handDepthChannel`.
- **closed ([D-41](design-decisions.md)):** A first-hand channel needs no count: drop `th#N` (`zazozon thugem vowurol.`). Spellings: `zazozon thugem throdol vowurol.`, `zazozon thugel throdol vowurol.`; parser: `handDepthChannel`. Row `handDepthChannel.live`.
<!-- /generated -->

<!-- generated:unassigned-rows numbers -->
- **closed ([D-101](design-decisions.md)):** Write the year as one digit group (`h_#22,7,2026`). Spellings: `h_#22,7,2,026 zazozon vowurol.`, `zubuval g_#22,7,2,026 vuzuvem.`; parser: `dateFields`. Row `number.reserved.dateFields`.
- **closed ([D-99](design-decisions.md)):** Put the bound on `/w/`, right before the figure it bounds (`wruabal grazal`). Spellings: `zazozon dogozelx grazal gruabal vayebel.`, `zogozelx gruabal grazal vehohel.`, `zogozelx grazal gruabal gruabal vehohel.`, `zogozelx gruabal vehohel.`, `zogozelx grazal gruabal.`, `zogozelx g+40% gruadol vehohel.`, `zogozelx g+-25% vehohel.`, `zogozelx gruadozayul vehohel.`, `zanal grual vuzuvem.`; parser: `boundOnG`. Row `number.reserved.boundOnG`.
- **open:** Before an adjective a count could be a ratio (*twice as big*) or a difference (*bigger by two*), so no reading is guessable; a blank on another marker, or a labelled degree, asks for nothing a learner would reach for. A factor is `hradol` / `hrudol` on `/h/`, after the adjective of an equative; *how much?* is `wrar`, and *which place?* is `wror` after `zol` or `zuol`. Spellings: `zazozon zol wragel gelazem.`, `zazozon zol wrugel gelazem.`, `zazozon zol wregel gelazem.`, `zazozon zol w+3 gelazem.`, `zanal wragel gelazem vuzuvem.`, `zazozon zol wruel gelazem.`, `zazozon zol wruawal gelazem.`, `zazozon zol wrewar gelazem.`, `zazozon zol w+3e-l gelazem.`, `zazozon zol wrer gelazem.`, `zazozon zol wrur gelazem.`, `zazozon zol wruer gelazem.`, `zazozon zol wrual gelazem.`, `zazozon zol wrewamor gelazem.`, `zazozon zol w=_- gelazem.`, `yel zodozel zol wruor gelazem.`, `zazozon zol wruabal gelazem.`, `zazozon wruabal hadurom vowurol.`, `zazozon dogozelx wrual grazal vayebel.`; parser: `degreeNumber`. Row `number.reserved.degreeCount`.
- **open:** No learner reaches for these: English never says *the first biggest* or counts a scale from the end. First place is the plain superlative (`zazozon zol gelazem.`); *second smallest* is `zuol` with `w#2`. Spellings: `zazozon zol wruodol gelazem.`, `zazozon zol wrobal gelazem.`, `zazozon zol w#2,3 gelazem.`, `zazozon zol wrol gelazem.`, `zazozon zol wrowar gelazem.`; parser: `degreeNumber`. Row `number.reserved.degreeRank`.
- **open:** A minus on a likelihood (*30% unlikely*, or *30 points less likely*?) has no guessable reading. Give the likelihood of the claim itself (`th+70`), or `thrul` with no figure. Spellings: `zalazun vowurol thrudol.`, `zalazun vowurol th-70.`; parser: `stanceNumber`. Row `number.reserved.stanceMinus`.
- **open:** A likelihood is already a percent: `%` would say it twice, and a figure over 100 (*150% likely*) or a size over 100 (`th+e2`, *hundreds of percent*) has no guessable reading. Write the percent from 0 to 100 with no `%` (`th+70`); for *certain*, `thrawal` (`th+e`). Spellings: `zalazun vowurol th+70%.`, `zalazun vowurol th+150.`, `zalazun vowurol th+70%*.`, `zalazun vowurol th+5e2.`, `zalazun vowurol th+1,000.`, `zalazun vowurol th+100.5.`, `zalazun vowurol th+e2.`, `zalazun vowurol th+e3.`; parser: `stanceLikelihoodRange`. Row `number.reserved.stanceLikelihoodRange`.
- **open:** An end-relative count of tellers has no guessable reading. Count the hands from 2 (`throdol`). Spellings: `zalazun vowurol thruodol.`, `zalazun vowurol th#-2.`, `zalazun vowurol thruol.`; parser: `stanceNumber`. Row `number.reserved.stanceFromEnd`.
- **open:** No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words. Write a count and a rank as two number words. Spellings: `zazozon dogozelx grazal graobal vayebel.`; parser: no word. Row `number.reserved.stackRao`.
- **open:** No reading composes: labels carry no sign, and a count and a rank are separate markers on separate words. Write a count and a rank as two number words. Spellings: `zazozon dogozelx grazal graebal vayebel.`; parser: no word. Row `number.reserved.stackRae`.
- **closed ([D-106](design-decisions.md)):** Leave the zero out (`grawagel`, `g+5e-6`). Spellings: `zalazun grawamogel.`, `zalazun g+e03.`, `zogozelx g+5e-06 vuzuvem.`, `zogozelx g+5e00 vuzuvem.`, `zogozelx g+5e03,200 vuzuvem.`, `zazozon v#2e03.`, `zrawamogexezuyol vowurol.`, `zrawamogeyazaxezuyol vowurol.`; parser: `exponentZeroInFront`. Row `number.reserved.exponentZeroInFront`.
- **closed ([D-52](design-decisions.md)):** Open an exponent with `wa` or `wu` (`grawagel`). Spellings: `zazozon grawogel vayebel.`; parser: no word. Row `number.reserved.wo`.
- **closed ([D-52](design-decisions.md)):** Open an exponent with `wa` or `wu` (`grawagel`). Spellings: `zazozon grawegel vayebel.`; parser: no word. Row `number.reserved.we`.
- **closed ([D-91](design-decisions.md)):** For *1.5* write the decimal point, `g+1.5`; a thousands group has three digits (`g+5,860`). Spellings: `zogozelx g+1,5 vuzuvem.`, `zogozelx g-1,5 vuzuvem.`, `zalazun d+1234,567 vayebel.`; parser: `thousandsGroup`. Row `number.reserved.shortGroup`.
- **open:** The digit of a kin number is a closeness, and there is no farthest relative to count back from. For birth order, put an ordinary rank before the kin number (`zohoyol gruobal growabal blazozon`, the youngest child). On `/x/`, `/h/` and `/v/` the count from the end stays (`x#-1e2`). Spellings: `zalazun g#-1e0 blazozon vowurol.`, `zeyel gruowadoyabal vowurol.`, `z#-1e0 vowurol.`, `y@#-1e0.`; parser: `kinFromEnd`. Row `number.reserved.kinFromEnd`.
- **open:** The digit of a kin number is a closeness, and none is closer than 1. Leave the digit out for the closest relative (`growamol`, a sibling). On `/x/`, `/h/` and `/v/` the zeroth member stays (`x#0e0`). Spellings: `zalazun g#0e0 blazozon vowurol.`, `zeyel g#0e-1 vowurol.`, `z#0e0 vowurol.`, `y@#0e0.`; parser: `kinZero`. Row `number.reserved.kinZero`.
- **open:** Counting from the end flips which landmark the form points at, so no reading is guessable, and digits before the empty exponent only exaggerate that place. Count from the end with digits (`gruogel`), or use the special value on `ra`, `ru` or `ro` (`growal`). Spellings: `zazozon gruowal vayebel.`, `zazozon gruowul vayebel.`, `zazozon g#-e vayebel.`, `zazozon g~#-e- vayebel.`, `yruowul.`, `vruomowal.`, `zazozon gruowamol vayebel.`, `zazozon g#-e3 vayebel.`, `zazozon gruobawal vayebel.`, `zanal gruogewal vuzuvem.`, `zazozon g#-2,3e- vayebel.`, `zazozon g#-1.5e vayebel.`; parser: `specialValueMarker`. Row `number.reserved.fromEndSpecial`.
- **open:** Counting from the end has no far landmark of its own: the two ends are `#e` and `#e-`. Mark the last or the starting point with `xrowal` or `xrowul`, or count from the end with digits (`xruobal`). Spellings: `xruowal zazozon vayebel.`, `x#-e zazozon vayebel.`; parser: `specialValueMarker`. Row `number.reserved.discourseFromEnd`.
- **open:** A date names a day by its fields, so it has no far or near end and no amount to exaggerate, and no reading is guessable. Write the date with its digits alone (`h_#22,7`), or the special value on `ra`, `ru` or `ro` (`growal`). Spellings: `zazozon groewal vayebel.`, `zazozon groewul vayebel.`, `zazozon g_#e vayebel.`, `zazozon g~_#e- vayebel.`, `zazozon g_#0e vayebel.`, `zazozon g_#1e vayebel.`, `zazozon g_#e3 vayebel.`, `zazozon vayebel h_#22,7e.`, `zazozon g_#3e- vayebel.`, `x_#e zazozon vayebel.`, `y_#e.`, `zazozon thebam bl_#e vowurol.`; parser: `specialValueMarker`. Row `number.reserved.dateSpecial`.
- **open:** A date's fields are a day, a month and a year, and no page says which of them an exponent would scale, so no reading is guessable. Write the date's fields with their digits alone (`h_#22,7`), and the year as one group (`h_#22,7,2026`). Spellings: `zazozon g_#5e3 vayebel.`, `zazozon g_#0e3 vayebel.`, `zazozon vayebel h_#22e3.`, `zazozon vayebel h_#22,7e3.`, `zazozon thebam bl_#22,7e3 vowurol.`; parser: `dateExponent`. Row `number.reserved.dateExponent`.
- **closed ([D-61](design-decisions.md)):** Write the label below zero with its digits alone (`g_-1`), or the special value on `ra`, `ru` or `ro` (`growal`). Spellings: `xruewal zazozon vayebel.`, `x_-e zazozon vayebel.`, `zazozon gruewal vayebel.`, `zazozon g_-e vayebel.`, `zazozon g_-e- vayebel.`, `zazozon g_-0e vayebel.`, `zazozon g_-1e vayebel.`, `y_-e.`, `zazozon g_-3e vayebel.`, `zazozon g_-3e- vayebel.`, `zazozon g_-5e3 vayebel.`; parser: `specialValueMarker`. Row `number.reserved.negativeLabelSpecial`.
- **closed ([D-96](design-decisions.md)):** Mark a struck point with `xromowal`, or number the point (`xrobal`). Spellings: `xramowal zazozon vayebel.`, `xrumowal zazozon vayebel.`, `xramowul zazozon vayebel.`, `xrumowul zazozon vayebel.`, `xramowam zazozon vayebel.`, `x+0e zazozon vayebel.`, `xromowul zazozon vayebel.`, `x#0e- zazozon vayebel.`; parser: `discourseZeroAmount`. Row `number.reserved.discourseZeroAmount`.
- **closed ([D-97](design-decisions.md)):** Mark the last or the starting point with `xrowal` or `xrowul`, a step back with `xruwul`, or number the point (`xrobal`). Spellings: `xrawal zazozon vayebel.`, `x+e zazozon vayebel.`, `xruwal zazozon vayebel.`, `x-e zazozon vayebel.`, `xrawul zazozon vayebel.`, `xrawam zazozon vayebel.`, `xruwam zazozon vayebel.`, `xrawan zazozon vayebel.`; parser: `discourseAmountLandmark`. Row `number.reserved.discourseAmountLandmark`.
- **open:** A mark and an ending letter on one number: the mark stands for the last letter, so the word would have two endings. Write the shorthand with its mark alone (`g~+3`), or the spelled word with its letter alone (`gragem`). Spellings: `zalazun dodoralx g~+3l vayebel.`, `zalazun dodoralx g~ragel vayebel.`, `zalazun dodoralx g~ragem vayebel.`, `zodozel g@#2e-1l.`, `zazozon vowurol h@_#22,7l.`, `~+3l.`; parser: `markAndEnding`. Row `number.reserved.markAndEnding`.
- **closed ([D-92](design-decisions.md)):** The label below zero is written `_-` (`g_-1`). Spellings: `zazozon debebul g#_1 vozedal.`; parser: no word. Row `number.reserved.labelStackReversed`.
- **closed ([D-60](design-decisions.md)):** Write the code without `x`; `x` after a code is plural `-x` or a numeric prefix. Spellings: `zazozon debebul g_1xzy vozedal.`; parser: no word. Row `number.reserved.codeX`.
- **closed ([D-61](design-decisions.md)):** A code takes no exponent and no percent: write the amount with `+` (`g+5%`). Spellings: `zazozon debebul g_e- vozedal.`, `zazozon debebul g_5% vozedal.`, `zazozon debebul g_5%* vozedal.`; parser: no word. Row `number.reserved.codeExponent`.
- **closed ([D-62](design-decisions.md)):** Only `_` takes letters: write the code with `_` (`g_b12`). Spellings: `zazozon debebul g+b12 vozedal.`, `zazozon debebul g-b12 vozedal.`, `zazozon debebul g#b vozedal.`, `zazozon debebul g#-b vozedal.`, `zazozon debebul g_-b vozedal.`, `zazozon debebul g+-b vozedal.`, `zazozon debebul g_#b vozedal.`, `zazozon debebul grabubadol vozedal.`, `zazozon debebul grobul vozedal.`; parser: no word. Row `number.reserved.letterMarker`.
- **closed ([D-45](design-decisions.md)):** A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`). Spellings: `zazozon thevum blugorum grugel blahelan vowurol.`; parser: `slotlessHost`. Row `slotlessHost`.
- **closed ([D-45](design-decisions.md)):** A plain `/b/` word after the amount is the recipient (`zazozon duberem grazal balazun varal.`). Spellings: `zazozon duberem grazal blalazun varal.`, `zazozon bozerom gradol blalazun vowurol.`, `zazerom gragel blalazun vuzuvem.`, `zazozon vowurol bugorum grabal grugel blalazun.`; parser: `slotlessHost`. Row `slotlessHost.unit`.
<!-- /generated -->

<!-- generated:unassigned-rows comparatives -->
- **open:** `w#N` needs one name before the fence to rank within. Write a place on a scale with one name before `zol` or `zuol` (`zazozon zol wrodol gelazem.`). Spellings: `zazozon zalazun zol wrodol gelazem.`, `zazozon zalazun zol wrogel gelazem.`, `zol wrodol gelazem.`, `zazozon wrodol gelazem.`, `zazozon w#3 gelazem.`, `zazozon zalazun zol w#3 gelazem.`, `zazozon zalazun zal wrodol gelazem.`, `zazozon zoel wrodol gelazem.`; parser: `degreePlaceShape`, `tieDegree`. Row `reserved.degreePlaceShape`.
<!-- /generated -->

### Overlay `/y/` — no-mantissa digitless exp

- **open:** **`y_…`**. In a code `e` is a letter, not an exponent (D-61), so there is no special value to cheer with.

## Numbers — numeric prefixes {#numeric-prefixes}

Source: [numeric-derivation.md](/numeric-derivation).

<!-- generated:unassigned-rows numeric-prefixes -->
- **closed ([D-58](design-decisions.md)):** Write the number body first and the kind last, joined by `x` (`zragexezuyel`). Spellings: `zolamalrawal vayebel.`; parser: no word. Row `numeric.rootFirst`.
- **open:** A numeric prefix takes one ending. A second one has no job yet: a pin (`-rl` / `-rm`) picks a sense of the root, and the number already fixes which sense that is. Write one ending: `zragexezuyor` for `zragexezuyerl`. Spellings: `zragexezuyeln vayebel.`, `zragexezuyerl vayebel.`, `zragexezuyerm vayebel.`, `zragexezuyern vayebel.`; parser: no word. Row `numeric.twoEndings`.
- **closed ([D-57](design-decisions.md)):** Plain `x` already spells an exact number (`zragexezuyel`). Spellings: `zragelxezuyel vayebel.`; parser: no word. Row `numeric.seamLx`.
- **open:** A named or resumed number inside a kind has no job yet. Join the number body with plain `x` for an exact number (`zragexezuyol`), or with `mx` for an approximate one (`zragemxezuyol`). Spellings: `zragenxezuyel vayebel.`, `zragerxezuyel vayebel.`; parser: no word. Row `numeric.seamNxRx`.
- **open:** A stem is at least three letters, so this is no numeric prefix, and no other reading is guessable. Put a whole content root, `V(CV)+`, after the seam (`zragexezuyol`). Spellings: `zragexal vayebel.`, `zragemxal vayebel.`; parser: no word. Row `numeric.oneVowelStem`.
- **open:** Not guessable which piece the number or the hook would cover; a separate word says it. Keep the numeric prefix a word of its own (`zragexezuyol`), and say the reach, the ability, the hook or the role in a separate word. Spellings: `zragexezuyethel vayebel.`, `zragexezuyexal vayebel.`, `guexragexezuyel zazozon vayebel.`, `zragexuexavuvul vayebel.`, `zwazragexezuyel vayebel.`; parser: no word. Row `numeric.nesting`.
- **open:** Percentage points (`yu`) before a kind have no job yet. Spellings: `zrageyuxezuyol vayebel.`; parser: no word. Row `numeric.body.percentPoints`.
- **open:** A plus-or-minus body (`rua`) before a kind has no job yet. Spellings: `zruabaxezuyol vayebel.`; parser: no word. Row `numeric.body.plusMinusMarker`.
- **open:** A calendar-ordinal body (`roe`) before a kind has no job yet. Spellings: `zroebaxezuyol vayebel.`; parser: no word. Row `numeric.body.calendarMarker`.
- **open:** The prefix rule gives no reading yet: the free bands `g+e0` and `g+e-1` have none in front of a root, since a kind has no band below tens. Spellings: `zrawamoxolamal vayebel.`, `zrawubaxolamal vayebel.`, `zrawumoxolamal vayebel.`; parser: no word. Row `numeric.reserved.onesBand`.
- **open:** The prefix rule gives no reading yet: the free `±0e0` is zero measured to the ones place, and before a root it stays a gap with the other prefix `e0` bodies. Spellings: `zrawamoyamoxolamal vayebel.`, `zramowamoxolamal vayebel.`; parser: no word. Row `numeric.reserved.zeroAtMagnitude`.
- **open:** The prefix rule gives no reading yet: the free `Ne0` is the ones place written out, which adds nothing to the bare `N` in front of a root. Spellings: `zrawamoyagexolamal vayebel.`, `zruwamoyagexolamal vayebel.`; parser: no word. Row `numeric.reserved.scaleAssert`.
- **open:** Ordinal prefix: no job. Spellings: `zrowamoyamoxolamal vayebel.`; parser: no word. Row `numeric.reserved.rankZeroMagnitude`.
- **open:** Two guesses compete: anti-null (`-0xROOT`) and micro-residue (`-0e-xROOT`). Spellings: `zruwumoxaram vayebel.`; parser: no word. Row `numeric.reserved.quasiZero`.
- **open:** No job: *quasi-* with a part count past two (*as-if three-part*) has not come up. Spellings: `zruwugexezuyol vayebel.`, `zruwuzaxezuyol vayebel.`, `zruwubamoxolamal vayebel.`; parser: no word. Row `numeric.reserved.quasiMany`.
- **open:** The prefix rule gives no reading yet: a free generation (`g#e2`) has none in front of a root, since a generation counts from a focus, and a kind has none. Spellings: `zrowagexolamal vayebel.`, `zrowubaxolamal vayebel.`, `zrowageyagexobeval vayebel.`, `zrowamoxolamal vayebel.`, `zruowagexolamal vayebel.`; parser: no word. Row `numeric.reserved.rankExponent`.
- **open:** The prefix rule gives no reading yet: a free special value on `#-` (`gruowal`) has none, so a kind in front of a root takes none from it. Spellings: `zruowaxobewom vayebel.`, `zruobawaxobewom vayebel.`, `zruobadowaxazulam vayebel.`; parser: `specialValueMarker`. Row `numeric.reserved.rankFromEndSpecial`.
- **closed ([D-61](design-decisions.md)):** Write the label below zero with its digits alone before `x` (`zruebaxezuyol`). Spellings: `zruewaxobewom vayebel.`, `zruebawaxobewom vayebel.`, `zruewagexobewom vayebel.`; parser: `specialValueMarker`. Row `numeric.reserved.negativeLabelSpecial`.
- **open:** The prefix rule gives no reading yet: a free negative band or percent (`g-e3`, `g-1%`) has none in front of a root, since the privative and a negative size or portion compete. Spellings: `zruwagexolamal vayebel.`, `zruwamoxolamal vayebel.`, `zrubayoxezuyol vayebel.`; parser: no word. Row `numeric.reserved.minusSize`.
- **open:** No job: no page teaches a rank with a decimal or a percent (`#1.1`, `#1%`, `#-1.1`), free or before a kind. Spellings: `zrobayebaxezuyol vayebel.`, `zrobayoxezuyol vayebel.`, `zruobayebaxezuyol vayebel.`, `zruobayoxezuyol vayebel.`; parser: no word. Row `numeric.reserved.rankDecimalPercent`.
<!-- /generated -->

## Restrictors (`/h/` / `/w/`)

Source: [restrictors.md](/restrictors)

<!-- generated:unassigned-rows joins -->
- **open:** `/w/` is never a phrase-list item, so there is no package to name. A join-relation goes on `/ɡ/` or `/h/` (`zugedal gan bluwedal.`, `zazozon han blalazun vowurol.`). Spellings: `zazozon wan vowurol.`, `zugedal wan.`; parser: `wJoinRelation`. Row `reserved.wJoinRelation`.
<!-- /generated -->

<!-- generated:unassigned-rows restrictors -->
- **open:** *Respectively something* has no reading. Spellings: `zazozon zalazun zal gelazem gamezem wubam gar.`, `zazozon zalazun zal gelazem gamezem wubam gan.`, `zazozon zalazun zal vowurol veruvol wubam var.`, `zazozon zalazun zal vowurol veruvol wubam van.`; parser: `joinDetail`. Row `reserved.joinDetail`.
- **open:** A degree word or an occasion word on a hooked join on `/h/` has no reading; it goes before a plain restrictor (`welazem hual`). Spellings: `zazozon vowurol welazem hexam blohahal.`, `zazozon vowurol wruwul hexual blohahal.`, `zazozon vowurol wal hexual blohahal.`; parser: `joinDetail`. Row `reserved.joinDetail.hookedRestrictor`.
- **open:** Other join spellings under `/h/` / `/w/` beyond the defined restrictor core and the join-relations have no reading: a stacked blank (`-r` after two vowels) has no statement job. Spellings: `zazozon vowurol haer.`, `zazozon vowurol huar.`; parser: `stackedJoinResume`. Row `reserved.stackedJoinResume`.
- **closed ([D-98](design-decisions.md)):** Name an occasion before it (`herulal hel`, `werulal wel`), or use a bare restrictor: `hal` *never*, `hual` *always*, `har` *sometimes*, `her` *anytime*, `hor` *at the preferred time*. Spellings: `zazozon w(zalazun vezuyol) wol guzemel.`, `zazozon vowurol h(zalazun vezuyol) hol.`, `zazozon vowurol hel.`, `zazozon vowurol hem.`, `zazozon vowurol hael.`, `zazozon vowurol haem.`, `zazozon vowurol hul.`, `zazozon vowurol hum.`, `zazozon vowurol huel.`, `zazozon vowurol huem.`, `zazozon vowurol hol.`, `zazozon vowurol hom.`, `zazozon vowurol haol.`, `zazozon vowurol haom.`, `zazozon vowurol hoel.`, `zazozon vowurol hoem.`, `zazozon vowurol huol.`, `zazozon vowurol huom.`, `zazozon wel guzemel.`, `zazozon wem guzemel.`, `zazozon wael guzemel.`, `zazozon waem guzemel.`, `zazozon wul guzemel.`, `zazozon wum guzemel.`, `zazozon wuel guzemel.`, `zazozon wuem guzemel.`, `zazozon wol guzemel.`, `zazozon wom guzemel.`, `zazozon waol guzemel.`, `zazozon waom guzemel.`, `zazozon woel guzemel.`, `zazozon woem guzemel.`, `zazozon wuol guzemel.`, `zazozon wuom guzemel.`, `hol zazozon vowurol.`, `yel hol zayan vowurol.`, `zazozon vowurol helam hol.`, `zazozon vowurol hal hol.`, `zazozon wal wel guzemel.`, `zazozon vowurol veruvol val hol.`; parser: `bareRestrictor`. Row `bareRestrictor`.
<!-- /generated -->

## Joins

Source: [joins.md](/joins), [verb-and-stance-joins.md](/verb-and-stance-joins#stance-joins)

<!-- generated:unassigned-rows joins -->
- **open:** On an empty set **-x** contradicts the **-l** (*several nobodies*), and on a universal it repeats it; a named package with associates has no job yet. Spellings: `zalx vowurol.`, `zamx vowurol.`, `zanx vowurol.`, `darlx`; parser: `joinPlural`. Row `joinPlural`.
- **closed ([D-69](design-decisions.md)):** For *someone*, use `zeyel zar`, or the tag `zwal` when you will return to them. Spellings: `zumen vowurol.`, `zazozon dumen vayebel.`, `xumen.`, `zumenx vowurol.`; parser: `retiredSomeone`. Row `retiredSomeone`.
- **closed ([D-39](design-decisions.md)):** To deny or single out one clause, put the join on its verb or noun (`vowurol vul`, `zazozon zal`). Spellings: `zazozon vowurol xul.`, `zazozon vowurol xal.`; parser: `clauseSingleItem`. Row `clauseSingleItem`.
- **open:** No reading is guessable between two clauses: *everything but* and *anything but* leave one item out of a kind, and one clause names no kind the other could be left out of; a join on `-r` stands for a member nobody names, which between clauses is already the clause of its own (`xam xar`). For a choice between clauses, use `xel`; for *and something else happened*, `xam xar`. Spellings: `zazozon vowurol xual zalazun veruvol.`, `zazozon vowurol xuam zalazun veruvol.`, `zazozon vowurol xuel zalazun veruvol.`, `zazozon vowurol xuem zalazun veruvol.`, `zazozon vowurol xar zalazun veruvol.`, `zazozon vowurol xer zalazun veruvol.`, `zazozon vowurol xor zalazun veruvol.`, `zazozon vowurol xur zalazun veruvol.`, `zazozon vowurol xual xar.`, `zazozon vowurol xal zalazun veruvol xual zahelan vezuvel.`, `zazozon vowurol. xual zalazun veruvol.`, `zazozon vowurol. xar zalazun veruvol.`, `xar zalazun veruvol.`; parser: `clauseJoinSeries`. Row `clauseJoinSeries`.
- **open:** No reading is guessable: `xon` and `xaon` put rank or order into a sequence that is already ordered, `xoen` could be *at the same time* or *in either order*, and `xuan` / `xuen` (*everything but* / *anything but*) have no clause job. `xon` is also a departure mark after a name. For *and then*, use `xan`. Spellings: `zazozon vehohel xon zazozor vowurol.`, `zazozon vehohel xuan zazozor vowurol.`, `zazozon vehohel xuen zazozor vowurol.`, `zazozon vehohel xaon zazozor vowurol.`, `zazozon vehohel xoen zazozor vowurol.`; parser: `sequenceSeries`. Row `sequenceSeries`.
- **closed ([general claims](design-decisions.md#general-claims)):** Spellings: `zuan gogozel vezuvelx.`, `zuan gogozel gedozemx.`, `zuan gogozel gerulolx guzemel gal.`, `zuan gogozel gedozemx vezuvel.`, `zuan gogozel gedozem gubulelx.`, `zuan gogozel vezuvel vayebel valx.`; parser: `pluralKindReference`. Row `pluralKindReference`.
- **open:** Join-relations frame a noun or an event, and a stance is neither, so no reading composes. Close a `/th/` join with `-l`, `-m` or `-r` (`thal`). Spellings: `zazozon vowurol thomam thelom than.`; parser: `stanceJoinNamed`. Row `stanceJoinNamed`.
- **closed ([D-47](design-decisions.md)):** Put the second object in its own verb's item (`dabedal vugudol daledel vozedal val`), or share it and drop the item's own. Spellings: `dabedal vugudol vozedal val daledel.`, `dabedal zazozon vugudol daledel vozedal val.`, `zazozon vugudol daledel vozedal val dabedal.`, `zalazun bahelan vezuyol varal val bazozon.`; parser: `verbSharedOwn`. Row `verbSharedOwn`.
- **open:** No statement wants a stacked blank, and no question has asked for one on these joins; on `/th/` the stacked `-r` words are fill-asks only. For a blank, use a one-vowel `-r` join (`var`, `zur`); a two-vowel `-r` stance join is a question word (`yel thaer zazozon vowurol.`). Spellings: `zazozon vowurol thaer.`, `zazozon vowurol thuor.`, `thuar zazozon vowurol.`, `yel zazozon vowurol vaer.`, `yel zuar vowurol.`, `zazozon vowurol veruvol vaor.`, `zazozon vowurol xuar zalazun veruvol.`, `zuburol gaor buwedal.`, `zazozon vowurol haer.`, `zazozon vowurol huar.`, `zazozon waer guzemel.`, `zazozon zoer`; parser: `stackedJoinResume`. Row `stackedJoinResume`.
<!-- /generated -->

<!-- generated:unassigned-rows comparatives -->
- **closed ([D-83](design-decisions.md)):** Say how close the match is with the tie's ending (`zoem`, *about as*), or give a ratio with a factor on `/h/` after the adjective (`zoel gelazem hradol`). Spellings: `zazozon zalazun zoel wohalal gamahum.`, `zazozon zalazun zoem wamezem gamahum.`, `zazozon zoel wrodol gelazem.`; parser: `tieDegree`. Row `reserved.tieDegree`.
<!-- /generated -->

- **open:** a rank or route join (`e` / `ue` / `ae`) with a number as a threshold, and a SHARED continuum word. A number right after a rank or route join is a shared word that counts the list (`zodozel zogozel zel gragel vowurol.`, also after `zuel` and `zael`), so a threshold reading has no form. Ranges use hooks and [rays](/open-ranges#rays).

## Comparison bars

Source: [bars.md](/bars#bars)

<!-- generated:unassigned-rows predication -->
- **open:** *Enough* on its own says nothing of what is enough. Name what the bar ranks and its quality (`zodozel thudatham zoel gelazem.`). Spellings: `thudatham zoel.`, `thudatham zol.`; parser: `barNoItem`. Row `barNoItem`.
<!-- /generated -->

<!-- generated:unassigned-rows sakes -->
- **open:** A stance that sets no value as a bar: clause hinges, MAY, MIRATIVE, DECISION, ATTEMPT, RESIDUE, CAUSE, a say word's no or *their call*, and an unmet, prescription or motive sake word. None sets a level to rank against: a decision or an attempt commits to an act, a ban or a refusal only says no, *their call* sets nothing, and of the sake words only a met one stands for what the sake needs. *Than decided* is PLAN (`thagom`). Spellings: `zazozon hwuvul zol bral vavurol.`, `zazozon hwudum zol bral vavurol.`, `zazozon hwuvem zol bral vavurol.`, `zazozon thomal zol bral vavurol.`, `zazozon themem zol bral vavurol.`, `zazozon thogel zol bral vavurol.`, `zazozon thewom zol bral vavurol.`, `zazozon thohem zol bral vavurol.`, `zazozon howam zol bral vavurol.`, `zazozon thobathum zol bral vavurol.`, `zazozon thobathem zol bral vavurol.`, `zazozon thobathom zol bral vavurol.`, `zazozon thahum zol bral vavurol.`; parser: `barKind`. Row `reserved.barKind`.
- **open:** A bar fence ranks one item against one bar, so a second item has nothing to rank against. A holder word right before a PLAN or WANT bar is that bar's holder and no second comparee; a holder word before any other bar, or after the bar, is still a second bar. Put a second comparee in its own sentence. Spellings: `zazozon thagom thubom zol bral vavurol.`, `zazozon zalazun thagom zol bral vavurol.`, `zazozon thagom theyomalazun zol bral vavurol.`, `zazozon theyomalazun thubom zol bral vavurol.`; parser: `barCount`. Row `reserved.barCount`.
<!-- /generated -->

## Hosted relations

Source: [relations.md](/relations)

<!-- generated:unassigned-rows knowing -->
- **closed ([D-10](design-decisions.md)):** Spellings: `zazozon thevum blugorum gragel vowurol.`, `zazozon thevum blazurom grabal zol guzemel.`; parser: `channelOffsetSign`. Row `channelOffsetSign`.
- **closed ([D-10](design-decisions.md)):** Spellings: `zazozon thugem blugorum grugel vowurol.`, `zazozon thugem blazurom grabal vowurol.`; parser: `channelOffsetSign`. Row `channelOffsetSign.live`.
- **closed ([D-10](design-decisions.md)):** Spellings: `zuwen thagom blazurom grubal vudurul.`, `zuwen thagom blazurom grugel vudurul.`; parser: `channelOffsetSign`. Row `channelOffsetSign.plan`.
- **closed ([D-103](design-decisions.md)):** Put the word where it has a job: an offset on a channel beside the stance word (`zazozon thomam thebam blugorum grugel vowurol.`), a date on a time hinge or `/h/` (`h_#22,7 zazozon vowurol.`), someone else's view, want or plan in a holder (`zazozon theyomazozon thogem vowurol.`), a noun in a role of its own (`zazozon helam dodozel grazal vayebel.`). Spellings: `zazozon haram blugorum grugel vowurol.`, `zazozon helam blugorum grugel vowurol.`, `zazozon thomam blugorum grugel vowurol.`, `zazozon theyum blugorum grugel vowurol.`, `verulal thomam blral.`, `verulal theyum blral.`, `zazozon thomam blugorum gramol vowurol.`, `zazozon haram blrul vowurol.`, `zazozon helam blazurom grubal zol guzemel.`, `zazozon theguyom blral vowurol.`, `zazozon thagebem blrul vowurol.`, `zazozon themem blugorum grugel vowurol.`, `zazozon havem blugorum grugel vowurol.`, `zazozon vowurol thudathum blugorum grugel.`, `zazozon hwuvam blugorum grugel vowurol.`, `zazozon thahum blugorum grugel vowurol.`, `zazozon th+70 blugorum grugel vowurol.`, `zazozon vowurol thohem blugorum grugel.`, `zazozon vowurol thoval blral.`, `zazozon havem blral vowurol.`, `zazozon haram bl_#22,7 vowurol.`, `zazozon helam bl_#22,7 vowurol.`, `zazozon themem bl_#22,7 vowurol.`, `zazozon havem bl_#22,7 vowurol.`, `zazozon vowurol thudathum bl_#22,7.`, `zazozon vowurol thohem bl_#22,7.`, `zazozon danal helam bluberem grazal veham.`, `zazozon danal helam blazozon veham.`, `zazozon danal haram blodozel veham.`, `zahelan thomam blalazun vezuvel.`, `zazozon danal thomam bluberem grazal veham.`, `zazozon danal thomamazozon blodozel veham.`, `zazozon danal theyum blodozel veham.`, `zazozon danal themem blodozel g_5 veham.`, `zazozon danal theguyom blazozon veham.`, `zazozon danal thagebem blazozon veham.`, `zazozon danal th+70 blazozon veham.`, `zazozon danal havem blodozel veham.`, `zazozon danal hawum blodozel veham.`, `zazozon danal thelom bl_5 veham.`, `zazozon danal huvum blodozel veham.`, `zazozon danal howam blodozel veham.`, `zazozon danal hodaxam blazozon veham.`, `zazozon thalom blalazun vowurol.`, `zazozon thalom blodozel grazal vowurol.`, `zazozon thagom blodozel grazal vowurol.`, `zazozon thagom blalazun vowurol.`, `zazozon thalom bl_5 vowurol.`, `zazozon thagom bl_5 vowurol.`, `zazozon danal helam bluwen veham.`, `zazozon danal haram blarth veham.`, `zazozon danal thomam bl[zazozon vowurol.] veham.`, `yel zazozon danal theguyom blar veham.`, `zazozon thalom bl#3 vowurol.`, `zahelan hewer blodozel vowurol.`, `zodozel vezuvel hewem blazozon. zahelan hewer blodozel vowurol.`, `zazozon thogem blalazun vowurol.`, `zazozon thogem blral vowurol.`, `zazozon thogem blugorum grugel vowurol.`, `zodozel vehohel hewuhothel blral.`, `zodozel vehohel hewuhothel blugorum grugel.`, `zodozel vehohel hewuhothel bl_#22,7.`, `zodozel gewuhothel blral.`, `zodozel gewuhothel blrul.`, `zodozel gewuhothel blugorum grugel.`, `zodozel gewuhothel bl_#22,7.`, `glewuhothel blral zodozel vehohel.`, `zanal thalom blalazun zuol garolem.`, `zanal thagom blalazun zuol garolem.`, `zanal thalom blrubaxezuyol zuol garolem.`; parser: `hostedJob`. Row `hostedJob`.
- **open:** After a channel the number is the offset, a signed time measure; a rank counts no time from now. Use a signed time measure (`blugorum grugel`); a label (`blrel`, `bl_#22,7`) or a measure stays, and so does any number after an as-of word (`henam blrogel`). Spellings: `zazozon thebam blrol vowurol.`, `zazozon thebam blrogel vowurol.`, `zazozon thevum blruol vowurol.`, `zazozon thevum blrol zol guzemel.`; parser: `channelRankOffset`. Row `channelRankOffset`.
- **open:** After PLAN the number is the offset, a signed time measure; a rank counts no time from now. Use a signed time measure (`blazurom grabal`); a label (`bl_#22,7`) stays. Spellings: `zuwen thagom blrol vudurul.`; parser: `channelRankOffset`. Row `channelRankOffset.plan`.
- **closed ([D-10](design-decisions.md)):** Spellings: `zazozon vowurol harum blazurom grabal.`, `zazozon vowurol habam blazurom grugel.`, `zazozon thebam vowurol. zazozon vowurol harum blazurom grabal.`; parser: `hingeOffsetWarrant`. Row `hingeOffsetWarrant`.
<!-- /generated -->

<!-- generated:unassigned-rows relations -->
- **open:** With no model there is nothing to be as big as; *alike in size* would have to guess the model from context. Put the model as a `bl-` word right after `wewem`. Spellings: `zodozel wewem gelazem vowurol.`, `wewem gelazem`, `zodozel wewem gelazem.`; parser: `likenessIntroduceModel`. Row `reserved.likenessIntroduceModel`.
- **open:** A match of degree with B is a match with everything of that degree, so leaving the other models out says nothing. For *exactly as … as*, use `wuhuram wewem`. Spellings: `zodozel wewel bladozal gelazem vowurol.`, `zodozel wewel bladozal gelazem.`; parser: `likenessDegreeClosed`. Row `likenessDegreeClosed`.
<!-- /generated -->

- **closed (D-34):** a social tie on `/h/` (`hamayam blazozon` *as a friend of Azozon*).

## Hooks — in-clause

Source: [hooks.md](/ranges#ranges), [sakes.md](/contrary-to#contrary-to-stance)

<!-- generated:unassigned-rows hooks -->
- **open:** Extra-noun point-back is assigned; as sentence glue they have no guess (*For example, anyway?* *In fact, as I said?*). Spellings: `aor zazozon vowurol.`, `aer zazozon vowurol.`, `oer zazozon vowurol.`, `uar zazozon vowurol.`, `uor zazozon vowurol.`, `uer zazozon vowurol.`, `zahelan veruvol. zalazun vayebel darl aor zazozon vowurol.`, `zahelan veruvol. zalazun vayebel darl aer zazozon vowurol.`; parser: `hookDiscourseStack`. Row `reserved.discourseStackedR`.
- **open:** *Toward*, *out of*, *through* and *against* give no guessable sentence-to-sentence glue. Spellings: `oel zalazun vezuvel.`, `oem zalazun vezuvel.`, `oen zalazun vezuvel.`, `ual zalazun vezuvel.`, `uam zalazun vezuvel.`, `uan zalazun vezuvel.`, `uel zalazun vezuvel.`, `uem zalazun vezuvel.`, `uen zalazun vezuvel.`, `uol zalazun vezuvel.`, `uom zalazun vezuvel.`, `uon zalazun vezuvel.`; parser: `hookDiscourseStack`. Row `reserved.discourseZoneHooks`.
- **open:** A discourse hook takes `-l`, `-m` or `-r` (*in fact* and *for example* take `-l` or `-m`); on `-n` it gives no guessable sentence-to-sentence glue. Spellings: `an zalazun vezuvel.`, `zazozon vowurol xam an zalazun vezuvel.`, `xahom an zalazun vezuvel.`, `on zalazun vezuvel.`, `zazozon vowurol xam on zalazun vezuvel.`, `xahom on zalazun vezuvel.`, `en zalazun vezuvel.`, `zazozon vowurol xam en zalazun vezuvel.`, `xahom en zalazun vezuvel.`, `un zalazun vezuvel.`, `zazozon vowurol xam un zalazun vezuvel.`, `xahom un zalazun vezuvel.`, `aon zalazun vezuvel.`, `zazozon vowurol xam aon zalazun vezuvel.`, `xahom aon zalazun vezuvel.`, `aen zalazun vezuvel.`, `zazozon vowurol xam aen zalazun vezuvel.`, `xahom aen zalazun vezuvel.`, `zazozon vowurol. zahelan vayebel darl an zalazun vezuvel.`, `zazozon vowurol. zahelan vayebel darl on zalazun vezuvel.`, `zazozon vowurol. zahelan vayebel darl en zalazun vezuvel.`, `zazozon vowurol. zahelan vayebel darl un zalazun vezuvel.`, `zazozon vowurol. zahelan vayebel darl aon zalazun vezuvel.`, `zazozon vowurol. zahelan vayebel darl aen zalazun vezuvel.`; parser: `discourseHookCall`. Row `discourseHookCall`.
- **open:** A hook between two phrases of different roles has no reading: *including*, *rather*, *instead* and *except* each add to, restate, replace or take from a phrase in the same role. Spellings: `zazozon al gadamul vowurol.`, `zazozon ol vowurol.`, `zazozon vowurol ael zalazun.`, `zodozel gelazem ul vowurol.`; parser: `hookSameRole`. Row `hookSameRole`.
- **open:** The candidates (*throughout*, *next to*, *wrapping*, *midway*, *for example*, *namely*) have no guessable cue, and *somewhere between* is already `oer` / `uor`; extra-noun and discourse uses are unaffected. For *such as*, use `am`. Spellings: `zazozon ael zalazun vowurol.`, `zazozon aem zalazun vowurol.`, `zazozon aen zalazun vowurol.`; parser: `hookSameRoleStack`. Row `hookSameRoleStack`.
- **open:** A range hook right before another hook has no second end and no landmark: *toward in the house* and *out of near me* have no reading yet. Put an end on each side of the hook (`zazozon oel zahelan vowurol.`), or put its `bl-` word right after it (`zazozon vowurol oel blohahal.`). Spellings: `zazozon vowurol oel al blohahal.`, `zazozon vowurol uem ul blohahal.`, `zazozon vowurol el blohahal ual el blezahol.`, `zazozon uol er vowurol.`; parser: `rangeHookPair`. Row `rangeHookPair`.
- **open:** A hook with no time reading on the `/h/` hooked join (`ol`, `om`, `ael`, `um` …) has no guess with `blarl` (*to that…*), and no job has turned up for `uom blarl`. Use a hook with a time reading (`el blarl` at the moment when, `ul blarl` since); for *contrary to* an event, use `thezem blarl`. Spellings: `zazozon vowurol ol blarl zalazun vezuvel.`, `zazozon vowurol uom blarl zalazun vezuvel.`, `zazozon vowurol ul blerl zalazun vezuvel.`, `zazozon vowurol um blarl zalazun vezuvel.`, `ol blarl zalazun vezuvel.`; parser: `hookStandIn`. Row `hookStandIn`.
- **closed ([D-22](design-decisions.md)):** Spell the landmark with `bl-` (`al blohahal`). Spellings: `zazozon vowurol al bohahal.`, `zazozon al bohahal vowurol.`, `zazozon vowurol al blohahal em buwen.`, `zodozel om blazozon vezuvel ol bohahal.`; parser: `hookPlainLandmark`. Row `hookPlainLandmark`.
- **open:** A hook with `-r` points back to a landmark already named; with a noun on its right it has no reading. Spellings: `ur blazozon zalazun vezuvel.`, `zazozon vowurol ar blohahal.`, `zazozon ur blazozon vowurol.`, `xahom ur blazozon zalazun vezuvel.`, `zazozon vowurol xam ur blazozon zalazun vezuvel.`, `zazozon zodozel aer blohahal zal vowurol.`, `zanal aer bluwen thagom zol garolem.`; parser: `hookResumeNoun`. Row `hookResumeNoun`.
- **open:** Right after a phrase before the verb, `aer` would be *somewhere on*, *on some …*, or a point-back, with no guess between them: only a range hook with `-r` stands for one value between two phrases. Say it after the verb (`zazozon grazal vayebel aer.`). Spellings: `zazozon aer grazal vayebel.`, `zazozon dodozel zalazun aer vayebel.`, `zazozon dogozelx gragel aer grazal vayebel.`, `zazozon gelazem aer gamezem.`, `zazozon aer gamezem.`; parser: `stackedPointBackBeforeVerb`. Row `stackedPointBackBeforeVerb`.
- **closed ([D-63](design-decisions.md)):** Spellings: `zragel oel zrogel vezuvel.`, `zragel oel zrodol vowurol.`, `zragel oel zrodol`, `zrodol oel zrawal`, `zral oel zrogel vezuvel.`; parser: `rangeEndpointKind`. Row `rangeEndpointKind`.
- **closed ([D-84](design-decisions.md)):** Put the item with the hook last. Spellings: `zodozel om blahelan zogozel zal vowurol.`, `zodozel aol blohowel zogozel zal vowurol.`; parser: `listHookNotLast`. Row `reserved.listHookNotLast`.
- **open:** `uom` before a stance with no content an event can contradict: a say word's *their call* (`hwuvem`; it sets nothing), MIRATIVE (it already says *against expectation*), MAY, NOTIONAL, RESIDUE, FORMER, sake words, clause hinges, CAUSE, ATTEMPT, ability, and stance numbers. There is nothing for the event to go against. For NOTIONAL use INTUITION, for *unlike before* a PATTERN frame, and for *against Alazun's interest* `thudathum blalazun`. Spellings: `zazozon vowurol uom hwuvem.`; parser: `zoneKind`. Row `reserved.zoneKind`.
- **open:** `uom` before a speaker attitude other than hope: luck, worry, anger or a plain label's root (`tholezem`, `thewemum`, `thonumum`, `thodebem`). Hope names an outcome that was still open, which the event can go against; no natural reading has been settled for the others yet, so a later decision may admit one, such as worry (*against my fears*). For *against my hopes* use `uom theguyom`. Spellings: `zazozon vowurol uom tholezem.`, `zazozon vowurol uom thewemum.`, `zazozon vowurol uom thonumum.`, `zazozon vowurol uom thodebem.`; parser: `zoneKind`. Row `reserved.zoneKindAttitude`.
- **closed ([D-49](design-decisions.md)):** Spellings: `zamozal dobedol vozedal uom hwuvam.`, `zazozon vowurol uom hwudam.`, `zazozon vowurol uom hwuzal.`; parser: `zoneKind`. Row `reserved.zoneKindSayYes`.
- **open:** A named bounded set, or a named hook inside a word, has no job yet. Spellings: `zoxuan blohahal vezuvel.`, `zonxual blohahal vezuvel.`, `zoxarn blohahal vezuvel.`; parser: no word. Row `reserved.hookedJoin.nEnding`.
<!-- /generated -->

- **open:** a range of named landmarks (`al blX oel blY` as *in everything from X through Y*). A hook and its `bl-` word right after a landmark are an extra noun on it, so `al blX oel blY` is *in X toward Y*, and no English job asks for more. A range on a landmark's number is read: `al blurahal g_3 oel g_5` is *in rooms 3 through 5* ([ranges of numbers](/ranges#number-ranges)). For *from X to Y* use `ul blX oel blY`. A scope island cannot help: a hook is never a binder.

## Hook compounds

Source: [hooks.md](/hook-compounds#hook-compounds)

<!-- generated:unassigned-rows hooks -->
- **closed ([D-50](design-decisions.md)):** A three-letter root takes the free hook as its own word (`ul blanal`). Spellings: `zazozon vanalul.`, `analul.`; parser: no word. Row `reserved.hookCompound.threeLetterRoot`.
- **closed ([D-50](design-decisions.md)):** A three-letter root takes the free hook as its own word (`ul blanal`). Spellings: `zazozon vabamuel.`, `zazozon vabaluel.`; parser: no word. Row `reserved.hookCompound.threeLetterRootStackedHook`.
- **open:** The left word of a hook compound is one the dictionary has, and it has no word on `-m` for this root. Fuse the hook onto the root's `-l` word (`vowurolul`). Spellings: `zazozon dezahol vowuromul.`, `owuromul.`; parser: no word. Row `reserved.hookCompound.noAbstractSense`.
<!-- /generated -->

## Hook prefixes {#hook-prefixes}

Source: [hooks.md](/hook-compounds#hook-prefixes)

<!-- generated:unassigned-rows hooks -->
- **open:** No hook to read. Spellings: `zazozon geaxavuvul.`, `zazozon gouxavuvul.`; parser: no word. Row `reserved.hookPrefix.noHookVowels`.
- **open:** It would need a job of the hook's **-n** inside a word. Spellings: `zazozon guenxavuvul.`; parser: no word. Row `reserved.hookPrefix.named`.
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** Spellings: `zazozon gorxawahal.`; parser: no word. Row `reserved.hookPrefix.resume`.
- **closed ([D-57](design-decisions.md)):** Plain `x` already spells the hook's `-l` reading (`guoxuvuvul`). Spellings: `zazozon guelxavuvul.`; parser: no word. Row `reserved.hookPrefix.lx`.
- **open:** Not guessable which piece the hook would cover. A separate `/ɡ/` word says it. Spellings: `zazozon gaxawahaxal.`; parser: no word. Row `reserved.hookPrefix.nested`.
- **open:** No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?). Spellings: `zazozon vuoxuvuvul.`, `zazozon wuoxuvuvul.`, `zazozon thuoxuvuvul.`, `zazozon xuoxuvuvul.`, `yuoxuvuvul.`; parser: `hookPrefixSlot`. Row `hookPrefixSlot`.
<!-- /generated -->

## Hooked joins {#hooked-joins}

Source: [hooks.md](/hooked-joins#hooked-joins)

<!-- generated:unassigned-rows hooks -->
- **closed ([D-57](design-decisions.md)):** Plain `x` already spells the hook's `-l` reading (`zoxual`). Spellings: `zolxual blohahal vezuvel.`; parser: no word. Row `reserved.hookedJoin.lx`.
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** A role compound after a join is a SHARED `/ɡ/` word (`zual gwuzeduyol`). Spellings: `zwazuduyexual zalazun vezuvel.`; parser: no word. Row `reserved.hookedJoin.roleCompoundStem`.
- **open:** An adjective, act, stance, clause, or call has no set a landmark could bound. Spellings: `zazozon gexual vezuvel.`, `zazozon blexual vezuvel.`, `zazozon vexual.`; parser: `hookedJoinSlot`. Row `hookedJoinSlot`.
- **open:** Another join bounded by a time has no reading yet. Spellings: `zawan vebal huxoel blozulul.`, `zawan vebal huxel blozulul.`; parser: `hookedJoinRestrictor`. Row `hookedJoinRestrictor`.
- **open:** *Away from*, *by way of*, or *over* a time has no reading a reader could guess. Spellings: `zawan vebal hoxal blozulul.`, `zawan vebal humxal blozulul.`, `zawan vebal huemxal blozulul.`; parser: `hookedJoinTime`. Row `hookedJoinTime`.
- **open:** No reading for a set bounded by a clause yet. Spellings: `zexual blarl zazozon vowurol.`, `zoxual blarl zazozon vowurol.`; parser: `hookedJoinClause`. Row `hookedJoinClause`.
<!-- /generated -->

<!-- generated:unassigned-rows numeric-prefixes -->
- **closed ([hooked joins](design-decisions.md#hooked-joins)):** Only a hook fuses with a join (`zexual blohahal`); after a number body's `x` put a content root (`zragexezuyol`). Spellings: `zragexual vayebel.`; parser: no word. Row `numeric.joinAfterSeam`.
<!-- /generated -->

## Label reach

Source: [label-seams.md](/label-seams#reach-vowels)

<!-- generated:unassigned-rows predication -->
- **open:** Label reach labels a content word, and these slots hold a degree, a stance, a topic or a call; on a sake root the `th` spot is the sake's own stance. Put the reach on the content word it labels (`gonumuthul`). Spellings: `wowurothul`, `thowurothul`, `zalazun vowurol wowurothul.`, `zalazun vowurol thowurothul.`; parser: `labelReachSlot`. Row `reserved.labelReachSlot`.
<!-- /generated -->

## Role compounds

Source: [roles.md](/roles), [compounds.md](/compounds)

<!-- generated:unassigned-rows predication -->
- **open:** A special pronoun or the generic pronoun is neither an event nor a label. Put the reach on a content word (`zeyethul`). Spellings: `zuwethun gelazem.`, `zuwethun vowurol.`, `zuwethun`, `zeyethun vowurol.`; parser: `labelReachStem`. Row `reserved.labelReachStem`.
<!-- /generated -->

<!-- generated:unassigned-rows roles -->
- **open:** A role compound names a participant or a quality of an event, and these slots take none. Put a role compound on `/z/`, `/d/`, `/b/` or `/ɡ/`, or use the verb itself on `/v/`. Spellings: `zazozon vwuzeduyol.`, `zazozon vowurol wwuzeduyol.`, `zazozon vowurol thwuzeduyol.`, `vwuzeduyol`; parser: `roleCompoundSlot`. Row `reserved.roleCompoundSlot`.
- **open:** The manner of an event as an adverb is the ordinary `/h/` word, and a person-as-adverb on `/h/` is acting as, which needs a slot part. Use the ordinary `/h/` word (`howurol`). Spellings: `zazozon vowurol hwuhowurol.`, `hwuhowurol`; parser: `roleCompoundSlot`. Row `reserved.contentPartCompound`.
- **closed ([role reach at the front](design-decisions.md#role-reach-at-the-front)):** Write the reach once, right after `w` (`zwuzeduyol`). Spellings: `zwazuduyethel vezuvel.`, `zwuzuduyethel vezuvel.`; parser: no word. Row `reserved.roleReachAfterStem`.
- **closed ([role reach at the front](design-decisions.md#role-reach-at-the-front)):** A role word always has a reach vowel, right after `w` and before the part consonant. Write `u` for one time or `o` for a practice: `zwuzeduyol` *someone who teaches* or `zwozeduyol` *a teacher* for `zwzeduyol`. Spellings: `zwzeduyol vowurol.`, `zazozon gwzeduyol.`, `zazozon dwduvuvul vayebel.`; parser: no word. Row `reserved.roleNoReach`.
- **open:** `x` and a vowel after the root say *can* or *can't*, and a role word takes them only on `/ɡ/` (`zazozon gwozeduyoxul.` *Azozon can never be a teacher*). End the root in one ending (`zwozeduyol` for `zwozeduyoxul`), or put the word on `/ɡ/`. Spellings: `zwozeduyoxul vowurol.`, `zazozon dwuzeduyoxal vayebel.`, `zazozon vowurol hewem blwuzagebexal.`; parser: no word. Row `reserved.roleAbilitySlot`.
- **closed ([hooked parts and the result](design-decisions.md#hooked-parts-and-the-result)):** A role word for a hooked part (scene, instrument, goal, source, path, bearer) or a separate result: no part consonant names one. Name a kind of place, tool or time with an ordinary compound with a head root (`daruyoxuwal`), and resume a named landmark or point back to it with its hook. No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `reserved.roleHookedPart`.
- **open:** It is neither an event nor a label. Use the root on `-l` as the stem (`zwuzuwel`). Spellings: `zwuzuwen vezuvel.`, `zwuzuwen`, `zwuzeyen vezuvel.`; parser: `roleCompoundStem`. Row `roleCompoundStem`.
- **open:** A reach vowel says how much of someone's scenes a label covers, and *up* in one episode names no side of anyone. Name whose *up* it is (`habuhothazozon`), or leave `th` and the vowel out (`habuhol`). Spellings: `zalazun gabuhothul.`, `zalazun goduhothal.`, `zalazun gevuhothol.`, `zalazun gabuhothel blohahal.`; parser: `labelReachGravity`. Row `labelReachGravity`.
- **open:** No `bl-` word can follow these words, so nothing says whose facing counts. Describe a noun with the `/ɡ/` word (`zodozel gewuhothel blohahal`). Spellings: `zewuhothel vehohel.`, `zahelan dewuhothel vayebel.`, `zahelan vewuhothel.`; parser: `landmarkLateralSlot`. Row `reserved.landmarkLateralSlot`.
<!-- /generated -->

<!-- generated:unassigned-rows intention -->
- **open:** *Can* belongs to an act or a quality, and a noun, a name, a pronoun, an adverb, a degree, a stance, a topic or a call is none of those. Put *can* in the verb or adjective (`vozuyexal`), or use `hodaxal` on `/h/` or `wodaxam` on `/w/` when no single root names it. Spellings: `zodozexal vowurol.`, `zazozon wowuroxal guzemel vayebel.`, `zazozon dodozexal vayebel.`, `zazozon bodozexal vahuyal.`, `zuwexen vowurol.`, `zazozon howuroxal.`, `zazozon vowurol thowuroxal.`, `xowuroxal zazozon vowurol.`, `yowuroxal zazozon vowurol.`; parser: `abilitySlot`. Row `reserved.abilitySlot`.
- **open:** `oda` stands in for a verb that is missing, and a noun, a name, a quality or a stance that *can* has no reading yet. Use `hodaxal` over the whole clause, `vodaxal` in the verb's place, or `wodaxam` right before an adjective. Spellings: `zodaxol vowurol.`, `zazozon dodaxol vayebel.`, `zazozon bodaxol vahuyal.`, `zazozon godaxal.`, `zazozon thodaxol vowurol.`, `xodaxal zazozon vowurol.`, `yodaxal zazozon vowurol.`, `odaxon.`; parser: `odaSlot`. Row `reserved.odaSlot`.
- **open:** `oda` names no activity: `-n` would make it the name of one and a stand-in ending (`-rl`, `-rm`, `-rn`) a stand-in for one, and neither has a reading yet. End `oda` in `-l`, `-m` or `-r` (`hodaxal`), or name the activity with its own verb. Spellings: `zazozon hodaxan.`, `zazozon vodaxan.`, `zazozon dogozel wodaxan guzemel vayebel.`, `zazozon hodaxarn.`, `zazozon hodaxarl.`, `zazozon hodaxarm.`; parser: `odaEnding`. Row `reserved.odaEnding`.
<!-- /generated -->

- **open:** two part consonants in a word (`zwuzwudeduyol`). Not guessable. *Noun + agent* is the role compound's own stem (`zwuzodozexowurol`). Parser: no word.

## Role pointers

Source: [pronouns.md](/pronouns#role-pointers)

<!-- generated:unassigned-rows knowing -->
- **closed ([pointers in a seam](design-decisions.md#pointers-in-a-seam)):** Resume the person instead (`theyomazozor`). Spellings: `zalazun theyomwuzer vudurul.`, `zalazun theyomwuzen vudurul.`; parser: `holderSeamW`. Row `reserved.holderSeamPointer`.
- **closed ([pointers in a seam](design-decisions.md#pointers-in-a-seam)):** Resume the person instead (`hewuhothazozor`). Spellings: `zalazun howuhethwuzer vudurul.`; parser: no word. Row `reserved.holderSeamPointer.lateral`.
<!-- /generated -->

<!-- generated:unassigned-rows pronouns -->
- **closed ([D-104](design-decisions.md)):** The generic pronoun already means people at large. Count people with `eyel` *person* (`zeyel gradol`). Spellings: `zeyen gradol vowurol.`, `zeyen gelazem gradol vowurol.`, `zazozon deyen grodol vayebel.`; parser: `genericNumber`. Row `genericNumber`.
- **open:** No participant in these slots; *does so* and *such* are whole-stem **-r**. For *does so* or *such*, resume the whole stem with **-r**. Spellings: `zazozon vowurol. vwuzer.`, `zazozon vowurol. zalazun vwuzer.`, `zazozon vowurol. zalazun gwuzer vehohel.`, `zazozon vowurol. zalazun thwuzer vehohel.`, `zazozon vowurol. zalazun wwuzer gerulol vehohel.`; parser: `pointerSlot`. Row `reserved.pointerSlot`.
- **closed ([D-24](design-decisions.md)):** Name the stem in a call or a topic return (`yazozor`, `xazozor`). Spellings: `zazozon vowurol. ywuzer zalazun vehohel.`, `zazozon vowurol. xwuzer.`; parser: `pointerSlot`. Row `reserved.pointerSlot.turn`.
- **open:** A new-one pointer copies a kind, and an unsaid filler has none. Write the noun out (`dugedel`). Spellings: `dugedel vayebel. zwuzul veruvol.`, `zazozon vowurol. zwuzul veruvol.`; parser: `pointerNewUnsaid`. Row `reserved.pointerNewUnsaid`.
- **open:** A new-one pointer copies a kind, and a conversation role, the generic pronoun or a lone *something* (`zar`) has none. Write the noun out (`dugedel`). Spellings: `zuwen vowurol. zwuzel veruvol.`, `zeyen vowurol. zwuzel veruvol.`, `zar vowurol. zwuzel vezuvel.`, `zar vowurol. zwuzer vezuvel. zwuzel vehohel.`, `zuwen vowurol. zwuzer vezuvel. zwuzel vehohel.`, `zazozon dar vayebel. zalazun dwudel vayebel.`; parser: `pointerNewSpecial`. Row `reserved.pointerNewSpecial`.
- **open:** A share is a part of an event, so it cannot be the very event it describes. Use pointer vowel `e`, `a` or `u` (`zwuzem`). Spellings: `zazozon dalazun vabuvul. zahelan dwuzom vayebel.`; parser: `pointerShareSelf`. Row `reserved.pointerShareSelf`.
- **open:** A share is a part, not a set. For the group, use **-r** (`zwuzerx`). Spellings: `zazozon dalazun vabuvul. zahelan dwuzemx vayebel.`; parser: `pointerSharePlural`. Row `reserved.pointerSharePlural`.
<!-- /generated -->

## Tag pronouns

Source: [pronouns.md](/tag-pronouns#naming-with-a-tag)

<!-- generated:unassigned-rows joins -->
- **closed ([D-71](design-decisions.md)):** Use `-l` (`zual gogozel zwal`). Spellings: `zual gogozel zwan vezuvel.`, `zuam gogozel zwan vezuvel.`, `zul gogozel zwan vezuvel.`; parser: `tagConstantBound`. Row `tagConstantBound`.
- **closed ([D-73](design-decisions.md)):** For *some cat A does not …*, write `zogozel zwal … vul`. Spellings: `zual gogozel zul zwal vezuvel.`; parser: `tagNegatedEvery`. Row `tagNegatedEvery`.
- **closed ([D-72](design-decisions.md)):** Keep the recall inside the reach (`zual gogozel zwal vezuvel thohem blarl zwar guzemel`). Spellings: `zual gogozel zwal vezuvel. zwar guzemel.`, `zual godozel zwal dogozel dwol vayebel. dwor guzemel.`, `zual gogozel zwal vayebel darl zwar vowurol. zwar guzemel.`, `zual zwal vezuvel. zwar guzemel.`; parser: `tagBoundExpired`. Row `tagBoundExpired`.
- **closed ([D-72](design-decisions.md)):** Use another tag (`zual gogozel zwal dual gogozel dwol vayebel`). Spellings: `zual gogozel zwal dogozel dwal vayebel.`, `zual godozel zwal dual gogozel dwal vayebel.`, `zual gogozel zwal vayebel thohem blarl zodozel zwal vezuvel.`; parser: `tagBoundRebind`. Row `tagBoundRebind`.
<!-- /generated -->

<!-- generated:unassigned-rows knowing -->
- **closed ([D-56](design-decisions.md)):** Spellings: `zalazun theyomwar vudurul.`, `zalazun theyomwan vudurul.`; parser: `holderSeamW`. Row `reserved.holderSeamTag`.
<!-- /generated -->

<!-- generated:unassigned-rows pronouns -->
- **closed ([D-24](design-decisions.md)):** To call someone, use their name (`yalazun`). Spellings: `ywar vowurol.`, `xwar.`; parser: `tagSlot`. Row `reserved.tagSlot.yx`.
- **open:** As for a role pointer: a tag points at a participant, and only `/z/`, `/d/`, `/b/` hold one. Put the tag on `/z/`, `/d/` or `/b/`. Spellings: `zwal vowurol. vwar.`, `zwal vowurol. gwar.`, `zwal vowurol. hwar.`, `zwal vowurol. wwar.`, `zwal vowurol. thwar.`, `zwal vowurol. glwar.`; parser: `tagSlot`. Row `reserved.tagSlot.other`.
- **open:** No job yet. Use `-l`, `-r`, `-m` or `-n`. Spellings: `zwal vowurol. zwarl veruvol.`, `zwal vowurol. zwarm veruvol.`, `zeyel zwan vowurol. zwarn veruvol.`; parser: `tagEnding`. Row `reserved.tagEnding`.
- **open:** A share is a part, not a set; after a phrase, the phrase already says how many. Write the share with no `-x`; to tag a group, tag its plural phrase (`zodozelx zwal`). Spellings: `zazozon zwal vowurol. zahelan dwamx vayebel.`, `zodozelx zwalx vowurol.`, `zodozel zogozel zam zwalx vowurol.`; parser: `tagPlural`. Row `tagPlural`.
- **open:** As on any share: a share is a part, not a set. Write the pair's share with no `-x` (`zwaom`). Spellings: `zodozel zwal zogozel zwol zam vowurol. zwaomx veruvol.`; parser: `tagPlural`. Row `reserved.tagPairPlural`.
- **open:** It already has one short form, and a second label for the same pronoun would only rename it. Leave the pronoun untagged; a resume or a role pointer takes a tag. Spellings: `zuwen zwal vowurol.`, `zalen zwal vowurol.`, `zwal vowurol. zwar zwel vowurol.`, `zeyen zwal vowurol.`; parser: `tagPronoun`. Row `tagPronoun`.
- **open:** After a two-item list it could tag the items in order or the group as one, so neither reading is guessable. Assign each tag on its own (`zodozel zwal zogozel zwol zam`). Spellings: `zodozel zogozel zam zwael vowurol.`; parser: `tagPairAssign`. Row `tagPairAssign`.
<!-- /generated -->

## Role letter + `w` + vowel + consonant

Source: [roles.md](/role-parts#content-of-the-event)

<!-- generated:unassigned-rows roles -->
- **closed ([kind indefinites](design-decisions.md#kind-indefinites)):** Use a part consonant: `z` `d` `b` `h` `g` `th` `w` `y` `x` `v`. Spellings: `zweyual vowurol.`, `zazozon veruvol hweral.`; parser: no word. Row `reserved.roleNonPart`.
<!-- /generated -->

## Say words

Source: [permission-consent.md](/permission-consent#say-words)

<!-- generated:unassigned-rows knowing -->
- **closed ([D-46](design-decisions.md)):** Permission, a ban and a requirement are say words on `/h/` (`hwuvam`, `hwuvul`, `hwuvom`). Spellings: `zazozon tholom vowurol.`, `zazozon thegul vowurol.`, `zazozon thonam vowurol.`; parser: `retiredDeonticRoot`. Row `retiredDeonticRoot`.
- **closed ([D-46](design-decisions.md)):** The speaker's own say is their part (`hwuzom`); else name whose say it is: the rules (`hwuvol`), a person (`hwuvom` with a `bl-` word), or custom (`hwuvor`). Spellings: `zuwen vowurol hwuvam.`, `zuwen vowurol hwuvam bluwen.`, `zazozon vezuyol buwen hwuvam.`, `zuwen vezuvel. zuwer vowurol hwuvam.`, `zuwen vezuvel. zwuzer vowurol hwuvam.`; parser: `saySpeaker`. Row `saySpeaker`.
- **closed ([D-78](design-decisions.md)):** The yes of someone who holds no role is `v` with a `bl-` word (`hwevam blalazun`). Spellings: `zazozon vowurol hwudam blalazun.`; parser: `sayHost`. Row `sayHost`.
- **open:** A group's say comes from a group in the clause, and no other reading is guessable. Spellings: `zazozon vowurol hwuvamx.`, `zazozon vowurol hwudamx.`; parser: `pluralOnPos`. Row `reserved.sayPlural`.
- **open:** `-n` on a say word has no reading yet, as on other closed families. Spellings: `zazozon vowurol hwuvan.`; parser: no word. Row `reserved.sayN`.
<!-- /generated -->

## Pronouns and plurality

Source: [pronouns.md](/pronouns), [plurality.md](/plurality)

<!-- generated:unassigned-rows knowing -->
- **closed ([D-68](design-decisions.md)):** Your own view needs no holder. Spellings: `zalazun theyomuwen vudurul.`, `zalazun theyomuwenx vudurul.`; parser: `holderSeamSpeaker`. Row `reserved.holderSeamSpeaker`.
- **closed ([D-42](design-decisions.md)):** A record or document is REPORTED with the source in `/b/` (`zalazun thebam blazozon vudurul.`); footage is LIVE or MEMORY with the device in `/b/`, a schedule is PLAN, and a tale is NOTIONAL. Spellings: `zazozon thegem vowurol.`, `zazozon thonom vowurol.`, `zazozon thegel vowurol.`, `zazozon thonor vowurol.`; parser: `retiredChannelRoot`. Row `retiredChannelRoot`.
<!-- /generated -->

<!-- generated:unassigned-rows endings -->
- **open:** `-rl` / `-rm` on a word that resumes no root: a pin says which sense of an earlier word you mean, and a word whose `-r` has a meaning of its own (`thagor`), a number, or a word built with `x` other than a compound has no two senses to pick from. Take out one of the two letters: `thomar` or `thomal` for `thomarl`. Spellings: `zazozon thomarl vowurol.`, `zazozon thomarm vowurol.`, `zazozon thagorl vowurol.`, `zodozel growubarl vowurol.`, `zazozon vozuyexarl.`, `alazuxerl.`, `zalazun theyomazozorl vudurul.`; parser: `pinnedEnding`. Row `reserved.pinnedEnding`.
- **open:** `-rl` / `-rm` names one sense of a root, so only a content word or a compound takes it (`zodozerl` is the dog, not the loyalty); a role pointer, a say word, a hook and a hooked join have no root with two senses. Write `-r` alone: `zwuzer` for `zwuzerl`, `hwavar` for `hwavarl`, `ar` for `arl`, `zaxar` for `zaxarl`. Spellings: `zwuzerl vowurol.`, `zazozon vezuyol blwuzerm.`, `zazozon vowurol hwavarl.`, `zazozon arl vowurol.`, `zazozon uorm vowurol.`, `zaxarl blohahal vezuvel.`, `zoxarl blohahal vezuvel.`, `zemxarm blohahal vezuvel.`; parser: no word. Row `reserved.pinnedLetters`.
<!-- /generated -->

<!-- generated:unassigned-rows pronouns -->
- **closed ([D-102](design-decisions.md)):** To say *there* of a place already named, write the hook that says where and resume the place in `/b/` (`al blohahar`). Spellings: `zazozon dohahal vayebel. zalazun vowurol hohahar.`; parser: `recastPlaceOnH`. Row `recastPlaceOnH`.
<!-- /generated -->

<!-- generated:unassigned-rows plurality -->
- **open:** An adverb, a degree word, or a linker names no group. Put `-x` on the noun whose group it is, or on the `/v/` or `/ɡ/` word for a collective act or property. Spellings: `zazozon vowurol hurolx.`, `zazozon wowurolx vowurol.`, `xahomx zazozon vowurol.`; parser: `pluralOnPos`. Row `reserved.pluralOnPos`.
- **open:** A linker's resume is the linker again, and it names no group. Write it without the `-x`: `xahor` for `xahorx`. Spellings: `zalazun vuvuvul. xahom zazozon veruvol. xahorx zahelan vehohel.`, `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel. xahorx zalazun vezuvel.`; parser: `pluralOnPos`. Row `reserved.pluralLinkerAgain`.
- **closed ([D-37](design-decisions.md)):** Put the group on the holder (`theyomazozonx`), or on the subject. Spellings: `zazozon thomamx vowurol.`; parser: `pluralOnPos`. Row `reserved.pluralStance`.
- **open:** An interjection addresses no one. Turn the kind into a title in `-n` and call it (`yogozenx`). Spellings: `yogozelx.`, `yogozemx.`; parser: `pluralInterjection`. Row `pluralInterjection`.
<!-- /generated -->

<!-- generated:unassigned-rows topic -->
- **open:** The topic pronoun is the topic itself, so there is nothing to set or return to. To set the same topic afresh, name it again with `xazozor`; for the topic in a role write `zalen`, `dalen` or `balen`. Spellings: `xalen.`, `xaler.`, `zaler vowurol.`, `xazozon zaler vowurol.`, `xazozon daler vayebel.`, `xazozon zalen baler vayebel.`; parser: `topicOfTopic`. Row `topicOfTopic`.
<!-- /generated -->


## Name instances (`-ln`)

Source: [proper-names.md](/proper-names#name-instance--ln)

<!-- generated:unassigned-rows endings -->
- **open:** **-ln** names one thing that fills a role, and these slots take no participant. Put the `-ln` word on `/z/`, `/d/` or `/b/`, or use `-n` on `/ɡ/` to put a noun in the brand (`zebahel gazozon`). Spellings: `gazozoln`, `vazozoln`, `hazozoln`, `wazozoln`, `thazozoln`; parser: `nameInstanceSlot`. Row `reserved.nameInstanceSlot`.
- **open:** **-ln** names one thing a name applies to. A join word closes a list or stands for a member of one, and as a name it takes `-n` and names the whole list (`dan`), so it has no one thing for `-ln` to pick. Put `-ln` on the noun that names the thing (`dazozoln`); a join word ends in `-l`, `-m`, `-n` or `-r` (`dal`). Spellings: `daln`, `zaeln`, `haln`, `thuoln`, `zazozon vowurol daln.`, `zazozon waeln guzemel.`; parser: `joinNameInstance`. Row `reserved.joinNameInstance`.
<!-- /generated -->

## Holder seams

Source: [holder.md](/holder#naming-a-holder)

<!-- generated:unassigned-rows knowing -->
- **open:** A holder on NOTIONAL (an imagined scene as someone else sees it) has no reading yet. Spellings: `zalazun theyumazozon vudurul.`; parser: `holderHost`. Row `reserved.holderHostNotional`.
<!-- /generated -->

## Identity (`IDENTITY`)

Source: [predication.md](/predication)

<!-- generated:unassigned-rows predication -->
- **closed ([D-33](design-decisions.md)):** To describe the noun after it, use `gl-` (`zazozon vayebel glonumul dodozel.`). Say a state in its own sentence (`zalazun gadamul. zalazur vudurul.`), with `herom blarl`, or with the adjective as a verb under `thewom`; a side word that places the act goes on `/h/` (`habuhol blodozel`). Spellings: `zalazun vudurul gadamul.`, `zodozel vudurul gadamul.`, `zalazun vudurul or gadamul.`, `zazozon vayebel gonumul dodozel.`, `vowurol gonumul zodozel.`, `zalazun vudurul gadamul blazozon.`, `vowurol gelazem guzemel gal zodozel.`, `zazozon vayebel darl zalazun vudurul gadamul.`, `zazozon vowurol gadamul xal zalazun vayebel.`; parser: `predicateAfterVerb`. Row `predicateAfterVerb`.
- **closed ([D-33](design-decisions.md)):** Put it right after its noun (`zazozon guzemel hadurom vowurol.`), or say it in a second sentence (`zazozon guzemel. zazozor hadurom vowurol.`). Spellings: `zazozon huzugom guzemel vowurol.`, `zodozel gragel ar grazal vowurol.`, `zazozon vayebel dodozel huzugom gelazem.`, `zazozon hadurom guzemel gelazem gal vowurol.`, `zazozon vayebel darl zalazun hadurom gadamul vudurul.`; parser: `predicateSetOff`. Row `predicateSetOff`.
- **closed ([D-33](design-decisions.md)):** Write `gorel` (or `gorem` for basically the same). No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `reserved.identityEnding`.
<!-- /generated -->

## Closed-root endings

Source: [causation.md](/because-and-iff#choosing-a-hinge), [relations.md](/relations), [dependents.md](/dependents#dependent-clauses), [knowing.md](/residue-and-former#residue)

<!-- generated:unassigned-rows knowing -->
- **closed ([D-85](design-decisions.md)):** Spellings: `zazozon wohevem yamul.`, `zalazun wohevem vudurum.`, `wohevem yel zazozon vowurol.`; parser: `unpickedHost`. Row `unpickedHost`.
- **closed ([D-87](design-decisions.md)):** Spellings: `zahelan wohevem thomal vagamul.`, `zahelan wohevem thomar vagamul.`, `zazozon vezuyol darl gohevem zalazun vehohel.`; parser: `unpickedEnding`. Row `unpickedEnding`.
- **closed ([D-86](design-decisions.md)):** Spellings: `zalazun wohevem welazem gonumul.`, `zalazun wohevem wohalal gonumul.`, `zalazun wohevem gonumum.`; parser: `unpickedContent`. Row `unpickedContent`.
<!-- /generated -->

An **-r** grade on a closed root without its own **-r** would take away the live whole-stem resume ([design-decisions § Closed-root endings](design-decisions.md#closed-root-endings)). **-l** on a closed root follows its family. On words that take a B (hooks, same-role words, clause hinges) it is the closed ending, *B is the whole of it*, except *because* (`thahul`, *broke a norm*). It is the settled end of the [settled-to-passing scale](/knowing#settled-to-passing) on the phasals and channels (`havel`, `ubol`).

- **closed (closed-root -r):** clause-hinge **-r** as a grade on *iff* (`ewu`), *although* (`eze`), *while* (`ero`), *before* (`aba`), *after* (`ala`), *until* / *by* (`aru`), and the result hinge (`aho`).
- **closed (closed-root -r):** clause-hinge **-r** as *one of several* on *if* (`thoher`), *only if* (`theber`) and *so that* (`hovar`). The resume is the only route to *in that case* (`thoher`); *partly because* is `thahur`.
- **closed (closed-root -r):** CAUSE **-r** as *one contributing push* (`thewor`); RESIDUE and FORMER **-r** as *for now* (`tharar`, `thelar`); likeness **-r** as *a bit like* (`hewer`, `gewer`).
- **open:** clause-hinge **-l** on *until*, *by*, *before*, *after*, *so* (result), *although* and *whereas*. The closed reading meets no English job on these.
- **open:** CAUSE **-l** as *compel* (`thewol`). **-l** is not guessable here, and refused consent plus CAUSE ([consent](/permission-consent#consent)) says more: it names whose will was overridden.
- **open:** RESIDUE and FORMER **-l** (`tharal`, `thelal`). Two guesses compete: *for good*, the settled end, as on the phasals and channels (`havel`, `ubol`), and *strongest*, which no live **-l** reads (the likeness `hewel` is the closed ending).
- **open:** **-l** on exchange (`eha`), proxy (`ane`), the of-relations, the locatives, stimulus (`oyo`), and *respectively* (`uba`). *Strongest* is the only guess, and none of these has needed it (*exactly between*?).

## Stand-ins and dependents

Source: [dependents.md](/stand-in-vowels#stand-in)

<!-- generated:unassigned-rows endings -->
- **open:** `-rn` on a word with a root or a number: on a stand-in it names the kind of content the next sentence is (`varn` *states that*), and a root or a number says nothing of a next sentence. Take out one of the two letters: `zodozen` (a name) or `zodozer` (the dog again) for `zodozern`. Spellings: `zodozern vowurol.`, `zazozorn vowurol.`, `zuwern vowurol.`, `zazozon vozuyern.`, `zazozon vozuyexarn.`, `zazozon gelazern.`, `zazozon hewern vowurol.`, `zodozel gragern vowurol.`, `zanaxalazurn vowurol.`, `zodozernx vowurol.`, `odozern.`; parser: `standInEnding`. Row `reserved.standInEnding`.
<!-- /generated -->

<!-- generated:unassigned-rows dependents -->
- **open:** A stand-in takes no plural `-x`: it stands for what a sentence says, which is not a group. Take out the `x`: `darth` for `darthx`. Spellings: `zazozon vezuyol darthx.`, `zarthx gunugem.`, `zazozon vowurol hewem blorthx.`; parser: no word. Row `reserved.standInBackPlural`.
- **open:** The sentence after a stand-in needs a noun or a verb, except a lone sake word: a lone stance there adds nothing (`thezem blarl hwavul` says what `uom hwuvul` says). Give the dependent a claim with a verb (`zalazun vehohel thahum blarl thevemem zazozon vowurol.`). Spellings: `zazozon vowurol thezem blarl hwavul.`, `zazozon vowurol thahum blarl thevemem.`, `zazozon vowurol thahum blarl. thevemem.`, `zazozon vowurol thahum blarl. hwuvol.`; parser: `dependentStanceOnly`. Row `dependentStanceOnly`.
- **closed ([D-64](design-decisions.md)):** Purpose is the `/th/` hinge `thovam` (`zazozon vowurol thovam blarl zalazun vehohel.`). Spellings: `zazozon vowurol hovam blarl zalazun vehohel.`, `zazozon vowurol hovam blozulul.`; parser: `retiredPurposeHinge`. Row `retiredPurposeHinge`.
- **closed ([D-64](design-decisions.md)):** A letterless same-role `ovam`: the letter of a `/th/` relation says whose aim it is, so a form without it drops the meaning. Purpose is `thovam` (`zazozon vowurol thovam blarl zalazun vehohel.`). Spellings: `zazozon ovam vowurol.`; parser: `citationInClause`. Row `reserved.sameRolePurpose`.
- **closed ([D-76](design-decisions.md)):** *Despite* + a noun is `thezem` + a `bl-` noun (`zazozon vowurol thezem blalazun.`); `hezem blarl` is *whereas*. Spellings: `zazozon vowurol hezem blalazun.`, `zazozon vowurol hezem bl_7.`, `zazozon vowurol hezem blrogel.`, `zazozon vowurol hezem blozulul.`, `zazozon vowurol hezem blrubaxezuyol.`; parser: `retiredDespiteHinge`. Row `retiredDespiteHinge`.
- **closed ([D-32](design-decisions.md)):** For *such*, use whole-stem `-r`; for *like that*, `hewem blarth`. Spellings: `garl`, `garth`, `garm`, `garn`, `gaern`, `zazozon gaorn vowurol.`; parser: `standInRole`. Row `standInRole`.
- **open:** Not guessable: a sentence filling an adverb slot could be its manner, its time, or its condition. For *such*, use whole-stem `-r`; for *like that*, `hewem blarth`. Spellings: `harth`, `tharn`, `warl`, `harl`, `thorm`, `hurm`, `worth`, `thern`, `haern`, `thuorn`, `zazozon waern vowurol.`, `zazozon vowurol huarn.`; parser: `standInRole`. Row `reserved.standInRole.hwth`.
- **open:** Not guessable: a verb standing for a sentence could be *does so*, *says so* or *is so*. For *does so*, say the verb again; for *says so*, a say verb with `darth` (`zazozon vezuyol darth.`). Spellings: `varl`, `varm`, `varth`, `vorl`, `verth`, `vaorl`, `zalazun vehohel. zazozon varth.`; parser: `standInRole`. Row `reserved.standInRole.verb`.
- **closed ([D-82](design-decisions.md)):** To open a sentence, use the act word (`yal`) or the clause join (`xal`); to point back at what was said, a stand-in on `/z/` `/d/` `/b/` (`zazozon vezuyol darth.`). Spellings: `yarl`, `yarth`, `yarn`, `xarth`, `xarn`, `xurth`, `yarm`, `yorl`, `xaorn`, `xaerth`, `yaerth`, `yarl zazozon vowurol.`, `zazozon vowurol. xarth zalazun vehohel.`; parser: `standInRole`. Row `reserved.standInRole.yx`.
- **closed ([D-82](design-decisions.md)):** For clause *and*, use the clause join `xal` or `xan` (`zazozon vowurol xal zalazun vehohel.`). Spellings: `xarl`, `xorl`, `xerl`, `xurl`, `xarm`, `xorm`, `xerm`, `xurm`; parser: `standInClause`. Row `standInClause`.
- **open:** Two vowels name a kind of content only on `-rn` (`daorn` *a confirmation*). With `-rl`, `-rm` or `-rth` the word could stand in for content of that kind, or be the join word with a stand-in's ending; neither is guessable. For *that …*, use a stand-in with one vowel (`darl`, `blarl`), and to point back, one in `-rth` (`darth`); to name the kind of content, a word in `-rn` (`daorn`); to close a list, the join word on its own ending (`dael`). Spellings: `blaerl`, `blaorl`, `blaerm`, `bluerl`, `bluarl`, `daerl`, `zoerm`, `gaerl`, `haorl`, `waerl`, `thuorl`, `xaerl`, `daerth`, `blaerth`, `zuorth`, `gaerth`, `thoerth`, `zazozon vehohel hewem blaerth.`, `zalazun vehohel. zazozon vezuyol daerth.`, `zazozon vehohel hewem blaerl.`, `zazozon vayebel dalazun dedudal daerl.`, `verulal theyol blaerl zugalal gagulel.`; parser: `standInSeries`. Row `reserved.standInSeries`.
- **open:** The page teaches five two-vowel words in `-rn`. A sixth would follow the polar word `yoel` (*I won't answer*), but what its next sentence would be, the question passed on or the answer withheld, is not guessable. For a speech act, use a taught word in `-rn` (`vaorn`, `vuern`); for a tie, the join word on its own ending (`voel`). Spellings: `voern`, `doern`, `zoern`, `boern`, `goern`, `hoern`, `thoern`, `zazozon vayebel vehohel voern.`, `zazozon woern guzemel.`; parser: `standInNamedSeries`. Row `reserved.standInNamed.oe`.
- **closed ([D-100](design-decisions.md)):** Put the person told before the verb (`zazozon balazun varn zalazun vehohel.`). Spellings: `zazozon varn balazun zalazun vehohel.`, `zazozon varn balazun varal.`, `zazozon balazun varn bahelan zalazun vehohel.`, `zazozon varn barl zalazun vehohel.`; parser: `standInVerbRecipient`. Row `standInVerbRecipient`.
<!-- /generated -->

<!-- generated:unassigned-rows causation -->
- **open:** Two hinges in a row, other than `thebem thahum` (*only because*) and `thezem thohem` (*even if*), whatever follows the second, and a hinge right before CAUSE: no page says what such a stack means yet. Stack only `thebem thahum` (*only because*) or `thezem thohem` (*even if*), and put CAUSE before the hinge, `thewom` + hinge (`thewom thahum`). Spellings: `zazozon vowurol thahum thebem blarl zalazun vezuvel.`, `zazozon vowurol thohem thahum blarl zalazun vezuvel.`, `zazozon vowurol thebem thohem blarl zalazun vezuvel.`, `zazozon vowurol thohel thahum blarl zalazun vezuvel.`, `zazozon vowurol herol thahum blarl zalazun vezuvel.`, `zazozon vowurol thahum theyom blarl zalazun vezuvel.`, `zazozon vowurol thahum thebem blerulal.`, `zazozon vowurol thohem thebem blerulal.`, `zazozon vowurol herol thahum blerulal.`, `zazozon vowurol thahum thebem.`, `zerulal gahum gebem blugalal.`, `zalazun vobuvul thahum thewom blavulul.`; parser: `hingeStack`. Row `hingeStack`.
<!-- /generated -->

## Sentence linkers (`/x/`)

Source: [dependents.md](/sentence-linkers#sentence-linkers)

<!-- generated:unassigned-rows dependents -->
- **open:** A linker with no clause after it: a linker joins the last sentence to the one it starts, so alone it links to nothing, and *however* as a reply of its own has not come up. The clearing linkers `xevewom` and `xavedam` stand alone, since clearing the topic is a move of its own. Follow the linker with the clause it links (`zalazun veruvol. xezem zazozon vowurol.`). Spellings: `zalazun veruvol. xezem.`, `zalazun veruvol. xrodol.`; parser: `linkerAlone`. Row `linkerAlone`.
- **open:** Your own name with an offer of time (`azozoxan`) before a linker or a topic word: a linker needs the sentence right before it, and the offer stands between. Say the offer first, with its own period (`azozoxan. xezem zazozon vowurol.`). A call with an offer (`yalazuxan`) is a `/y/` turn word, so it may come before one. Spellings: `zalazun veruvol. azozoxan xezem zazozon vowurol.`, `zalazun veruvol. azozoxan xodozel zazozon vowurol.`; parser: `linkerMidSentence`. Row `reserved.offerBeforeLinker`.
- **open:** Firm `-l` on *meanwhile*, *next* and *by the way*. Not guessable: firmness fits a link that can hold more or less surely (*it follows that*, *nevertheless*, *on the contrary*), and these three claim no such link. Their `-l` spellings (`xugorol`, `xevewol`, `xavedal`) are topic words, as `-l` is on any other root. Keep `-m` on these three (`xugorom`, `xevewom`, `xavedam`). No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `reserved.firmLinker`.
- **closed ([D-90](design-decisions.md)):** Join the clauses in one sentence with `xel`, `xem`, `xen` or `xaen`, the joined clause first when a stand-in comes before: `zahelan veruvol xel zazozon vowurol.`. Spellings: `zazozon vowurol. xel zalazun veruvol.`, `zazozon vowurol. xem zalazun veruvol.`, `zazozon vowurol. xer zalazun veruvol.`, `zazozon vowurol. xen zazozor veruvol.`, `zazozon vowurol. xaen zazozor veruvol.`, `zazozon vehohel. xahom xen zazozor vowurol.`, `zazozon vehohel. xodozel xel zalen veruvol.`; parser: `choiceJoinOpens`. Row `choiceJoinOpens`.
<!-- /generated -->

- **closed (D-32):** a linker and a topic word in one sentence (`xezem xazozon …`).

## Turn words (`/y/`)

Source: [speech-moves.md](/firm-soft#firm-or-soft-act), [stacked act words](/more-turn-words#stacked-acts), [describing a call or reaction](/more-turn-words#describe-turn-word), [questions.md](/polar-inventory#polar-endings)

<!-- generated:unassigned-rows knowing -->
- **closed ([D-77](design-decisions.md)):** Leave MAY off a command and give the command as it is (`yol vowurol.`). Spellings: `yol thomam vowurol.`, `yol thomal vowurol.`, `yol thomar vowurol.`, `yom thomam vowurol.`, `yur thomam vowurol.`; parser: `directiveMay`. Row `directiveMay`.
- **closed ([D-77](design-decisions.md)):** An order is not a claim: soften it with the act word, and use REPORTED only for an order you pass on (`yol vowurol thebam.`). Spellings: `yol vowurol thugem.`, `yol vowurol thevum.`, `yom vowurol thubom.`, `yur vowurol theyom.`, `yol vowurol thanam.`, `yul vowurol thabem.`, `yor vowurol thugel.`; parser: `directiveChannel`. Row `directiveChannel`.
<!-- /generated -->

<!-- generated:unassigned-rows speech -->
- **closed ([closed root endings](design-decisions.md#closed-root-endings)):** On `/y/`, `-n` calls someone: give the act word `-l`, `-m` or `-r`. Spellings: `yan.`, `yen.`, `yon.`, `yun.`, `yaon.`; parser: `turnSeriesCall`. Row `turnSeriesCall`.
- **open:** No page says what a statement, command or prohibition word does with no body, alone or before a second act word: nothing is stated, ordered or forbidden. Only a question word with no body has a reading (`yel.`, *Huh?*; `yel yel.`, *What?!*). Give the act its body (`yol vowurol.`, `yul vowurol.`), or answer with a polar word (`yaol.`, `yuol.`). Spellings: `yal.`, `yol.`, `yul.`, `yam.`, `yel zazozon vowurol. yal.`, `yom vowurol zayan. yal.`, `yalazun yol.`, `yal yal.`, `yal yel.`, `yol yel.`, `zazozon vowurol th(yul).`; parser: `actNoBody`. Row `actNoBody`.
- **closed ([closed root endings](design-decisions.md#closed-root-endings)):** Ask with `yel` and give both bodies, or use a for-now act word (`yar`, `yer`, `yor`, `yur`). No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `actFillAsk`.
- **open:** The person called is not more or less called. Grade a reaction with `/w/`; a call takes no degree word (`yalazun.`, or an adjective with `gl-`: `glolamam yalazun.`). Spellings: `welazem yalazun.`; parser: `turnWordModifier`. Row `turnWordModifier`.
- **open:** A number cheer already carries its own size, and a span's inside is not graded. Leave a number cheer or a `/y/` span bare. Spellings: `yrawagel gelazem.`, `glolamam yrawagel.`, `welazem yrawagel.`, `welazem y<abc>.`, `y<abc> gelazem.`; parser: `turnWordBare`. Row `turnWordBare`.
- **open:** Firm and soft already grade the act, and the polar word has its own strengths. Grade the act with its ending (`yom`, `yor`), not with `/w/`. Spellings: `welazem yel zazozon vowurol.`, `welazem yaol.`; parser: `turnMidSentence`. Row `reserved.wOnActOrPolar`.
- **closed ([D-59](design-decisions.md)):** Put nothing between the two act words; a call, a reaction or a hook goes before the first. Spellings: `yel al yol zazozon vowurol.`; parser: `turnMidSentence`. Row `reserved.betweenStackedActs`.
- **closed ([D-59](design-decisions.md)):** Keep two act words: the real act, then how it sounds (`yul yul vowurol.`). Spellings: `yul yul yul vowurol.`, `yel yol yal zazozon vowurol.`; parser: `actStackThird`. Row `actStackThird`.
- **closed ([D-43](design-decisions.md)):** Say who or what you react to with a hook and `/b/` (`yohumal ol blazozon.`); a `/b/` right after a call or a reaction starts the body as the one who receives (`yalazun bazozon vezuyol.`). Spellings: `yohumal bazozon.`, `yalazun bazozon.`; parser: `shortReplyNoSentence`. Row `reserved.bOnTurnWord`.
<!-- /generated -->

<!-- generated:unassigned-rows questions -->
- **closed ([D-31](design-decisions.md)):** An answer and a question are two turns: end the answer with a period (`yaol. yel zazozon vowurol.`). Spellings: `yael yal.`, `yaol yel zazozon vowurol.`, `yaol yuol yaol.`, `yael yuel yaol.`, `yaol yalazun yuol.`, `yaol yal zazozon vowurol.`; parser: `polarOrder`. Row `polarOrder`.
- **closed ([D-31](design-decisions.md)):** For a throwaway *And you?* after a sentence, ask `yel zazozon zam.`, which leaves the topic where it was. Spellings: `yel xazozon.`, `yem xazozon.`, `zahelan vowurol. yel xazozon.`, `yel xazozor.`; parser: `topicOnlyQuestion`. Row `reserved.topicOnlyQuestion`.
- **open:** The check-back asks about the sentence before it and is a turn of its own; a body after it would be a second move in the same turn, and no question has asked for one. End the check-back with a period (`zazozon vowurol. yel yaol.`). Spellings: `yol yael zazozon vowurol.`, `yel yaol zazozon vowurol.`, `zazozon vowurol. yel yael zazozon vowurol.`, `yal yaol zazozon vowurol.`; parser: `checkBackBody`. Row `checkBackBody`.
<!-- /generated -->

<!-- generated:unassigned-rows spans -->
- **open:** A mention or an aside under `/y/`: a mention talks about a word and an aside comments on the sentence, so neither calls nor reacts. Call or react with an opaque span or a cite (`y<Wow>.`, `y[odoze].`). Spellings: `y(odoze).`, `y(zalazun vezuvel).`, `glegol y[odoze].`, `glegon y[odoze].`, `glegol y<abc>.`, `glegol y@<Sam>.`, `glegon y@[azozon alazun].`, `welazem glegol y[odoze].`; parser: `ySpanType`. Row `ySpanType`.
<!-- /generated -->

- **closed (D-77):** MIRATIVE on the clause of a command, request or prohibition (`themem`, `themel`, `themer` after `yol` / `yom` / `yor` / `yul` / `yum`). An order is not news. Parser: `directiveMirative`.

## Spans

Source: [spans.md](/spans)

<!-- generated:unassigned-rows spans -->
- **open:** An aside under `/z/` `/d/` `/b/` `/v/` (`d(…)`), or a cite, opaque or mention under `/th/` (`th[…]`): an aside comments and fills no slot of the verb, and no job has asked for a quoted or foreign stance word. Put an aside under `/th/`, `/ɡ/`, `/w/` or `/h/`, and a quoted or foreign phrase in a role slot, an aside or a `/y/` interjection. Spellings: `zazozon d(zalazun vezuvel) vayebel.`, `z(odoze) vezuvel.`, `zazozon b(odoze) dodozel vayebel.`, `zazozon v(odoze).`, `zazozon vezuvel th[odoze].`, `zazozon vezuvel th<abc>.`, `zazozon vezuvel glegol th[odoze].`; parser: `spanSlot`. Row `reserved.spanSlot`.
- **open:** An aside under `/x/` (`x(…)`): an aside comments and sets no topic. Set a topic with a cite or opaque span (`x[odoze]`), not an aside. Spellings: `x(odoze) zazozon vezuvel.`; parser: `spanSlot`. Row `reserved.spanSlotTopicAside`.
- **open:** A span resume (`d[=]`): the shape is not guessable, and a span is an ordinary noun for role pointers (`dwuder`). Resume a span with a role pointer, as any noun (`dwuder`). Spellings: `zazozon d[=] vayebel.`; parser: no word. Row `reserved.spanResume`.
- **closed ([cite wording](design-decisions.md#cite-wording)):** Write each close mark once, just inside the closing bracket (`d[abezum#]`), and quote a foreign word in `<…>`. Spellings: `zazozon d[abezum##] vezuyol.`, `zazozon d[abezum#|#] vezuyol.`, `zazozon d[abe|zum] vezuyol.`, `zazozon d[abe#zum#] vezuyol.`, `zazozon vowurol th(hugowul##).`; parser: `closeMarkStray`. Row `closeMarkStray`.
- **closed ([cite wording](design-decisions.md#cite-wording)):** Mark faulty or cut-off wording `#` (`d[tree#]`), or quote a foreign word in `<…>` (`d<tree>`). Spellings: `zazozon d[tree] vezuyol.`, `zahelan d[hello > there] vezuyol.`, `zahelan d[count > 1] vezuyol.`, `zazozon d[abez] vezuyol.`, `y[Wow].`, `zazozon d[ zalazun d[tree] vezuyol #] vezuyol.`; parser: `citeNotAgeben`. Row `citeNotAgeben`.
- **closed ([cite wording](design-decisions.md#cite-wording)):** Write a foreign word in `<…>` inside the aside (`th(<tree>)`), or mark faulty or cut-off wording `#` (`th(tree#)`). Spellings: `zazozon vowurol th(tree).`, `zodozel g(tree) vowurol.`, `zazozon d[ azozon th(tree) ] vezuyol.`; parser: `asideNotAgeben`. Row `asideNotAgeben`.
- **open:** `~` goes before `^@`, never after it. Write `d~^@[…]` for `d^@~[…]`. Spellings: `zalazun varuyol d^@~[onuren alazun].`, `zalazun d^@~<iPhone> vayebel.`; parser: no word. Row `reserved.spanMarkOrder`.
<!-- /generated -->

- **open:** a resume pronoun for a span in a `/v/` slot (`v[vezohul]`). A verb span echoes wording, so there is no stem to resume.

## Values and sakes

Source: [sakes.md](/sakes)

<!-- generated:unassigned-rows sakes -->
- **open:** A sake stance is one vowel, and two vowels after `th` have no reading as a stance. Write one stance vowel after `th`: `a` for serves, `u` for detracts from. Spellings: `zazozon guwathaol.`, `zazozon vezuyol thuwathaom.`; parser: `sakeStackedVowel`. Row `sakeStackedVowel`.
- **open:** A sake word is a stance on a belonging, an unowned noun, or the clause, and these slots are none of those. For *walks healthily*, use the clause stance (`thobatham`). Spellings: `zuwatham vezuyol.`, `zazozon vezuyol duwatham.`, `zazozon vezuyol buwatham.`, `zazozon vuwatham.`, `zazozon vezuyol huwatham.`, `xuwatham zazozon vezuyol.`, `yawetham zazozon vowurol.`; parser: `sakeSlot`. Row `reserved.sakeSlot`.
- **closed ([D-36](design-decisions.md)):** End the sake word in `-l`, `-m` or `-r`. Spellings: `zazozon vezuyol thuwathan.`, `zewal gawethan.`, `zewal wawethan goyom.`; parser: `sakeEnding`. Row `reserved.sakeEnding`.
- **open:** A sake word's ending is one letter on the scale of how long the effect lasts, and `-rl`, `-rm` and `-rn` name no step of it. End the sake word in `-l`, `-m` or `-r`. Spellings: `zazozon vezuyol thuwatharn.`, `zazozon vezuyol thuwatharl.`, `zazozon vezuyol thuwatharm.`, `zewal gawetharl.`; parser: `sakeEnding`. Row `reserved.sakeEndingAfterR`.
- **open:** Its endings are the warrant for a move, and a noun is not a move. For what a noun is for, use `tho` (`gawethom`). Spellings: `zewal gawethel.`, `zewal wawethel goyom.`; parser: `prescriptionSlot`. Row `reserved.prescriptionSlot`.
<!-- /generated -->

<!-- generated:unassigned-rows feelings -->
- **closed ([feeling words](design-decisions.md#feeling-words)):** The one `bl-` is the landmark or whose stake. Say someone else's stake in a sentence of its own, on a plain sake word, then your feeling (`thunathul blazozon. thudathumoem blazozon.`). Spellings: `thudathumem blazozon blalazun.`, `thawethamam blazozon blalazun.`; parser: `blNoHost`. Row `reserved.feelingSecondBl`.
<!-- /generated -->

- **open:** forced listener / third-person possessives on sake ascription. A `/ɡ/` sake already means the speaker's belonging ([personal possession](/sakes#personal-possession)); anyone else's noun is **`goyom`** or ownership (`gegunum`), so a second possessive reading would compete.

## Role-letter structure

Source: [clause.md](/clause)

<!-- generated:unassigned-rows residue -->
- **closed ([D-76](design-decisions.md)):** NOT YET is `/th/`: `thelom` (`zazozon thelom vowurol.`). Spellings: `zazozon helom vowurol.`, `zazozon helol vowurol.`, `zazozon helor vowurol.`; parser: `retiredNotYet`. Row `retiredNotYet`.
<!-- /generated -->

<!-- generated:unassigned-rows clause -->
- **closed ([D-22](design-decisions.md)):** Put the relation word in `/ɡ/`, `/h/` or `/th/` right before it (`hewem blazozon`), or write the recipient as a plain `/b/` (`balazun`). Spellings: `zazozon varal blazozon.`, `zodozel blazozon vowurol.`, `zrowubal blazozon vowurol.`, `zodozel dogozel blazozon vayebel.`, `zodozel vowurol blazozon.`, `zodozel welazem blazozon vowurol.`; parser: `blNoHost`. Row `reserved.blAfterRole`.
- **open:** It completes the word before it, and that word names no relation. The recipient is a plain `/b/` (`balazun`). Spellings: `blazozon zodozel vowurol.`, `zazozon daral varal balazun blodozel.`, `blazozon.`, `zazozon el blohahal blezahol bal blal.`, `zazozon { hogugem zodozel gelazem } blazozon vowurol.`; parser: `blNoHost`. Row `reserved.blNoHost`.
- **open:** Every item of the hosted slot takes `bl-`. Write each item with `bl-` (`hewem blodozel blogozel bal`). Spellings: `hewem blodozel bogozel bal`, `zazozon hewem blodozel bogozel bal vowurol.`, `zazozon hewem blodozel bogozel bal vezuvel.`, `zazozon hewem bl@<Sam> b@<Ann> bal vezuvel.`, `zazozon vowurol el bl@<Sam> b@<Ann> bal.`; parser: `blListItem`. Row `blListItem`.
- **open:** No job: a noun modifying a noun is mid-word `x`, an event root on `/ɡ/` or in `gl-` is already an act in progress, `/h/` and `/th/` already go anywhere, and `/w/` already sits before its host. Join a noun to a noun with mid-word `x`, and write `/h/`, `/th/` and `/w/` words plain. Spellings: `zlodozel vowurol.`, `zodozel dlogozel vayebel.`, `zodozel vlowurol.`, `zodozel hlodurom vowurol.`, `thlevemem zodozel vowurol.`, `zodozel wlelazem gonumul vowurol.`; parser: no word. Row `reserved.leanL`.
- **open:** `/w/` before `/z/`, `/d/`, `/b/`, or `/v/` is not guessable: *very* on a verb could mean how intensely, how often, or how fully, and an `/h/` adverb says which (a degree word before a manner adverb); degree on a noun goes through an adjective. Grade an `/h/` adverb (`zodozel welazem hadurom vowurol.`), or the noun's `/ɡ/` word (`zodozel welazem gonumul vowurol.`). Spellings: `zodozel welazem dogozel vayebel.`, `zodozel welazem vowurol.`, `zazozon daral varal welazem balazun.`, `zazozon wewom vowurol.`, `zazozon zol wrodol.`, `zazozon wamezem vowurol.`, `welazem zodozel vowurol.`, `glonumul welazem zodozel vowurol.`, `zazozon vowurol werulal hal.`, `zazozon vowurol werulal hual.`, `zazozon vowurol werulal har.`; parser: `wNoHost`. Row `wNoHost`.
- **open:** A plain `/ɡ/` ahead of every noun in a clause with a verb: a plain `/ɡ/` describes the noun before it, and the `gl-` word puts an adjective first. Right after a topic word it describes that word's noun, and is no part of the clause. To put the adjective first, use `gl-` (`glonumul zodozel vowurol.`). Spellings: `gonumul zodozel vowurol.`, `zahelan vezuvel. xahom gonumul zodozel vowurol.`, `zahelan vezuvel. xahom zahelan veruvol. xahor gonumul zodozel vowurol.`, `yel gonumul zodozel vowurol.`, `thomam gonumul zodozel vowurol.`; parser: `predicateBeforeNoun`. Row `predicateBeforeNoun`.
- **open:** A `gl-` adjective with no noun after it: it describes the next noun, and there is none. An adjective on the noun before it is a plain `/ɡ/` word (`zodozel gonumul`). Spellings: `zazozon vowurol hewem glelazem blazozon.`, `zazozon globulol.`, `zazozon dedavol globulol vayebel.`, `zodozel glonumul.`, `zodozel gl<rouge>.`, `zazozon vowurol gl<rouge>.`, `glewem zodozel blazozon vowurol.`; parser: `glNoNoun`, `blNoHost`. Row `glNoNoun`.
<!-- /generated -->

<!-- generated:unassigned-rows dependents -->
- **closed ([D-81](design-decisions.md)):** Say the sentence it reads first (`zalazun veruvol. yaol.`), or leave the word out. Spellings: `yaol.`, `yuol zazozon vowurol.`, `xezem zazozon vehohel.`, `om zazozon vehohel.`, `er al zazozon vehohel.`, `yel xavedam zawan vebal.`, `xan zazozon vowurol.`, `azozon. zalazun veruvol. azozon. yaol.`, `azozon. zalazun veruvol. azozon. xezem zazozon vehohel.`, `azozon. zalazun veruvol. azozon. al zazozon vehohel.`; parser: `linkerNoSentence`. Row `linkerNoSentence`.
<!-- /generated -->

<!-- generated:unassigned-rows predication -->
- **open:** No claim and no short reply. Give the clause a verb: existence is `zalazun vuzuvem thudathumum.`. Spellings: `zalazun thudathumum.`; parser: `feelingNounNoVerb`. Row `reserved.feelingNounNoVerb`.
<!-- /generated -->

<!-- generated:unassigned-rows questions -->
- **closed ([D-65](design-decisions.md)):** A word with no role letter stands only as a sentence of its own: give it its role letter in a clause (`zazozon vowurol zazozol.`) or write it alone (`azozon.`). Spellings: `zazozon vowurol azozol.`; parser: `citationInClause`. Row `citationInClause`.
- **closed ([D-65](design-decisions.md)):** A bare answer is one noun phrase; for more, keep the letters (`zazozon zahelan zal.`). Spellings: `azozon ewem ahelan.`, `azozon ahelan al.`, `azozon odozel.`; parser: `citationFragmentOnePhrase`. Row `citationFragmentOnePhrase`.
- **open:** A request needs one action, and a bare noun does not name it. Give a command a verb (`yol vowurol.`), or answer with `yal azozon.`. Spellings: `yol azozon.`; parser: `citationTurn`. Row `citationTurn`.
<!-- /generated -->

<!-- generated:unassigned-rows spans -->
- **open:** A `}` with no `{` before it: the page teaches braces only as a pair. Put a `{` before the chunk the `}` closes, or drop the `}`; in a cite, `#` just inside the closing bracket marks the wording as faulty. Spellings: `zazozon hogugem zodozel } vayebel.`, `zazozon { hogugem dodozel } vayebel } .`, `zazozon d[zalazun vayebel hogugem dodozel } ] vezuyol.`, `zazozon d[zalazun vayebel hogugem dodozel } |] vezuyol.`; parser: `islandStrayClose`. Row `islandStrayClose`.
<!-- /generated -->

<!-- generated:unassigned-rows fill-ask -->
- **closed ([D-79](design-decisions.md)):** A blank answer keeps its blank's letter. Spellings: `yel bar zahelan vowurol. zazozon.`, `yel war guzemel zazozon. hanurul.`, `yel war guzemel zazozon. hal.`, `yel har zahelan vowurol. gelazem.`, `yel bar zahelan vowurol. hanurul.`, `yel hewem blar zazozon vowurol. hadurom.`, `yel hewem blar zazozon vowurol. hadowem bladozal.`; parser: `replyLetterMismatch`. Row `replyLetterMismatch`.
- **closed ([D-105](design-decisions.md)):** A blank answer keeps its blank's hook (`om blazozon`). Spellings: `yel zodozel om blar vowurol. el blohahal.`; parser: `replyHookMismatch`. Row `replyHookMismatch`.
- **closed ([D-80](design-decisions.md)):** The host is written after it (`zodozel vowurol. wal guzemel.`). Spellings: `welazem.`, `yel zazozon vowurol. welazem.`, `yel zazozon gelazem vowurol hal. welazem.`, `yel zazozon guzemel gelazem vowurol. wal.`; parser: `wReplyHostless`. Row `wReplyHostless`.
- **closed ([D-81](design-decisions.md)):** Give it the sentence it answers, a verb, or a subject + predicate. Spellings: `hanurul.`, `yohumal ol blazozon. hanurul.`, `zazozon ewem zahelan guzemel.`, `zevelal thohem blerulal.`, `wal guzemel.`, `zazozon vowurol. azozon. azozon. hanurul.`, `zazozon balazun darl vezuyol zagayul veruvol.`, `zalazun gorel dazozon.`, `zazozon bozerom el blohahal.`; parser: `shortReplyNoSentence`. Row `shortReplyNoSentence`.
- **open:** A lone `/b/` noun with nothing before it (as on a gift tag: *For Azozon.*) has no reading of its own yet: it is rejected as a short reply with no sentence. Spellings: `bazozon.`; parser: `shortReplyNoSentence`. Row `reserved.loneBNoun`.
<!-- /generated -->

<!-- generated:unassigned-rows relations -->
- **closed ([D-66](design-decisions.md)):** Put a phrase of B's role on each side of the word, A right before it and B right after it; a lone listed word is the root's own citation (`abam.`). Spellings: `zazozon abam vowurol.`, `zazozon dodozel abam zahelan vayebel.`, `zahelan vowuyal davogel erom vowurol.`, `zazozon vowurol huzugom abam vazuvol.`, `zazozon vowurol abam zahelan.`, `zazozon abam.`, `abam zahelan zazozon vowurol.`, `yel abam zahelan zazozon vowurol.`, `zazozon vowurol xal abam zahelan vowurol.`, `zazozon vowurol erom zahelan vozuyel.`; parser: `sameRoleSides`. Row `reserved.sameRoleSides`.
- **closed ([D-66](design-decisions.md)):** A landmark goes on the `/h/` relation (`habam blahelan`). Spellings: `zazozon vowurol abam bahelan.`, `bazozon abam bahelan.`, `zazozon vowurol ewem bahelan.`; parser: `sameRoleExtraNoun`. Row `reserved.sameRoleExtraNoun`.
- **closed ([D-66](design-decisions.md)):** Spellings: `zazozon vowurol abam bahelan.`, `bazozon abam bahelan.`, `zazozon vowurol ewem bahelan.`; parser: `sameRoleExtraNoun`. Row `reserved.sameRoleExtraNoun.extraNoun`.
- **closed ([D-67](design-decisions.md)):** Spellings: `zazozon vowurol ahom vezuvel.`, `zazozon arum zahelan vowurol.`, `zazozon anem zahelan vowurol.`, `zazozon ezem zahelan vowurol.`, `zazozon edam zahelan vowurol.`, `zazozon eham zahelan vowurol.`; parser: `citationInClause`. Row `reserved.sameRoleOtherRelation`.
- **open:** No reading yet: **-m** is open and **-l** closed. Spellings: `zazozon aban zahelan vowurol.`, `zazozon ewer zahelan vowurol.`, `zazozon alan zahelan vowurol.`, `zazozon eror zahelan vowurol.`, `zazozon ewen zalazun vowurol.`; parser: `sameRoleEnding`. Row `reserved.sameRoleEnding`.
<!-- /generated -->

<!-- generated:unassigned-rows intention -->
- **closed ([D-48](design-decisions.md)):** PLAN and DECISION are `/th/` stances: `thagom`, `thogem` (`zazozon thagom vowurol.`); someone else's goes through a holder. Spellings: `zazozon hagom vowurol.`, `zazozon hogem vowurol.`, `zazozon hagol vowurol.`, `zazozon hagor vowurol.`, `zazozon hogel vowurol.`, `zazozon hoger vowurol.`; parser: `retiredIntentionRoot`. Row `retiredIntentionRoot`.
<!-- /generated -->

## Vowel series and tone marks

Source: [speech-moves.md](/tone-marks#showing-your-tone), [intention.md](/can-and-cant#ability)

<!-- generated:unassigned-rows speech -->
- **closed ([D-23](design-decisions.md)):** Write a mark at most twice in a stack. Spellings: `!!! zazozon vowurol.`, `zazozon ???dodozel vayebel.`, `! ! zazozon vowurol.`; parser: `toneStack`. Row `toneStack`.
- **closed ([D-23](design-decisions.md)):** Use one of `! ? % & ;`. Spellings: `~zazozon vowurol.`; parser: no word. Row `reserved.toneTilde`.
- **open:** A new tone mark (whisper, sarcasm, …): no voice job is left, since `;`, `%` and `?` already cover quiet, sarcasm and hesitation. Use `;`, `%` or `?`: they cover quiet, sarcasm and hesitation. No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `reserved.newToneMark`.
<!-- /generated -->

<!-- generated:unassigned-rows intention -->
- **open:** Two vowels after ability `x` are not guessable (*can again*? *it depends*?): *it depends* is MAY or a sentence, and *can again* is `xa` plus a sentence. Write one ability vowel after `x`, and say *again* or *it depends* in a sentence of its own. Spellings: `zazozon vozuyexual.`, `zazozon vozuyexuam.`, `zazozon gozuyexual.`, `zazozon hodaxual.`; parser: no word. Row `reserved.abilityStackedVowel`.
<!-- /generated -->

- **open:** stacked vowels after sake **th** as a second stance (`guwathaol`). Not guessable (*it depends*?): *it depends* is MAY or a sentence (polar `oe` is *decline to answer*). Label reach uses those stacks ([predication](/label-seams#reach-stacks)). Stacked feeling urges still come after the horizon letter (`guwathamel`). The parser rejects a stacked sake stance.

## Phonology

Source: [phonology.md](/phonology)

- **closed ([stacked vowels](design-decisions.md#stacked-vowels)):** reversed vowel stacks (`au`, `ou`, `eu`, `oa`, `ea`, `eo`) and same-vowel pairs. Stacks keep the order **u**, **a**, **o**, **e**, and each reversal is a near twin of a standard stack by ear.

## Related meta

| Page | Role |
|------|------|
| [design-decisions.md](design-decisions.md) | Why a cell is closed; rejected alternatives |
| [grammar-docs.md](grammar-docs.md) | Grammar prose: unused slots do not earn a stage |
| [drill-generation.md](procedures/drill-generation.md) | Do not drill cells listed here |
| [TODO.md](../../TODO.md) | The user's speculative features and open lexicon |
