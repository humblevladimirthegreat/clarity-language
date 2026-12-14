# Rulings for the numbers

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-numbers.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-sakes-restrictors-rulings.md` does for the batch before it. Item 12 is settled (2026-12-10); none other is.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-numbers/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-numbers`; the **Differences** of `S1.md` to `S4.md`, `R1.md` to `R6.md`, `E1.md`, `E2.md`), `grammar-tables-leftovers.md` (which lists the rules still in code and the fields they need), [grammar tables](../../../meta/grammar-tables.md), `src/grammar/numbers/`, [unassigned-reserved.md](../../../meta/unassigned-reserved.md).

## Problem

The batch moved the numbers family onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes.

Repro lines run `npx --no-install tsx tmp/scratch/rej.ts SENTENCE…`, the rejection probe (`parseWithTables` on `loadDefaultTables()`; it prints the `ConstructionError`'s rejection id, `no id` with the message for another error, or `accepted`; its source is in the plan's notes, `git show C^:docs/plans/active/grammar-tables-numbers.md`), or `node scripts/parse.mjs --check-lexicon` for a gloss.

## Sketch

By page and H3.

### number-markers.md

1. **Number endings** (`#number-endings`). No sentence states `numberResumeUnbound` outright: the row `numberResumeUnbound` cites the `=` table row (*at least one digit*) and "With no digits, `-r` is not a resume."; nothing says a number `-r` with digits and nothing earlier to resume fails. A cite gap, ruled `allowed` by the conductor.
2. **Number endings**. A resume needs the same marker but not the same digits. `rej.ts 'zazozon d_7 vayebel. zalazun d=_8 vayebel.'` → `accepted`; `'zazozon dragel vayebel. zalazun d=_3 vayebel.'` → `numberResumeUnbound`. The page's examples repeat the digits; no sentence says whether they must match.
3. **Body** (`#body`), *A word with no digits stops at the marker symbol.* (`prose.pending`). `rej.ts 'zalazun g+l vayebel.'` → `accepted`; `parse.mjs --check-lexicon 'g+l'` → `g-more-than-one.short`.
4. **Writing style** (`#writing-style`), *A number built onto a content root is always spelled out …* (`prose.pending`). The rule is the numeric prefixes' (`numeric.spelledBody`, `numeric-prefixes.ts`); a cite on that row would back it.
5. **Letter codes** (`#letter-codes`), D-61. The hand entry of § *Numbers — free forms*, *Codes*, keeps `_e`, `_1e`, `_5e3` and zero×exp as closed; the parser reads them as letter codes. `rej.ts 'zazozon debebul g_1e vozedal.'` → `accepted` (trace `number.code`, `number.marker.label`). Consistent with "In a code, `e` is always the vowel letter", so it may be the entry's wording, not an engine gap.
6. **Letter codes**, *No comma between letters and digits … (`z_b12`, not `z_b,12`)* (`prose.pending`). `rej.ts 'zazozon debebul g_b,12 vozedal.'` → `accepted`.
7. **Letter codes**, *A code with a letter always shows its ending by a mark: `z_nl` is `-l`, …* (`prose.pending`). The parser reads the final `l` as a letter of the code and takes a code with no mark. `parse.mjs --check-lexicon 'g_n' 'g_nl' 'g@_nl'` → `g-_n`, `g-_nl`, `g-_nl.named`; `rej.ts 'zazozon debebul g_n vozedal.'` → `accepted`.

### number-roles.md

8. **Number as degree** (`#number-as-degree`). The hand entry kept for its `w#N` clause (*Number markers on `/w/`, `/th/`, and stacks*): `w#N` outside the single-name `zol` / `zuol` frame raises `degreePlaceShape`, the comparatives family's id, not `degreeNumber`. `rej.ts 'zazozon zalazun zol wrodol gelazem.'` → `degreePlaceShape`.

### stacked-markers.md

