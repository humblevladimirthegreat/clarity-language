**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (C1 not yet committed).

## Work map

The drill run at preflight, after `forms-words-spelled-once` landed: `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS` row-driven; `parser.JOIN_BY_POS` 143 of 8034 differ, every one at `realize` (`gap noSpell`, 104 `lexReading:restrictor`, 17 `edge:force`, the rest `overlay:*`, `slot:*`, `lexReading:sake`), each a text with an `/h/` restrictor or time word. Cause, by probe: the drill's traded tables respell `parser.TIME_JOINS` (`recomposedPlaced`, `src/forms/drill.ts`) by cutting the role letter off by the code's length, so with `h` written `th` the member `ual` became `hual`, and `spellBuilt("hual")` gave `hhual`. The fix (cut the front as the trade spells it) makes `parser.JOIN_BY_POS` row-driven; no engine site was at fault.

- D1 (glosser sites read role letters through the code table, the handoff lists them): C1, open.
- D2 (role letters written inside words spelled through the code table, the handoff lists them): C1, open.
- D3 (the three sets row-driven, held-back members named): C1, open.
- D4 (`src/forms/drill-baseline.json` saved alone): C2, open.
- D5 (`src/parse/word.test.ts` passes unchanged): close, open.
- D6 (`npm run engine-diff -- --diff` zero differences): close, open.
- D7 (`npm run verify -- --changed` passes): close, open.

- C1 (D1, D2, D3): landable.
- C2 (D4): landable.

Forecast: one phase (C1 and C2 are small; the close is the full drill, `engine-diff --diff` and `verify`). The story's `size` is 2, which the trigger does not move.

## Done items that hold

- none yet.

## Closed files

- none yet.

## Clusters left

1. C1 (D1, D2, D3): `src/forms/drill.ts` (`recomposedPlaced`, the front cut by the trade's spelling), `src/forms/drill.test.ts` (a test that a role-letter trade with `h` written `th` keeps `parser.TIME_JOINS` as it is), `src/parse/gloss-inverse.ts` (`glossOne`'s `parseWords` call takes `tables.inventory`); the audit of the glosser and realizer sites, listed under **Facts**.
2. C2 (D4): `npm run forms -- --drill --save`, `src/forms/drill-baseline.json`, committed alone.

## Open files

- none.

## Facts

- The drill's trade for `parser.JOIN_BY_POS` cycles `z→b`, `b→d`, `d→g`, `g→h`, `h→th`, `th→v`, `v→w`, `w→z`, with `x` held back by `parser.LINKER_ENGLISH` (`dropStart`).

## Decisions settled

- none.
