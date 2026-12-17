---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "high",
  "model": "fable",
  "size": 5,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Settle the 29 knowing-frames items, page by page, and the `/ɡ/` ability quality's solver row. From the ideas `knowing-frames-rulings.md` (2026-12-04; its items keep their numbers, and its sources and repro tools are under `idea-rulings.md#stories`) and `ability-quality-solver-row.md` (2026-12-14). The sections share the stance rows, their pages and the solver's frame translation, so they are one story. Work them in the order given: the dated-channel offset rule comes before the evidentiality forecast that follows it, the holder seam before NOTIONAL, and MIRATIVE's solver row before the contrary-to pair with it.

**Why `xhigh`:** items 1, 3, 8 to 10 and 12 decide whether the parser keeps or rejects a form its page forbids, each a row change with its `unassigned-reserved.md` and `design-decisions.md` edits, and the 16 solver-row items (7, 11, 13 and 20 to 27 among them) encode frame pairs where a slip passes every check but `engine-diff` unseen.

## knowing.md (items 1 to 3)

Settle items 1 to 3 of the knowing-frames rulings, on `knowing.md`.

#### Items

`knowing.md#live-vs-memory`

1. **LIVE and MEMORY on one claim.** The page says never to put both on one claim; the parser accepts them together. `'zazozon thevum thugem vowurol.'` → `z-Azozon | th-MEMORY | th-LIVE | v-walk`. A `count` row (slot `overlay.evidential` `th`, at most 1 per clause) would state the rule. Sources: `m1.md` D1, `kn1.md` D1. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --same-clause --seq overlay=evum ... overlay=ugem --count` and the same with the two swapped: 0 each.
2. **The evidential frame key's anchor.** The frame key `overlay:evidential:th` takes its anchor from the family row's forms (`knowing.md#live-vs-memory`, as the hand entry did), while the row `overlay.evidential.th` cites `evidentiality.md#evidentiality`. No sentence shows it; seen when the scope tables were compared before and after the move. Source: `e2.md` *Differences seen* item 2. Rule: `precedent`, *load-bearing*: whether a frame key's anchor is its family row's cite or its construction row's holds for every family, so it is stated on the family rows' traits.

`knowing.md#may`

3. **`yur` as a directive act.** The page says MAY has no reading on *a command, request, or prohibition*, and D-77 lists the acts as `yol`, `yom`, `yor`, `yul`, `yum`; the parser's `parser.DIRECTIVE_ACTS` adds `yur` (*hold off*) and rejects MAY on it. `'yur thomam vowurol.'` → `ERROR thomam: a command, request or prohibition is not a claim, so MAY has no reading on it` (`directiveMay`). Source: `kn1.md` D4. Rule: `meaning` (settling rule 2), low confidence, so *flagged*: whether *hold off* is a command. If it is, D-77's reason (*an order is not a claim*) covers it, D-77's list and the page gain `yur`, and the rejection stays; adding `yur` within D-77's own reason extends the entry and goes against nothing in it. If it is not, the rejection goes and MAY on `yur` gets its reading.

## dated-channel.md (items 8 to 10)

Settle items 8 to 10 of the knowing-frames rulings, on `dated-channel.md`.

#### Items

`dated-channel.md#counting-from-now`

