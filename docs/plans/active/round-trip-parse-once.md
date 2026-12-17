**Status:** IN PROGRESS, 2026-12-17, phase 1 (Definition of Done holds; this handoff is removed in the next commit).

## Work map

- D1 (before: `engine-diff --save --reuse`, `tmp/scratch/rt-dump.ts`, `rt-before.json`, wall time and peak memory): C0, holds.
- D2 (each repeated parse or spell served, or why it stays): C1, C2, holds.
- D3 (every memo bounded, with its three tests): C1, C2, holds.
- D4 (after: `rt-after.json`, `cmp` prints nothing, wall time and peak memory beside the earlier ones): C3, holds.
- D5 (`npm run engine-diff -- --diff`, no difference): C3, holds.
- D6 (`npm run round-trip -- --check`): C3, holds.
- D7 (`npm run round-trip -- --variants --check`): C3, holds.
- D8 (`npm test`): C3, holds.

## Done items that hold

- D1: phase 1. The start baseline ran with `--harness` (the engine-diff save, of the fork `203a21d1b`). `npx --no-install tsx tmp/scratch/rt-dump.ts > tmp/scratch/rt-before.json`: wall 79 s, `maxRSS` 1484304 KB (load about 5 to 11, the baseline running beside it).
- D2: phase 1, C1 and C2. Served: the index's `corpusParse` serves a doc turn's log parse (`plainParse`), its `sameText` read and its single-line `checkLine`; the log's second parse (`speakers`) is the first with `resolve.speakers` (`oneTurnParse`); `variantOf`'s `morphGlossLine` takes its turn's parse; an original's gloss takes its `corpusParse`; `spell` is made once per gloss, `phrase` and `before`; a text's canonical readings once (`canonicalText`), which serves `sameAsOriginal` and the `different` path. Stays, each once: a variant text's parse in its trip (`canonicalText`, and `checkLine` on a line no earlier gloss spelled), since holding the turn's parse from the variant corpus's build to its trip would grow with the variant corpus; a realized text that differs from its source, read once for idempotence (a new text); `absorbsCall`'s parse, which a one-turn log never makes.
- D3: phase 1. Tests: `src/parse/corpus-parse.test.ts`, `src/round-trip/variants.test.ts` (one turn's parse), `src/interpret/reply.test.ts` (spell and checkLine), `src/interpret/equal.test.ts` (`canonicalText`).
- D4: phase 1. `rt-after.json`: `cmp` prints nothing; wall 38 s, `maxRSS` 1601704 KB (load about 7 to 11). A CPU profile of the dump fell from 108 s sampled to 37 s.
- D5: phase 1, `engine-diff --diff`: 0 differences.
- D6: phase 1, `round-trip --check`: ok 2472 → 2472, 25 s.
- D7: phase 1, `round-trip --variants --check`: ok 6890 → 6890, 39 s.
- D8: phase 1, the full `verify` (its test job): PASS.

## Closed files

- `src/parse/corpus-parse.ts`
- `src/parse/corpus-parse.test.ts`
- `src/interpret/log.ts`
- `src/round-trip/corpus.ts`
- `src/round-trip/variants.ts`
- `src/round-trip/variants.test.ts`
- `src/interpret/reply.ts`
- `src/interpret/reply.test.ts`
- `src/interpret/equal.ts`
- `src/interpret/equal.test.ts`
- `src/round-trip/round-trip.ts`

## Clusters left

None.

## Open files

None.

## Facts

- Profile of the dump (`node --import tsx --cpu-prof`, 108 s sampled): `parseWithTables` 68 s inclusive; `variantOf` 36.5 (`readTurn` and `morphGlossLine` 22.6 over all callers); `readTurn` 28.5 (`reread` 12.3); `spell` 23.9 (`glossToAgeben` 13.0, `checkLine` 9.4, `collectAmbiguity` 1.9); `sameReadings` 15.2; `sameText` 6.1; `sameAsOriginal` 10.6; `corpusParse` 4.3.
- `speakers` reaches only `resolve` (`parse-core.ts` `parseIn`), which uses it in `carriedFrames` (`carry.ts:165`, one key per speaker) and sets `resolve.speakers`; the reader's `speakerOf` and point-back links compare speakers only. With one speaker the parse with `speakers` is the parse without them plus `resolve.speakers`.
- `buildLog` on one turn: `appendTurn` parses `closed(text)` with no options (a rejection or no sentence rejects the turn), then `reread` parses the same transcript with `speakers` all `"A"` and reads that parse.

## Decisions settled

- The means (autonomous: code only, output unchanged and checked by the dump): one parse per turn through a `parse` option on `buildLog` that `readTurn` alone sets, so the log's rules stay in `log.ts`; process memos only of strings and verdicts (`spell`'s result, a text's canonical readings); a doc text's parse taken from `corpusParse` only by a peek, so no variant text enters it; no parse or reading held past one turn's read.
