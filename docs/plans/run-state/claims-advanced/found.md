# What the leaves of claims-advanced found, for prose-claims.md#found and docs/backlog/follow-ups.md

## C1

### False

- `hooked-joins.md#hooked-joins-hooks` | A free hook on `-m` is a looser version of its `-l` relation, and it keeps its `m` before the seam | `om` *used by* is the one hook whose `-m` is no looser `-l` (`extra-noun-hooks.md`, `social-ties.md#genitive`), and `domxar bluwen` *something I use* is in this section's own table | A free hook on `-m`, except `om` *used by*, is a looser version of its `-l` relation (...), and every hook on `-m` keeps its `m` before the seam

The same was said, and now has the exception, in the table of pieces of `hooked-joins.md#hooked-joins` ("a looser relation on every hook but `om`") and in `hook-compounds.md#hook-prefixes` ("The hook's `-m`, except on `om` *used by*, is a looser version ...", where `gomxegayal` is *group-owned*), with the three `agentText` lines of `src/grammar/hooks/joined.ts` that say it.

### Pending

- `hook-compounds.md#hook-compounds` | "The left word is the citation": a word the dictionary has | the parser fuses a hook onto `-m` of a root with no published abstract: `zazozon dezahol vowuromul.` parses (`v-walk-leave`), though `zazozon vowurom.` is not in the lexicon

### Follow-ups

- Solver: a `/ɡ/` word after a hooked join is left out, though the bare join reads one: from `zexual blohahal gogozel vezuvel. zalazun gogozel. zalazun vuzuvem el blohahal.` it does not answer `zalazun vezuvel.`, and from `zual gogozel vezuvel. zalazun gogozel.` it does.
- Solver: `zexal` and `zexam` are read as the same join and dropped in part (`dropped joinSeries:and`): `zexal blohahal vezuvel. zalazun vuzuvem el blohahal.` leaves `zalazun vezuvel.` unknown, where `zal vezuvel.` gives *no* to `zazozon vezuvel.`; `zexam ...` gives *yes* to `zexal ...`, though the open ending should not give the closed one.
- Solver: `zuam` and `zexuam` have no row, so `zexual blohahal vezuvel.` does not give `zexuam blohahal vezuvel.`.
- Solver: open and `-r` restrictors have no row, bare or in a hooked join (`ham`, `har`, `huxam`, `huxar`): `zahelan vowurol huxam blozulul.` is *beyond* asked back as it stands.
- Solver: a fused verb's left ending is not told apart: `zazozon dezahol vezuyolul.` gives *yes* to `zazozon dezahol vezuyomul.`, *tell* + *from* and *discourse* + *from*.
- Solver, for the user: the exact relation does not give the looser one (`zazozon vehohel el blohahal.` leaves `zazozon vehohel em blohahal.` unknown). Does *at* imply *near*?

### Notes

- The solver cannot say `huxal blozulul` back in a turn of its own with `zawan` as subject, since a new turn has a new listener; the claims use a name.
- `blarm` is taken after an `/h/` hooked join as `blarl` is (`zawan vebal huxal blarm zayan vavobol al blohahal.`); `hooked-joins.md#hooked-joins-clause` names only `blarl`. No claim says either way.
- `guxanal` (*from* + *book*, a hook prefix) parses beside *"from a book* is always the two words"; the sentence stands under hook compounds, so it was left as it is.
- Two groups added: `gridHook` and `joinPart`. `joinPart` picks the hooks' spellings, since a join's vowels and ending are spelled the same.

# After reader round 1 (numbers 6, 8, 9, 12, 14)

### Pending

- `hooked-joins.md#hooked-joins-endings` | `zexor blohahal` is *whoever ranks highest at the house*, who need not rank highest of all | the solver gives a wrong *yes* to `zor vezuvel.` after `zexor blohahal vezuvel.` (it reports `dropped joinSeries:rankMore` on both sides)

### Follow-ups