8. **An offset on RESIDUE or FORMER.** The page says RESIDUE and FORMER do not locate time, so they take no offset; the parser takes one on both. `'zazozon haram blugorum grugel vowurol.'` → `z-Azozon | [h-RESIDUE | [bl-hour | g-minus-three]] | v-walk`; `'zazozon helam blugorum grugel vowurol.'` → `z-Azozon | [h-FORMER | [bl-hour | g-minus-three]] | v-walk`. Sources: `m1.md` D2, `kn1.md` D2. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --same-clause --seq 'overlay=aram|elam' 'raw=bl.*' --count`: 0.
9. **An offset on MAY or NOTIONAL.** The page says a dated claim always says how you know (here and in `#dated-channel-sitting`), and D-10 puts every offset from now on an evidential, a forecast or a PLAN; the parser takes one on MAY and on NOTIONAL. `'zazozon thomam blugorum grugel vowurol.'` → `z-Azozon | [th-MAY | [bl-hour | g-minus-three]] | v-walk`; `'zazozon theyum blugorum grugel vowurol.'` → `z-Azozon | [th-NOTIONAL | [bl-hour | g-minus-three]] | v-walk`. Sources: `m1.md` D2, `kn1.md` D2. Rule: `page-wins` (settling rules 1 and 4). The same gap as item 4 (a forecast on MAY or NOTIONAL), which the evidentiality section below settles after this one by the same rule. Breakage: `node scripts/find.mjs --same-clause --seq 'overlay=omam|eyum' 'raw=bl.*' --count`: 1 match, `holder.md:552` `zahelan thomam blalazun vezuvel.`, a holder and not an offset, so 0 broken.
10. **A zero offset on LIVE.** The page says LIVE `thugem` takes no offset of either sign; the parser takes zero, which has no sign. `'zazozon thugem blugorum gramol vowurol.'` → `z-Azozon | [th-LIVE | [bl-hour | g-zero]] | v-walk`. `#now` says that zero has no sign, so the one-way words take it, and that LIVE needs no offset; the page is silent on LIVE with zero. Sources: `m1.md` D3, `kn1.md` D3. Rule: `rule-covers` (settling rule 6): the form stays, and the page says LIVE takes zero.

## evidentiality.md (items 4 and 5)

Settle items 4 and 5 of the knowing-frames rulings, on `evidentiality.md`.

#### Items

`evidentiality.md#evidentiality` and `evidentiality.md#forecast`

4. **A forecast on MAY or NOTIONAL.** The page says a forecast is a channel plus a later offset, so it always says how you know; the parser takes `blral` on MAY and NOTIONAL, neither a channel. `'verulal thomam blral.'` → `v-rain | [th-MAY | bl-later]`; `'verulal theyum blral.'` → `v-rain | [th-NOTIONAL | bl-later]`. The same gap as item 9. Source: `kn2.md` D1. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --same-clause --seq 'overlay=omam|eyum' ... raw=blral --count`: 4 matches, all in `say-reasons.md` (lines 1213, 1219, 1278, 1704), each with its `blral` on a channel (`thebal`, `thaber`) after MAY, so none should break; the owner confirms each still parses.

`evidentiality.md#evidence-clause`

5. **The `blarl` error names two channels.** The page says the three reasoned channels (CLUES, PATTERN, DEDUCED) take `blarl`, and the parser accepts all three, but its error for any other channel names only two and cites another page. `'zalazun vabuvul thebam blarl zazozon vozumul.'` → ``ERROR thebam blarl: a hosted stand-in is `blarl` after a listed hinge, a clues / pattern channel, like (`hewem`), or an /h/ hooked join``, citing `dependents.md#dependent-clauses`. Source: `kn2.md` D2. Rule: `page-wins` (settling rule 4: the message misleads, so it changes; no form does).

## holder.md (items 6 and 7)

Settle items 6 and 7 of the knowing-frames rulings, on `holder.md`.

#### Items

`holder.md#what-the-holder-covers`

6. **NOTIONAL as a holder seam host.** The scope stage makes NOTIONAL a seam host (`seamHost: true`, `scope-profiles.ts`), so ten *notional (seam) over X* pairs exist; the page never names NOTIONAL as a host, and the parser rejects one. `'zalazun theyumazozon vudurul.'` → `ERROR theyumazozon: only an evidential or MAY stance takes a holder seam` (`holderHost`). Sources: `m2.md` item 1, `kn4.md` item 1. Rule: `no-reading` (settling rule 3): the rejection stays, as a reservation row `open` with its reject witness, and the scope stage's `seamHost` on NOTIONAL goes.
7. **The ten seam pairs over NOTIONAL.** *Solver row*: none of `mirative×notional`, `notional×sake`, `contrary×notional`, `notional×say`, `intention×notional`, `ability×notional`, `notional×phase`, `notional×residue`, `notional×occasion`, `binder×notional` has one. No sentence reaches them while item 6's rejection holds. Source: `kn4.md` item 2. Settled by item 6: the pairs cannot occur, so their pair rows go. A pair row goes only because item 6 makes it unreachable; a check that fails without it would make this a weaker check, which parks the story.

