# Handoff: rulings-numbers

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: C1 (number markers) is committed and green; C2, C3 and C4 are left.

Story `rulings-numbers.md`, epic section `grammar-rulings.md#numbers`, worked as `grammar-rulings.md#how` says. Phase 1 saved the start baseline and the `engine-diff` record with `verify --baseline --reuse --snapshot --harness` (it ended with exit 0; phase 1 ran no `engine-diff -- --diff`). The item 7 decision is the user's: (a), under the story's **User decision** line.

## Work map

Every repro line ran on 2026-12-16 at the branch's fork, batched per tool, before any change; none was already settled by its repro except item 9's page half. The outputs for the items still open:

```
reject degreePlaceShape	zazozon w#3 gelazem.                              (item 8)
accept #218a0ad721f7	zazozon zol w#3 gelazem.                            (item 8)
accept [z-book | g-#--2e3] | v-exist	zanal g#-2e3 vuzuvem.               (item 9)
accept #9f98fd6af0ad	zazozon duberem grazal blalazun varal.              (item 20)
accept #ad7c1b7f9192	zazozon bozerom gradol blalazun vowurol.            (item 20)
accept …g-#-25yo… / …g-#-25yo.spelled…	zogozelx g#25% | grodozayol vehohel. (item 21)
accept …g-2e3yo…	zogozelx g+2e3% vehohel.                                (item 22)
```

`node scripts/parse.mjs --check-lexicon`: `duberem grazal blalazun` → `[d-gram | [g-five | bl-Alazun]]`, and `danal gragel blalazun` → `[d-book | [g-three | bl-Alazun]]` (item 20: any `/ɡ/` number hosts a `bl-` word).

Doc examples measured before any change with `node scripts/find.mjs --batch … --count` (the queries are under **Facts**): item 20: 0 on a unit (the 3 hits of *amount then `bl-`* are `zol gral blragel`, comparatives, which stay); item 21: 0 (`wrogexezuyol` in `numeric-derivation.md:714` is a root ending in `yo`, no percent); item 22: 0.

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
| D10 | item 20: `bl-` after an amount on a `/z/`, `/d/`, plain `/b/` unit rejected | C2 | open |
| D11 | item 21: a `#` number with `%` rejected, spoken too | C2 | open |
| D12 | item 22: `g+2e3%` rejected | C2 | open |
| D13 | decision 2 built: a resume repeats the digits | C1 | holds |
| D14 | `grammar-rows --check` passes for the two paths; `unassigned-rows --write` no diff | each cluster, C4 | holds for C1 (`markers.ts`, `roles.ts`, `numeric-prefixes.ts`: 0 findings; `unassigned-rows --write` unchanged); open for C2, C3 |
| D15 | stamps confirmed for each section whose rows changed | each cluster | holds for C1 (`number-markers.md#letter-codes`, `#number-endings`, `number-roles.md#number-as-degree`); open for C2, C3 |
| D16 | `find.mjs --from REV` lists no broken example | C4 | after C1: `node scripts/find.mjs --from REV --count` → 0; run again after C2 |
| D17 | `engine-diff --diff` shows only the settled items | C4 | open, not yet run |
| D18 | report names each item's rule; item 10 confirmed unchanged | C3, last phase | open; the rules of the items done are under **Facts** |
| D19 | `verify --changed` passes | each cluster | holds for C1; phase 1's full `verify`: PASS, 0 new |
| D20 | `npm run build` clean | C4 | open |

## Done items that hold

- D1: phase 1 preflight, the outputs above.
- D2, D13: `src/parse/resolve.test.ts` (*a number resume repeats the digits …*), `src/parse/invalid-forms.test.ts` (three `numberResumeUnbound` rows), and the witnesses of `numberResumeUnbound`.
- D3, D6: `src/parse/word.test.ts` (`REJECTED`), and the reject witnesses of `number.bareMarkerEnding` and `number.codeComma`.
- D4: `grammar-rows --prose number-markers.md`: 0 with no verdict, the sentence backed by `numeric.spelledBody`.
- D5: commit *rulings-numbers: decide letter codes with e (agent, high)*.
- D7: `number.code` cites the sentence, with `g_nl`, `g@_nl` and `g_12m` as accept witnesses.

## Closed files

- `src/parse/word.peggy`, `src/generated/word-parser.js`
- `src/parse/resolve.ts`, `src/parse/resolve.test.ts`, `src/parse/word.test.ts`
- `src/grammar/numbers/markers.ts`, `src/grammar/numeric-prefixes.ts`
- `docs/grammar/intermediate/number-markers.md`
- `docs/meta/unassigned-reserved.md`, its hand entries (the generated blocks follow `npm run unassigned-rows -- --write`)

