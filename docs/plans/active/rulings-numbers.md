# Handoff: rulings-numbers

**Status:** IN PROGRESS, 2026-12-16, phase 2 done: C1 (number markers) and C2 (measures and percent) are committed and green; C3 and C4 are left.

Story `rulings-numbers.md`, epic section `grammar-rulings.md#numbers`, worked as `grammar-rulings.md#how` says. Each phase saves the start baseline and the `engine-diff` record with `verify --baseline --reuse --snapshot --harness`; the record is of the branch's fork from `main`. The item 7 decision is the user's: (a), under the story's **User decision** line.

## Work map

Every repro line ran on 2026-12-16 at the branch's fork, batched per tool, before any change; none was already settled by its repro except item 9's page half. The outputs for the items still open:

```
reject degreePlaceShape	zazozon w#3 gelazem.                              (item 8)
accept #218a0ad721f7	zazozon zol w#3 gelazem.                            (item 8)
accept [z-book | g-#--2e3] | v-exist	zanal g#-2e3 vuzuvem.               (item 9)
```

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every repro ran first; items already settled recorded | preflight | holds |
| D2 | item 1: `#number-endings` states the unbound `-r`, `numberResumeUnbound` cites it | C1 | holds |
| D3 | item 3: `g+l` rejected | C1 | holds |
| D4 | item 4: `#writing-style` a further cite of `numeric.spelledBody` | C1 | holds |
| D5 | item 5: `_e`, `_1e`, `_5e3` `allowed` or `closed` | C1 | holds: `allowed`, ledger line `rulings-numbers-1` |
| D6 | item 6: `g_b,12` rejected | C1 | holds |
| D7 | item 7: a code with a letter and no mark rejected | C1 | holds as the user decided, (a): nothing is rejected, the item is *already in line* |
| D8 | item 8: `w#N` outside the frame a reject witness of `degreePlaceShape`, `#number-as-degree` a further cite | C3 | open |
| D9 | item 9: `g#-2e3` an accept witness; `stacked-markers.md` no longer says *no exponent* | C3 | page half holds (line 73 says *no digitless exponent*, and `number.marker.ordinalEnd` cites it); witness open |
| D10 | item 20: `bl-` after an amount on a `/z/`, `/d/`, plain `/b/` unit rejected | C2 | holds |
| D11 | item 21: a `#` number with `%` rejected, spoken too | C2 | holds |
| D12 | item 22: `g+2e3%` rejected | C2 | holds |
| D13 | decision 2 built: a resume repeats the digits | C1 | holds |
| D14 | `grammar-rows --check` passes for the two paths; `unassigned-rows --write` no diff | each cluster, C4 | holds for C1 and C2 (`measures.ts`: 6 rows, 0 findings; `unassigned-rows --write` committed); open for C3 |
| D15 | stamps confirmed for each section whose rows changed | each cluster | holds for C1 and C2 (`measures-and-percent.md#measure-phrases`, `#percent-and-percentage-points`, both prose unchanged); open for C3 |
| D16 | `find.mjs --from REV` lists no broken example | C4 | after C2: `node scripts/find.mjs --from REV --count` → 0; C3 rejects nothing new |
| D17 | `engine-diff --diff` shows only the settled items | C4 | after C2: 1 difference, item 21's (under **Facts**); run again after C3 |
| D18 | report names each item's rule; item 10 confirmed unchanged | C3, last phase | open; the rules of the items done are under **Facts** |
| D19 | `verify --changed` passes | each cluster | holds for C1 and C2; phase 2's full `verify`: PASS, 0 new |
| D20 | `npm run build` clean | C4 | open |

## Done items that hold

- D1: phase 1 preflight.
- D2, D13: `src/parse/resolve.test.ts` (*a number resume repeats the digits …*), `src/parse/invalid-forms.test.ts` (three `numberResumeUnbound` rows), and the witnesses of `numberResumeUnbound`.
- D3, D6: `src/parse/word.test.ts` (`REJECTED`), and the reject witnesses of `number.bareMarkerEnding` and `number.codeComma`.
- D4: `grammar-rows --prose number-markers.md`: 0 with no verdict, the sentence backed by `numeric.spelledBody`.
- D5: commit *rulings-numbers: decide letter codes with e (agent, high)*.
- D7: `number.code` cites the sentence, with `g_nl`, `g@_nl` and `g_12m` as accept witnesses.
- D10: the reject witnesses of the row `slotlessHost.unit` (`measures.ts`) and three `slotlessHost` rows of `src/parse/invalid-forms.test.ts`.
- D11, D12: the reject witnesses of the rows `number.percentMarker` and `number.percentExponent` (`measures.ts`) and six rows of `src/parse/invalid-forms.test.ts`; the `pending` verdict of item 21's sentence is gone.

## Closed files