## notional.md (item 25)

Settle item 25 of the knowing-frames rulings, on `notional.md`.

#### Items

`notional.md#follow-up-endings-notional`

25. **A holder beside NOTIONAL.** *Solver row*: with a holder elsewhere in the clause the parser accepts NOTIONAL, and the solver leaves it (`translate.ts`, `frameCombination`). `zalazun theyomazozon theyum vudurul.` → `z-Alazun | th-CLUES-Azozon | th-NOTIONAL | v-departure`, then `noRow`. The pair `holder×notional` is a `noRow` pair row. Sources: `rs1.md` item 4, `kn4.md` item 2. Rule: `meaning` (settling rule 2): whether the holder's view covers the imagined scene; then the solver row encodes that reading (settling rules 6 and 7). The idea gives no recommendation, so the owner follows the audited-runs rules for low confidence and marks the ruling *flagged*.

## residue-and-former.md (items 11 to 13)

Settle items 11 to 13 of the knowing-frames rulings, on `residue-and-former.md`.

#### Items

`residue-and-former.md#residue`

11. **RESIDUE alone or with a channel.** *Solver row*: the page teaches both sentences; the solver has no row for RESIDUE. `zalazun haram vudurul.` → `left t:0.0 noRow overlay:residue:h`; `zalazun thevum haram vudurul.` → `left noRow overlay:evidential:th`. Sources: `rs1.md` item 1, `m3.md` item 4. Rule: settling rule 6 (a reading the page teaches and the engine leaves out).

`residue-and-former.md#former-climate`

12. **`helam` right before `hual`.** The page says not to write it, since that spot holds the restrictor's list of occasions, and its Fix-it item 1 is marked as an error; the parser accepts it and reads it as that list. `'zazozon helam hual vozuyel.'` → `z-Azozon | h-FORMER | h-always-except | v-sing`. Sources: `rs1.md` item 2, `m3.md` item 1. Rule: `page-wins` (settling rules 1 and 4). Breakage: `node scripts/find.mjs --seq raw=helam raw=hual --count`: 2, both `residue-and-former.md` (lines 153 and 172), the page's own Fix-it error and its fix's setup; each is marked as the error the page calls it, not rewritten.
13. **FORMER, and FORMER on a bar.** *Solver row*: the page teaches both; the solver has no row for FORMER. `zazozon hual vozuyel helam.` and `zazozon vozuyel helam.` → `left t:0.0 noRow overlay:former_climate:h`; `zazozon helam zol guzemel.` → `left t:0.0 noRow slot:bar`. Sources: `rs1.md` item 3, `m3.md` item 4. Rule: settling rule 6.

## mirative.md (items 20 to 24)

Settle items 20 to 24 of the knowing-frames rulings, on `mirative.md`: the solver rows for MIRATIVE and the pairs it forms.

#### Items

`mirative.md#mirative`. Each item is a *solver row* for a sentence the page teaches.

20. **MIRATIVE on the clause, alone or beside a channel.** The solver has no row for MIRATIVE, so every taught MIRATIVE sentence is left. `zalazun themem vudurul.` → `left t:0.0 noRow overlay:mirative:th`; `zalazun thugem themel vowurol.` → `left t:0.0 noRow overlay:evidential:th`. Sources: `rs2.md` (mirative), `m3.md` item 3. Rule: settling rule 6.
21. **MIRATIVE beside a speaker attitude.** `zazozon theguyom themem vowurol.` → `left t:0.0 noRow slot:th`. Source: `rs2.md` (attitude-mirative). Rule: settling rule 6.
22. **MIRATIVE beside a sake word.** `zazozon themem vowurol thudathum blalazun.` → `left t:0.0 noRow overlay:mirative:th`. Source: `rs2.md` (mirative-sake). Rule: settling rule 6.
23. **MIRATIVE in a question.** The page says that in a question the surprise is still yours. `yel themem vowurol zazozon.` → `left t:0.0 noRow edge:force`. Source: `rs2.md` (force-mirative). Rule: settling rule 6.
24. **A speaker attitude beside a sake word.** Both this page and `contrary-to.md` give the pair as a `remark` escape; neither family is the knowing batch's, so it is a pair row here. `zazozon theguyom vowurol thudathum blalazun.` → `left t:0.0 noRow slot:th`; each alone is read. Source: `rs2.md` (attitude-sake). Rule: `rule-covers` (settling rules 6 and 7).

