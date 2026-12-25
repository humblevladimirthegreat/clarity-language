# Unassigned forms: possible bugs the audit met

**Status:** reports to check, written 2026-12-24. An agent met each one while it looked at something else. Most were not run again, and some may be readings the pages allow, so read the page before changing anything.

**Where they went,** 2026-12-24: the clear faults are five items of `follow-ups.md`, the places where a page and the parser disagree and the words read with a letter ignored are the story `page-parser-differences.md`, and the solver lines are `solver-wrong-answers.md`'s. The forms that parse with no taught meaning wait for the user's pass over forms.

The number at the start of a line is the report it came from (`20` is `20-hook-prefixes.md`, `u12` is `untaught-12-hooks.md`). The solver ones are settled: `solver-wrong-answers.md` ran each again, and each now gives the right answer, reports the part it leaves out, or is in `solver-testing.md#known` with the page's sentence.

## Waves 1 and 2

- 02: parser accepts `th+e2`, `th+e3` (hundreds/thousands of percent) despite the 0 to 100 limit
- 06: entry roots `ezuye` and `avuvu` in the numeric-prefix entry are not in the lexicon
- 12: sentence-linkers.md advises joining clauses with `xer` in one sentence, parser rejects it
- 17: solver ignores the hook `ul`: `zuvayal vowurol. ul zalazun.` concludes Alazun walks
- 18: two `aer` spellings in the entry aren't sound Ageben even without the hook
- 20: topic.md says a topic word takes the same adjectives and hooks as any noun. 373 of 389 adjectives fail (`xodozel gadamul zalen vezuvel.`), and 8 of 123 hook phrases, all with `blarl`; `prose-claims-trial.md` has it
- 31: parser rejects `yohumal ol blazozon. zazozon vowurol.` (each parses alone) and `zodozel gelazem xam zogozel guzemel.`; accepts `xahorx` after `xahom` though linkers take no `-x`; `syntax-test-corpus.md` STC-154 uses rejected `yohoyolx`
- 32: row `reserved.joinNameInstance` says joins name nothing, proper-names.md and set-joins.md teach `dan`/`zan` as names; `zalazun theyomazozoln vudurul.` gets the wrong message (`nameInstanceSlot`)
- 34: parser accepts `zazozon vowurol thahum blarl. hwuvol.` and `... blarl. thevemem.` but rejects both without the period (`dependentStanceOnly`); dependents.md calls the second no sentence; that row's note compares `hwavul` (a) with `uom hwuvul` (u)
- 35: hinges with no B (`thebem thahum.`, `zazozon vowurol halam.`) parse, no page gives a meaning, solver has no row
- 36: `xan.` and `zalazun veruvol. xan.` parse though linkerAlone names `xan`/`xun`; `zalazun vuvuvul. xahom zazozon veruvol. xahor.` parses; sentence-linkers.md says `xugohul` blocks the last claim, its example follows a denial it supports
- 37: fill-ask-jobs.md says every short reply rebuilds the sentence before; the command exception (`zazozon vowurol. yol hanurul.`) is only in D-81 and code
- 38: accepted, no page gives a meaning: `welazem glegol z[odoze] gamezem.`, `glegon z@[azozon alazun] vowurol.`, `glegol z@[azozon alazun] vowurol.`
- 39: `zazozon vowurol th(tree).` parses though spans.md says an aside holds ordinary Ageben; `zalazun vezuvel thazozon.` parses, proper-names.md gives no `/th/` + `-n` meaning
- 40: `thomarl|thomarm|thagorl zazozon vowurol.` parse, glossed as `thomar`/`thagor`: `-rl`/`-rm` silently ignored
- 41: `zanal weyomazozon guwatham.` gets only "unlisted compound"; solver has no row for `goyom`, a `/w/` sake word, a `/g/` sake word beside `gegunum`
- 21: `zahelan vuguyol hanurul hul hual.` glosses `hual` as always-except with no exceptions; `hanurul huxal blozulul` parses, hooked-joins.md never teaches it
- 22: `zalazun hewethum blazozon vowurol.` glosses `hewethum` as h-reflection, losing *like* (`gorethum` keeps *same*); `zalazun hanuruthul hal vowurol.`, `zazozothun vowurol.` parse, no page
- 23: `zuwethun vowurol.` rejected (labelReachStem) but `zuwethur gadamul.`, `zeyethun vowurol.`, `zazozothun vowurol.` parse; after `zuwethul vowurol.`, `zuwethur` is glossed speaker, not microphone
- 24: `zazozon thabem hodaxol.` rejected (shortReplyNoSentence) though `zazozon hodaxol.` and `zazozon thabem vodaxol.` parse; `zwuzuwen` rejected, `zwuzuwer|zwuzuwerl vezuvel.` accepted as "speaker"
- 25: `zazozon vozuyexal. zalazun vozuyexarl.` loses the resume arrow and pin; `-rn` on content roots parses with a plain gloss (`vozuyern`, `dodozern`, `vozuyexarn`; also 28: `zodozern`, `zazozorn`), no page
- 26: `pointerNewSpecial` message says topic pronouns are refused, `xodozel zalen vowurol. zwuzel veruvol.` parses; `dugedel vayebel. zwuzur veruvol. zwuzel vehohel.` parses with no noun to copy
- 27: pronouns.md says a role pointer "always uses u", role-parts.md teaches `zwozer`, `dwozem`; accepted, no page: `dwuhem`, `dwuvem`, `dwugem`, `dwuyerx`
- 28: `zwarn` rejected but missing from the open list; `zeyelx zwanx vowurol.` gets a misleading joinlessRun error
- 29: SOLVER `zazozon zwal zalazun zwol zam vowurol. zwaor veruvol.`: `zalazun veruvol` unknown; `azozon: zuwen vowurol.` / `alazun: zwuzer vezuvel.` concludes Alazun sleeps, should be Azozon; `reserved.tagPairPlural` reject example uses `zwaemx`, E never assigned
- 30: `zazozon dalazun vayebel hwudan.` gives a misleading error; unassigned-reserved.md Say words: link labelled feelings.md points to permission-consent
## Wave 3

