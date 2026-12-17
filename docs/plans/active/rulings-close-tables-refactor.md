# Handoff: rulings-close-tables-refactor

**Status:** IN PROGRESS, 2026-12-17, phase 2 done (cluster C1: decision 12's rows, comments and the prefix site); phase 3 starts at C2a.

Story `rulings-close-tables-refactor.md`, of `grammar-rulings.md#close-tables-refactor`, worked as `grammar-rulings.md#how` says. Each phase's start baseline runs with `--harness`, so the `engine-diff` record is of the branch's fork from `main`.

## Work map

| Item | Definition of Done bullet | Cluster | State |
|------|---------------------------|---------|-------|
| D1 | every repro ran first; items found settled are recorded | preflight | holds (see Facts, *Repros*) |
| D2 | CT2 (Text): `slot:newMember`, `slot:th` and construction ids | C5 | open |
| D3 | CT7 (rule 4): `th#` bodies that are no plain count keep `handDepth` | preflight | holds, already settled |
| D4 | CF1 (rule 1): `standInHostUndo`'s slot, code and message name the page's letters | C2a | open |
| D5 | CF2 (rule 8): a grounds channel's hosted stand-in, one rule in a zone and in the unit list | C2b | open |
| D6 | CF3 (Text): `retiredDespiteHinge`'s `grounds: false` has a witness or is gone | C2a | open |
| D7 | CF4 (Text): `asOfOffset`'s slot names the as-of glosses only | C2a | open |
| D8 | CF8 (Text): the say pair texts match the program, the solver reads them, the golden unchanged | C4 | open |
| D9 | decision 3 built (the degree slot) | C1 | holds (phase 1) |
| D10 | the row and the page state what decision 3 settles | C1 | holds (phase 1) |
| D11 | decision 11 built (a sides row's error names the span) | C3 | open |
| D12 | decision 12 built (the number-body fields) | C1, C2a | open: the four fields and the prefix site hold (phase 2); the rows that mean a number word alone are C2a's |
| D13 | `grammar-rows --check` for every changed grammar file; `unassigned-rows --write` leaves no diff | each cluster, C6 | open (holds for `numbers/roles.ts`, `numeric-prefixes.ts`, `numbers/special-values.ts`) |
| D14 | each changed section's stamp confirmed | each cluster, C6 | open (confirmed: `number-roles.md#number-as-degree`, and `numeric-derivation.md#numeric-derivation`, `#label-code-sense`, `#hyperbole-sense`, `#longer-part-count`) |
| D15 | `engine-diff --diff` shows only the settled items' changes | each cluster, C6 | open (clean after C1, see Facts) |
| D16 | the phase report names each item's rule; CT1 confirmed unchanged | C6 | open |
| D17 | `npm run verify -- --changed` passes | C6 | open |
| D18 | `npm run build` is clean | C6 | open |

## Done items that hold

- D1: phase 1 preflight, the repro output under Facts.
- D3: phase 1 preflight; `handDepth`'s row already holds the slot and the witness.
- D9: phase 1; `npm run -s rejection-of` gives `reject degreeNumber` for `wrer`, `wrur`, `wruer`, `wruor`, `w=_-`, and accepts `wrar`, `wror` (after `zol`), `wrodol`, `wrawul`, `wruwul`.
- D10: phase 1; the row's two new cites quote `number-roles.md#number-as-degree`, and `grammar-rows --check src/grammar/numbers/roles.ts` has 0 findings.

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

## Clusters left

In order. `src/parse/enforce-rows.test.ts` and `src/parse/invalid-forms.test.ts` hold cases of rows from C2a and C3: each cluster edits only its own rows' cases there, found by `grep -n '<row id>'`, and the two files close with C3.

1. **C2a, what a hinge and an offset host** (D4, D6, D7, and the rest of D12):
   - `src/parse/enforce-structure.ts:122-146` (`enforceHostedStandIn`; CF1 changes only the comment at 144), `:163-172` (`offsetSign`), `:305-311` (`enforceIntentionHost`, the model for a site that runs its row)
   - `src/parse/enforce-retired.ts` (whole, 45 lines)
   - `src/grammar/dependents/stand-in-vowels.ts:152-190` (`standInHostUndo`)
   - `src/grammar/dependents/stand-ins.ts:147-161` (`standInHost`, a reject witness)
   - `src/grammar/dependents/hinges.ts:342-366` (`retiredDespiteHinge`)
   - `src/grammar/relations/as-of.ts:407-445` (`asOfOffset`)
   - `src/grammar/intention/core.ts:130-150` (`intentionHost`)
   - `src/grammar/knowing/core.ts:98,125,141,157,181` (the channel offset rows' partner slots)
   - `src/parse/carry.ts:89` (reads `offsetSign`; no edit expected)
   - `src/parse/invalid-forms.test.ts:257` (a `standInHostUndo` case) and the rows' cases in `src/parse/enforce-rows.test.ts`
   - generated blocks and stamps of the pages whose rows change: `docs/grammar/intermediate/stand-in-vowels.md#stand-in` (its block lists the row's witnesses at 78-79), `docs/grammar/beginner/dependents.md#hinges`, `docs/grammar/advanced/as-of.md#as-of`, the intention and channel sections the rows cite; `docs/meta/grammar-exceptions.md` (generated, names `standInHostUndo`)
2. **C2b, a stand-in in a zone** (D5): `src/parse/enforce-structure.ts:313-322` (`enforceZone`), `src/parse/sentence-build.ts:57-69` (`standInIn`), the reader's contrary frame for a zone (in `src/interpret/`, not located), `src/grammar/residue/contrary.ts:10-85` (the zone row and its witnesses), `docs/grammar/intermediate/contrary-to.md#contrary-to-stance` (a sentence that teaches the form), and `docs/backlog/agent-decisions.tsv` if the form comes to parse.
3. **C3, a sides row's error** (D11): `src/parse/enforce-rows.ts:755-792` (`runSidesRow`), its cases in `src/parse/enforce-rows.test.ts`, and any test that pins the detail of `hookSameRole`, `rangeEndpointKind` or `stackedHookResume`.
4. **C4, the say pair texts** (D8): `src/grammar/hinge.ts:43-100`, `src/interpret/translate-say.ts` (~5k), `src/interpret/translate-pairs.ts` (~2k), `src/interpret/translate-conditions.ts` (the `sayOut` site), `docs/meta/solver.md#holders-and-say-words` if a cite's quote moves. `src/interpret/fixtures/solve-say.lp` must show no diff.
5. **C5, frame keys with no construction id** (D2): `docs/meta/interpreter.md:34-39` (`#classification-table`; the anchor `#construction-ids` does not exist and is added there), the notes on `slot:th` (`src/grammar/feelings/more.ts:25`) and `slot:newMember` (`src/grammar/joins/universals.ts:258`).
6. **C6, the close** (D13, D14, D15, D16, D17, D18): `grammar-rows --check` per changed grammar file, `grammar-rows --render --write`, `unassigned-rows --write`, the stamps, `engine-diff --diff`, the full verify, the style tail for the grammar prose the story changed (`number-roles.md#number-as-degree` so far), and the report's line per item.

## Open files

- `src/parse/enforce-structure.ts`: no edit is in it yet (phase 2's trial of CF2 was reverted). C2a edits `:144` and `:163-172`; C2b edits `:313-322`.

## Facts

**Decision 12 as built in C1** (phase 2). `groups`, `decimal`, `percent` and `percentPoints` each mean *the body has one* wherever a row states a body (`NumberBody`'s comments in `src/grammar/types.ts` say so, and `Slot.body`'s comment says the body is a number word's own or a numeric prefix's). The rows of `numeric-prefixes.ts` dropped the fields that meant *may have*: the template's NUM position, `numeric.body.code`, `.hyperbole`, `.hyperboleMinus`, `.privativeLong`. `numeric.reserved.minusSize` and `numeric.reserved.rankDecimalPercent` have two slots each, the two bodies of their `wordShape`. `numeric.reserved.rankFromEndSpecial`'s slot is `{ body: { markers: ["ruo"], tails: ["mowa", "mowu", "bawa", "bawu", "wa", "wu"] } }`, and the prefix site runs it (`enforceWordRow("numeric.reserved.rankFromEndSpecial", word, tables)` in `enforceWord`, `src/parse/enforce-word.ts`); `enforcePrefixSpecialValueMarker` is deleted. `rejection-of` on 18 `ruo` prefix bodies gave the same ids before and after. `grammar-rows --render --write numeric-derivation.md` wrote nothing beyond the confirmed stamps, and `unassigned-rows --write` left no diff. `engine-diff --diff` after C1: no `changed` line; the only lines are phase 1's (the added example `yel zodozel zol wror gelazem.` and the 4 realize removals that spelled `wrer` and `wrur`).

**For C2a, the rest of decision 12** (probed, not built):

- `Slot.family` exists: `family?: MorphWordFamily["kind"][]` (`src/grammar/types.ts`, read at `src/parse/slot-match.ts:196`), so a slot that means a number word alone can say `{ family: ["number"], body: {} }`. `bodyMatches` reads a numeric prefix's body too (`bodyStem`).
- Outputs do differ today: `zanal thalom blrubaxezuyol zuol garolem.` is accepted, because `intentionHost`'s exception `partner: { body: {} }` (`src/grammar/intention/core.ts:146-147`) picks the numeric-prefix noun as a number offset, where the plain noun `zanal thalom blezuyol zuol garolem.` gives `reject intentionHost` and `zanal thalom blugorum gragel zuol garolem.` and `zanal thalom blrul zuol garolem.` are accepted. `zazozon vowurol hezem blrubaxezuyol.` gives `reject retiredDespiteHinge` from the code (`bound.family.kind === "number"`, `src/parse/enforce-retired.ts:34`), where the row's exception `partner: { body: {} }` (`src/grammar/dependents/hinges.ts:357`) would let it through.
- The rows whose partner or amount slot names a body for a hosted `/b/`: `src/grammar/knowing/core.ts:98,125,141` (`body: { sign }`), `:157,181` (`letters: ["b"], body: { markers: ["ro", "ruo"] }`), `src/grammar/intention/core.ts:146-147`, `src/grammar/dependents/hinges.ts:357`, `src/grammar/relations/as-of.ts:415`.
- `offsetSign` (`src/parse/enforce-structure.ts:165`) repeats `bodySign(stem)`, which `src/parse/number-body.ts` exports, on a word of `family.kind === "number"`.

**For C2a, CF1** (probed, not built). The hinge's letter is settled: the row's slot is the set `overlay.clauseHinge` and the code reads no letter. What is left is the stand-in's letter. `Slot.bl` exists (`bl?: true`, `src/parse/slot-match.ts:157`). The row's forbidden partner is `{ kind: "standIn", root: "u" }`, any letter, and its two exceptions have `letters: ["b"]`; its message is *burl follows only the so-that hinge thovam or the if hinge thohem*; its reject list holds `zazozon vowurol thovam durl zalazun vezuvel.`. After the row, `enforceHostedStandIn` throws `standInHost` for a stand-in that is not `bl-` or not `u` / `a` (line 146), and `standInHost`'s reject list (`src/grammar/dependents/stand-ins.ts:160`) already has `zazozon vowurol thohem burl zalazun veruvol.`. The page sentence is *There are two exceptions, both with **`blurl`**: `thovam blurl` (so that … not) and `thohem blurl` (unless)* (`stand-in-vowels.md#stand-in`, line 195).

**For C2b, CF2** (a trial, reverted). With `enforceZone`'s last line changed to `if (stand && isStandIn(stand)) enforceHostedStandIn([], 0, zone, tables);` and `standInIn` given `if (unit.kind === "hook" && unit.zone?.hosted) return hostedStandIn(unit.zone.hosted);`, `zazozon vowurol uom theyom blarl zalazun vezuvel.` parses as `z-Azozon | v-walk | [contrary-to | [th-CLUES | bl-that-clause]] | z-Alazun | v-sleep`, and `uom thalom blarl`, `uom theyom darl`, `uom theyom blurl` keep `standInHost`. With the first change alone the sentence fails later, in `joins.md#right-close`. The reader does not read it yet: `node scripts/reading.mjs log` gives `frame contrary hookJob:zone "uom" inner (stance overlay:evidential:th "theyom")`, then `detail dependent slot:dependent blarl [t:0.0/d]` and `link standIn slot:dependent "blarl" -> t:0.0/d`, and the probe gives `left t:0.0 noRow slot:dependent`. The unit list's `zazozon vowurol theyom blarl zalazun vezuvel.` reads `frame stance overlay:evidential:th "theyom" hosted clause t:0.0/d member channel` and `link standIn lexReading:standIn "blarl" -> t:0.0/d`. So the zone's inner stance must carry the hosted clause as the unit list's stance does. The noun form `zazozon vowurol uom theyom blalazun.` parses today. `contrary-to.md` has no sentence that rules a stand-in out of a zone.

**Repros still open, 2026-12-16, at the branch's fork from `main`:**

- *CT1*, `npm run -s class-row -- overlay:clause_hinge`: the gloss-override keys print as `overlay:clause_hinge:*:while`, `:*:while.only`, `:*:until`, `:*:by`, `:*:before`, `:*:after`, `:*:as-of.ledger`, `:*:as-of.bookmark`, beside the per-letter `overlay:clause_hinge:th`, `:g`, `:h`. Unchanged; nothing to do.
- *CT2*, `class-row -- --ids slot unit | grep -B1 '(none)'`: `slot:newMember` (`src/grammar/joins/universals.ts:258`, note ends *No construction id*) and `slot:th` (`src/grammar/feelings/more.ts:25`, note ends *No construction id yet: today it reads as `lexReading:ordinary`*) print `ids: (none)`. So do `slot:grounds`, `slot:listener`, `slot:addressees`, `unit:predicate` and `unit:writingSpan`, which the item does not name. Both named keys are written by the scope stage from the word's shape (`src/parse/scope.ts:345-348,522`), not from a construction id.
- *CF1*: `zazozon vowurol thovam durl zalazun vezuvel.` → `reject standInHostUndo`; `… thovam burl …` → `reject standInHost`.
- *CF2*: `zazozon vowurol uom theyom blarl zalazun vezuvel.` → `reject standInHost`, from `enforceZone`.
- *CF3*: `retiredDespiteHinge` (`src/grammar/dependents/hinges.ts:345`) has `grounds: false`; its site is code (`RETIRED.retiredDespiteHinge`, `src/parse/enforce-retired.ts:29`), not the row. The epic says `blNoHost` rejects a candidate witness first.
- *CF4*: `asOfOffset` (`src/grammar/relations/as-of.ts:411`) has `slots: [{ letters: ["h", "g", "w"], roots: ["ena", "uno"], endings: ["m", "r"] }]`, no longer the set `overlay.clauseHinge`. Whether those roots and endings are exactly the as-of glosses is C2a's to confirm against `overlay:clause_hinge:*:as-of.ledger` and `:as-of.bookmark`; if they are, CF4 is already settled.
- *CF8*: the say pair exceptions of `src/grammar/hinge.ts:46-96` write `C` and `S` (`fits(c(Id), C)`, `fits(S, o(Id))`).
- *Decision 11*: `node scripts/parse.mjs 'zazozon oer wemem zahelan vezuvel.'` → `ERROR zazozon oer wemem: stacked range hook -r …`, the span. `runSidesRow` (`src/parse/enforce-rows.ts:774`) still names the hook alone when a required side is missing (`throw new ConstructionError(row.rejection, placed.word.raw)`). The rows it runs: `hookSameRole`, `rangeEndpointKind`, `stackedHookResume`.

**Rules that settled each item so far** (for D16's report): CT1 unchanged; CT7 already settled (rule 4, it keeps `handDepth`); decision 3 by rule 1, as its User decision says; decision 12's four fields and prefix site by option (a) of its User decision, with no output changed.

## Decisions settled

- **CT7 keeps `handDepth`** (autonomous, *Following the grammar*; rule 4): the message says what `th#N` counts, which is true of each of the six bodies.
- **Decision 3 keeps *barely* / *almost*, `wrawul` and `wruwul`** (autonomous, *Following the grammar*): the User decision allows *only what the page teaches*, and `special-values.md` teaches both.
- **Decision 3 rejects the from-the-end blank `wruor` too** (autonomous, *Following the grammar*): the User decision names `wror` as the one rank blank.
- **`w#_r` keeps `number.reserved.labelStackReversed`** (autonomous, *Following the grammar*; rule 4): the word grammar rejects it before the degree site.
- **The rejected blanks stay `open`, on the one row** (autonomous, *Pages and tools in line*): the reason is *no reading yet*, so no `design-decisions.md` entry.
- **The blanks are taught on `number-roles.md#number-as-degree`** (autonomous, *Writing*).
- **`numeric.reserved.rankFromEndSpecial` lists the six tails** (autonomous, *Code shape*): `special: true` needs a body with no digit group, and the deleted code also refused a tail after groups (`zruobathedowaxazulam`); the six tails are every digitless tail a `ruo` prefix body can reach, since one with exponent digits fails the word grammar first (`numeric.reserved.rankExponent`).
- **The other `digits` and `tails` of the `numeric.body.*` slots stay** (autonomous, *Pages and tools in line*): decision 12 names four fields; that seven rows' slots state `digits` and `tails` as spoken syllables, which `bodyMatches` reads otherwise, is a follow-up (`docs/backlog/follow-ups.md`).

Open, each the owner's to settle in its cluster, none the user's:

- **CT2, an id or a sentence** (autonomous, *Pages and tools in line*): leaning to the sentence in `interpreter.md`, since no construction gives either key.
- **CF1, the stand-in's letter** (autonomous, *Stated by an owner*): leaning to `bl: true` and `letters: ["b"]` on the row's forbidden partner and on its two exceptions, and a message that names `blurl`; `thovam durl` and `thahum burl` then raise `standInHost` from the code's next line, so the `durl` witness moves to `standInHost`'s reject list.
- **Decision 12, a row that means a number word alone** (autonomous, *Following the grammar*; rule 1 for the newly rejected `thalom blrubaxezuyol`): leaning to `family: ["number"]` beside `body` on the partner and amount slots listed under Facts, `offsetSign` calling `bodySign`, a reject witness on `intentionHost`, and `node scripts/find.mjs --from REV --count` after the change.
- **CF3, a witness or gone** (autonomous, *Code shape*): once the exception says `family: ["number"]` the row and the code agree, so the site can run the row as `enforceIntentionHost` does; `grounds: false` stays only if the row-run site needs it for the row's witnesses.
- **CF2, the zone takes the unit list's rule** (review later, since a rejected form comes to parse; rule 8): the parser side is the two lines under Facts; the reader, the row's witness, the page sentence and the ledger line are the work.
- **Decision 11, the span when a side is missing** (autonomous, *Code shape*): the words that are there.
