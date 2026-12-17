# Handoff: rulings-close-tables-refactor

**Status:** IN PROGRESS, 2026-12-17, phase 5 done (clusters C3 and C4: decision 11, CF8); phase 6 starts at C5.

Story `rulings-close-tables-refactor.md`, of `grammar-rulings.md#close-tables-refactor`, worked as `grammar-rulings.md#how` says. Each phase's start baseline runs with `--harness`, so the `engine-diff` record is of the branch's fork from `main`.

## Work map

| Item | Definition of Done bullet | Cluster | State |
|------|---------------------------|---------|-------|
| D1 | every repro ran first; items found settled are recorded | preflight | holds (see Facts, *Repros*) |
| D2 | CT2 (Text): `slot:newMember`, `slot:th` and construction ids | C5 | open |
| D3 | CT7 (rule 4): `th#` bodies that are no plain count keep `handDepth` | preflight | holds, already settled |
| D4 | CF1 (rule 1): `standInHostUndo`'s slot, code and message name the page's letters | C2a | holds (phase 3) |
| D5 | CF2 (rule 8): a grounds channel's hosted stand-in, one rule in a zone and in the unit list | C2b | holds (phase 4) |
| D6 | CF3 (Text): `retiredDespiteHinge`'s `grounds: false` has a witness or is gone | C2a | holds (phase 3): gone |
| D7 | CF4 (Text): `asOfOffset`'s slot names the as-of glosses only | C2a | holds, already settled |
| D8 | CF8 (Text): the say pair texts match the program, the solver reads them, the golden unchanged | C4 | holds (phase 5) |
| D9 | decision 3 built (the degree slot) | C1 | holds (phase 1) |
| D10 | the row and the page state what decision 3 settles | C1 | holds (phase 1) |
| D11 | decision 11 built (a sides row's error names the span) | C3 | holds (phase 5) |
| D12 | decision 12 built (the number-body fields) | C1, C2a | holds (phases 2 and 3) |
| D13 | `grammar-rows --check` for every changed grammar file; `unassigned-rows --write` leaves no diff | each cluster, C6 | open (holds for every grammar file changed through C4, see Facts) |
| D14 | each changed section's stamp confirmed | each cluster, C6 | open (every section changed through C4 is confirmed, see Facts) |
| D15 | `engine-diff --diff` shows only the settled items' changes | each cluster, C6 | open (clean after C4, see Facts) |
| D16 | the phase report names each item's rule; CT1 confirmed unchanged | C6 | open |
| D17 | `npm run verify -- --changed` passes | C6 | open |
| D18 | `npm run build` is clean | C6 | open |

## Done items that hold

- D1: phase 1 preflight, the repro output under Facts.
- D3: phase 1 preflight; `handDepth`'s row already holds the slot and the witness.
- D9: phase 1; `npm run -s rejection-of` gives `reject degreeNumber` for `wrer`, `wrur`, `wruer`, `wruor`, `w=_-`, and accepts `wrar`, `wror` (after `zol`), `wrodol`, `wrawul`, `wruwul`.
- D10: phase 1; the row's two new cites quote `number-roles.md#number-as-degree`, and `grammar-rows --check src/grammar/numbers/roles.ts` has 0 findings.
- D4: phase 3; `npm run -s rejection-of` gives `reject standInHostUndo` for `thahum blurl` and `hezem blurl`, `reject standInHost` for `thovam durl`, `thovam burl`, `thahum burl`, `thahum durl`, and accepts `thovam blurl`, `thohem blurl`, `thovam blurm`.
- D6: phase 3; the row and `RETIRED.retiredDespiteHinge` read no grounds, and the four `hezem` + offset + `blarl` probes all give `reject blNoHost`.
- D7: phase 3; the slot `{ letters: ["h", "g", "w"], roots: ["ena", "uno"], endings: ["m", "r"] }` is exactly the sixteen `as-of.ledger` and `as-of.bookmark` rows of `data/lexicon-overlays.csv` less the four on `/th/` (`enam`, `enar`, `unom`, `unor`), so nothing changed.
- D12: phases 2 and 3; see Facts, *Decision 12 as built*.
- D5: phase 4; `npm run -s rejection-of` accepts `zazozon vowurol uom theyom blarl zalazun vezuvel.` (and `uom thubom blarl`, `uom thanam blarl`, `uom theyomalazun blarl`), as the unit list accepts each without `uom`, and gives `reject standInHost` for `uom thebam blarl`, `uom thagom blarl`, `uom hwuvul blarl`, `uom theyom blurl`, `uom theyom darl`; `node scripts/reading.mjs log` gives the zone's channel `hosted clause t:0.0/d` and `link standIn lexReading:standIn "blarl" -> t:0.0/d`, as the unit list's channel has.
- D11: phase 5; `node scripts/parse.mjs` gives `ERROR oer zalazun: …` for `oer zalazun vezuvel.`, `ERROR vowurol oer: …` for `zazozon vowurol oer.` and `ERROR vowurol uar: …` for `zazozon vowurol uar.` (each named the hook alone before), and `ERROR zazozon oer wemem: …`, `zazozon oel vezuvel`, `zragel oel zrodol` and `zazozon al gadamul` as before; the case *names the span in its error* of `src/parse/enforce-rows.test.ts` pins it.
- D8: phase 5; `node scripts/reading.mjs probe --program` on nine hinge-over-say cases (`tmp/scratch/cf8-probe.txt`: *if*, *only if*, *iff*, a denied outcome, *unless*, a forward stand-in, a ban, *because*) printed the same programs before and after; `npm test -- src/interpret/solve-say.test.ts src/interpret/solve.test.ts src/interpret/solve-rounds.test.ts` passes (191 tests) with `src/interpret/fixtures/solve-say.lp` unchanged; the case *a hinge over a say word* of `src/interpret/translate-pairs.test.ts` holds each pair's texts to rows 5 to 7's.

## Closed files

- `src/grammar/numbers/roles.ts`
- `docs/grammar/intermediate/number-roles.md`
- `docs/meta/unassigned-reserved.md` (generated; a later cluster that changes a reservation row runs `npm run unassigned-rows -- --write` again)
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/types.ts`
- `src/parse/number-body.ts`, `src/parse/number-body.test.ts`
- `src/parse/slot-match.test.ts`
- `src/parse/enforce-word.ts`
- `docs/grammar/advanced/numeric-derivation.md` (stamps only)
- `src/parse/enforce-retired.ts`
- `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/hinges.ts`
- `src/grammar/relations/as-of.ts`, `src/grammar/intention/core.ts`, `src/grammar/knowing/core.ts`, `src/grammar/knowing/channels.ts`
- `docs/grammar/advanced/as-of.md`, `docs/grammar/beginner/dependents.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/intermediate/want-and-decide.md` (generated blocks and stamps only)
- `src/parse/enforce-structure.ts`, `src/parse/sentence-build.ts`, `src/interpret/read.ts`
- `src/grammar/residue/contrary.ts`
- `docs/grammar/intermediate/contrary-to.md` (C6's style tail still reads `#channel-zone`)
- `docs/meta/grammar-exceptions.md` (generated; `npm run grammar-exceptions -- --write` again when a later cluster changes a row's exception)
- `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`
- `src/grammar/hinge.ts`
- `src/interpret/translate-conditions.ts`, `src/interpret/translate-pairs.ts`, `src/interpret/translate-pairs.test.ts`, `src/interpret/translate-say.ts`

## Clusters left

In order.

1. **C5, frame keys with no construction id** (D2): `docs/meta/interpreter.md:34-39` (`#classification-table`; the anchor `#construction-ids` does not exist and is added there), the notes on `slot:th` (`src/grammar/feelings/more.ts:25`) and `slot:newMember` (`src/grammar/joins/universals.ts:258`).
2. **C6, the close** (D13, D14, D15, D16, D17, D18): `grammar-rows --check` per changed grammar file, `grammar-rows --render --write`, `unassigned-rows --write`, the stamps, `engine-diff --diff`, the full verify, the style tail for the grammar prose the story changed (`number-roles.md#number-as-degree` and `contrary-to.md#channel-zone`), and the report's line per item.

## Open files

None.

## Facts

**Decision 12 as built in C1** (phase 2). `groups`, `decimal`, `percent` and `percentPoints` each mean *the body has one* wherever a row states a body (`NumberBody`'s comments in `src/grammar/types.ts` say so, and `Slot.body`'s comment says the body is a number word's own or a numeric prefix's). The rows of `numeric-prefixes.ts` dropped the fields that meant *may have*: the template's NUM position, `numeric.body.code`, `.hyperbole`, `.hyperboleMinus`, `.privativeLong`. `numeric.reserved.minusSize` and `numeric.reserved.rankDecimalPercent` have two slots each, the two bodies of their `wordShape`. `numeric.reserved.rankFromEndSpecial`'s slot is `{ body: { markers: ["ruo"], tails: ["mowa", "mowu", "bawa", "bawu", "wa", "wu"] } }`, and the prefix site runs it (`enforceWordRow("numeric.reserved.rankFromEndSpecial", word, tables)` in `enforceWord`, `src/parse/enforce-word.ts`); `enforcePrefixSpecialValueMarker` is deleted. `rejection-of` on 18 `ruo` prefix bodies gave the same ids before and after. `grammar-rows --render --write numeric-derivation.md` wrote nothing beyond the confirmed stamps, and `unassigned-rows --write` left no diff. `engine-diff --diff` after C1: no `changed` line; the only lines are phase 1's (the added example `yel zodozel zol wror gelazem.` and the 4 realize removals that spelled `wrer` and `wrur`).

**Decision 12 as built in C2a** (phase 3). A slot that means a number word alone says `family: ["number"]`, beside `body` where it reads the body (`Slot.family`, `src/parse/slot-match.ts`): the partner and amount slots of `channelOffsetSign`, `.live`, `.plan` and `asOfOffset` (`{ family: ["number"], body: { sign } }`), `channelRankOffset` and `.plan` (`{ letters: ["b"], family: ["number"], body: { markers: ["ro", "ruo"] } }`), `handDepthChannel` and `.live` (`{ letters: ["th"], family: ["number"], body: { markers: ["ro"] } }`), and the exceptions of `intentionHost` and `retiredDespiteHinge` (`{ family: ["number"] }`, in place of `body: {}`). `offsetSign` (`src/parse/enforce-structure.ts`) returns `bodySign(stem)` of the number word. Outputs that changed, each a witness on its row: `zanal thalom blrubaxezuyol zuol garolem.` and `zuwen thagom blrubaxezuyol vudurul.` now give `reject intentionHost` (accepted before), and `zazozon thebam blrogexezuyol vowurol.` (was `channelRankOffset`), `zazozon vowurol uom thevum blrabaxezuyol.` (was `channelOffsetSign`), `zalazun dohahal genam blrabaxezuyol vudurul.` (was `asOfOffset`) and `zazozon thevum throgexezuyol vowurol.` (was `handDepthChannel`) are accepted. `node scripts/find.mjs --from HEAD --count` before the commit gave 0.

**CF1 as built** (phase 3). `standInHostUndo`'s forbidden partner and both exceptions' partners are `{ letters: ["b"], bl: true, kind: "standIn", root: "u" }`; its message is `` `blurl` follows only the so-that hinge `thovam` or the if hinge `thohem` ``. `thovam durl` and `thahum burl` are reject witnesses of the row with `rejection: "standInHost"`, and `thovam durl` is in `standInHost`'s reject list too.

**CF3 as built** (phase 3). `grounds: false` is gone from the row, and `unit.hosted?.grounds ||` from `RETIRED.retiredDespiteHinge`. The site still runs the code, not the row: the partner kind `standIn` is the forward stand-ins only, and the code also lets a back or a named one pass (`hezem blarth`, `hezem blarn`, both accepted). No row states `Partner.grounds` now (a follow-up).

**Checks through C2a.** `grammar-rows --check` on the seven grammar files C2a changed: 129 rows, 0 findings. Stamps confirmed: `as-of.md#as-of`, `dated-channel.md#counting-from-now`, `dependents.md#dependent-clauses`, `dependents.md#hinges`, `evidentiality.md#hand-depth`, `stand-in-vowels.md#stand-in`, `want-and-decide.md#whose-intention`, with no prose changed. `grammar-rows --render` is up to date, and `unassigned-rows --write` and `grammar-exceptions --write` are committed. `engine-diff --diff` after C2a: no `changed` line; the only lines are phase 1's (the added example `yel zodozel zol wror gelazem.` with its substitutions, and the 4 realize removals that spelled `wrer` and `wrur`). The full `verify` passed at the end of phase 3.

**The gate after phase 3** (a fix outside the story). The full `npm test` failed on git recordings that `main` left at store version 9 when `scripts/lib/backlog-store-version.json` went to 10; the story changes none of those modules. The branch now holds `npm run record-git` on the twenty modules that `npm run record-git -- --all --check` named, in one commit of the tool's output alone (the version file's 9 to 10 and the hashes that follow), under `scripts/lib/git-answers/`. No phase edits those files by hand; when a rebase onto `main` conflicts in one, record the module again. `--all --check` writes nothing and names every module that differs.

**CF2 as built** (phase 4). `enforceZone` (`src/parse/enforce-structure.ts`) runs `enforceHostedStandIn([], 0, zone, tables)` on a stand-in the stance after `uom` hosts, so a grounds channel takes `blarl` and every other stance and stand-in keeps `standInHost`; `standInIn` (`src/parse/sentence-build.ts`) finds the zone's hosted stand-in, so the sentence after it is its dependent. The reader's zone case (`readHook`, `src/interpret/read.ts`) calls `hostedTerm` for a forward stand-in only and sets the channel's `hosted` (on a holder seam word, its `holderHost` inner frame); any other hosted word of the stance (a source noun, an offset, a say word's party) is still not read there, as before. The solver leaves a zone channel that has a hosted term: `zoneOf` (`src/interpret/translate-say.ts`) returns `noRow` on `hookJob:zone`, and the row's `solve.table.program` says so. The realizer has no rule for it (`gap noRule hookJob:zone`), and `round-trip --lower --accept` refuses a key stored at 0, so `contrary-to.md#channel-zone` gives the example inline in its prose, not as an example block. The row `sentence.hookUnit.zone` has three new cites on `#channel-zone`, three accept witnesses and four reject witnesses with `rejection: "standInHost"`. `src/parse/invalid-forms.test.ts:451` pinned `uom thubom blarl` as `standInHost`; it now pins `uom thebam blarl`. Three follow-ups are in `docs/backlog/follow-ups.md`: the solver row, the realizer rule, and the hosted words the zone's reader drops.