## Clusters left

In order. Sizes from `npm run -s outline -- --cluster`, taken at preflight.

1. **C2, measures and percent** (D10, D11, D12, with their share of D14, D15 and D19: items 20, 21, 22; about 50k). `src/grammar/numbers/measures.ts`, `docs/grammar/intermediate/measures-and-percent.md`, `src/parse/mark-context.ts` (`isAmountAt`, line 573, and the token choice at 494), `src/parse/enforce.ts` (`slotlessHost`, lines 280 and 342), `src/parse/enforce-word.ts` (items 21 and 22 on the parsed stem, beside `enforceThousandsGroups`, line 384), `src/interpret/value.ts` (`STOCK_UNIT_ROOTS`, line 159, if the parser must share it), `src/grammar/ids.generated.ts` and `sets.generated.ts` (`npm run grammar-sets`), tests `src/parse/invalid-forms.test.ts`.
2. **C3, cites and witnesses** (D8, D9, D18's item 10, with their share of D14, D15 and D19: items 8, 9, 10; about 20k). `src/grammar/comparatives/arity.ts` (`reserved.degreePlaceShape`, line 11), `src/grammar/numbers/roles.ts` (`number.marker.ordinalEnd`, line 101; the comment at 193; `number.reserved.stackRao` and `stackRae`, lines 256 and 293, notes confirmed only), `docs/grammar/intermediate/number-roles.md` (`#number-as-degree`, line 239), `docs/grammar/advanced/stacked-markers.md` (confirm only).
3. **C4, close** (D14, D15, D16, D17, D18, D19, D20). `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `find.mjs --from REV`, `engine-diff --diff`, `npm run build`, the full `verify`; the report's per-item rules.

## Open files

- `src/parse/invalid-forms.test.ts`: C1 added three `numberResumeUnbound` rows after the `g=+3` row. C2 adds its rows for items 20, 21 and 22 (`{ invalid, rejection, valid }`), then `npm run test-doc-reads -- --write` on it.
- `src/grammar/numbers/roles.ts`: C1 respelled one accept witness of `number.reserved.degreeCount` (`w_-r`, which item 3 makes no word, to `w=_-`). C3's edits are all still to make.
- `docs/grammar/intermediate/number-roles.md`: C1 changed only the stamp of `#number-as-degree` (confirmed, prose unchanged). C3 adds the further cite's sentence if one is needed and confirms again.

## Facts

- **REV** for `find.mjs --from` is the commit before the first parser change: the one whose subject is *rulings-numbers: decide letter codes with e (agent, high)* (find its hash with `git log --oneline`, since the runner rebases).
- **The rule of each item done**, for D18's report: item 1, Page; item 2 (decision 2), option (a), the user's; item 3, rule 1; item 4, rule 4; item 5, rule 3, `allowed`; item 6, rule 1; item 7, the user's decision (a), already in line, nothing rejected.
- **What C1 added.** `numberBodyKey(stem: NumberStem): string`, exported from `src/parse/resolve.ts`, is the same for a number's written and spoken form; a number antecedent entry is `{ kind: "number"; word; identity; body }`. `codeFieldsOk(groups)` in the preamble of `word.peggy` refuses a comma between a letter and a digit. The rows `number.bareMarkerEnding` and `number.codeComma` (`markers.ts`) are `allowed`, `noWord`, each with a `wordShape`: the model for a taught rule the word grammar enforces. The message of `numberResumeUnbound` is now *a number -r needs an earlier number with the same marker and digits*.
- **Checks C1 met that C2 will meet too.** A reject word of a row with a `wordShape` may match no other row's `wordShape` (`checkShapeWitnesses`, `src/grammar/check-word-shape.ts`): C1 narrowed the shape of `number.reserved.letterMarker` for that. A form that no longer parses cannot stay in a code span on a grammar page outside a **Fix it** prompt (`lint:ageben`: *does not parse*), so a page's counter-example goes with the rejection. A new sentence with *no*, *only*, *always*, *never* or *every* on a judged page needs a verdict; a cite's quote is compared as a substring of its section. A witness or example elsewhere that holds a newly rejected spelling shows up only in `verify --changed` (`grammar rows`), so grep `src`, `data` and `docs` for the spelling first.
- **Rows today, for C2.** `slotlessHost` (`measures.ts:59`): `onFailure: { at: ["HostedB", "HostedOdo"], before: [{}] }`, `closed`, D-45. `number.percent` (`measures.ts:40`) is a trace mark with no rejection. `number.exp.landmark` (`special-values.ts:12`) is a `word` row with reject witnesses the word grammar refuses (`grawayol`). The pending verdict to clear is `measures.ts:149` (item 21). Item 22's sentence and item 20's have no pending entry: item 20's is `slotlessHost`'s cite.
- **Engine sites, for C2.** `thousandsGroup` and `specialValueMarker` are thrown from `src/parse/enforce-word.ts:389` and `:395` on a `NumberStem` (`stem.marker`, `stem.groups[].mantissa`, `.exponentDigits`, `.percent`, `.code`, `stem.digitlessExp`); in phase 1's probe a written and a spoken number gave the same stem but for `hasJa` and key order (`d+3` and `dragel`: marker `+`, groups `[{ mantissa: "3" }]`; `d+3%`: a group with `percent: "yo"`), so one test on the stem should cover the spoken form; C2 probes a `#` number with `tmp/scratch/rn-stems.ts` (untracked; it prints `parseWord(w).family.stem`) before it relies on that. The reader's unit test is `isUnitWord` (`src/interpret/value.ts:165`): ending `m`, reading `ordinary`, a content family whose roots are in `STOCK_UNIT_ROOTS`.
- **Rows today, for C3.** `number.marker.ordinalEnd` (`roles.ts:101`) cites `stacked-markers.md` line 73 (*no digitless exponent*). `reserved.degreePlaceShape` is at `comparatives/arity.ts:11`.
- **The find queries** (TSV, label then flags): item 20 `--seq 'role=g,marker=\+|-|ra|ru' 'raw=bl.*'`; item 21 `--word 'marker=#|#-|ro|ruo,raw=.*%.*'`; item 22 `--word 'raw=.*[0-9]e-?[0-9]*%.*'`.
- **Item 3's neighbour.** A written ending after digits or after a digitless exponent (`g+3m`, `g+el`, and `v+0el` at `special-values.md:482`) is outside item 3's sentence (*A word with no digits stops at the marker symbol.*) and still parses.

## Decisions settled

- **Item 7 (the user's, 2026-12-16).** (a): nothing is rejected. The sentence is a cite of `number.code`, and the page says *no mark is `-l`*.
- **Item 5 (review later, high; ledger line `rulings-numbers-1`).** `_e`, `_1e`, `_5e3` and zero×exp on `_` are `allowed` as letter codes, accept witnesses of `number.code`, which is what D-61 and the page say; the hand entry under *Codes* of `unassigned-reserved.md` is gone, and the page gives `z_1e` and `z_5e3` as examples. Nothing parked on D-61.
- **Decision 2's search (autonomous, following the user's decision).** A resume's antecedent is the latest earlier number with the same marker and the same whole body (digits, exponent, percent, code letters, a digitless exponent, the calendar-ordinal reading), so `d=_7` after `d_7 … d_8` still finds code 7, and `d=_8` after `d_7` alone is `numberResumeUnbound`.
- **Item 3's reach (autonomous, following the page).** A written number with nothing after its marker symbol takes no ending letter, with or without a mark, a role letter or `-x` (`g+l`, `g+m`, `g#r`, `g_#l`, `=+l`); its ending is the mark (`g~+`). The rule is the word grammar's, so the failure is *no word* with the row's shape, not a rejection id.
- **Item 6's reach (autonomous, following the page).** *No comma between letters and digits* rejects a comma with a letter on one side and a digit on the other, in either order, written and spoken (`g_b,12`, `g_1,b`, `grebuthebadol`); a comma between two digits (`g_b1,2`) or two letters (`g_b,d`) stays. It follows that a code of two mixed fields whose seam is a digit and a letter (`g_a1,b2`) is no word either. The page's counter-example `z_b,12` is gone, since a form that does not parse cannot stand in a code span there.
- **Item 20's unit (autonomous, following the page; C2 builds it).** The amount is a `ra` / `ru` `/ɡ/` number right after a stock unit noun (`isUnitWord`'s test), on `/z/`, `/d/` or plain `/b/`; a count on any other noun hosts a `bl-` word as now, and `zol gral blragel` is untouched. The rejection stays `slotlessHost` (rule 4: its message already says it).
- **Items 21 and 22's site (autonomous, code shape; C2 builds it).** They are enforced on the parsed stem in `enforce-word.ts`, from rows in `measures.ts`; the spoken forms fall out of the stem. Whether they take one new rejection id or `noWord` rows is C2's to settle when it reads the file.
