**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

- D1 (before: `engine-diff --save --reuse`, `tmp/scratch/rt-dump.ts`, `rt-before.json`, wall time and peak memory): C0, holds.
- D2 (each repeated parse or spell served, or why it stays): C1, C2, open.
- D3 (every memo bounded, with its three tests): C1, C2, open.
- D4 (after: `rt-after.json`, `cmp` prints nothing, wall time and peak memory beside the earlier ones): C3, open.
- D5 (`npm run engine-diff -- --diff`, no difference): C3, open.
- D6 (`npm run round-trip -- --check`): C3, open.
- D7 (`npm run round-trip -- --variants --check`): C3, open.
- D8 (`npm test`): C3, open.

## Done items that hold

- D1: phase 1. The start baseline ran with `--harness` (the engine-diff save, of the fork `203a21d1b`). `npx --no-install tsx tmp/scratch/rt-dump.ts > tmp/scratch/rt-before.json`: wall 79 s, `maxRSS` 1484304 KB (load about 5 to 11, the baseline running beside it).

## Closed files

None yet.

## Clusters left

1. C1 (D2, D3), one parse per turn: `src/parse/corpus-parse.ts` (`heldCorpusParse`, a peek that never inserts), `src/interpret/log.ts:75-80,154-202` (`LogOptions.parse`, the parse the log makes its two parses with; unset, `parseWithTables`), `src/round-trip/corpus.ts:40-61` (`readTurn` through one parse), `src/round-trip/variants.ts:95-107,134-141` (`variantOf` hands its turn's parse to `morphGlossLine`; the originals' glosses from `corpusParse`), with tests in a new `src/parse/corpus-parse.test.ts` and `src/round-trip/variants.test.ts`.
2. C2 (D2, D3), process memos of strings and verdicts: `src/interpret/reply.ts:37-80` (`spell` by gloss, `phrase` and `before`; `checkLine` from a held corpus parse), `src/interpret/equal.ts:38-61` (`canonicalText`, a text's canonical readings by text), `src/round-trip/round-trip.ts:105-129` (the `different` path reads through `canonicalText`), with tests in `src/interpret/reply.test.ts` and `src/interpret/equal.test.ts`.
3. C3 (D4 to D8 as listed: D4, D5, D6, D7, D8): the checks; no file of its own.

## Open files

None.

## Facts

- Profile of the dump (`node --import tsx --cpu-prof`, 108 s sampled): `parseWithTables` 68 s inclusive; `variantOf` 36.5 (`readTurn` and `morphGlossLine` 22.6 over all callers); `readTurn` 28.5 (`reread` 12.3); `spell` 23.9 (`glossToAgeben` 13.0, `checkLine` 9.4, `collectAmbiguity` 1.9); `sameReadings` 15.2; `sameText` 6.1; `sameAsOriginal` 10.6; `corpusParse` 4.3.
- `speakers` reaches only `resolve` (`parse-core.ts` `parseIn`), which uses it in `carriedFrames` (`carry.ts:165`, one key per speaker) and sets `resolve.speakers`; the reader's `speakerOf` and point-back links compare speakers only. With one speaker the parse with `speakers` is the parse without them plus `resolve.speakers`.
- `buildLog` on one turn: `appendTurn` parses `closed(text)` with no options (a rejection or no sentence rejects the turn), then `reread` parses the same transcript with `speakers` all `"A"` and reads that parse.

## Decisions settled

- The means (autonomous: code only, output unchanged and checked by the dump): one parse per turn through a `parse` option on `buildLog` that `readTurn` alone sets, so the log's rules stay in `log.ts`; process memos only of strings and verdicts (`spell`'s result, a text's canonical readings); a doc text's parse taken from `corpusParse` only by a peek, so no variant text enters it; no parse or reading held past one turn's read.
