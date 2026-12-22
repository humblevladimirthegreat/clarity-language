**Status:** IN PROGRESS, 2026-12-22, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1a (probe case 1, `zuwen vowurol.` / `? zuwen vowurol.` answers `yes`, item 15): C3, open.
- D1b (probe case 2, `zazozon vowurol thevumalazun bl_#22,7.` / `? zazozon vowurol h_#22,7.` answers `yes`, item 18): C1, open.
- D1c (probe cases 3 and 4 with `--terms at`, an `at(…)` term in both programs, item 19): C2, open.
- D2 (`reading.mjs 'zazozon werulal wal guzemel.'` puts `werulal` in the restrictor's occasions, item 23): C1, open.
- D3 (`realize -- view 'zazozon werulal wal guzemel.'` gives `trip: ok`, item 23): C1, open.
- D4 (`sweep -- --diff`: the `self asserted:unknown` lines of item 15 gone): C3, open.
- D5 (`engine-diff -- --diff`): every Part 1 cluster, checked at the phase's end, open.
- D6 (`npm test -- src/interpret/cli.test.ts`, item 16): C4, open.
- D7 (`npm test -- src/interpret/run.test.ts`, item 41): C6, open.
- D8 (`verify -- --changed`): every cluster, open.

Item 26 (C5) has no Done item of its own; D8 covers it.

- C1 (D1b, D2, D3; items 46, 18, 23): landable.
- C2 (D1c; item 19): landable.
- C3 (D1a, D4; item 15): landable.
- C4 (D6; item 16): landable.
- C5 (item 26): landable.
- C6 (D7; item 41): landable.

Forecast: about 55k of cluster context in all (C1 and C2 about 28k, C3 about 2k, C4 to C6 about 25k by `outline --cluster`), one phase, which matches `size` 1.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D1 case 2, D2, D3, D5, D8; items 46, 18, 23): `src/interpret/read-context.ts` (drop `tables` from `wordValues`, line 188; its calls at 298, 445, 538), `src/interpret/read-clauses.ts:21`, `src/interpret/read-terms.ts` (calls at 250, 275, 296, 298, 470, 658, 720, 731, 733, 745; the `/w/` restrictor branch near 405 to 420), `src/interpret/read.ts` (calls at 112, 749; `channelDate` near 264), `src/realize/frames-occasion.ts` (a `/w/` restrictor's occasion), their tests (`src/interpret/read.test.ts`, `src/realize/frames-occasion.test.ts`), and the restrictors row note (`src/grammar/restrictors/core.ts:17`) if the `/w/` occasion reading needs it.
2. C2 (D1 cases 3 and 4, D5, D8; item 19): `src/interpret/translate-say.ts` (`wrapOf` near 122, `channelFacts` near 261, the `uom` call near 323), `src/interpret/translate.test.ts`.
3. C3 (D1 case 1, D4, D5, D8; item 15): `src/interpret/self-answer.ts:124-129` and a test of `ask`.
4. C4 (D6, D8; item 16): `src/interpret/cli.ts` (`glossOf` near 260, `formatLog` near 293), `src/interpret/cli.test.ts`.
5. C5 (D8; item 26): `src/interpret/predicate-fns.ts:85`.
6. C6 (D7, D8; item 41): `src/interpret/run.ts` (near 401), `src/interpret/run.test.ts`, `src/assert.ts` (read only, `invariant`).

## Open files

none.

## Facts

- The story's line numbers for `wordValues`' calls have shifted: the current ones are under C1 above (20 matches of `wordValues` in `src/`, its declaration and imports included).

## Decisions settled

none yet.
