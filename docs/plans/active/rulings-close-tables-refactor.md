# Handoff: rulings-close-tables-refactor

**Status:** IN PROGRESS, 2026-12-16, phase 1 done (preflight, the repros, and decision 3 of cluster C1); phase 2 starts at C1's decision 12.

Story `rulings-close-tables-refactor.md`, of `grammar-rulings.md#close-tables-refactor`, worked as `grammar-rulings.md#how` says. The start baseline ran with `--harness`, so the `engine-diff` record is of the branch's fork from `main`.

## Work map

| Item | Definition of Done bullet | Cluster | State |
|------|---------------------------|---------|-------|
| D1 | every repro ran first; items found settled are recorded | preflight | holds (see Facts, *Repros*) |
| D2 | CT2 (Text): `slot:newMember`, `slot:th` and construction ids | C5 | open |
| D3 | CT7 (rule 4): `th#` bodies that are no plain count keep `handDepth` | preflight | holds, already settled |
| D4 | CF1 (rule 1): `standInHostUndo`'s slot, code and message name the page's letters | C2 | open |
| D5 | CF2 (rule 8): a grounds channel's hosted stand-in, one rule in a zone and in the unit list | C2 | open |
| D6 | CF3 (Text): `retiredDespiteHinge`'s `grounds: false` has a witness or is gone | C2 | open |
| D7 | CF4 (Text): `asOfOffset`'s slot names the as-of glosses only | C2 | open |
| D8 | CF8 (Text): the say pair texts match the program, the solver reads them, the golden unchanged | C4 | open |
| D9 | decision 3 built (the degree slot) | C1 | holds (phase 1) |
| D10 | the row and the page state what decision 3 settles | C1 | holds (phase 1) |
| D11 | decision 11 built (a sides row's error names the span) | C3 | open |
| D12 | decision 12 built (the number-body fields) | C1, C2 | open |
| D13 | `grammar-rows --check` for every changed grammar file; `unassigned-rows --write` leaves no diff | each cluster, C6 | open (holds for `numbers/roles.ts`) |
| D14 | each changed section's stamp confirmed | each cluster, C6 | open (`number-roles.md#number-as-degree` confirmed) |
| D15 | `engine-diff --diff` shows only the settled items' changes | each cluster, C6 | open (clean after decision 3, see Facts) |
| D16 | the phase report names each item's rule; CT1 confirmed unchanged | C6 | open |
| D17 | `npm run verify -- --changed` passes | C6 | open |
| D18 | `npm run build` is clean | C6 | open |

## Done items that hold

- D1: phase 1 preflight, the repro output under Facts.
- D3: phase 1 preflight; `handDepth`'s row already holds the slot and the witness (Facts, *CT7*).
- D9: phase 1; `npm run -s rejection-of` gives `reject degreeNumber` for `wrer`, `wrur`, `wruer`, `wruor`, `w=_-`, and accepts `wrar`, `wror` (after `zol`), `wrodol`, `wrawul`, `wruwul`.
- D10: phase 1; the row's two new cites quote `number-roles.md#number-as-degree`, and `grammar-rows --check src/grammar/numbers/roles.ts` has 0 findings.

## Closed files

- `src/grammar/numbers/roles.ts`
- `docs/grammar/intermediate/number-roles.md`
- `docs/meta/unassigned-reserved.md` (generated; a later cluster that changes a reservation row runs `npm run unassigned-rows -- --write` again)

## Clusters left

In order. `src/parse/enforce-rows.test.ts` and `src/parse/invalid-forms.test.ts` hold cases of rows from C1, C2 and C3: each cluster edits only its own rows' cases there, found by `grep -n '<row id>'`, and the two files close with C3.

1. **C1, the number-body fields** (D12 but for `offsetSign` and `enforceIntentionHost`, which are C2's):
   - `src/grammar/types.ts:263-312` (`NumberBody`), `:77-80` (`wordShape`'s note), `:176-177` and `:500-501` (`body`'s comments)
   - `src/parse/number-body.ts` (whole, 167 lines)
   - `src/grammar/numeric-prefixes.ts:215-225,420-545,620-675,835-890`
   - `src/grammar/render.ts:123-140` (`bodyString`; no edit expected)
   - `src/parse/enforce-word.ts:340-345,432-436`
   - `src/grammar/numbers/special-values.ts:81-84` (a comment)
   - `src/parse/number-body.test.ts`, and the `specialValueMarker` cases of the two shared test files
   - `docs/grammar/advanced/numeric-derivation.md` (generated row blocks and stamps only)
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
6. **C6, the close** (D13, D14, D15, D16, D17, D18): `grammar-rows --check` per changed grammar file, `grammar-rows --render --write`, `unassigned-rows --write`, the stamps, `engine-diff --diff`, the full verify, the style tail for the grammar prose the story changed (`number-roles.md#number-as-degree` so far), and the report's line per item.

## Open files

None: decision 3 closed its files, and no file of decision 12 is edited yet.

## Facts

**What phase 1 learned for C1's decision 12** (read, not edited):

- *The four fields.* `bodyMatches` (`src/parse/number-body.ts`) reads `groups`, `decimal`, `percent` and `percentPoints` as *has one*; no code reads them as *allowed* (only the comment at `src/grammar/types.ts:288-289` says a template does). So the work is on the rows: a `numeric.body.*` slot that names one of them for *may have* drops it.
- *Slots that state allowed today* (`src/grammar/numeric-prefixes.ts`): the family template's NUM position at 221 (`decimal`, `percent`, `groups`); `numeric.body.code` at 425 (`decimal`, `groups`; its witness `zrexubewal` has neither); `numeric.body.hyperbole` at 443 and `numeric.body.hyperboleMinus` at 627 (`decimal`); `numeric.body.privativeLong` at 667 (`decimal`, `groups`). *Slots where the field is required and stays:* `numeric.body.decimal` 482, `numeric.body.groups` 493, `numeric.body.percent` 503, `numeric.body.percentPoints` 533 and its `wordShape` 541, `numeric.body.rankGroups` 652.
- *Two reservation rows whose one slot joins what their `wordShape` states as a choice:* `numeric.reserved.minusSize` at 853 (`{ markers: ["ru"], tails: ["wa"], percent: true }`, where the `wordShape` at 861 has two bodies: `groupCount: { max: 0 }, exponent: { sign: "+" }`, or `percent: true`) and `numeric.reserved.rankDecimalPercent` at 875 (`decimal: true, percent: true`, the `wordShape` at 883 one body each). Under *has one* each becomes two slots.
- *`numeric.reserved.rankFromEndSpecial`* (840): `slots: [{ body: { markers: ["ruo"], tails: ["wa", "wu"] } }]`, `slotsList: "rejected"`, rejection `specialValueMarker`, rejects `zruowaxobewom`, `zruobawaxobewom`, `zruobadowaxazulam`. No site runs it: `enforcePrefixSpecialValueMarker` (`src/parse/enforce-word.ts:432-436`) throws for any `stem.digitlessExp` on `#-` or `ruo`, called at 343 for an `x` word of `xFamily` `numeric`. The slot's `tails` misses `bawa` (`zruobawaxobewom`); `special: true` is *no digit group and a digitless tail*, which holds for all three witnesses (a folded mantissa leaves `groups` empty). The site should become `enforceWordRow("numeric.reserved.rankFromEndSpecial", word, tables)`.
- *`bodyStem`* (`src/parse/number-body.ts`) already gives a numeric prefix's body, so `bodyMatches` reads one wherever a slot has `body`. What does not: `offsetSign` (`src/parse/enforce-structure.ts:165`, also read by `src/parse/carry.ts:89`) and `RETIRED.retiredDespiteHinge` (`bound.family.kind === "number"`), both C2's.
- *Comments that name `wrer` as the blank*, now a rejected word (it still lexes, so no test fails): `src/grammar/types.ts:298`, `src/parse/number-body.ts:142`, `src/parse/slot-match.test.ts:268-269`. C1 changes the two comments to `wrar` when it edits those files.

**Decision 3 as built** (`src/grammar/numbers/roles.ts`, `number.reserved.degreeCount`, `slotsList: "allowed"`): slots `w` + `ro` (the rank and its blank `wror`; `number.reserved.degreeRank` polices the rest of `ro` and runs first), `w` + `-r` + `ra` with no group and no tail (`wrar`), and `w` + `ra` / `ru` with the tail `wu` alone (`wrawul`, `wruwul`). Status stays `open`. `find.mjs --from HEAD --count` gave 0 broken doc examples. `engine-diff --diff` after it: only additions for the new example `yel zodozel zol wror gelazem.` (parse 1, read 1, solve 1, sub 88, realize 11) and 4 realize removals, the round-trip variants that spelled `wrer` and `wrur`; no `changed` line.

**Repros, 2026-12-16, at the branch's fork from `main`** (one `parse.mjs` call, one `rejection-of` call, two `class-row` calls):

- *CT1*, `npm run -s class-row -- overlay:clause_hinge`: the gloss-override keys print as `overlay:clause_hinge:*:while`, `:*:while.only`, `:*:until`, `:*:by`, `:*:before`, `:*:after`, `:*:as-of.ledger`, `:*:as-of.bookmark`, beside the per-letter `overlay:clause_hinge:th`, `:g`, `:h`. Unchanged; nothing to do.
- *CT2*, `class-row -- --ids slot unit | grep -B1 '(none)'`: `slot:newMember` (`src/grammar/joins/universals.ts:258`, note ends *No construction id*) and `slot:th` (`src/grammar/feelings/more.ts:25`, note ends *No construction id yet: today it reads as `lexReading:ordinary`*) print `ids: (none)`. So do `slot:grounds`, `slot:listener`, `slot:addressees`, `unit:predicate` and `unit:writingSpan`, which the item does not name. Both named keys are written by the scope stage from the word's shape (`src/parse/scope.ts:345-348,522`), not from a construction id. Still open.
- *CT7*: `th#2,3`, `th#2.5`, `th#2e3`, `th#50%`, `th#3e`, `th#2%` in `zazozon … vowurol.` each give `reject handDepth`; `zazozon th#3 vowurol.` is accepted. **Already settled:** the row `handDepth` (`src/grammar/knowing/channels.ts:97`) holds the slot `{ letters: ["th"], body: { markers: ["ro"], digits: { min: 1 }, plain: false } }`, the reject witness `zazozon th#2,3 vowurol.` and the cite of `evidentiality.md#hand-depth`.
- *CF1*: `zazozon vowurol thovam durl zalazun vezuvel.` → `reject standInHostUndo`; `… thovam burl …` → `reject standInHost`. The row (`src/grammar/dependents/stand-in-vowels.ts:155`) now has `slots: [{ set: "overlay.clauseHinge" }]`, no letter; its exceptions name the partner `letters: ["b"]` after roots `ova` (`-m`, `-l`) and `ohe` (`-m`); its message is *burl follows only the so-that hinge thovam or the if hinge thohem*. Still open: a `/d/` stand-in gets a message about `burl`, and plain `burl` after `thovam` gets the other id. The site is `enforceHostedStandIn` (`src/parse/enforce-structure.ts:144-146`).
- *CF2*: `zazozon vowurol uom theyom blarl zalazun vezuvel.` → `reject standInHost`, from `enforceZone` (`src/parse/enforce-structure.ts:321`), which refuses every stand-in; `enforceHostedStandIn` (line 126) accepts a grounds channel's `blarl` in the unit list. Still open. `contrary-to.md` has no sentence that rules a stand-in out of a zone.
- *CF3*: `retiredDespiteHinge` (`src/grammar/dependents/hinges.ts:345`) still has `grounds: false`; its site is code (`RETIRED.retiredDespiteHinge`, `src/parse/enforce-retired.ts:29`), not the row. Still open.
- *CF4*: `asOfOffset` (`src/grammar/relations/as-of.ts:411`) now has `slots: [{ letters: ["h", "g", "w"], roots: ["ena", "uno"], endings: ["m", "r"] }]`, no longer the set `overlay.clauseHinge`. Whether those roots and endings are exactly the as-of glosses is C2's to confirm against `overlay:clause_hinge:*:as-of.ledger` and `:as-of.bookmark`; if they are, CF4 is already settled.
- *CF8*: the say pair exceptions of `src/grammar/hinge.ts:46-96` still write `C` and `S` (`fits(c(Id), C)`, `fits(S, o(Id))`). Still open.
- *Decision 3, before the change*: `wrer`, `wrur`, `wruer` were accepted; `wrewar`, `wrewamor`, `wrual`, `wruel`, `wruawal`, `wruewar`, `wruawamor` gave `reject degreeNumber`. `zazozon zol w#_r gelazem.` gives `reject WordParseError number.reserved.labelStackReversed`, where the epic recorded it accepted: it fails the word grammar before the degree site.
- *Decision 11*: `node scripts/parse.mjs 'zazozon oer wemem zahelan vezuvel.'` → `ERROR zazozon oer wemem: stacked range hook -r …`, the span. `runSidesRow` (`src/parse/enforce-rows.ts:774`) still names the hook alone when a required side is missing (`throw new ConstructionError(row.rejection, placed.word.raw)`). The rows it runs: `hookSameRole`, `rangeEndpointKind`, `stackedHookResume`.
- *Decision 12*: `zruowaxobewom vayebel.` → `reject specialValueMarker`, from `enforcePrefixSpecialValueMarker`.

**Rules that settled each item so far** (for D16's report): CT1 unchanged; CT7 already settled (rule 4, it keeps `handDepth`); decision 3 by rule 1, as its User decision says.

## Decisions settled

- **CT7 keeps `handDepth`** (autonomous, *Following the grammar*; rule 4): the message says what `th#N` counts, which is true of each of the six bodies, so none needs an id of its own.
- **Decision 3 keeps *barely* / *almost*, `wrawul` and `wruwul`** (autonomous, *Following the grammar*): the User decision allows *only what the page teaches*, `special-values.md` teaches both, and its list of rejected forms names neither.
- **Decision 3 rejects the from-the-end blank `wruor` too** (autonomous, *Following the grammar*): the User decision names `wror` as the one rank blank and rejects *every other number on `/w/`, blank or not*.
- **`w#_r` keeps `number.reserved.labelStackReversed`** (autonomous, *Following the grammar*; rule 4): the word grammar rejects it before the degree site, where the User decision named `number.reserved.degreeCount`; it is rejected either way.
- **The rejected blanks stay `open`, on the one row** (autonomous, *Pages and tools in line*): the User decision's reason is that no learner reaches for them, which is *no reading yet*, so no `design-decisions.md` entry.
- **The blanks are taught on `number-roles.md#number-as-degree`** (autonomous, *Writing*), as each other section of that page names its blanks after its markers.

Open, each the owner's to settle in its cluster, none the user's:

- **CT2, an id or a sentence** (autonomous, *Pages and tools in line*): leaning to the sentence in `interpreter.md`, since no construction gives either key.
- **CF1, which letters** (autonomous, *Stated by an owner*): the sentences of `dependents.md#hinges` and `stand-in-vowels.md#stand-in` decide.
- **CF2, which rule the zone takes** (review later, the stricter class, if a rejected form comes to parse; rule 8): leaning to `enforceHostedStandIn` in both places. Probe the reader on `zazozon vowurol uom theyom blarl zalazun vezuvel.` before settling: the `grounds` link must be read.
- **CF3, a witness or gone** (autonomous, *Code shape*).
- **Decision 11, the span when a side is missing** (autonomous, *Code shape*): the words that are there.