- Solver: `zexer blohahal vezuvel.` gives *yes* to `zer vezuvel.` with `dropped joinSeries:orExactlyOne` on both sides, bare or hooked. No claim: the pages do not settle whether *any one of those at the house* gives *any one* of all.
- Solver: `zur` and `zexur` are dropped in part (`joinSeries:not`), so `zexur blohahal vezuvel.` leaves `zur vezuvel.` unknown, and even itself.
- Solver: a hooked join in a `yel` question is dropped (`word:hookedJoin`): after `zalazun vezuvel. zalazun vuzuvem el blohahal.`, `yel zexar blohahal vezuvel.` is *unknown*, where `yel zar vezuvel.` is filled by `zalazun`. `zexar blohahal vezuvel.` asked after the same two sentences is *unknown* too.

### Notes

- 6: the reader's `zexor` to `zor` was not claimed as proposed, since it does not follow; `zexer` to `zer` was left out for the reason above.
- 12: `blarm` after an `/h/` hooked join: `stand-in-vowels.md#stand-in` gives it as the gist form of `blarl` after a hinge, and the solver reads the two alike here. The sentence names only `blarl`, so it has no claim.

## C2

### False

- `numeric-derivation.md#numeric-derivation-page` | "The root comes last, as in every `x` compound, so the word is a kind of the root." | It is false of the bodies that lose the kind: a quasi-friend (`zruwuxahuyayel`) is no friend, and void of fear (`zruwaxevemul`) is no fear. `src/interpret/numeric-kind.ts` lists them as the user's decision: void, quasi-, de-, percent, wiped, wiped rank. | "The root comes last, as in every `x` compound, and it names the kind." The table of the next section already says "whose last root is the kind".
- `numeric-derivation.md#hyperbole-sense` | "A digit before a bare `wa` or `wu`, with no exponent digits, is the comic body of hyperbole" | Zero is a digit too, and `zramowaxaram` (`+0e`) is a total wipe on the same page, not a comic body. | "A nonzero digit before a bare `wa` or `wu`, …", the word `special-values.md#hyperbole` uses ("nonzero mantissa digits").

### Pending

Both are on one sentence of `numeric-derivation.md#longer-part-count`: "A body of a thousand or more is said in groups, with `the` where English writes the comma, and each group after the first has three digits." One new wording would settle both.

- The known one | each group after the first has three digits | the parser takes a rank body with a later group of any length: `zazozon drobathegexobewom vayebel.` reads `d-#1,3-x-…` (from the end too: `zruobathegexezuyol`)
- A second one, found here | a body of a thousand or more is said in groups | the parser takes one run with no `the`: `zragemomomoxezuyol vayebel.` reads `z-3000-x-speech`, and `zrobamomomoxezuyol` reads `1000th`. The free number's page allows both (`digitless-exponents.md#group-separator`: "`g+1,234,567`, or `g+1234567` in one run with no comma"), so the page looks like the side to change: "A count body of a thousand or more *may be* said in groups …". Not reworded, since the sentence waits for the user and its `prose.pending` entry was to stay as it is. When the sentence changes, the quotes of `numeric.body.groups`, `numeric.body.rankGroups`, `prose.pending` and the claims change with it.

### Follow-ups

- `src/grammar/numeric-prefixes.ts`, `word.xFamily.numeric`, `reader.prompt`: "the word is a kind of the stem" says what the page's first sentence said, and is false of quasi- and void in the same way. Left alone: it is what the translator is told, and no quote or message.
- The solver can't answer: `zazozon drebaxubewal vayebel.` ? `zazozon drexubewal vayebel.` gives *unknown*, though a sample with the code 1 is a coded sample.
- The solver can't answer: `zazozon dramoxaram vayebel.` ? `zazozon dramomxaram vayebel.` gives *unknown*. Nobody has said whether an exact number makes the approximate one true.
- The parser takes an exponent with a zero in front: `zrawamogexezuyol vayebel.` reads `z-magnitude-03-x-speech`, though the page says the exponent is 1 or more and gives no reading for a leading zero.
- `zruexubewal vayebel.` (`_-` with no digits) parses, glossed `z-_--x-petri-dish`; `#label-below-zero` speaks only of `_-N`.
- A claim has no field for the solver's `widen` switch, so *it names the kind* (`numeric-derivation.md#numeric-derivation-page`) stays `untestable`: `zazozon dragexezuyol vayebel.` ? `zazozon dezuyol vayebel.` is *unknown* without it, and `src/interpret/ask.test.ts` holds the *yes* with it.
- `src/grammar/claim-checks.ts#writesForm`: a pattern with a capital in the number before `xROOT` (`_NxROOT`, `#NxROOT`, `+0eKxROOT`) is held by no word, since it reads each capital of `ROOT` as digits.