**Solver**

- u01 `zahelan welazem wamezem gonumul.` entails very angry
- u02 after `zazozon vowurol. zazozorn vezuvel.`, `? zazozol vezuvel.` yes (`-rn` read as a new swan)
- u03 yes to big from `zazozon gelazem huwen.`; `yuwen. zawan vowurol.` not tied to speaker; after `yul xazozon.`, `zalen` resolves to Azozon
- u04/u15 `zazozon zalazun zar vowurol.` (one of them) concludes both walk; `zazozonx ul zazozor vowurol.` concludes Azozon walks; `zazozonx vowurol. ul zazozor vowurol vul.` clash though hooks.md says never
- u05 after `yel zar vowurol. zal.`, `yel zazozon vowurol.` unknown
- u06 `zahelan vowurol.` unknown after `yemel zahelan vowurol.`; loses "you" after `yalazun yalazun. zawan vunuvel.`; pages disagree on a command's named doer
- u07 `yel zazozon vowurol.` unknown after `zazozon !vowurol.`; `?zal` mark dropped; `yel thawethum blawan.` leaves nothing asked
- u08 ignores subject stand-in vowels (`zerl` answers yes to `zarl`; `zurl` to `zorl`); `blurth` gives crying where `blurl` doesn't
- u09 `zazozon vehohel. xezem xun zazozor vowurol.` concludes he walks; `zazozon vozuyel. xuon hal zazozor vozuyel.` clash
- u10 `zazozon zalazun zal gavunam.` doesn't yield each other, though taught; `zual om bluwen vudurul.` noRow joinSeries:everythingBut
- u11 `yel zalazun haram vudurul.` ignores the date; `zazozon henam blal vowurol.` still yields he walks
- u12 taught `zazozon el zalazun vowurol.` read backward (Azozon walks: yes); `hual ul hanurul` yields walking at night
- u13 `zazozon vozuyel haxal blozulul. zazozon vozuyel.` clashes wrongly; `zual gogozel vezuvel. ul zazozon.` yes to Azozon sleeping
- u15 `zazozon zal zul vowurol.` concludes Azozon doesn't walk; u16 after `zazozon vowurol val vul.` (not just walks) `? zazozon vowurol.` answers no; likewise `zahelan zal zul vozuyel.`, `zodozel gelazem gal gul.`

**Parser**