## contrary-to.md (items 14 to 19)

Settle items 14 to 19 of the knowing-frames rulings, on `contrary-to.md`: the solver rows for `uom` and its stance beside each other frame.

#### Items

`contrary-to.md#contrary-to-stance`. The scope stage orders each pair below; the solver has none of them. Only MAY composes (`zazozon vowurol uom thagom thomam.` → `note t:0.0 overlay:may:th`). Each item is a *solver row*.

14. **`uom` on a command or in a question.** The page says `uom` and its stance make a reluctant or defiant order on a command, and stay yours, outside what is asked, in a question. `yol vowurol uom thagom.` and `yel zazozon vowurol uom thagom.` → `left t:0.0 noRow edge:force`. Sources: `rs2.md` (contrary-command, contrary-question), `m3.md` item 2. Rule: settling rule 6.
15. **`uom` beside a channel.** The page says a stance anywhere else in the clause still applies to the claim. `zazozon vowurol uom thagom thebam.` → `left t:0.0 noRow overlay:evidential:th`. Source: `rs2.md` (contrary-channel). Rule: settling rule 6.
16. **`uom` beside an intention word.** `zazozon vowurol uom thebam thagom.` → `left t:0.0 noRow overlay:plan:th`. Source: `rs2.md` (contrary-intention). Rule: `rule-covers` (settling rules 6 and 7), the stance-anywhere-else sentence read as covering intention.
17. **`uom` beside a speaker attitude.** `zazozon theguyom vowurol uom thagom.` → `left t:0.0 noRow slot:th`. Source: `rs2.md` (attitude-contrary). Rule: `rule-covers` (settling rules 6 and 7).
18. **`uom` beside a sake word.** `zazozon vowurol uom thagom thudathum blalazun.` → `left t:0.0 noRow lexReading:sake`. Source: `rs2.md` (contrary-sake). Rule: `rule-covers` (settling rules 6 and 7).
19. **`uom` beside MIRATIVE.** `zazozon vowurol uom thagom themem.` → `left t:0.0 noRow overlay:mirative:th`. Source: `rs2.md` (contrary-mirative). Rule: `rule-covers` (settling rules 6 and 7).

## already-still-yet.md (items 26 and 27)

Settle items 26 and 27 of the knowing-frames rulings, on `already-still-yet.md`.

#### Items

`already-still-yet.md#already-still-not-yet-no-longer` and `already-still-yet.md#ever-never`

26. **`havem` with `hal`.** The page says that for *has never* you use `hal` alone, with no `havem`; the parser reads the two as a plain stack. `'zazozon havem vazuvol hal.'` → `z-Azozon | h-already | v-swim | h-never`. Whether the sentence is advice or a ban is unclear. Sources: `rs3.md` item 1, `m4.md` item 1. Rule: `loosen-page` (settling rules 1, 8 and 9), *flagged*, the looser class since the class is unclear and the page words it as advice: the row is `allowed` with the form as an `accept` witness, and the page says `hal` alone is the plain way and what the stack adds. Breakage: `node scripts/find.mjs --same-clause --seq raw=havem ... raw=hal --count`: 0.

`already-still-yet.md#stage-of-change`

27. **The phase frame.** *Solver row*: the page gives each of the four words a meaning; the solver has no row for the frame. `zazozon havem vowurol.` → `left t:0.0 noRow overlay:phasal:h`; `zazozon thelor vowurol.` → `noRow overlay:phasal:th`; `zazozon dogozel wawum guzemel vayebel.` → `noRow slot:adj`. Sources: `rs3.md` item 2, `m4.md` *Solver rules*. Rule: settling rule 6.