### Notes

- `xCompound` picks the words `compound` picks. It is a group of its own only because writers were to add lines and not edit a shared one. After the merge its two phrases can move into `compound`, which then needs a reader again.
- `numericStem` is `rootShaped` without a pinned resume (`-rl`, `-rm`), which no numeric prefix takes, and with *star* (`alel`).
- On a label body, `wa` after a digit is the letter *w* (`zrebawaxazulam` is `_1w`), so the claims of the hyperbole sentence try the markers `ra`, `ru` and `ro` alone, as its section does.
- The word lists spell no body `rabawa`, so the claims write `zrabawax…` in the frame.

### Round 1, settled

- `numeric-derivation-page` (the root comes last): the same, since a claim has no way to turn `widen` on; the `untestable` reason now says so.
- `hyperbole-sense` (a nonzero digit before a bare `wa` or `wu`): three claims added, the `wu` twins (`drabawux…` beside `drawubayabax…` both ways, and `dramowux…` before `drabawux…`).
- The three claims that held `+exROOT`, `_xROOT` and `rawa` as text that is no word are gone (`numeric-derivation`, `label-code-sense`, `hyperbole-sense`): `claim-checks.ts` finds the forms in the words tried. `numeric-derivation` has `zrawax… vowurol.` with any stem in its place.
- A word with the `mx` seam holds no `…xROOT` (`zrawamxazulam` is not `+exROOT`).

## C3

# C3: special-values.md

### False

- `special-values.md#the-umpteenth-place-toward-the-end-or-the-start` | "Digitless `e` / `e-` sits in its own group, and no `ye` / `yo` / `yu` is stacked in that group." | the parser takes a decimal mantissa before the empty exponent on purpose (`grabayezawal`, `g+1.5e`, *1.5 gazillion*), and `numeric-derivation.md` says the mantissa of a hyperbole body may have a decimal point | "A digitless exponent ends its number: no `ye` comes after it, and that number takes no `yo` / `yu`." The cite of `number.exp.landmark` and the agent text of `number.exp.hyperbole` say it too.

### Pending

- `special-values.md#the-umpteenth-place-toward-the-end-or-the-start` | no `yo` or `yu` in the group of a digitless exponent; `measures-and-percent.md#percent-and-percentage-points` too leaves `wa` and `wu` off a percent | the parser takes both: `zogozelx grabayowal vuzuvem.`, `zogozelx grabayuwul vuzuvem.`, `g+2%e`, and before a root `zrabayowaxezuyol vayebel.` The row `number.percentExponent` picks out only an exponent with digits (two claims, one for `yo` and one for `yu`)
- `special-values.md#ordinal-rank-annihilated-0e` | under `/x/`, the struck point (`xromowal`) is the one zero with a digitless exponent | the parser takes `xromowul zazozon vayebel.` too, a wiped rank with `wu`, which no page gives a reading. The other way out is a wording that gives `xromowul` a reading or says *only a rank*. D-96 names only the amounts.

### Follow-ups

