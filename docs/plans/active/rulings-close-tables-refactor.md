# Handoff: rulings-close-tables-refactor

**Status:** IN PROGRESS, 2026-12-16, phase 1 (preflight: the work map and the repros; no edit yet).

Story `rulings-close-tables-refactor.md`, of `grammar-rulings.md#close-tables-refactor`, worked as `grammar-rulings.md#how` says. The start baseline ran with `--harness`, so the `engine-diff` record is of the branch's fork from `main`.

## Work map

| Item | Definition of Done bullet | Cluster | State |
|------|---------------------------|---------|-------|
| D1 | every repro ran first; items found settled are recorded | preflight | holds (see Facts, *Repros*) |
| D2 | CT2 (Text): `slot:newMember`, `slot:th` and construction ids | C5 | open |
| D3 | CT7 (rule 4): `th#` bodies that are no plain count keep `handDepth` | preflight | holds, already settled (see Facts) |
| D4 | CF1 (rule 1): `standInHostUndo`'s slot, code and message name the page's letters | C2 | open |
| D5 | CF2 (rule 8): a grounds channel's hosted stand-in, one rule in a zone and in the unit list | C2 | open |
| D6 | CF3 (Text): `retiredDespiteHinge`'s `grounds: false` has a witness or is gone | C2 | open |
| D7 | CF4 (Text): `asOfOffset`'s slot names the as-of glosses only | C2 | open |
| D8 | CF8 (Text): the say pair texts match the program, the solver reads them, the golden unchanged | C4 | open |
| D9 | decision 3 built (the degree slot) | C1 | open |
| D10 | the row and the page state what decision 3 settles | C1 | open |
| D11 | decision 11 built (a sides row's error names the span) | C3 | open |
| D12 | decision 12 built (the number-body fields) | C1, C2 | open |
| D13 | `grammar-rows --check` for every changed grammar file; `unassigned-rows --write` leaves no diff | each cluster, C6 | open |
| D14 | each changed section's stamp confirmed | each cluster, C6 | open |
| D15 | `engine-diff --diff` shows only the settled items' changes | each cluster, C6 | open |
| D16 | the phase report names each item's rule; CT1 confirmed unchanged | C6 | open (CT1 confirmed, see Facts) |
| D17 | `npm run verify -- --changed` passes | C6 | open |
| D18 | `npm run build` is clean | C6 | open |

## Done items that hold

- D1: phase 1 preflight, the repro output under Facts.
- D3: phase 1 preflight; `handDepth`'s row already holds the slot and the witness (Facts, *CT7*).

## Closed files

None yet.

## Clusters left

In order. `src/parse/enforce-rows.test.ts` and `src/parse/invalid-forms.test.ts` hold cases of rows from C1, C2 and C3: each cluster edits only its own rows' cases there, found by `grep -n '<row id>'`, and the two files close with C3.

1. **C1, the number body and the degree slot** (D9, D10, D12 but for `offsetSign`): decision 12 first (the type), then decision 3.
   - `src/grammar/types.ts:263-312` (`NumberBody`: each field *has one*; the `decimal`, `percent`, `groups` comments; line 79's note; `Slot.body`'s comment at 177 and 501)
   - `src/parse/number-body.ts` (whole, 167 lines: `bodyStem`, `bodyMatches`)
   - `src/grammar/numeric-prefixes.ts:215-225,420-545,620-675,835-890` (the `numeric.body.*` templates state only what is required; `numeric.reserved.rankFromEndSpecial` at 840)
   - `src/grammar/render.ts:125-140` (how a body prints)
   - `src/parse/enforce-word.ts:325-345,432-436` (`number.reserved.degreeCount`'s site; `enforcePrefixSpecialValueMarker` becomes the row `numeric.reserved.rankFromEndSpecial`)
   - `src/grammar/numbers/roles.ts:156-215` (`number.reserved.degreeCount`, `number.reserved.degreeRank`)
   - `src/grammar/numbers/special-values.ts:81-84` (the comment naming `enforcePrefixSpecialValueMarker`)
   - `docs/grammar/intermediate/number-roles.md:218-251` (`#number-as-degree`: the page names `w#N`, `wrar` and `wror`)
   - `docs/meta/unassigned-reserved.md` (regenerated), `src/parse/slot-match.test.ts:268-269`, `src/parse/number-body.test.ts`, the `degreeNumber` cases of the two shared test files
   - any doc example `find.mjs --from REV --count` shows broken
2. **C2, what a hinge, a channel and an as-of host** (D4, D5, D6, D7, and D12's `offsetSign` and `enforceIntentionHost`):
   - `src/parse/enforce-structure.ts:120-170,215-235,305-323,620-650`
   - `src/parse/enforce-retired.ts` (whole, 45 lines)
   - `src/grammar/dependents/stand-in-vowels.ts:152-185` (`standInHostUndo`)
   - `src/grammar/dependents/stand-ins.ts:137-162` (`standInHost`)
   - `src/grammar/dependents/hinges.ts:342-366` (`retiredDespiteHinge`)
   - `src/grammar/relations/as-of.ts:407-445` (`asOfOffset`)
   - `src/grammar/residue/contrary.ts:10-85` (the zone row, if CF2 gives it a witness)
   - `src/grammar/intention/core.ts:130-150` (`intentionHost`, read only unless its slot changes)
   - the pages whose rows change: `docs/grammar/beginner/dependents.md#hinges`, `docs/grammar/intermediate/stand-in-vowels.md#stand-in`, `docs/grammar/intermediate/contrary-to.md#contrary-to-stance`, `docs/grammar/advanced/as-of.md#as-of` (generated blocks and stamps; prose only where a rule says so)
3. **C3, a sides row's error** (D11): `src/parse/enforce-rows.ts:755-792` (`runSidesRow`), its cases in `src/parse/enforce-rows.test.ts`, and any test that pins the detail of `hookSameRole`, `rangeEndpointKind` or `stackedHookResume`.
4. **C4, the say pair texts** (D8): `src/grammar/hinge.ts:43-100`, `src/interpret/translate-say.ts` (~5k), `src/interpret/translate-pairs.ts` (~2k), `src/interpret/translate-conditions.ts` (the `sayOut` site), `docs/meta/solver.md#holders-and-say-words` if a cite's quote moves. `src/interpret/fixtures/solve-say.lp` must show no diff.
5. **C5, frame keys with no construction id** (D2): `docs/meta/interpreter.md:34-39` (`#classification-table`; the anchor `#construction-ids` does not exist and is added there), the notes on `slot:th` (`src/grammar/feelings/more.ts:25`) and `slot:newMember` (`src/grammar/joins/universals.ts:258`).
6. **C6, the close** (D13, D14, D15, D16, D17, D18): `grammar-rows --check` per changed grammar file, `grammar-rows --render --write`, `unassigned-rows --write`, the stamps, `engine-diff --diff`, the full verify, the style tail for any grammar prose the story changed, and the report's line per item.

## Open files

None yet.

## Facts

**Repros, 2026-12-16, at the branch's fork from `main`** (one `parse.mjs` call, one `rejection-of` call, two `class-row` calls):

- *CT1*, `npm run -s class-row -- overlay:clause_hinge`: the gloss-override keys print as `overlay:clause_hinge:*:while`, `:*:while.only`, `:*:until`, `:*:by`, `:*:before`, `:*:after`, `:*:as-of.ledger`, `:*:as-of.bookmark`, beside the per-letter `overlay:clause_hinge:th`, `:g`, `:h`. Unchanged; nothing to do.
- *CT2*, `class-row -- --ids slot unit | grep -B1 '(none)'`: `slot:newMember` (`src/grammar/joins/universals.ts:258`, note ends *No construction id*) and `slot:th` (`src/grammar/feelings/more.ts:25`, note ends *No construction id yet: today it reads as `lexReading:ordinary`*) print `ids: (none)`. So do `slot:grounds`, `slot:listener`, `slot:addressees`, `unit:predicate` and `unit:writingSpan`, which the item does not name. Both named keys are written by the scope stage from the word's shape (`src/parse/scope.ts:345-348,522`), not from a construction id. Still open.
- *CT7*: `th#2,3`, `th#2.5`, `th#2e3`, `th#50%`, `th#3e`, `th#2%` in `zazozon … vowurol.` each give `reject handDepth`; `zazozon th#3 vowurol.` is accepted. **Already settled:** the row `handDepth` (`src/grammar/knowing/channels.ts:97`) holds the slot `{ letters: ["th"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } }`, the reject witness `zazozon th#2,3 vowurol.` and the cite of `evidentiality.md#hand-depth`. Its message, *th#N counts the hands between the event and you, from 2 …*, says what the marker counts, which is true of each of the six, so no id of its own (rule 4).
- *CF1*: `zazozon vowurol thovam durl zalazun vezuvel.` → `reject standInHostUndo`; `… thovam burl …` → `reject standInHost`. The row (`src/grammar/dependents/stand-in-vowels.ts:155`) now has `slots: [{ set: "overlay.clauseHinge" }]`, no letter; its exceptions name the partner `letters: ["b"]` after roots `ova` (`-m`, `-l`) and `ohe` (`-m`); its message is *burl follows only the so-that hinge thovam or the if hinge thohem*. Still open: a `/d/` stand-in gets a message about `burl`, and plain `burl` after `thovam` gets the other id.
- *CF2*: `zazozon vowurol uom theyom blarl zalazun vezuvel.` → `reject standInHost`, from `enforceZone` (`src/parse/enforce-structure.ts:321`), which refuses every stand-in; `enforceHostedStandIn` (line 126) accepts a grounds channel's `blarl` in the unit list. Still open. `contrary-to.md` has no sentence that rules a stand-in out of a zone.
- *CF3*: `retiredDespiteHinge` (`src/grammar/dependents/hinges.ts:345`) still has `grounds: false`; its site is code (`RETIRED.retiredDespiteHinge`, `src/parse/enforce-retired.ts:29`), not the row. Still open.
- *CF4*: `asOfOffset` (`src/grammar/relations/as-of.ts:411`) now has `slots: [{ letters: ["h", "g", "w"], roots: ["ena", "uno"], endings: ["m", "r"] }]`, no longer the set `overlay.clauseHinge`. Whether those roots and endings are exactly the as-of glosses is C2's to confirm against `overlay:clause_hinge:*:as-of.ledger` and `:as-of.bookmark`.
- *CF8*: the say pair exceptions of `src/grammar/hinge.ts:46-96` still write `C` and `S` (`fits(c(Id), C)`, `fits(S, o(Id))`). Still open.
- *Decision 3*: `wrer`, `wrur`, `wruer` in `zazozon zol … gelazem.` are accepted; `wrewar`, `wrewamor`, `wrual`, `wruel`, `wruawal`, `wruewar`, `wruawamor` give `reject degreeNumber`; `wrar`, `wrodol`, `w#2` and `yel zodozel zol wror gelazem.` are accepted. `zazozon zol w#_r gelazem.` now gives `reject WordParseError number.reserved.labelStackReversed`, where the epic recorded it accepted: it is rejected before the degree site by another row's id, which it keeps (rule 4). `wrawul` and `wruwul` (*almost*, *barely*) are taught on `special-values.md` and `say-amounts.md` and stay. `wror` is on no grammar page today; `wrar` is on `digitless-exponents.md`.
- *Decision 11*: `node scripts/parse.mjs 'zazozon oer wemem zahelan vezuvel.'` → `ERROR zazozon oer wemem: stacked range hook -r …`, the span. `runSidesRow` (`src/parse/enforce-rows.ts:774`) still names the hook alone when a required side is missing (`throw new ConstructionError(row.rejection, placed.word.raw)`). The rows it runs: `hookSameRole`, `rangeEndpointKind`, `stackedHookResume`.
- *Decision 12*: `zruowaxobewom vayebel.` → `reject specialValueMarker`, from `enforcePrefixSpecialValueMarker` (`src/parse/enforce-word.ts:433`). `bodyMatches` (`src/parse/number-body.ts`) already reads a numeric prefix's body through `bodyStem`; `offsetSign` is defined at `src/parse/enforce-structure.ts:165` and read by `src/parse/carry.ts:89`.

## Decisions settled

- **CT7 keeps `handDepth`** (autonomous, *Following the grammar*; rule 4): the message states what `th#N` counts and misleads for none of the six bodies.

Open, each the owner's to settle in its cluster, none the user's:

- **CT2, an id or a sentence** (autonomous, *Pages and tools in line*): leaning to the sentence in `interpreter.md`, since no construction gives either key.
- **CF1, which letters** (autonomous, *Stated by an owner*): the sentences of `dependents.md#hinges` and `stand-in-vowels.md#stand-in` decide.
- **CF2, which rule the zone takes** (review later, the stricter class, if a rejected form comes to parse; rule 8): leaning to `enforceHostedStandIn` in both places.
- **CF3, a witness or gone** (autonomous, *Code shape*).
- **Decision 11, the span when a side is missing** (autonomous, *Code shape*): the words that are there.