## permission-consent.md (items 28 and 29)

Settle items 28 and 29 of the knowing-frames rulings, on `permission-consent.md`.

#### Items

`permission-consent.md#say-words`

28. **The say profile's order anchor.** The `say` family row carries an `orderCite` that the hand profile lacks, so filling the profile from the row would add `orderAnchor: permission-consent.md#say-words` to the say pair rows. Repro: replace the `say` profile in `src/parse/scope-profiles.ts` with `{ fromRows: "say" }` and run `npm test -- src/parse/scope-profiles.test.ts` (the `PAIR_ROWS` anchors differ). Source: `e2.md` *Differences seen* item 1. Rule: `page-wins`: the anchors follow the row; no reading changes.

`permission-consent.md#consent`

29. **`-x` on a say word.** The page says a say word takes no group ending `-x`, and the parser rejects it, but the hand entry gives it as *open*. `'zazozon vowurol hwuvamx.'` → `ERROR hwuvamx: -x is unused on /w/, /h/, /th/ …` (`pluralOnPos`). Source: `kn4.md` item 3. Rule: `no-reading` (settling rule 3): it stays *open*, unless an existing `design-decisions.md` entry already closes it.

## The `/ɡ/` ability quality (can-and-cant.md)

Give row 61 the ability vowel on a `/ɡ/` quality, encoded as the verb's ability is. From the idea `ability-quality-solver-row.md` (2026-12-14), a follow-up of story `ability-solver-row`.

**Design authority:** `can-and-cant.md#ability` (*As a quality, the same word goes on `/ɡ/`*) and `can-and-cant.md#ability-fallback`; `docs/meta/solver.md` (*Adding a row*, *Encoding*). Code: `src/interpret/translate-ability.ts` (row 61: `verbAbility`, `detailAbility`, `abilityOf`), `src/interpret/standing.ts` (`ability.verb`).

#### Problem

Row 61 reads three ability forms: the vowel in the verb (`zazozon vozuyexal.`), `oda` on `/h/` (`zazozon hodaxol.`), and `oda` on `/w/` before an adjective (`zazozon dogozel wodaxam guzemel vayebel.`). The fourth form the page teaches, the ability vowel on a `/ɡ/` quality (`zazozon gozuyexal.` *Azozon is able to sing*, `zazozon gayebexul.`), has no row: the reader puts the vowel as an `xFamily:ability` detail on the predicate (`pred gozuyexal {adjective xFamily:ability gozuyexal …}`), and `verbAbility` looks only at the claim's verb, so the solver cannot answer *can Azozon sing?* from it.

#### Ruling

The idea's question 1, how the row encodes a `/ɡ/` ability, with its recommendation adopted (a, medium): as the verb form does, wrapping the claim, `able(V, isa(Z, K))` with `K` the quality without its vowel, so *Azozon is able to sing* and *Azozon can sing* (`zazozon vozuyexal.`) answer each other. The page calls it the same word as a quality, and a learner who says either would expect the same answers. This is settling rule 7: the row gets a `same` pair across the two forms. The option not taken: as the `/w/` form does, `able(V, Adj)` on the predicate's detail inside the claim, so only a question about the quality matches it.

## Definition of Done

