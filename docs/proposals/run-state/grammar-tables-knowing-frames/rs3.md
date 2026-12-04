# RS3: phase rows, already-still-yet.md

Rows in `src/grammar/residue/phase.ts`: one `phase` family row (the 3 class keys as its forms), 12 single rows for the `/h/` and `/th/` words, the set row `overlay.phasal.w` (12 members), and the closed word rule `retiredNotYet` (D-76). Coverage: `npm run grammar-rows -- --page already-still-yet.md` names 35 of 36 ids; `attitude×stance` waits on the `stance` family row's `textCites` (KN1). Every witness of M4 was rechecked on the fork and held.

## Differences

### Already and still (`#already-still-not-yet-no-longer`) and Ever and never (`#ever-never`)

1. **"For *has never*, use `hal` (*never*) alone, with no `havem`."** (line 166; also line 15, "for *has never*, you use *never* alone"). Repro: `node scripts/parse.mjs --check-lexicon 'zazozon havem vazuvol hal.'` printed `z-Azozon | h-already | v-swim | h-never` (accepted, no error). The parser reads `havem` with `hal` as a plain stack. Both sentences are `prose.pending`. Not settled: advice or a ban.

### How far a change has come (`#stage-of-change`)

2. **The page gives each of the four words a meaning; the solver has no row for the phase frame.** Repro: `node scripts/reading.mjs probe FILE` with `zazozon havem vowurol.` / `zazozon thelor vowurol.` / `zazozon dogozel wawum guzemel vayebel.` printed `left t:0.0 noRow overlay:phasal:h`, `noRow overlay:phasal:th`, `noRow slot:adj`. The rows carry no `solve`, and the family row no `wrap` or `composesWith`. Not acted on (decision 4).
