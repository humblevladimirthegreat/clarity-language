---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "reader-dropped-words",
    "reader-classification-keys"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make two gloss labels agree with the parser: the act-word rows of the morph gloss's header table, and the mind map's label for a hook word, which today ignores the word's place in the sentence.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`shared-interpretation.md` P1): "the header table of `src/parse/morph-gloss.ts` (line 12) glosses `yol` as `y-question`, but `FORCE_JOB` has `o` = command (speech-moves.md: `yol` command); bring the row in line."
- 2026-12-07 (`mind-map-view.md` P4): "`om` glosses as `rather.open` everywhere through `senseLabel` (`src/parse/morph-gloss-labels.ts`), where a reader of `zodozel zogozel zal om bahelan vowurol.` expects *of*."

**State at the refill (2026-12-08):** `node scripts/parse.mjs --check-lexicon` glosses `yol` `y-command`, `yom` `y-request`, `yem` `y-soft-question`, `yor` `y-command-for-now`, `yer` `y-working-question`; the header comment of `src/parse/morph-gloss.ts` (lines 12 and 13) still has the `o` and `e` labels swapped on both rows (`yol` `y-question`, `yom` `y-soft-question`, `yem` `y-request`, `yor` `y-working-question`, `yer` `y-command-for-now`). The parser's morph line for `zodozel zogozel zal om bahelan vowurol.` glosses `om bahelan` as `[used-by | b-Ahelan]` (`HOOK_EXTRA_NOUN`, `src/parse/morph-gloss-tables.ts` line 150), but `npm run -s mind-map -- 'zodozel zogozel zal om bahelan vowurol.'` prints `shared detail om (rather.open)`: `glossOf` in `src/mind-map/build.ts` (line 93) calls `senseLabel(word, tables)` with an empty context, so it falls back to the isolated `om` row (`rather.open`, `morph-gloss-tables.ts` line 122).

**The change.**

1. In the header comment of `src/parse/morph-gloss.ts`, rewrite the `-m` and `-r` act-word rows so each label is the one `--check-lexicon` prints today (list above); a comment change only.
2. In `src/mind-map/build.ts` `glossOf`, give the word its in-sentence context, so a node's gloss is the label the morph line prints for that word (`used-by` for `om` here). Take it from the morph gloss's own per-word pass (`morphGlossWords` or the `ctxByIndex` of `analyzeLine`, `src/parse/morph-gloss.ts` lines 169 and 279) for the utterance, matched by word index, rather than rebuilding the hook context in the map; the map then never disagrees with `parse.mjs`. The item's *of* is not adopted: which English word a hook with an extra noun shows is the gloss table's choice (`HOOK_EXTRA_NOUN`), not the map's. A word with no context (isolated) keeps `senseLabel`.
3. Add a case to `src/mind-map/build.test.ts`: the shared detail of `zodozel zogozel zal om bahelan vowurol.` glosses `used-by`, not `rather.open`.

**Files:** `src/parse/morph-gloss.ts`, `src/mind-map/build.ts`, `src/mind-map/build.test.ts`.

**Definition of Done:** `npm test -- src/mind-map/build.test.ts src/mind-map/cli.test.ts src/parse/morph-gloss.test.ts` passes; `npm run -s mind-map -- 'zodozel zogozel zal om bahelan vowurol.'` prints `shared detail om (used-by)` (today `shared detail om (rather.open) +1`); `npm run verify -- --changed` passes.