- 42 `yel hewem blar zazozon vowurol. hewem bladozal.` rejected; `zodozel gonumul blazozon vowurol.` parses; `blListItem` advice uses `hazam`, not in lexicon
- 44 `zazozon zalazun { zahelan zal } zam vowurol.` rejected joinlessRun; `yel zar vowurol. zalazun thawethamam.` rejected against fill-ask-jobs.md
- 46 `zazozon havem|hawum|thomal hodaxol.` rejected, `zazozon hodaxol.` accepted (also 24)
- u01 `/w/` before `/th/` dropped (`zahelan vudurul wuhuram thahum blerulal.`); `zalazun hadurom blazozon varal.` accepted, clause.md calls it wrong
- u02 `azozoxalazun.` glosses grace-x-courage; u03 `zawar.` headphones, `zuwer.` speaker; `zeyen gradol vowurol.` parses though barred
- u05 `zahelan vanam derl dar zazozon vayebel.` lists `dar` with `derl`; same after `darl`, `dorl`
- u06/31 `yohumal ol blazozon. zahelan vowurol.` rejected; u09 `xahom xen` slips past D-90; `xezem wamezem.` rejected wNoHost
- u10 `zalazun hedam bledavol gelazem blezahol bal vehohel.` hangs the station on big; u11 `zazozon ewem zahelan guzemel.` rejected
- u12 CRASH parse.mjs GlossLabelError "oel": `zar oel zahelan vowurol.`, `zazozon vowurol oel al blohahal.`
- u13 `zuvayal gelazem ul zazozon vezuvel.`, `zexual blohahal ul zazozon vezuvel.` refused hookSameRole, against hooks.md
- u15 rejected: `zur zwal vowurol. zwar vehohel.`, `zar vowurol. zwuzer vezuvel.`, `zazozon guzemel xam zalazun gonumul.`

**Pages**

- 42/44 scope-islands.md `zazozon { hogugem zodozel gerulol } vayebel.`: English makes the dog the object, needs /d/
- 45 say-people-places.md says no `bl-` after `hewer`, parser accepts it; u16 `yul vowurol veruvol val.` not both, or neither?
## Wave 4

**Solver**

- u17 `zazozon zalazun zal wal gonumul.` (never angry) answers yes to `zazozon gonumul.`; same after `zol`
- u18 reach ignored under denial: `zalazun gonumuthal gul. zalazun gonumuthul.` clashes; also `venumuthal vul`, `gwozeduyol gul`; `yel zagayul gorel blar.` answers beyond
- u19 after `zadurum gahul bludurum.` the cause is not concluded, as it is after `gahum`; `zazozon vudurul thahur blar.` loses the main claim
- u20 `zuwen vowurol wamezem thobatham.` entails `zuwen vowurol welazem thobatham.`; `zedudal wodetham gohamul.` doesn't entail `zedudal gohamul.`
- u21/u23 after `yel zazozon vowurol.`, replies `yuol tholezem.`, `yuol hanurul.`, `yuol thahum blerulal.`, `yuol thebam.`, `yuol thugem.` clash with themselves; `theguyom.` counts as yes
- u22 `zuwen vowurol thalom thul.` leaves the walk unknown, `zazozon vowurol thomam thul.` asserts it
- u23 `zalazun vudurul thebam blugorum womam grugel.` answers yes, dropping the maybe
- u24 `alazun: yel zawan vowurol.` / `azozon: vul.` denies that Alazun walks, not Azozon; `azozon: yom vowurol.` / `alazun: thelom.` answers no for everyone
- u25 `zahelan dwuduvuvul vayebel.` yields `zahelan dwuzuvuvul vayebel.`
- u27 `zazozon glegol d^@[odoze] varuyol.` answers yes to `zazozon d^@[odoze] varuyol.`
- u28 `zahelan vozuyel hrobal blomurol.` gives `zahelan vozuyel hrobal.`; `zahelan grodol bluzahal.` gives `zahelan grodol.`
- u30 `zahelan vudurul h_9 oer h_17.` yields `h_9`, and so does `h_9 ual h_17`; `zahelan veruvol bunobam grazal hrubal blugorum.` yields the bare distance; `zahelan vowurol hual h_9. zahelan vowurol vul.` clashes; `zodozel gadahom blebuvum gradol.` yields tall

**Parser, reader or gloss**

- u17 `zoel gelazem hrar` leaves `hrar` outside the comparison; u18 `gorethul` glosses coin, `gonumuthur` lacks the point-back arrow
- u19 `gahul` glossed as "wall", not fault; u20 the bar is dropped in `zedudal thar zol gohamul.`; `thudatham zoel.` gets a misleading message
- u21 `zodozel hwuvul.` with no verb and `zazozon vowurol hwudam.` with no `d` are accepted; u22 `zazozon howam vul.` glosses `v-no`
- u25 `xewuhothazozon zanal gelazem.` rejected citationInClause, `xewuhothazozon.` accepted
- u26 second root dropped in the gloss of `yazozoxalazuxon.` and `zazozon vezuvexowuroxol.`; `gagamaxolamathul` prints `x` as `th`; `dodozexohahar` lacks the back-arrow
- u27 `th(yul)`, `g(yul)`, `th(yal)` accepted though bare `yul.`/`yal.` are refused; u28 `yral`/`vral` gloss "more-than-one"

**Pages**

- u17 say-amounts.md asks for two names in a scaled tie, the parser accepts one or none