- The solver drops a zero count, so `zogozelx gramol vuzuvem.` *there are zero cats* gives *yes* to `zogozelx vuzuvem.` *there are cats*, and so does `zogozelx gramowal vuzuvem.` *there are absolutely no cats*.
- The solver has no value for a number with an empty exponent on `/ɡ/` (`dropped lexReading:number`): `zogozelx grawal vuzuvem.` leaves the number out.
- The solver can't answer a question with `har` *sometimes* (`beyond`, `noRow lexReading:restrictor`): after `zazozon vowurol wrawul har.`, `zazozon vowurol har.`; and after `zazozon vowurol wruwul hual.`, `zazozon har vowurol vul.`
- The solver has no reading of a special value on `/th/` (`noRow lexReading:number:stance`): `zazozon thruwul vehohel.` and `zazozon thruwum vehohel.`
- The parser takes `rua` with an empty exponent on every letter tried but `/ɡ/` (`zruawal vowurol.`, `xruawal zazozon vayebel.`, `xruamowal zazozon vayebel.`), though the page gives the special values three markers, `ra`, `ru` and `ro`.
- The parser takes `g+1,234e` and glosses it `g-+-e-1,234`, not as a hyperbole of 1,234: `zazozon g+1,234e vayebel.`
- `special-values.md#infinity-zero-and-hyperbole` says "that group takes no percent closer", which `grabayowal` breaks in the same way as the pending claim; it is no rule sentence, so it has no claim.
- The solver doesn't set one restrictor with `wruwul` or `wrawul` before it against another, though the page's English makes them rule each other out: after `zazozon vowurol wruwul hual.` *almost always*, `zazozon vowurol wruwul hal.` *almost never*, `zazozon vowurol wrawul har.` *hardly ever* and `zazozon vowurol hal.` *never* are each *unknown*; after `zazozon vowurol wrawul har.`, so are `zazozon vowurol wruwul hual.` and `zazozon vowurol hual.` Each should be *no*. An `untestable` line names the first and the last pair.

### Notes

- A number word refused on its own is in no word list, so the claims on `roe`, `ruo`, `rue` and `rua` name each word in the frame (`groewal`, `gruowul`), and those on `/x/`, a noun and `/ɡ/` put the letter in the frame (`x…`, `z…`).
- New in `src/grammar/word-groups.ts`: nouns `exponent digit`, `digitless exponent`, `point`; phrases "no `yo` / `yu`", "no `ye`", "all but a hair". No group added or changed.
- `src/grammar/fixtures/expand-rows.jsonl` was rewritten for the changed cite and agent text (two rows).
- `special-values.md#the-umpteenth-place-toward-the-end-or-the-start`, a number of two groups: the parser takes an empty exponent only at the very end of the word, after the last group (`zogozelx grabathedogehuwal vuzuvem.`, `g+1e3,2e-`), and glosses it over the whole number (`g-+-e-1,234`), while the page says it sits in its own group. In an earlier group (`grabawathedogehul`) or alone after a separator (`grabathewal`) it is no word. `yo` or `yu` in the other group is refused too (`grabayothedogehuwal`, `percentNotLast`), where the page bans it only in the exponent's group. Claimed as the parser has it; page and parser unchanged.

## C4

### False

- `stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo` | With no digits `gruol` gives no place, *as a digitless number does for any marker* | the error-bound marker, taught on the same page, has no digitless word where a bound goes: `zazozon dogozelx wrual grazal vayebel.` is refused | *as a digitless number does for the markers you already know* (the page and the quote of row `number.marker.ordinalEnd`)

### Pending

- `stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo` | `#-` takes no digitless exponent | the parser takes one after any digit but 0 and 1: `zanal gruogewal vuzuvem.` (`g#-3e`), `x#-3e zazozon vowurol.`. It refuses `gruowal`, `gruomowal` and `gruobawal`, and refuses every digit in a numeric prefix (`zruogewaxobewom vayebel.`), all by `specialValueMarker`. The idea `numeric-prefix-bodies.md` already asks the question (item 3).

### Follow-ups

