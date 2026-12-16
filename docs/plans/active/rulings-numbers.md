# Handoff: rulings-numbers

**Status:** IN PROGRESS, 2026-12-16, phase 1 preflight: mapped, no edit made, parked on item 7 ([decisions for the user](#decisions-for-the-user)).

Story `rulings-numbers.md`, epic section `grammar-rulings.md#numbers`, worked as `grammar-rulings.md#how` says. The start baseline and the `engine-diff` record are saved (`verify --baseline --reuse --snapshot --harness`, both reused from the shared store for `3acbd92f3197`, the branch's fork).

## Work map

Every repro line ran on 2026-12-16 at `3acbd92f3`, batched per tool. None is already settled by its repro; item 9's page half is.

`npm run -s rejection-of` (one call):

```
accept #4a5c7c26c9ca	zazozon d_7 vayebel. zalazun d=_8 vayebel.          (decision 2)
reject numberResumeUnbound	zazozon dragel vayebel. zalazun d=_3 vayebel.  (decision 2)
accept #53fc0161d6b0	zalazun g+l vayebel.                                (item 3)
accept …g-_1e… / …g-_e… / …g-_5e3…	zazozon debebul g_1e|g_e|g_5e3 vozedal.  (item 5)
accept …g-_b,12…	zazozon debebul g_b,12 vozedal.                         (item 6)
accept …g-_n…	zazozon debebul g_n vozedal.                               (item 7)
reject degreePlaceShape	zazozon w#3 gelazem.                              (item 8)
accept #218a0ad721f7	zazozon zol w#3 gelazem.                            (item 8)
accept [z-book | g-#--2e3] | v-exist	zanal g#-2e3 vuzuvem.               (item 9)
accept #9f98fd6af0ad	zazozon duberem grazal blalazun varal.              (item 20)
accept #ad7c1b7f9192	zazozon bozerom gradol blalazun vowurol.            (item 20)
accept …g-#-25yo… / …g-#-25yo.spelled…	zogozelx g#25% | grodozayol vehohel. (item 21)
accept …g-2e3yo…	zogozelx g+2e3% vehohel.                                (item 22)
```

`node scripts/parse.mjs --check-lexicon` (one call): `g_0e` → `g-_0e`, `g_0e0` → `g-_0e0` (item 5, zero×exp, read as codes); `g+l` → `g-more-than-one.short`, `g+m` → `g-more-than-one.about.short`, `g#l` → `g-some-rank.short`, `g-l` → `g-negative-unspecified.short`, `g+3m` → `g-three.about.short` (item 3: the word grammar takes a written ending letter after a shorthand body); `g_l` → `g-_l`, `g_m` → `g-_m`, `g_nl` → `g-_nl`, `g_12m` → `g-_12m`, `g@_n` → `g-_n.named`, `g_nl … g=_nl` → `g-←_nl` (item 7: a final letter of a code is a character); `g_1,b` → `g-_1,b`, `g_12,b`, `g_b,d`, `g_b1,2` all parse (item 6); `duberem grazal blalazun` → `[d-gram | [g-five | bl-Alazun]]`, and `danal gragel blalazun` → `[d-book | [g-three | bl-Alazun]]` (item 20: any `/ɡ/` number hosts a `bl-` word). `node scripts/reading.mjs probe` on the item 5 codes: no clash.

Doc examples measured with `node scripts/find.mjs --batch tmp/scratch/rn-queries.tsv --count` (the file is untracked; its queries are under **Facts**): item 3: 0; item 6: 1 (`number-markers.md:462`, `z_b,12`, the page's counter-example); item 20: 0 on a unit (the 3 hits of *amount then `bl-`* are `zol gral blragel`, comparatives, which stay); item 21: 0 (`wrogexezuyol` in `numeric-derivation.md:714` is a root ending in `yo`, no percent); item 22: 0; decision 2: 109 number words in `-r`, 22 of them shorthand with digits, to be checked by `find.mjs --from REV` after the change.

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every repro ran first; items already settled recorded | preflight | holds (above; item 9's page half already settled) |
| D2 | item 1: `#number-endings` states the unbound `-r`, `numberResumeUnbound` cites it | C1 | open |
| D3 | item 3: `g+l` rejected | C1 | open |
| D4 | item 4: `#writing-style` a further cite of `numeric.spelledBody` | C1 | open |
| D5 | item 5: `_e`, `_1e`, `_5e3` `allowed` or `closed` | C1 | open; review later, see **Decisions settled** |
| D6 | item 6: `g_b,12` rejected | C1 | open |
| D7 | item 7: a code with a letter and no mark rejected | C1 | **parked**, decision 1 |
| D8 | item 8: `w#N` outside the frame a reject witness of `degreePlaceShape`, `#number-as-degree` a further cite | C3 | open |
| D9 | item 9: `g#-2e3` an accept witness; `stacked-markers.md` no longer says *no exponent* | C3 | page half holds (line 73 says *no digitless exponent*, and `number.marker.ordinalEnd` cites it); witness open |
| D10 | item 20: `bl-` after an amount on a `/z/`, `/d/`, plain `/b/` unit rejected | C2 | open |
| D11 | item 21: a `#` number with `%` rejected, spoken too | C2 | open |
| D12 | item 22: `g+2e3%` rejected | C2 | open |
| D13 | decision 2 built: a resume repeats the digits | C1 | open |
| D14 | `grammar-rows --check` passes for the two paths; `unassigned-rows --write` no diff | each cluster, C4 | open |
| D15 | stamps confirmed for each section whose rows changed | each cluster | open |
| D16 | `find.mjs --from REV` lists no broken example | C4 | open; `REV` = the commit before the first parser change (today `3acbd92f3` plus the handoff commit) |
| D17 | `engine-diff --diff` shows only the settled items | C4 | open |
| D18 | report names each item's rule; item 10 confirmed unchanged | C3, last phase | open |
| D19 | `verify --changed` passes | each cluster | open |
| D20 | `npm run build` clean | C4 | open |

## Done items that hold

- D1: phase 1 preflight, the outputs above.

## Closed files

None.

## Clusters left

In order. Sizes from `npm run -s outline -- --cluster`.

1. **C1, number markers** (D2, D3, D4, D5, D6, D7, D13, with their share of D14, D15 and D19: items 1, 3, 4, 5, 6, 7, decision 2; about 75k). `src/grammar/numbers/markers.ts`, `docs/grammar/intermediate/number-markers.md`, `src/parse/word.peggy` with `src/generated/word-parser.js` and `.d.ts` (`npm run generate:word`), `src/parse/enforce-binding.ts`, `src/parse/resolve.ts` (the number binding, lines 54, 343, 966), `src/parse/enforce-bind-rows.ts`, `src/grammar/numeric-prefixes.ts` (item 4's cite on `numeric.spelledBody`, line 13, only), `docs/meta/unassigned-reserved.md` (item 5's hand entry under `### Codes (_)`, and the generated block), tests `src/parse/invalid-forms.test.ts`, `src/parse/enforce-bind-rows.test.ts`, `src/parse/resolve.test.ts`. Item 5 is its own commit with its ledger line. Item 7 waits on decision 1; nothing else in C1 depends on it.
2. **C2, measures and percent** (D10, D11, D12, with their share of D14, D15 and D19: items 20, 21, 22; about 50k). `src/grammar/numbers/measures.ts`, `docs/grammar/intermediate/measures-and-percent.md`, `src/parse/mark-context.ts` (`isAmountAt`, line 573, and the token choice at 494), `src/parse/enforce.ts` (`slotlessHost`, lines 280 and 342), `src/parse/enforce-word.ts` (items 21 and 22 on the parsed stem, beside `enforceThousandsGroups`, line 384), `src/interpret/value.ts` (`STOCK_UNIT_ROOTS`, line 159, if the parser must share it), `src/grammar/ids.generated.ts` and `sets.generated.ts` (`npm run grammar-sets`), tests `src/parse/invalid-forms.test.ts` if C1 left it open, else a test beside the engine file.
3. **C3, cites and witnesses** (D8, D9, D18's item 10, with their share of D14, D15 and D19: items 8, 9, 10; about 20k). `src/grammar/comparatives/arity.ts` (`reserved.degreePlaceShape`, line 11), `src/grammar/numbers/roles.ts` (`number.marker.ordinalEnd`, line 101; the comment at 193; `number.reserved.stackRao` and `stackRae`, lines 256 and 293, notes confirmed only), `docs/grammar/intermediate/number-roles.md` (`#number-as-degree`, line 239), `docs/grammar/advanced/stacked-markers.md` (confirm only).
4. **C4, close** (D14, D15, D16, D17, D18, D19, D20). `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `find.mjs --from REV`, `engine-diff --diff`, `npm run build`, the full `verify`; the report's per-item rules.

## Open files

None: no file is edited yet.

## Facts

- **Rows today.** `numberResumeUnbound` (`markers.ts:89`): `bind: { kind: "number", state: "unbound" }`, cites the `=` table row and *With no digits, `-r` is not a resume.*; its rejects already hold `zazozon dragel vayebel. zalazun d=_3 vayebel.`. `number.code` (`markers.ts:26`) already accepts `zazozon debebul g_1e vozedal.` and cites *In a code, `e` is always the vowel letter, never an exponent.* `number.reserved.codeExponent` (`markers.ts:240`, `closed`, D-61, `noWord`) rejects `g_e-`, `g_5%`, `g_5%*` and has `g_1e` as an accept. `slotlessHost` (`measures.ts:59`): `onFailure: { at: ["HostedB", "HostedOdo"], before: [{}] }`, `closed`, D-45. `number.percent` (`measures.ts:40`) is a trace mark with no rejection. `number.exp.landmark` (`special-values.ts:12`) is the model of a `word` row with reject witnesses the word grammar refuses (`grawayol`).
- **Pending verdicts to clear** (`prose.pending`): `markers.ts:396` (item 3), `:402` (item 4), `:407` (item 6), `:412` (item 7); `measures.ts:149` (item 21). Item 22's sentence and item 20's have no pending entry: item 20's is `slotlessHost`'s cite.
- **Engine sites.** `numberResumeUnbound` is raised by `enforceBindRow("numberResumeUnbound", bind)` in `src/parse/enforce-binding.ts:19` when `bind.antecedent` is unset; resolve builds the binding at `src/parse/resolve.ts:343` from an entry `{ kind: "number"; word; identity }` (line 54). `thousandsGroup` and `specialValueMarker` are thrown from `src/parse/enforce-word.ts:389` and `:395` on a `NumberStem` (`stem.marker`, `stem.groups[].mantissa`, `.exponentDigits`, `.code`, `stem.digitlessExp`). The reader's unit test is `isUnitWord` (`src/interpret/value.ts:165`): ending `m`, reading `ordinary`, a content family whose roots are in `STOCK_UNIT_ROOTS`.
- **The find queries** (TSV, label then flags): item 3 `--word 'raw=(th|bl|gl|[zdbvgwhxy])?[~@=]?(\+|-|#|\+-|#-|_-|_#)[lmnr]x?'`; item 6 `--word 'raw=.*_.*([a-z],[0-9]|[0-9],[a-z]).*'`; item 20 `--seq 'role=g,marker=\+|-|ra|ru' 'raw=bl.*'`; item 21 `--word 'marker=#|#-|ro|ruo,raw=.*%.*'`; item 22 `--word 'raw=.*[0-9]e-?[0-9]*%.*'`; decision 2 `--word 'family=number,ending=r'`.
- **Item 3's neighbour.** A written ending after digits (`g+3m`, and `v+0el` at `special-values.md:482`) is outside item 3's sentence (*A word with no digits stops at the marker symbol.*) and stays as it is.
- **Item 7's counts.** 25 doc examples hold a markless code with a letter, 3 of them ending in `l`, `m`, `n` or `r`; 21 hold a marked one.

## Decisions settled

- **Item 5 (review later, not yet committed; high).** `_e`, `_1e`, `_5e3` and zero×exp on `_` become `allowed`: the parser reads each as a letter code, which is what D-61 and the page say (*in a code, `e` is always the vowel letter*), and `number.code` already states it with `g_1e` as a witness. C1 removes the hand entry under `### Codes (_)` of `unassigned-reserved.md` and the stale comment at `markers.ts:238`, in a commit of its own named `rulings-numbers: decide letter codes with e (agent, high)`, with its ledger line. Nothing parks on D-61.
- **Decision 2's search (autonomous, following the user's decision).** A resume's antecedent is the latest earlier number with the same marker and the same digits (the whole body), so `d=_7` after `d_7 … d_8` still finds code 7, and `d=_8` after `d_7` alone finds nothing and is `numberResumeUnbound`.
- **Item 6's reach (autonomous, following the page).** *No comma between letters and digits* rejects a comma with a letter on one side and a digit on the other, in either order (`g_b,12`, `g_1,b`); a comma between two digits (`g_b1,2`) or two letters stays.
- **Item 20's unit (autonomous, following the page).** The amount is a `ra` / `ru` `/ɡ/` number right after a stock unit noun (`isUnitWord`'s test), on `/z/`, `/d/` or plain `/b/`; a count on any other noun hosts a `bl-` word as now, and `zol gral blragel` is untouched. The rejection stays `slotlessHost` (rule 4: its message already says it).
- **Items 21 and 22's site (autonomous, code shape).** They are enforced on the parsed stem in `enforce-word.ts`, from rows in `measures.ts`, so C2 shares no file with C1; the spoken forms fall out of the stem. Whether they take one new rejection id or `noWord` rows is C2's to settle when it reads the file.

## Decisions for the user

1. **Item 7: what a letter code with no mark is.** The story's Definition of Done says *a code with a letter and no mark for its ending is rejected*, by rule 1. The sentence it rests on (`number-markers.md#letter-codes`) reads: *A letter at the end of a code is a character, not the ending. A code with a letter always shows its ending by a mark: `z_nl` is `-l`, `z@_nl` is `-n`, `z=_nl` is `-r`.* Its own first example, `z_nl`, has no mark and is `-l`, as the ending-marks table gives *(none)* for `-l`. The parser does what the sentence says: `g_nl` → `g-_nl` (the code *nl*, `-l`), `g@_nl` → `g-_nl.named`, `g_12m` → `g-_12m` (the `m` a character, not `-m`), `g_n` → `g-_n`. So the sentence rules out no spelling the parser accepts, rule 1 has nothing to reject, and the item as written would reject `g_b12`, the section's own taught example and a witness of `number.code` (25 doc examples hold a markless code with a letter).
   - (a) Nothing is rejected. The sentence becomes a cite of `number.code`, with `g_nl`, `g@_nl` and `g_12m` as accept witnesses, and its `pending` verdict goes; the page gains *no mark is `-l`* in that sentence so it cannot be read as *a mark is required*. The Definition of Done item is met as *already in line*.
   - (b) A markless code that ends in `l`, `m`, `n` or `r` is rejected (`g_n`, `g_nl`, `g_12m`), since it looks like a written ending; the page's `z_nl` example goes, and such a code in `-l` has no shorthand and is spelled (`zrenulal`). 3 doc examples change.
   - (c) Every markless code with a letter is rejected, as the item reads word for word; `g_b12` and the section's table go to spelled forms, and 25 doc examples change.

   **Class:** blocking, Scope.
   **Recommendation (high):** (a). The page's own example makes no mark the `-l` ending, the parser already reads a final letter as a character, and (b) or (c) would take away the shorthand the section exists to teach.