9. **From the end** (`#from-the-end-end-relative-ordinal-marker-uo`), line 38, *so the number takes no exponent* (`prose.pending`). `rej.ts 'zanal g#-2e3 vuzuvem.'` → `accepted`. Only a digitless exponent on `ruo` is rejected (`specialValueMarker`).
10. **Stacked markers** (`#stacked-markers`). The old hand entry wrote `rao` as `+_` and `rae` as `+#`; the page's memory aid (*`e` is the label marker, `a` the amount marker, and `o` the rank marker*) makes `rao` `+#` and `rae` `+_`. Every order is no word (`g+_1`, `g+#1`, `graobal`, `graebal`), so the rows `number.reserved.stackRao` and `stackRae` hold either way, and their notes name no symbol.

### special-values.md

11. **Zero × exponent** (`#zero-exponent`), hand entry *Mantissa `0` + named exp `0`*: `rej.ts 'zazozon g+0e0 vayebel.'` → `accepted`; also `v+0e0`, `h+0e0`, `y+0e0`, `g#0e0`. The free `+0e0` now reads as zero measured to the ones place. Before a root it is `numeric.reserved.zeroAtMagnitude`, a gap the one prefix rule names: it stays a gap with the other prefix `e0` bodies.
12. **Zero × exponent**, hand entry *Other `±0eN`*: settled by `simplify-numbers-magnitude-and-spelling`. Every `±0eK` reads literally, as zero measured to the 10^K place ([zero × exponent](../../../grammar/advanced/special-values.md#zero-exponent)), and the row `numeric.reserved.wipeAtScale` became that reading.
13. **Zero × exponent**, line 390, *only amounts (`ra`, `ru`) take `±0e-1`* (`prose.pending`). `rej.ts 'zazozon g#0e-1 vayebel.'` → `accepted` (`g-#-0e-1`; spoken `growubayamol` too).
14. **Zero × exponent**, hand entry *Overlay `/y/` — zero-exp* (no cheer job): `rej.ts 'yrumowul.'` → `accepted` (`y---0e-`).
15. **Zero × exponent**, hand entries *Overlay `/x/`* 3 and 4: `rej.ts 'xramowal zazozon vayebel.' 'xromowal zazozon vayebel.'` → `accepted`; also `xrawubayamol`, `xruwubayamol`.
16. **Special values** (`#special-values`), hand entry *Overlay `/y/`* 1 (open): `rej.ts 'yruwal.'` → `accepted` (`y-minus-infinity`); also `y-e.`, `yruwam.`, `y~-e.`.
17. **Special values**, hand entry *Overlay `/y/`* 3: `rej.ts 'yrawan.'` → `accepted` (`y-plus-infinity.named`); `'yrawar.'` → `numberResumeUnbound`, but `'zazozon grawal vayebel. yrawar.'` → `accepted`.
18. **Special values**, hand entry *Overlay `/x/`* 1: `rej.ts 'xrawal zazozon vayebel.'` → `accepted` (`x-plus-infinity`); also `x+e`, `xruwal`, `x-e`.
19. **Special values**, hand entry *Overlay `/x/`* 2 (its `rue` half, kept by hand): `rej.ts 'xruewal zazozon vayebel.'` → `accepted` (`x-negative-label`); also `x#_e`.

### measures-and-percent.md

20. **Measure phrases** (`#measure-phrases`), *The amount itself hosts nothing, so no `bl-` word comes after it.* The engine rejects a `bl-` word only after an amount on a hosted `/b/` (`slotlessHost`); an amount on a `/z/`, `/d/` or plain `/b/` unit hosts one as any `/ɡ/` does. `rej.ts 'zazozon duberem grazal blalazun varal.' 'zazozon bozerom gradol blalazun vowurol.'` → `accepted`, `accepted`. The row's witnesses stay on hosted amounts.
21. **Percent and percentage points** (`#percent-and-percentage-points`), *Only a `ra` or `ru` number takes `yo` or `yu`.* (`prose.pending`). `rej.ts 'zogozelx g#25% vehohel.' 'zogozelx grodozayol vehohel.'` → `accepted`, `accepted` (`g-#-25yo`).
22. **Percent and percentage points**, *…you leave the exponent syllables `wa` and `wu` off it.* `rej.ts 'zogozelx g+2e3% vehohel.'` → `accepted` (`g-2e3yo`).

Not a difference, but no row can state it: the two absolutes of `measures-and-percent.md#fractions` (line 201) are `prose.pending`, since the fraction reading comes from the gloss and the reader and no construction id names a fraction.