- Solver: a digitless number on `/ɡ/` is left out of the reading (`dropped lexReading:number`), though it is read on `/d/`, `/h/` and `/v/`: `zanal gruol vuzuvem.`, `zazozon dogozelx gral vayebel.`
- Solver: a number with digits does not give the digitless one of its marker: `zazozon druodol vayebel.` then `zazozon druol vayebel.` is *unknown*; so is `zazozon dogozelx gradol vayebel.` then `zazozon dogozelx gral vayebel.`
- Solver: the last place and the 1st from the end are not drawn from each other: `zazozon v#-1.` then `zazozon v#e.`, and back, are *unknown*, though special-values.md says that `gruobal` names the same place as `growal`.
- Solver: a kin noun and *person* with the kin number are not drawn from each other: `zrowubal vowurol.` then `zeyel growubal vowurol.` or `zeyel vowurol.`, and `zeyel growubal vowurol.` then `zrowubal vowurol.`, are *unknown*.
- Solver: a number called on `/y/` is no question it reads: `yrowuban. zazozon vowurol.` then `yrowubal. zazozon vowurol.` is *beyond* (`noRow edge:interjection`).
- Solver: *5 or more* does not give *about 5 or more*: `zazozon dogozelx grazal oel grawal vayebel.` then `zazozon dogozelx grazal oem grawal vayebel.` is *unknown*.
- Solver: `z` numbers are no count of a range: `zrazal vezuvel.` then `zrazal oem zrawal vezuvel.` is *unknown*, where the same on a counted noun (`zazozon dogozelx grazal vayebel.`) is *yes*.
- Parser: `rua` is taken on letters where the page gives it no use, since *an error bound is a `/w/` word*: `zruabal vowurol.`, `zazozon hruabal vowurol.`, `zazozon vruabal.`, and the same with no digit (`zrual vowurol.`).
- Page: digitless-exponents.md#a-number-with-no-digits says *Any marker may drop every digit group the same way*, which `wrual` breaks too; its table has only `ra`, `ru`, `ro` and `re`.

### Notes

- No reader has compared the claims yet: 12 sentences in `tmp/scratch/brief1`.
- `src/grammar/word-groups.ts` has two new lines at the end of `NO_GROUP`: six phrases that name no group, and their comment. No group was added or changed.
- The three pages' read-by blocks are stale (`npm run page-readers -- --write` after the merge). No section stamp is reported stale.
- The message of `specialValueMarker` in `special-values.ts` says nothing of a digit before the digitless exponent on `ruo`. It needs no change now; it does if the pending claim is settled by refusing `g#-3e`.
- The solver does not draw the rank with no digits from a place: after `zazozon druodol vayebel.`, `zazozon druol vayebel.` is *unknown* (it should be *yes*, *from the end*), as it is after `zazozon drodol vayebel.` (where *unknown* or *no* is right).

## C5

### False

None.

### Pending

None.

### Follow-ups

- The solver does not read the date an as-of resume brings back: after `zalazun henam bl_#22,7 vudurul. zazozon henar vehohel.`, `zazozon henam bl_#22,7 vehohel.` is *unknown* (it should be *yes*). The same for `genar` (`zazozon dohahal genam bl_#22,7 vayebel. zalazun dohahal genar vayebel.`) and `thenar` (`zalazun thenam bl_#22,7 thalom vudurul. zazozon thenar thalom vowurol.`). So no claim shows which of two pairs a resume takes.
- The solver passes over a `/b/` after a channel or WANT and still answers *yes*: after `zazozon thalom bl_#22,7 vowurol.` to `zazozon thalom bl_#23,7 vowurol.`; after `zalazun thevum blazurom grubal vudurul.` to `zalazun thevum blazurom grugel vudurul.`; after `zazozon thebam blodozel vowurol.` to `zazozon thebam blodozel gadamul vowurol.` All three are wrong answers, not gaps.
- The solver does not read a bar: `zazozon thagom zol bral vavurol.`, `zanal thalom blugorum gragel zuol garolem.` and `zazozon thubom blwozeluyolx zol gozuyel.` are all `beyond` (`noRow slot:bar`).
- The parser takes a resume inside a quote for a pair outside it: `zalazun henam bl_#22,7 vudurul. zahelan vezuyol d[zazozon henar vowurol].` parses, though clause.md says a quote starts with nothing carried in. The other way round is refused (`zalazun vezuyol d[zazozon henam bl_#22,7 vowurol]. zahelan henar vehohel.`, asOfResumeUnbound).
- The parser takes a resume inside its own pair's snapshot: `zalazun vudurul henam blarl zazozon henar vezuyol.` binds `henar` to the pair it is in.
- An offset of two words slips past `asOfOffset` on `/w/`: `zalazun wenam bazurom grubal gamahum vudurul.` parses (the number is read as an adjective of Alazun), though `zalazun wenam brul gamahum vudurul.` is refused and the agent summary says never an offset on `/w/`.
- `blrel` after WANT is refused as a number label (`zanal thalom blrel zuol garolem.`, hostedJob), though dated-channel.md calls it a date with no digits and WANT takes a date (`zanal thalom blroel zuol garolem.` parses). It is the case NOTIONAL already has a `pending` claim for.

