# RS1: residue, former and notional rows (`src/grammar/residue/core.ts`)

Rows written as the engines read them today; none of the differences below is acted on. Witnesses rechecked on the fork with one `--check-lexicon` batch: all as P1 found them.

## residue-and-former.md

### What is still in effect (#residue)

1. **The solver has no row for RESIDUE, alone or with a channel.** The page teaches `zalazun haram vudurul.` (*Alazun has left and is still gone*) and `zalazun thevum haram vudurul.`.
   Repro: `node scripts/reading.mjs probe` with `zalazun haram vudurul.` prints `left t:0.0 noRow overlay:residue:h`; with `zalazun thevum haram vudurul.`, `left noRow overlay:evidential:th` (M3).

### A pattern that used to hold (#former-climate)

2. **"Do not write `helam` right before `hual`: that spot holds the restrictor's list of occasions"** (and the Fix-it item 1 marked `lint: error`). The parser accepts it.
   Repro: `node scripts/parse.mjs --check-lexicon 'zazozon helam hual vozuyel.'` prints `z-Azozon | h-FORMER | h-always-except | v-sing`. Judged `pending` in the file's prose.
3. **The solver has no row for FORMER.** Repro: `node scripts/reading.mjs probe` with `zazozon hual vozuyel helam.` (and `zazozon vozuyel helam.`) prints `left t:0.0 noRow overlay:former_climate:h`; the bar `zazozon helam zol guzemel.` prints `left t:0.0 noRow slot:bar`.

## notional.md

### Follow-up endings (NOTIONAL) (#follow-up-endings-notional)

4. **`holder×notional` is named by no row** (`npm run grammar-rows -- --page notional.md`: `1 named by no row: pair holder×notional`). The family row's `holderSeam` does not name it (`namedIds`); the pair exception `{ over: "holder", under: "notional", rules: "noRow" }` is KN4's, in `knowing/holder.ts`. Not a page/engine difference; a coverage gap left to KN4.
