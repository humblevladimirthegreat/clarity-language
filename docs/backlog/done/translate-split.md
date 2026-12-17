---
{
  "epic": "hygiene.md",
  "after": [
    "rulings-knowing-frames"
  ],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "split",
  "audit": "auto"
}
---
Split `src/interpret/translate.ts` below the 1500-line ceiling: move its free *Reading steps* functions to a new `src/interpret/translate-steps.ts`, and ten helper methods of `Translator.body` to a new `src/interpret/translate-body.ts` as functions, both with `move-decl`.

**Findings:**

- `source-size: src/interpret/translate.ts:1501: 1696 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

## Evidence

Measured for `optimization-refill-2026-12-16` (`S1.md`, `translate-split`); the story waits for `rulings-knowing-frames`, which moves code into the same file, so re-measure every line number below before moving.

- Banners (`npm run -s deps -- src/interpret/translate.ts`): `head 1-48 · The program 49-195 · Terms 196-422 · Rules 423-460 · Readings 461-1402 · After the readings 1403-1522 · Reading steps 1523-1696`; `class Translator` is 122-1521.
- **Reading steps** (free functions `carriedChannelOf` through `readingParts`, 12 declarations, about 155 lines): `npm run -s deps -- --split src/interpret/translate.ts "src/interpret/translate-steps.ts:1523-1678"` gave no cycles and no load-time reads across files; the new file takes only the types `Head`, `HeadShape` from `translate.ts`. `readingParts` has 4 outside importers: `translate-conditions.ts`, `translate-links.ts`, `translate-sake.ts`, `translate-say.ts`.
- **The body's helpers** (methods `deniedLists` through `restrictorMark`, and `headAgainst`, `memberRules`, `open`; 10 methods, about 215 lines): each is called only as `this.NAME(` from `body` and from each other, and none is named in `src/interpret/solve-fns.ts` (which names `asOne`, `body`, `claim`, `finish`, `firstMention`, `members`, `ranked`, `sharedDetails`, `term`, `verbJoin`, which stay). `Translator.headRules` is refused by `move-decl` (a `{@link Translator.headRules}` in the doc comment of `type HeadShape`), so it stays in the class.

## The change

1. Re-run `npm run -s deps -- src/interpret/translate.ts` and the `--split` check on the *Reading steps* banner's range as it stands; add any new free function under that banner to the list below.
2. Dry-run, then run: `npm run -s move-decl -- src/interpret/translate.ts carriedChannelOf,sayDataOver,frameCombinationWhy,mayCombinationClash,mayOverOf,denies,noJoinRow,zoneNoRow,lit,headRule,rowHead,readingParts src/interpret/translate-steps.ts`. Carry the `// ── Reading steps ──` banner to the new file by hand, and give it a leading doc comment (the free steps a reading's translation calls: row combinations, heads' rows, and the accounting guard's inventory `readingParts`).
3. Dry-run, then run: `npm run -s move-decl -- src/interpret/translate.ts --method Translator.deniedLists,Translator.orGate,Translator.universalBody,Translator.wholeDenial,Translator.bodyZone,Translator.restrictorBody,Translator.restrictorMark,Translator.headAgainst,Translator.memberRules,Translator.open src/interpret/translate-body.ts` (`open` is imported as `translatorOpen`). Give the new file a leading doc comment (the helpers `Translator.body` writes a reading's rules with: denial lists, *or* gates, universals, restrictors, zones, members; each takes the translator as `tr`).
4. Leave every method `solve-fns.ts` names, and `headRules`, in the class. Never edit a moved body beyond the signature, call-site and `this` lines `move-decl` writes. Never re-export a moved name from `translate.ts`. The test title at `src/interpret/translate-rows.test.ts` that names `Translator.open` may be reworded to `open (translate-body.ts)`, a test-name change only.

`translate.ts` drops to about 1325 lines.

## Files

`src/interpret/translate.ts`, new `src/interpret/translate-steps.ts`, new `src/interpret/translate-body.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-say.ts` (import lines only).

## Definition of Done

- `npm run engine-diff -- --save --reuse` before the move.
- `npm run -s deps -- --check-move HEAD:src/interpret/translate.ts src/interpret/translate.ts src/interpret/translate-steps.ts src/interpret/translate-body.ts`: only the signature, call-site and `this` lines of the moved methods differ.
- `npm run -s hygiene -- --check source-size` lists no file of this story.
- `npm run engine-diff -- --diff` shows no difference.
- `npm run round-trip -- --check` shows no change.
- `npm test` passes (it includes `src/browser-entries.test.ts`; `translate.ts` is reached by `src/interpret/browser.ts`).
- `npm run verify -- --changed` passes.