### Notes

- `group:numberLabel` is new: number words with the marker `_` and one digit or more, without dates (`_#`). It leaves out `blrel`, which has no digits (see above).
- `NO_GROUP_NOUNS` has two new nouns on a line of their own: `earlier pair`, `snapshot`.
- *By either speaker* is claimed only across an answer (`yel …. yuol. zazozon henar vowurol.`), since a text does not say who speaks.

## C6, its first five sentences

### False

- `stand-in-roles.md#speech-act-verbs` | *That sentence starts right after the verb and opens with any word a sentence opens with, as after `darl`.* | A plain `/b/` opens a sentence and stands after `darl` (`zazozon vayebel darl balazun zodozel vezuyol.`), and is refused after these verbs (`standInVerbRecipient`), as the page says further down; `/y/` and `/x/` words open a sentence and stand after neither | *That sentence starts right after the verb and opens with any word a sentence opens with, except a plain `/b/` word or, as after `darl`, a `/y/` or `/x/` word.* (the page, its agent summary, two row quotes and one `agentText`)

Found, not yet changed (the claims of these sentences are not written):

- `span-nesting.md#close-forms-complete-editorial-close-all` | *… so a doubled `#` or a stray `|` among the words is refused, with `#` or without.* | An opaque span takes both as spelling: `zazozon d<abezum##> vezuyol.`, `zazozon d<a | b> vezuyol.` `closeMarkStray` and `design-decisions.md#cite-wording` speak of the words of a cite or an aside | proposed: *… among the words of a cite or an aside is refused, with `#` or without.*
- `stand-in-roles.md#sentence-as-subject` | *… as before any [stand-in], …* | `blarl` is a stand-in and takes no `/ɡ/` word before it: `zazozon vowurol thohem gamahum blarl zalazun vowurol.` (`blNoHost`) | proposed: *… as before any [stand-in] that fills a role, …*, the words of `dependents.md`

### Pending

- `join-limits.md#allowed-joins-by-pos` | `valx` is *do nothing together* | The solver reads it as `val`: after `zazozon zalazun zal valx.` it answers *no* to `zazozon vozuyel.`, which the sentence leaves open

### Follow-ups

- The solver drops `-x` on a `/v/` join: after `zazozon zalazun zal vozuyelx.`, `zazozon zalazun zal varx.` is *unknown* (`dropped joinSeries:and`), and after `zazozon zalazun zal vozuyel.`, `zazozon zalazun zal valx.` is *no*
- The solver has no reading of a mood word or an *already* / *still* word on `/w/`, and with one leaves out the whole claim: after `zazozon dahobal womam gerulol vayebel.`, `zazozon dahobal vayebel.` is *unknown* (`noRow slot:adj`)
- The solver has no reading of a `/ɡ/` word after an object stand-in: after `zazozon vayebel darl gamahum zalazun vowurol.`, `zazozon vayebel gamahum darl zalazun vowurol.` is *unknown* (`noRow slot:adj`), though the subject pair `gamahum zarl` / `zarl gamahum` answers *yes* both ways
- The parser refuses a close mark written straight after an inner closing bracket, and takes it after a space: `zazozon d[azozon th(hugowul)|] vezuyol.` and `zazozon d[zalazun varuyol d[abezum]#] vezuyol.` (`closeMarkStray`), `zazozon d[azozon th(hugowul) |] vezuyol.` parses
- The parser doesn't let `|` close a cite around an opaque span: `zazozon d[zalazun varuyol d<README |] vezuyol.` is refused with no id, though the page says `|` closes every open span
- Inside a cite the parser takes a close mark of an opaque span as spelling: `zazozon d[zalazun d<README#> varuyol] vezuyol.` holds `OPAQUE["README#"]`, where `zazozon d<abezum#> vezuyol.` holds `OPAQUE["abezum"]#`