**Checks through C2b.** `grammar-rows --check src/grammar/residue/contrary.ts`: 18 rows, 0 findings. Stamp confirmed: `contrary-to.md#contrary-to-stance`. `grammar-rows --render` and `page-readers` are up to date. `engine-diff --diff` after C2b: no `changed` line; added are the example sentence and its substitutions (the `uom … blarl` forms, each `accept`, `reject standInHost` or `reject zoneKind`), beside phase 1's lines. The full `verify` passed at the end of phase 4.

**Decision 11 as built** (phase 5). `runSidesRow` (`src/parse/enforce-rows.ts`) names, in every error, the nearest word on each side that is there, past the partner's skip letters, around the word the row runs on; a side with no word adds nothing, and a nearest word that is no partner (no letter) is still named. Only `stackedHookResume` changed what it prints, with a side missing; no rejection id changed, and `invalid-forms.test.ts` needed no edit.

**CF8 as built** (phase 5). The three say pairs of `src/grammar/hinge.ts` (`hinge.if`, `hinge.only-if`, `hinge.iff` over `say`) spell the say term `say(Who, Part, Reach, Answer, Ending, Out)` and write the program's variable `P` (`fits(c(Id), P)`, `holds(P)`; `fits(P, o(Id))`, `holds(neg(say(Who, Part, Reach, Answer, Ending, P)))`). `sayOutcomeRules(hinge: PairFrame, say: PairFrame): SolverRule[] | undefined` (`src/interpret/translate-pairs.ts`) returns the pair's rules with the say term taken off, and throws on a text whose say term is not there once, on the outcome's slot (`Out` in the head, or the variable its body fits to `o(Id)`); `hinge` (`src/interpret/translate-conditions.ts`) takes them in place of `rowRules(5 to 7)` when the wrap is a say word's, and leaves the reading with no row when the pair has no rules. Its wrap still writes the say term on the outcome's slot. `src/interpret/translate-say.ts` took no edit. `docs/meta/solver.md#holders-and-say-words` is unchanged, the cite's quote still there.

