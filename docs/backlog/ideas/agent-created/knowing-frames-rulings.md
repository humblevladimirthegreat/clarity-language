# Rulings for the knowing and residue frames

**Status:** IDEA, 2026-12-04. The differences between page and engine that `grammar-tables-knowing-frames.md` logged and left alone (its decision 3: rulings come in a second proposal), gathered for the proposal that rules them, as `pilot-ruling-leftovers.md` followed `grammar-tables-first-families.md`. Each item names the [audited-run rule](../../../meta/procedures/conducting.md#audited-runs) expected to settle it; the ruling proposal confirms or changes it.
**Related:** the batch's run-state folder, deleted with the plan (the source files named below; `git show 6b298cbf:docs/proposals/run-state/grammar-tables-knowing-frames/FILE`), [unassigned-reserved.md](../../../meta/unassigned-reserved.md), [design-decisions.md](../../../meta/design-decisions.md), [solver.md](../../../meta/solver.md#translation-table), `grammar-tables-leftovers.md`.

## Problem

The batch wrote its rows as the engines read them, so wherever a page and an engine disagree, the rows follow the engine, and each difference waits for a ruling before the page or the engine changes. 38 differences were logged in the run-state files, and E2 logged one more that the count left out; two of the 39 are not differences (`m2.md` items 2 and 3: a placement note and a link whose text names the wrong page), and the rest merge into the 29 items below. 16 of them are solver gaps: the parser accepts a taught sentence and the solver has no row for it, so the reading is left (`noRow`). Under the batch's decision 4 each stays a `noRow` pair row; a ruling that gives one a reading builds a solver row, and `pilot-ruling-leftovers.md` found that a solver row is code, not a row. These items say *solver row* and the rule the reading would need.

Repro lines run `node scripts/parse.mjs --check-lexicon` (a form and its gloss or error) or `node scripts/reading.mjs probe` (a verdict line).

## Items

### knowing.md

`knowing.md#live-vs-memory`

1. **LIVE and MEMORY on one claim.** The page says never to put both on one claim; the parser accepts them together. `'zazozon thevum thugem vowurol.'` → `z-Azozon | th-MEMORY | th-LIVE | v-walk`. A `count` row (slot `overlay.evidential` `th`, at most 1 per clause) would state the rule. Sources: `m1.md` D1, `kn1.md` D1. Rule: `page-wins`.
2. **The evidential frame key's anchor.** The frame key `overlay:evidential:th` takes its anchor from the family row's forms (`knowing.md#live-vs-memory`, as the hand entry did), while the row `overlay.evidential.th` cites `evidentiality.md#evidentiality`. No sentence shows it; seen when E2 compared the scope tables before and after the move. Source: `e2.md` *Differences seen* item 2. Rule: `precedent` (whether a frame key's anchor is its family row's cite or its construction row's holds for every family), *load-bearing*.

`knowing.md#may`

3. **`yur` as a directive act.** The page says MAY has no reading on *a command, request, or prohibition*, and D-77 lists the acts as `yol`, `yom`, `yor`, `yul`, `yum`; the parser's `parser.DIRECTIVE_ACTS` adds `yur` (*hold off*) and rejects MAY on it. `'yur thomam vowurol.'` → `ERROR thomam: a command, request or prohibition is not a claim, so MAY has no reading on it` (`directiveMay`). Source: `kn1.md` D4. Rule: `meaning` (whether *hold off* is a command; D-77's reason, *an order is not a claim*, would then cover it and its list gains `yur`), low confidence.

### evidentiality.md

`evidentiality.md#evidentiality` and `evidentiality.md#forecast`

4. **A forecast on MAY or NOTIONAL.** The page says a forecast is a channel plus a later offset, so it always says how you know; the parser takes `blral` on MAY and NOTIONAL, neither a channel. `'verulal thomam blral.'` → `v-rain | [th-MAY | bl-later]`; `'verulal theyum blral.'` → `v-rain | [th-NOTIONAL | bl-later]`. The same gap as item 9. Source: `kn2.md` D1. Rule: `page-wins`.

`evidentiality.md#evidence-clause`

5. **The `blarl` error names two channels.** The page says the three reasoned channels (CLUES, PATTERN, DEDUCED) take `blarl`, and the parser accepts all three, but its error for any other channel names only two and cites another page. `'zalazun vabuvul thebam blarl zazozon vozumul.'` → ``ERROR thebam blarl: a hosted stand-in is `blarl` after a listed hinge, a clues / pattern channel, like (`hewem`), or an /h/ hooked join``, citing `dependents.md#dependent-clauses`. Source: `kn2.md` D2. Rule: `page-wins` (the message changes; no form does).

### holder.md

`holder.md#what-the-holder-covers`

6. **NOTIONAL as a holder seam host.** The scope stage makes NOTIONAL a seam host (`seamHost: true`, `scope-profiles.ts`), so ten *notional (seam) over X* pairs exist; the page never names NOTIONAL as a host, and the parser rejects one. `'zalazun theyumazozon vudurul.'` → `ERROR theyumazozon: only an evidential or MAY stance takes a holder seam` (`holderHost`). Sources: `m2.md` item 1, `kn4.md` item 1. Rule: `no-reading` (the rejection stays, entered as *open*; the scope stage's `seamHost` goes).
7. **The ten seam pairs over NOTIONAL.** *Solver row*: none of `mirative×notional`, `notional×sake`, `contrary×notional`, `notional×say`, `intention×notional`, `ability×notional`, `notional×phase`, `notional×residue`, `notional×occasion`, `binder×notional` has one. No sentence reaches them while item 6's rejection holds. Source: `kn4.md` item 2. Rule: settled by item 6; under `no-reading` the pairs cannot occur and their rows go, and if NOTIONAL became a host each would need `meaning` (whose imagining the claim is).

### dated-channel.md

`dated-channel.md#counting-from-now`

8. **An offset on RESIDUE or FORMER.** The page says RESIDUE and FORMER do not locate time, so they take no offset; the parser takes one on both. `'zazozon haram blugorum grugel vowurol.'` → `z-Azozon | [h-RESIDUE | [bl-hour | g-minus-three]] | v-walk`; `'zazozon helam blugorum grugel vowurol.'` → `z-Azozon | [h-FORMER | [bl-hour | g-minus-three]] | v-walk`. Sources: `m1.md` D2, `kn1.md` D2. Rule: `page-wins`.
9. **An offset on MAY or NOTIONAL.** The page says a dated claim always says how you know (here and in `#dated-channel-sitting`), and D-10 puts every offset from now on an evidential, a forecast or a PLAN; the parser takes one on MAY and on NOTIONAL. `'zazozon thomam blugorum grugel vowurol.'` → `z-Azozon | [th-MAY | [bl-hour | g-minus-three]] | v-walk`; `'zazozon theyum blugorum grugel vowurol.'` → `z-Azozon | [th-NOTIONAL | [bl-hour | g-minus-three]] | v-walk`. Sources: `m1.md` D2, `kn1.md` D2. Rule: `page-wins`.
10. **A zero offset on LIVE.** The page says LIVE `thugem` takes no offset of either sign; the parser takes zero, which has no sign. `'zazozon thugem blugorum gramol vowurol.'` → `z-Azozon | [th-LIVE | [bl-hour | g-zero]] | v-walk`. `#now` says that zero has no sign, so the one-way words take it, and that LIVE needs no offset; the page is silent on LIVE with zero. Sources: `m1.md` D3, `kn1.md` D3. Rule: `rule-covers` (the form stays, and the page says LIVE takes zero).

### mood-on-one-adjective.md and usually-vs-must.md

No difference (`kn3.md`). Two absolutes of `usually-vs-must.md#how-things-work` were judged noise: *a definition needs no channel*, and *write it on a closed fence with `thewum`*, which is a difference if the page means it as a rule (`'zuam geyel gwozeduyol thewum blarl zeyer veduyol.'` is accepted).

### residue-and-former.md

`residue-and-former.md#residue`

11. **RESIDUE alone or with a channel.** *Solver row*: the page teaches both sentences; the solver has no row for RESIDUE. `zalazun haram vudurul.` → `left t:0.0 noRow overlay:residue:h`; `zalazun thevum haram vudurul.` → `left noRow overlay:evidential:th`. Sources: `rs1.md` item 1, `m3.md` item 4. Rule: `page-wins`.

`residue-and-former.md#former-climate`

12. **`helam` right before `hual`.** The page says not to write it, since that spot holds the restrictor's list of occasions, and its Fix-it item 1 is marked as an error; the parser accepts it and reads it as that list. `'zazozon helam hual vozuyel.'` → `z-Azozon | h-FORMER | h-always-except | v-sing`. Sources: `rs1.md` item 2, `m3.md` item 1. Rule: `page-wins`.
13. **FORMER, and FORMER on a bar.** *Solver row*: the page teaches both; the solver has no row for FORMER. `zazozon hual vozuyel helam.` and `zazozon vozuyel helam.` → `left t:0.0 noRow overlay:former_climate:h`; `zazozon helam zol guzemel.` → `left t:0.0 noRow slot:bar`. Sources: `rs1.md` item 3, `m3.md` item 4. Rule: `page-wins`.

### contrary-to.md

`contrary-to.md#contrary-to-stance`. The scope stage orders each pair below; the solver has none of them. Only MAY composes (`zazozon vowurol uom thagom thomam.` → `note t:0.0 overlay:may:th`).

14. **`uom` on a command or in a question.** *Solver row*: the page says `uom` and its stance make a reluctant or defiant order on a command, and stay yours, outside what is asked, in a question. `yol vowurol uom thagom.` and `yel zazozon vowurol uom thagom.` → `left t:0.0 noRow edge:force`. Sources: `rs2.md` (contrary-command, contrary-question), `m3.md` item 2. Rule: `page-wins`.
15. **`uom` beside a channel.** *Solver row*: the page says a stance anywhere else in the clause still applies to the claim. `zazozon vowurol uom thagom thebam.` → `left t:0.0 noRow overlay:evidential:th`. Source: `rs2.md` (contrary-channel). Rule: `page-wins`.
16. **`uom` beside an intention word.** *Solver row*. `zazozon vowurol uom thebam thagom.` → `left t:0.0 noRow overlay:plan:th`. Source: `rs2.md` (contrary-intention). Rule: `rule-covers` (the stance-anywhere-else sentence, read as covering intention).
17. **`uom` beside a speaker attitude.** *Solver row*. `zazozon theguyom vowurol uom thagom.` → `left t:0.0 noRow slot:th`. Source: `rs2.md` (attitude-contrary). Rule: `rule-covers`.
18. **`uom` beside a sake word.** *Solver row*. `zazozon vowurol uom thagom thudathum blalazun.` → `left t:0.0 noRow lexReading:sake`. Source: `rs2.md` (contrary-sake). Rule: `rule-covers`.
19. **`uom` beside MIRATIVE.** *Solver row*. `zazozon vowurol uom thagom themem.` → `left t:0.0 noRow overlay:mirative:th`. Source: `rs2.md` (contrary-mirative). Rule: `rule-covers`.

### mirative.md

`mirative.md#mirative`

20. **MIRATIVE on the clause, alone or beside a channel.** *Solver row*: the page teaches `themem` on the clause and a channel beside it; the solver has no row for MIRATIVE, so every taught MIRATIVE sentence is left. `zalazun themem vudurul.` → `left t:0.0 noRow overlay:mirative:th`; `zalazun thugem themel vowurol.` → `left t:0.0 noRow overlay:evidential:th`. Sources: `rs2.md` (mirative), `m3.md` item 3. Rule: `page-wins`.
21. **MIRATIVE beside a speaker attitude.** *Solver row*: the page teaches it. `zazozon theguyom themem vowurol.` → `left t:0.0 noRow slot:th`. Source: `rs2.md` (attitude-mirative). Rule: `page-wins`.
22. **MIRATIVE beside a sake word.** *Solver row*: the page teaches it. `zazozon themem vowurol thudathum blalazun.` → `left t:0.0 noRow overlay:mirative:th`. Source: `rs2.md` (mirative-sake). Rule: `page-wins`.
23. **MIRATIVE in a question.** *Solver row*: the page says that in a question the surprise is still yours. `yel themem vowurol zazozon.` → `left t:0.0 noRow edge:force`. Source: `rs2.md` (force-mirative). Rule: `page-wins`.
24. **A speaker attitude beside a sake word.** *Solver row*: both this page and contrary-to.md give the pair as a `remark` escape; neither family is the batch's, so it is a pair row here. `zazozon theguyom vowurol thudathum blalazun.` → `left t:0.0 noRow slot:th`; each alone is read. Source: `rs2.md` (attitude-sake). Rule: `rule-covers`.

### notional.md

`notional.md#follow-up-endings-notional`

25. **A holder beside NOTIONAL.** *Solver row*: with a holder elsewhere in the clause the parser accepts NOTIONAL, and the solver leaves it (`translate.ts`, `frameCombination`). `zalazun theyomazozon theyum vudurul.` → `z-Alazun | th-CLUES-Azozon | th-NOTIONAL | v-departure`, then `noRow`. The pair `holder×notional` is a `noRow` pair row. Sources: `rs1.md` item 4, `kn4.md` item 2. Rule: `meaning` (whether the holder's view covers the imagined scene).

### already-still-yet.md

`already-still-yet.md#already-still-not-yet-no-longer` and `already-still-yet.md#ever-never`

26. **`havem` with `hal`.** The page says that for *has never* you use `hal` alone, with no `havem`; the parser reads the two as a plain stack. `'zazozon havem vazuvol hal.'` → `z-Azozon | h-already | v-swim | h-never`. Whether the sentence is advice or a ban is unclear. Sources: `rs3.md` item 1, `m4.md` item 1. Rule: `loosen-page` (the looser class, since the class is unclear: the page words it as advice), *flagged*; `page-wins` if the ruling reads it as a ban.

`already-still-yet.md#stage-of-change`

27. **The phase frame.** *Solver row*: the page gives each of the four words a meaning; the solver has no row for the frame. `zazozon havem vowurol.` → `left t:0.0 noRow overlay:phasal:h`; `zazozon thelor vowurol.` → `noRow overlay:phasal:th`; `zazozon dogozel wawum guzemel vayebel.` → `noRow slot:adj`. Sources: `rs3.md` item 2, `m4.md` *Solver rules*. Rule: `page-wins`.

### permission-consent.md

`permission-consent.md#say-words`

28. **The say profile's order anchor.** The `say` family row carries an `orderCite` that the hand profile lacks, so filling the profile from the row would add `orderAnchor: permission-consent.md#say-words` to the say pair rows. Repro: replace the `say` profile in `src/parse/scope-profiles.ts` with `{ fromRows: "say" }` and run `npm test -- src/parse/scope-profiles.test.ts` (the `PAIR_ROWS` anchors differ). Source: `e2.md` *Differences seen* item 1. Rule: `page-wins` (the anchors follow the row; no reading changes).

`permission-consent.md#consent`

29. **`-x` on a say word.** The page says a say word takes no group ending `-x`, and the parser rejects it, but the hand entry gives it as *open*. `'zazozon vowurol hwuvamx.'` → `ERROR hwuvamx: -x is unused on /w/, /h/, /th/ …` (`pluralOnPos`). Source: `kn4.md` item 3. Rule: `no-reading` (stays *open* unless an existing `design-decisions.md` entry already closes it).

## Counts

29 items. By page: knowing.md 3, evidentiality.md 2, holder.md 2, dated-channel.md 3, mood-on-one-adjective.md 0, usually-vs-must.md 0, residue-and-former.md 3, contrary-to.md 6, mirative.md 5, notional.md 1, already-still-yet.md 2, permission-consent.md 2. By rule: `page-wins` 7, `rule-covers` 1, `no-reading` 2, `loosen-page` 1, `precedent` 1, `meaning` 1, and 16 solver rows (their readings: `page-wins` 9, `rule-covers` 5, `meaning` 1, settled by item 6: 1). None is blocking.