### Notes

- New groups: `moodWord`, `speechActVerb`; new `NO_GROUP` phrase: "no `-n`"
- The golden `src/grammar/fixtures/expand-rows.jsonl` was refreshed for the changed quotes

## C6, the rest

The first five sentences of the leaf are in `found-a.md`; this file holds the last seven. Its two entries under *Found, not yet changed* are settled here.

### False

- `stand-in-roles.md#sentence-as-subject` | *… the `/ɡ/` word comes before it, as before any [stand-in], or right after it …* | `blarl` is a stand-in and takes no `/ɡ/` word before it: `zazozon vowurol thohem gamahum blarl zalazun vowurol.` (`blNoHost`) | *… as before any [stand-in] on `/z/`, `/d/` or `/b/`, or right after it …* (the page, its agent summary, a row quote and an `agentText`)
- `span-nesting.md#close-forms-complete-editorial-close-all` | *… a doubled `#` or a stray `|` among the words is refused, with `#` or without.* | An opaque span takes both as spelling: `zazozon d<abezum##> vezuyol.`, `zazozon d<abezum | zalazun> vezuyol.` | *… among the words of a cite or an aside is refused, with `#` or without.* (the page, its agent summary, a row quote, its `agentText` and the message of `closeMarkStray`)

### Pending

- `span-nesting.md#close-forms-complete-editorial-close-all` | `|` closes every span still open around it | It doesn't close an open opaque span: `zazozon d[zalazun varuyol d<README |] vezuyol.` is refused with no id, and `zazozon d[zalazun varuyol d<README> |] vezuyol.` parses. The other way out is wording: *every cite and aside still open*
- `span-nesting.md#close-forms-complete-editorial-close-all` | Each mark is written just inside the closing bracket | Right after an inner closing bracket a mark is refused (`closeMarkStray`), and after a space it is taken: `zazozon d[azozon th(hugowul)|] vezuyol.` against `zazozon d[azozon th(hugowul) |] vezuyol.`

### Follow-ups

- The solver doesn't yet read a mood word on `/w/`: after `zazozon wevum guzemel vezuvel.`, `zazozon vezuvel.` is *unknown* (`noRow slot:adj`), so that MEMORY covers only *sleepy* is `untestable`
- The solver doesn't link `vorn` to the instruction it takes: after `zuwen vorn zalazun vuguyol.`, `yol zalazun vuguyol.` is *unknown*
- `|` also closes an open scope island: `zazozon d[ zalazun {vowurol |] vezuyol.` parses, though the page speaks of spans only
- A word with `-rn` is refused by five other ids or none, beside `standInEnding`: a tag (`zwarn`, `tagEnding`), a sake word (`thunatharn`, `sakeEnding`), an ability join (`hodaxarn`, `odaEnding`), `throrn` (`handDepth`), `wrarn` (`degreeNumber`), and a say word (`hwazern`, no such shape)

### Notes

- No new group and no `noise` verdict
- The golden `src/grammar/fixtures/expand-rows.jsonl` was refreshed for the changed quotes and the message
- `nested-dependents.md`, `singability.md`, `tail-suffixes.md` and `quote-contents.md` are listed as claimed; they have no rule sentence

### After the readers

Pending, new:

- `stand-in-roles.md#speech-act-verbs` | The sentence after the verb opens with any word a sentence opens with | A `/ɡ/` word before a stand-in subject opens a sentence (`gamahum zarl zazozon vowurol.`), and after a verb with a subject it is refused (`joinlessRun`, `zarl` taken as a second subject): `zodozel varn gamahum zarl zazozon vowurol.`, and with `wevum` before `gamahum`. With no subject it is taken (`varn gamahum zarl zazozon vowurol.`), and so is `zodozel varn zarl gamahum zazozon vowurol.`
- `stand-in-roles.md#speech-act-verbs` | No plain `/b/` word stands right after the verb | The parser takes a `/b/` stand-in there: `zazozon varn barl zalazun vehohel.` (also on `-rn`, `barn`, which the pending claim does not try). Every other `/b/` word is refused. The other way out is wording: *a plain `/b/` word that is no stand-in*