**Checks through C4.** `grammar-rows --check src/grammar/hinge.ts`: 13 rows, 0 findings. `grammar-rows --render` is up to date and `grammar-exceptions --write` left `docs/meta/grammar-exceptions.md` unchanged; no stamp went stale. `engine-diff --diff` after C4: no `changed` line, and the same lines as after C2b (the two added example sentences with their substitutions, and the 4 realize removals). The full `verify` passed at the end of phase 5.

**Repros still open, 2026-12-16, at the branch's fork from `main`:**

- *CT1*, `npm run -s class-row -- overlay:clause_hinge`: the gloss-override keys print as `overlay:clause_hinge:*:while`, `:*:while.only`, `:*:until`, `:*:by`, `:*:before`, `:*:after`, `:*:as-of.ledger`, `:*:as-of.bookmark`, beside the per-letter `overlay:clause_hinge:th`, `:g`, `:h`. Unchanged; nothing to do.
- *CT2*, `class-row -- --ids slot unit | grep -B1 '(none)'`: `slot:newMember` (`src/grammar/joins/universals.ts:258`, note ends *No construction id*) and `slot:th` (`src/grammar/feelings/more.ts:25`, note ends *No construction id yet: today it reads as `lexReading:ordinary`*) print `ids: (none)`. So do `slot:grounds`, `slot:listener`, `slot:addressees`, `unit:predicate` and `unit:writingSpan`, which the item does not name. Both named keys are written by the scope stage from the word's shape (`src/parse/scope.ts:345-348,522`), not from a construction id.
- *CF8*: the say pair exceptions were open at the fork and are settled (phase 5), as *decision 11* is.

