# Handoff: rulings-numbers-special-values

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: every item is settled on its row, page and engine, the views are regenerated and the stamps confirmed. What is left is the landing (cluster C4).

**Story:** `rulings-numbers-special-values.md`; design `grammar-rulings.md#numbers` (items 11 to 19) and `grammar-rulings.md#how`.

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every repro line ran first; already-settled items recorded | preflight | holds |
| D2 | item 11, `g+0e0` and its kin `allowed` | C1 | holds |
| D3 | item 13, `g#0e-1` | C1 | holds as the user's decision 1 (a) settled it: accepted, nothing rejected |
| D4 | item 14, `yrumowul.` | C1 | holds: `allowed` |
| D5 | item 15, the `/x/` zero-exponent overlays | C1 | holds: `xromowal` and `x±0eK` `allowed`, `x±0e` and `x±0e-` `closed` (D-96) |
| D6 | item 16, `yruwal.` and its kin | C1 | holds: `allowed` |
| D7 | item 17, `yrawan.` and `yrawar.` | C1 | holds: `allowed` |
| D8 | item 18, `xrawal` and its kin | C1 | holds: `closed` (D-97) |
| D9 | item 19, `xruewal` and `x#_e` | C1 | holds: `closed` (D-61 widened; `x#_e` already rejected, D-92) |
| D10 | `grammar-rows -- --check` passes, `unassigned-rows -- --write` leaves no diff | C2 | holds |
| D11 | each changed section's stamp confirmed | C2 | holds |
| D12 | `find.mjs --from REV` lists no broken doc example | C3 | holds: count 0 |
| D13 | `engine-diff -- --diff` shows only the items' changes | C3 | holds |
| D14 | the phase report names each item's rule; item 12 confirmed unchanged | C4 | open: the landing report names them, from **Decisions settled** |
| D15 | `npm run verify -- --changed` passes | C4 | open: check once more at the landing |
| D16 | `npm run build` is clean | C4 | open: the full verify's build job had one failure, since fixed; check at the landing |

## Done items that hold

- D1: the preflight's repro, in the commit *preflight handoff* of this branch.
- D2, D3, D4, D5, D6, D7, D8, D9: phase 1, the commits `rulings-numbers-special-values C1: …` and `rulings-numbers-special-values: decide …`; `npm run grammar-rows -- --check src/grammar/numbers/special-values.ts` gives 9 rows, 0 findings, and `npm test -- src/parse/invalid-forms.test.ts src/grammar/check.test.ts` passes.
- D10: `npm run grammar-rows -- --check` over `src/grammar/numbers/` and `src/grammar/numeric-prefixes.ts`, 113 rows, 0 findings; a second `unassigned-rows -- --write` left no diff.
- D11: `--confirm` on `special-values.md#special-values`, `#special-number-as-discourse` and `#zero-exponent`; `grammar-rows -- --render` says up to date.
- D12: `node scripts/find.mjs --from 56b19734a --count` printed 0.
- D13: `engine-diff -- --diff` listed 37 `realize: removed` lines, each a variant on a spelling now rejected (`rue` with a digitless exponent, the `/x/` amounts), and 9 `sub: added` lines, substitutions into the page's new example `xromowal zazozon vayebel.`; nothing else.

## Closed files

`src/grammar/numbers/special-values.ts`, `src/grammar/ids.generated.ts`, `src/parse/enforce-word.ts`, `src/parse/invalid-forms.test.ts`, `docs/grammar/advanced/special-values.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`, `docs/backlog/agent-decisions.tsv`, `src/round-trip/variant-ratchet-ok.txt`.

## Clusters left

1. **C4, the landing** (D14, D15, D16): append the follow-up under **Facts** to `docs/backlog/follow-ups.md`; run `npm run verify -- --since main` (or the full `verify`) and `npm run build` if the verify does not build; then land the story per `conducting.md#a-plan-that-lands`, the report naming each item's rule from **Decisions settled**. No source file is left to edit.

## Open files

None: no file is open.

## Facts

- **The phase's full verify** failed on two things, both fixed after it and checked by their own commands, with no second full verify: the read-by block of `special-values.md` (`npm run page-readers -- --write`) and `src/parse/construction-registry.test.ts` (a cite anchor must be a heading id: the struck point's row cites `special-values.md#ordinal-rank-annihilated-0e`, not the `<a id>` `rank-annihilated`).
- **New rows** in `special-values.ts`: `number.reserved.discourseZeroAmount` (rejection `discourseZeroAmount`, D-96), `number.reserved.discourseAmountLandmark` (rejection `discourseAmountLandmark`, D-97), `number.reserved.negativeLabelSpecial` (rejection `specialValueMarker`, D-61); each runs from `enforceWord` on a free number. The last design decision is D-97.
- **Ledger lines:** `rulings-numbers-special-values-1` to `-6`, none flagged.
- **Follow-up to append** (one item): a label below zero still parses with a mantissa of 2 or more before an exponent (`g_-3e`, `g_-5e3`) and as a numeric prefix with a digitless exponent (`zruewaxobewom`), though D-61 gives a label no exponent; `number.reserved.negativeLabelSpecial` covers only a body with no digit group, and `numeric-prefixes.ts` has no twin row.
- **The variant ratchet** was lowered (`npm run round-trip -- --variants --lower`: ok 7053 → 7040, 25 new, 38 gone); the 25 new are variants of pages earlier stories changed.

## Decisions settled

- **Decision 1, a rank with a zero mantissa and an exponent with digits (items 11 and 13).** The user's, 2026-12-16: (a). Every `#0eK` stays accepted with the generation reading; `g#0e0` and `g#0e-1` are accept witnesses of `number.exp.zero`, and item 13 rejects nothing.
- **O1, item 11's amounts** (rule 3). Autonomous, *Stated by an owner*: `special-values.md#zero-exponent` already reads `+0eK` as zero measured to the 10ᴷ place, so `g+0e0`, `v+0e0`, `h+0e0` and `y+0e0` are accept witnesses and the section names K = 0.
- **Item 12:** already settled (D-94); confirmed unchanged, every `±0eK` is accepted.
- **O2, item 14** (rule 3). Review later, high: ledger line 1.
- **O3, item 15** (rule 3). Review later, medium: ledger line 2. Its `x#0e` part was low at preflight; the owner raised it to medium without a researcher, on the fact the preflight named as settling it: the hook `ur` drops the point just made, and `xromowal` marks the point it opens.
- **O4, item 16** (rule 3). Review later, medium: ledger line 3.
- **O5, item 17** (rule 3). Review later, medium: ledger line 4.
- **O6, item 18** (rule 3). Review later, medium: ledger line 5.
- **O7, item 19** (rule 3, and rule 4 for the id). Review later, high: ledger line 6. `x#_e` was already settled (D-92).