Follow-ups, new:

- The solver links no two fused verbs: after `zazozon dezahol vowurolum.` (*recedes*), `zazozon dezahol vowurolul.` (*leaves*) and `zazozon dezahol vowuroloel.` (*heads for*) are *unknown*, though `review-advanced.md#advanced-what-changes` says he moves away *without leaving it behind*. The claim that leaving is left open is gone, since the page rules it out
- After a closed and-or list under `/b/` the solver leaves a further person open: `zazozon dezahol balazun bael vezuyol.` then `zazozon dezahol bahelan vezuyol.` is *unknown*, where `zael`, `dael` and `bal` give *no*
- After `zazozon thomam dahobal gerulol vayebel.` the solver doesn't say *yes* to the same sentence without the adjective, `zazozon thomam dahobal vayebel.`, though it does for every channel, NOTIONAL, RESIDUE and FORMER
- After `zazozon wevum guzemel vezuvel.`, `zazozon thevum vezuvel.` is *unknown* only because `wevum` is not read (`noRow slot:adj`), so it is no claim

Notes:

- The two claims on marks inside `<…>` left `span-nesting.md` for the sentence that says it, in `spans.md#loans` (*That span is **opaque** …*), which has claims for the first time and needs a reader and a stamp. It is no rule sentence, so `put-claims.ts` does not find it: its claims were placed in `src/grammar/spans/core.ts` by script
- NOTIONAL carries on within a turn, so a claim can't ask whether the plain sentence is left open after `theyum`; its reach is claimed as what follows under the same word

## What a claim leaves out, after two rounds (one follow-up, a line for each sentence)

- `hooked-joins.md#hooked-joins-hooks`: the claim says less (*only says less*, nothing wrong): "a looser version of its `-l` relation". The claims show only that the `-m` relation does not give the exact one (`em` does not say `el`, `uom` does not say `uol`), which would also hold of two unrelated hooks. Missing: that the loose one is the same relation, loosened, so that whoever says the exact one says the loose one too (`zazozon vuzuvem el blohahal.` says `zazozon vuzuvem em blohahal.`), for each `-m` hook but `om`. Without it, the claim that `ol` does not say `om` shows no exception, since no claim shows the rule it is an exception to. If the solver has no such step, or the page does not mean that *at* gives *near*, a *Not tried* should say so: the present one speaks only of how far a zone reaches.
- C6, sentence 2. the claim says less: "as on any list". No claim is wrong. The claims try *and* lists and *and/or* lists of people or things (`/z/`, `/d/`, `/b/`). Missing: a list with "exactly one of these" (join vowel `e`), and lists of verbs or adjectives; closed `-l` leaves no further member, open `-m` leaves one possible. This is an aside of the sentence, and the weakest of the three differences; the main part (*always*, *usually*, *never*, *every*) is fully tried.
- C6, sentence 4. the claim says less: "Only a stand-in takes it". No claim is wrong. Every refusal takes out the words built on a join vowel (`!{parser.JOIN_SERIES}`), under every letter, as if all of them were stand-ins. The page gives these words in `-rn` only on `/v/`, `/z/`, `/d/` and `/b/`. Missing: that a join-vowel word in `-rn` on another letter (`/g/`, `/h/`, `/th/`, `/w/`, `/x/`, `/y/`: `garn`, `harn`, `tharn` and so on) is refused. No claim tries them and no *Not tried* names them. I did not check what the parser does with them.
- C6, sentence 6. the claim says less: "taken exactly as spelled". No claim is wrong. The claims try that any spelling is let in, and that `d<ogozel>` is not *a cat*. Missing: that the spelling itself is kept, so one spelling is not another: whoever says `zazozon d<kimchi> vayebel.` does not thereby say the same sentence with another spelling in the brackets, a difference of capitals included (the section says to keep the source's capitals inside, as in `d<NaCl>`, while a capital outside is read as lowercase). If no tool compares spellings, a *Not tried* should say so.