- Each item's ruling lands on its grammar row, with the page and the engine changed to match (`idea-rulings.md#how-a-ruling-lands`), and each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in the commit that carries it out.
- `zazozon thevum thugem vowurol.`, and the same with the two swapped, are `reject` witnesses of an evidential count row that cites `knowing.md#live-vs-memory`, and the parser rejects them.
- One rule for a frame key's anchor (its family row's cite or its construction row's) is stated on the family rows, and `overlay:evidential:th` follows it.
- `knowing.md#may`, D-77 and `parser.DIRECTIVE_ACTS` name the same directive acts, with `yur` ruled in or out.
- An offset on RESIDUE or FORMER (item 8's two sentences) is a `reject` witness of the row that cites `dated-channel.md#counting-from-now`, and the parser rejects it.
- An offset on MAY or NOTIONAL (item 9's two sentences) is a `reject` witness the same way, and the parser rejects it.
- `zazozon thugem blugorum gramol vowurol.` is an `accept` witness, and `dated-channel.md#counting-from-now` says LIVE takes a zero offset.
- A forecast on MAY or NOTIONAL (item 4's two sentences) is a `reject` witness of the row that cites `evidentiality.md#forecast`, and the parser rejects it.
- The `blarl` error names all three reasoned channels and cites `evidentiality.md#evidence-clause` for a channel.
- `zalazun theyumazozon vudurul.` is the reject witness of an `open` reservation row, rendered into `unassigned-reserved.md`.
- NOTIONAL is no seam host in `scope-profiles.ts`, and the ten *notional (seam) over X* pair rows are gone.
- `notional.md#follow-up-endings-notional` says whether a holder's view covers the imagined scene, and the `holder×notional` row states it.
- The solver reads `zalazun theyomazozon theyum vudurul.`: `npm run sweep -- --diff` no longer lists its `noRow`, and its fixture asks one question about it.
- The solver reads RESIDUE: `npm run sweep -- --diff` no longer lists item 11's two `noRow` lines, and the row's fixture asks a question of each sentence.
- `zazozon helam hual vozuyel.` is a `reject` witness of the row that cites `residue-and-former.md#former-climate`, and the parser rejects it.
- The solver reads FORMER, on the clause and on a bar: `npm run sweep -- --diff` no longer lists item 13's `noRow` lines, and the fixture asks a question of each sentence.
- The solver has a MIRATIVE row: `npm run sweep -- --diff` no longer lists the `noRow` lines of items 20 to 23, and the row's fixture asks a question of each of their sentences.
- The attitude and sake pair of item 24 is read: `npm run sweep -- --diff` no longer lists its `noRow` line, and the fixture asks a question of it.
- `uom` on a command and in a question (item 14) is read: `npm run sweep -- --diff` no longer lists its `noRow` lines.
- `uom` beside a channel, an intention word, a speaker attitude, a sake word and MIRATIVE (items 15 to 19) is read: `npm run sweep -- --diff` no longer lists their `noRow` lines.
- The rows' fixtures ask a question of each sentence of items 14 to 19.
- `contrary-to.md#contrary-to-stance` says the stance applies beside an intention word, a speaker attitude, a sake word and MIRATIVE, where it does not say so yet.
- `zazozon havem vazuvol hal.` is an `accept` witness of an `allowed` row, and `already-still-yet.md#ever-never` words `hal` alone as the plain form, not as a ban.
- The solver has a phase-frame row: `npm run sweep -- --diff` no longer lists item 27's `noRow` lines, and the row's fixture asks a question of each of the four words.
- The `say` profile in `src/parse/scope-profiles.ts` is filled from its row (`{ fromRows: "say" }`), and the say pair rows carry the row's order anchor.
- `zazozon vowurol hwuvamx.` is the reject witness of a reservation row, `open` or `closed` with the `design-decisions.md` entry that closes it, rendered into `unassigned-reserved.md`.
- Row 61 encodes the `/ɡ/` ability vowel as `able(V, isa(Z, K))`, with a `same` pair between `zazozon gozuyexal.` and `zazozon vozuyexal.`, and its ruling is a line of `src/grammar/agent-rulings.tsv`.
- The row's fixture holds `zazozon gozuyexal.` and `zazozon gayebexul.` with a question each, and `npm run reading -- solve` answers *can Azozon sing?* from `zazozon gozuyexal.` as it does from `zazozon vozuyexal.`.
- `npm run sweep -- --diff` shows no move but those of this story's solver rows.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Phase cap reached.** Story `rulings-knowing-frames` ran 6 phase(s), the runner's `phaseCap`, and its Definition of Done does not hold yet: its handoff `docs/plans/active/rulings-knowing-frames.md` on `run/rulings-knowing-frames` lists what is left. Raise `phaseCap` in the runner's settings (the runner UI) and answer to let it run on, or split the rest into a story of its own.

   **User decision (2026-12-17):** Raise phaseCap and run on: phaseCap is now 9, and the clusters left (C6, C7, C8) fit in two or three phases.