- `src/parse/word.peggy`, `src/generated/word-parser.js`
- `src/parse/resolve.ts`, `src/parse/resolve.test.ts`, `src/parse/word.test.ts`
- `src/grammar/numbers/markers.ts`, `src/grammar/numeric-prefixes.ts`
- `docs/grammar/intermediate/number-markers.md`
- `docs/meta/unassigned-reserved.md`, its hand entries (the generated blocks follow `npm run unassigned-rows -- --write`)
- `src/grammar/numbers/measures.ts`, `docs/grammar/intermediate/measures-and-percent.md`
- `src/parse/enforce-word.ts`, `src/parse/stock-units.ts`, `src/parse/invalid-forms.test.ts`
- `src/interpret/value.ts`, `src/interpret/value.test.ts`, `src/interpret/read-terms.ts`
- `src/grammar/ids.generated.ts` (generated by `npm run grammar-sets -- --write`; C3 adds no id)

## Clusters left

In order. Sizes from `npm run -s outline -- --cluster`, taken at preflight.

1. **C3, cites and witnesses** (D8, D9, D18's item 10, with their share of D14, D15 and D19: items 8, 9, 10; about 20k). `src/grammar/comparatives/arity.ts` (`reserved.degreePlaceShape`, line 11), `src/grammar/numbers/roles.ts` (`number.marker.ordinalEnd`, line 101; the comment at 193; `number.reserved.stackRao` and `stackRae`, lines 256 and 293, notes confirmed only), `docs/grammar/intermediate/number-roles.md` (`#number-as-degree`, line 239), `docs/grammar/advanced/stacked-markers.md` (confirm only).
2. **C4, close** (D14, D15, D16, D17, D18, D19, D20). `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `find.mjs --from REV`, `engine-diff --diff`, `npm run round-trip -- --lower` (the stale line of `src/round-trip/variant-ratchet-ok.txt`, under **Facts**), `npm run build`, the full `verify`; the report's per-item rules.

## Open files

- `src/grammar/numbers/roles.ts`: C1 respelled one accept witness of `number.reserved.degreeCount` (`w_-r`, which item 3 makes no word, to `w=_-`). C3's edits are all still to make.
- `docs/grammar/intermediate/number-roles.md`: C1 changed only the stamp of `#number-as-degree` (confirmed, prose unchanged). C3 adds the further cite's sentence if one is needed and confirms again.
- `src/round-trip/variant-ratchet-ok.txt`: line 3533, `numeric-derivation.md 8a44cd3f00 zemunam gruezamoyoxunugem.`, names a variant item 21 now rejects; C4's `npm run round-trip -- --lower` drops it.

## Facts

- **REV** for `find.mjs --from` is the commit before the first parser change: the one whose subject is *rulings-numbers: decide letter codes with e (agent, high)* (find its hash with `git log --oneline`, since the runner rebases).
- **The rule of each item done**, for D18's report: item 1, Page; item 2 (decision 2), option (a), the user's; item 3, rule 1; item 4, rule 4; item 5, rule 3, `allowed`; item 6, rule 1; item 7, the user's decision (a), already in line, nothing rejected; item 20, rule 1, under the id `slotlessHost` (rule 4); item 21, rule 1, the new id `percentMarker`; item 22, rule 1, the new id `percentExponent`.
- **What C1 added.** `numberBodyKey(stem: NumberStem): string`, exported from `src/parse/resolve.ts`, is the same for a number's written and spoken form; a number antecedent entry is `{ kind: "number"; word; identity; body }`. `codeFieldsOk(groups)` in the preamble of `word.peggy` refuses a comma between a letter and a digit. The rows `number.bareMarkerEnding` and `number.codeComma` (`markers.ts`) are `allowed`, `noWord`, each with a `wordShape`. The message of `numberResumeUnbound` is now *a number -r needs an earlier number with the same marker and digits*.
- **What C2 added.** `STOCK_UNIT_ROOTS` and `isUnitWord(word: LexWord): boolean` moved from `src/interpret/value.ts` to `src/parse/stock-units.ts` (`npm run move-decl`; the importers repointed, no re-export). `enforceUnitAmountHost(tokens, at)` in `src/parse/enforce-word.ts`, called by `enforceLocks` on each `HostedB` token, throws `slotlessHost` with the detail *amount, then the `bl-` word*. `enforceWord` runs the rows `number.percentMarker` and `number.percentExponent` on every word, right after `enforceThousandsGroups`. The three rows are in `measures.ts`: `slotlessHost.unit` (`predicate: "enforceLocks"`, `closed`, D-45, citing the sentence `slotlessHost` cites) and the two percent rows (`shape: "word"`, `slotsList: "rejected"`, `allowed`, each with its `message`). No page prose changed.
- **The one `engine-diff` difference after C2**, item 21's: `realize: removed | key 8a44cd3f0011 | realized zemunam gruezamoyoxunugem. = z-message | g-negative-label-50yo-x-fact -> -`. It is a realizer variant with a `rue` prefix body and `yo`, which `percentMarker` now rejects; no doc example holds it.
- **Checks the rows meet.** A reject word of a row with a `wordShape` may match no other row's `wordShape` (`checkShapeWitnesses`, `src/grammar/check-word-shape.ts`). A form that no longer parses cannot stay in a code span on a grammar page outside a **Fix it** prompt (`lint:ageben`: *does not parse*). A new sentence with *no*, *only*, *always*, *never* or *every* on a judged page needs a verdict; a cite's quote is compared as a substring of its section. A witness or example elsewhere that holds a newly rejected spelling shows up only in `verify --changed` (`grammar rows`). A page whose rows gain or lose a cite needs `npm run page-readers -- --write` for its read-by block, which `verify --changed` names as *read-by block stale*.
- **Rows today, for C3.** `number.marker.ordinalEnd` (`roles.ts:101`) cites `stacked-markers.md` line 73 (*no digitless exponent*). `reserved.degreePlaceShape` is at `comparatives/arity.ts:11`.
- **Item 3's neighbour.** A written ending after digits or after a digitless exponent (`g+3m`, `g+el`, and `v+0el` at `special-values.md:482`) is outside item 3's sentence (*A word with no digits stops at the marker symbol.*) and still parses.

## Decisions settled

- **Item 7 (the user's, 2026-12-16).** (a): nothing is rejected. The sentence is a cite of `number.code`, and the page says *no mark is `-l`*.
- **Item 5 (review later, high; ledger line `rulings-numbers-1`).** `_e`, `_1e`, `_5e3` and zero×exp on `_` are `allowed` as letter codes, accept witnesses of `number.code`, which is what D-61 and the page say; the hand entry under *Codes* of `unassigned-reserved.md` is gone, and the page gives `z_1e` and `z_5e3` as examples. Nothing parked on D-61.
- **Decision 2's search (autonomous, following the user's decision).** A resume's antecedent is the latest earlier number with the same marker and the same whole body (digits, exponent, percent, code letters, a digitless exponent, the calendar-ordinal reading), so `d=_7` after `d_7 … d_8` still finds code 7, and `d=_8` after `d_7` alone is `numberResumeUnbound`.
- **Item 3's reach (autonomous, following the page).** A written number with nothing after its marker symbol takes no ending letter, with or without a mark, a role letter or `-x` (`g+l`, `g+m`, `g#r`, `g_#l`, `=+l`); its ending is the mark (`g~+`). The rule is the word grammar's, so the failure is *no word* with the row's shape, not a rejection id.
- **Item 6's reach (autonomous, following the page).** *No comma between letters and digits* rejects a comma with a letter on one side and a digit on the other, in either order, written and spoken (`g_b,12`, `g_1,b`, `grebuthebadol`); a comma between two digits (`g_b1,2`) or two letters (`g_b,d`) stays. The page's counter-example `z_b,12` is gone.
- **Item 20's reach (autonomous, following the page; C2).** The amount is the `ra` or `ru` `/ɡ/` number right after a stock unit's `-m` word (`isUnitWord`) that is not itself a hosted `/b/`, and the fraction after that count (`bugorum grabal grugel`); a `bl-` word right after it is `slotlessHost`. The unit's role letter is not tested, so a `/ɡ/` unit (`zodozel gozerom g+2 blalazun`) is covered too, since the sentence says *the amount itself hosts nothing*. A rank on a unit (`duberem g#3 blalazun`), a count on any other noun (`danal gragel blalazun`, `duberel grazal blalazun`) and `zol gral blragel` host a `bl-` word as before. The hosted unit keeps its failed-parse site (`slotlessHost`'s `onFailure`). Any other `/ɡ/` number hosts a `bl-` word, so the unhosted case cannot fail in the parse and is raised before it.
- **Item 21's reach (autonomous, following the page; C2).** *Only a `ra` or `ru` number takes `yo` or `yu`* rejects percent and percentage points on every other marker that parsed with them: `ro`, `ruo`, `rua` (`g+-25%`), `rue` (`g_-25%`) and the calendar date `_#` (`g_#25%`), written and spoken, on a free number and on a numeric prefix's body (`gruezamoyoxunugem`). A plain `_` code with `%` was no word already. The row is `allowed` with a cite and a new id, since no existing message fits.
- **Item 22's reach (autonomous, following the page; C2).** A word with `yo` or `yu` takes no exponent with digits, on the percent's own group or another (`g+2e3%`, `g+e3%`, `g+2e3,5%`, `grawageyadoyol`), on a free number and on a numeric prefix's body (`zrawageyabayoxezuyol`), since a prefix body is any free number body. A digitless exponent with `%` was no word already.