**Rules that settled each item so far** (for D16's report): CT1 unchanged; CT7 already settled (rule 4, it keeps `handDepth`); decision 3 by rule 1, as its User decision says; decision 12 by option (a) of its User decision, the rows that mean a number word alone by rule 1 (the pages teach the offset and the hand count as numbers); CF1 by rule 1; CF3 as Text, the field gone; CF4 already settled; CF2 by rule 8, review later, ledger line `rulings-close-tables-refactor-1`; decision 11 by option (a) of its User decision, as Text; CF8 as Text.

## Decisions settled

- **CT7 keeps `handDepth`** (autonomous, *Following the grammar*; rule 4): the message says what `th#N` counts, which is true of each of the six bodies.
- **Decision 3 keeps *barely* / *almost*, `wrawul` and `wruwul`** (autonomous, *Following the grammar*): the User decision allows *only what the page teaches*, and `special-values.md` teaches both.
- **Decision 3 rejects the from-the-end blank `wruor` too** (autonomous, *Following the grammar*): the User decision names `wror` as the one rank blank.
- **`w#_r` keeps `number.reserved.labelStackReversed`** (autonomous, *Following the grammar*; rule 4): the word grammar rejects it before the degree site.
- **The rejected blanks stay `open`, on the one row** (autonomous, *Pages and tools in line*): the reason is *no reading yet*, so no `design-decisions.md` entry.
- **The blanks are taught on `number-roles.md#number-as-degree`** (autonomous, *Writing*).
- **`numeric.reserved.rankFromEndSpecial` lists the six tails** (autonomous, *Code shape*): `special: true` needs a body with no digit group, and the deleted code also refused a tail after groups (`zruobathedowaxazulam`); the six tails are every digitless tail a `ruo` prefix body can reach, since one with exponent digits fails the word grammar first (`numeric.reserved.rankExponent`).
- **The other `digits` and `tails` of the `numeric.body.*` slots stay** (autonomous, *Pages and tools in line*): decision 12 names four fields; that seven rows' slots state `digits` and `tails` as spoken syllables, which `bodyMatches` reads otherwise, is a follow-up (`docs/backlog/follow-ups.md`).
- **CF1, the stand-in's letter** (autonomous, *Stated by an owner*; rule 1): the page's two exceptions are *both with `blurl`*, so the row forbids and excepts the `bl-` stand-in on `/b/` only, and any other `u` stand-in after a hinge is `standInHost`'s, whose message already says a hosted stand-in is `blarl`.
- **A row that means a number word alone says `family: ["number"]`** (autonomous, *Following the grammar*; rule 1): the pages teach an offset as a time measure and `th#N` as a number, and the code read `family.kind === "number"` before the rows ran; `{ family: ["number"] }` replaces `body: {}`, which adds nothing to it.
- **The hand-count rows too** (autonomous, *Following the grammar*): `handDepthChannel`'s partner had the same slip (`thevum throgexezuyol` gave `handDepthChannel`), so it takes the same field, though the handoff had not listed it.
- **CF3, the field is gone and the site stays code** (autonomous, *Code shape*): the row cannot yet name a back or a named stand-in as one kind, which `grammar-tables-leftovers.md` tracks with the rules still in code.
- **CF2, the zone takes the unit list's rule** (review later, *New learning*; rule 8; medium; ledger line `rulings-close-tables-refactor-1`): no page sentence or design decision ruled a grounds clause out after `uom`, and the reading follows the evidence clause's.
- **CF2, the reader reads only the stand-in** (autonomous, *Following the grammar*): reading every hosted word of the zone's stance would change the readings of forms the item does not name (`uom hwuvul blalazun`, `uom thebam blalazur`), so that is a follow-up.
- **CF2, no solver row and no realizer rule** (autonomous, *Code shape*): what a zone channel's grounds are in the program is an encoding no page states, and the realizer's zone has no clause writer at its stage; both are follow-ups, and the solver says `noRow`.
- **CF4 changes nothing** (autonomous, *Pages and tools in line*): the slot already names the as-of glosses only.
- **Decision 11, the span when a side is missing** (autonomous, *Code shape*): the nearest word on each side that is there, whether or not it fits the partner, since those are the words the row compared.
- **CF8, the say term's fields by name** (autonomous, *Code shape*): `say(W, P, R, A, E, …)` holds `P` as the part, so a text could not also write the program's variable `P`; `Who`, `Part`, `Reach`, `Answer`, `Ending` are the names `solve-say.ts` and `zoneOf` give the fields.
- **CF8, the wrap still places the say term** (autonomous, *Code shape*): a denied outcome's sign and swap (`RuleFill.sign`, `deny`) run on the bare slot, and the texts state only the plain forms, so the reader checks where each text puts the say term and `hinge`'s wrap writes it there; the programs are unchanged.

Open, each the owner's to settle in its cluster, none the user's:

- **CT2, an id or a sentence** (autonomous, *Pages and tools in line*): leaning to the sentence in `interpreter.md`, since no construction gives either key.
