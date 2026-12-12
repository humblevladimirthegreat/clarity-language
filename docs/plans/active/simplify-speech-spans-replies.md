# simplify-speech-spans-replies

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none.

## Work map

- D1: two polar words in a row: the same word twice insists, two different ones read as stacked acts (pages, `polar.ts`, the parser rule, the reader's polar answer). Cluster C1. Open.
- D2: the mention marker's adjacency taught with its reason. Cluster C2. Open.
- D3: short replies stated by owner, the seam word dropped as speaker-owned. Cluster C3. Open.
- D4: the notes and anchors of `src/grammar/spans/words.ts` (C2) and `src/grammar/fill-ask.ts` (C3) follow the pages. Open.
- D5: `design-decisions.md` (D-31) and `unassigned-reserved.md` record the changes. Cluster C4. Open.
- D6: `npm run engine-diff -- --diff` shows only the readings the settled decisions name. Phase end. Open.
- D7: `npm run verify -- --changed` passes. Each cluster. Open.
- D8: `npm run build` is clean. Phase end. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, polar pairs (D1), ~29k: `src/parse/enforce-structure.ts` (`enforceForcePair`, ~552-566), `src/parse/sentence-build.ts` (`impliedForceFromPolars`, ~936-940), `src/interpret/translate-links.ts` (`talkOf`, ~130-160), `src/parse/invalid-forms.test.ts` (~207-209), `src/parse/grammar/clause-rules.ts` (`leftEdgeTag` comment, ~110), `src/grammar/questions/polar.ts`, `docs/grammar/beginner/questions.md#polar-particle` (363-470), `docs/grammar/intermediate/polar-inventory.md` (40-354: answer-command, check-backs), `docs/grammar/intermediate/more-turn-words.md#insisting` (425-436, the intensity table's polar row).
2. C2, mention marker (D2, D4), ~10k: `docs/grammar/intermediate/spans-as-words.md#mention` (58-159), `src/grammar/spans/words.ts`.
3. C3, short replies by owner (D3, D4), ~16k: `docs/grammar/beginner/fill-ask-jobs.md#short-replies` (178-321), `src/grammar/fill-ask.ts`.
4. C4, records (D5): `docs/meta/design-decisions.md` (D-31 row, line 33), `docs/meta/unassigned-reserved.md` (polarOrder entry, ~459).
5. C5, phase-end checks (D6, D7, D8): `npm run engine-diff -- --diff` (start record saved by the `--harness` baseline), `npm run build`, full `verify`.

## Open files

None yet.

## Facts

- The parser already lexes any number of polar words on the left edge (`leftEdgeRule` item `Polar`, `leftEdgeTag` `AT_LEAST_ONE(Polar)`); only `enforceForcePair` raises `polarOrder` (`left.polars.length > 1`, or a polar word before the act word).
- The reader pushes one `polar` link (`edge:polar`) per polar word, in order (`edgeLinks`, `src/interpret/read.ts:840`); `talkOf` today lets every `ao` / `uo` link overwrite `out.answer`, so the last word would win.
- `impliedForceFromPolars` takes the turn's implied force (`yal` / `yam`) from the last polar word's ending.

## Decisions settled

1. Autonomous (following the grammar, `simplify-speech-spans.md#polar-doubling`): in a pair, only the first polar word gives the verdict (`talkOf`), and the turn's implied force follows the first word's ending; the second word goes to the notes.
2. Autonomous (stated by the epic): at most two polar words, with nothing between them (`yaol yalazun yuol.` and a third word still raise `polarOrder`); the same rule holds in a check-back (`yel yaol yuol.`), where the check-back asks about the first word.
