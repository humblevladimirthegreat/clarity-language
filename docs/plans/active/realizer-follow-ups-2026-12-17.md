# realizer-follow-ups-2026-12-17: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

Every cluster but C7 shares no file with another, so C1 to C6 run as leaves at once; C7 is the owner's close after their merge. The round-trip ratchet files are registries, so only C7 edits them.

- D1 (Part 1, `reading.mjs` of the two sentences): C1, open.
- D2 (Part 1, `zwuzoguyor vowurol.` realizes): C1, open.
- D3 (Part 1, `npm test` of `read.test.ts`, `terms-pronoun.test.ts`): C1, open.
- D4 (Part 1, `engine-diff --diff`): C7, open.
- D5 (Part 2, `reading.mjs`: no `unread`, the `anaphor:landmark` link): C2, open.
- D6 (Part 2, `realize view`: `trip: ok` for each): C2, open.
- D7 (Part 2, `engine-diff --diff`): C7, open.
- D8 (Part 3, `realize view` shows `occasions`): C2, open.
- D9 (Part 3, `npm test -- src/parse/scope.test.ts`): C2, open.
- D10 (Part 3, `engine-diff --diff`): C7, open.
- D11 (Part 4, four `trip: ok`): C3, open.
- D12 (Part 4, `npm test` of `claim.test.ts`, `trip-cache.test.ts`): C3, open.
- D13 (Part 4, `engine-diff --diff`): C7, open.
- D14 (Part 5, `yel var zazozon` realized): C3, open.
- D15 (Part 5, `npm test` of `claim.test.ts`, `round-trip-ratchet.test.ts`): C3 and C7, open.
- D16 (Part 5, `engine-diff --diff`): C7, open.
- D17 (Part 6, no `gap:` for the three sentences): C1 (the new one after a name) and C4 (the two tone marks), open.
- D18 (Part 6, `npm test` of its five files): C1, C4 and C7, open.
- D19 (Part 6, `engine-diff --diff`): C7, open.
- D20 (Part 7, two `trip: ok`): C5, open.
- D21 (Part 7, `npm test` of its four files): C5 and C7, open.
- D22 (Part 7, `engine-diff --diff`): C7, open.
- D23 (Part 8, `trip: ok` for its three sentences): C6, open.
- D24 (Part 8, `npm test` of `terms-list.test.ts`, `details-range.test.ts`): C6, open.
- D25 (Part 8, `round-trip -- --variants --check`): C7, open.
- D26 (`npm run verify -- --changed`): C7, open.

- C1 (D1, D2, D3, D17, D18): landable.
- C2 (D5, D6, D8, D9): landable (the reader, parser and realizer halves and the `interpreter.md` sentence land together).
- C3 (D11, D12, D14, D15): landable (the `ask.fillAsk` row change and its realizer change land together; the post-merge `grammar-rows -- --render --write` refreshes any stamp).
- C4 (D17, D18): landable.
- C5 (D20, D21): landable.
- C6 (D23, D24): landable.
- C7 (D4, D7, D10, D13, D15, D16, D18, D19, D21, D22, D25, D26): landable.

**Forecast:** 2 phases, the story's `size`: phase 1 maps, runs C1 to C6 as six leaves at once (each about 10k to 30k of line ranges) and closes with C7 if its context allows; phase 2 is held for C7 or a leaf sent back. No resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D17, D18), Part 1 and Part 6 item 59 (reader: list hooks, join words, role pronouns; the new one after a name): `src/interpret/read-terms.ts` (`pronoun` about 25-117, `buildHeadTerm` 281-345, `adjDetail` 480, `itemTerm` 520, `hostOnJoin` 652), `src/interpret/read-context.ts` (`wordKey` 48-70, the `Ctx.shares` comment 267), `src/interpret/read.test.ts`, `src/realize/terms-pronoun.ts` (`pronounLeaf` 78-130), `src/realize/terms-pronoun.test.ts`. Reads, not edits: `src/interpret/read.ts` (`readHook` 399-404).
2. C2 (D5, D6, D8, D9), Parts 2 and 3 (reader frames; restrictor occasions): `src/interpret/read.ts` (`frameDetails` 71-75), `src/realize/frames-stance.ts` (`placeStanceWords`), `src/parse/scope.ts` (`restrictorOccasions` 505, `clauseFrames` 521-540, the restrictor frame 343 and 539), `src/parse/scope.test.ts`, `src/parse/resolve.ts` (the *Hooked-join point-back* section, about 1092-1196) or its split parts `src/parse/resolve-anaphor.ts`, `src/parse/resolve-pointers.ts`, `src/realize/frames-occasion.ts` (`restrictorPieces` 53-61), `docs/meta/interpreter.md` (its restrictor section), `src/interpret/read-frames.test.ts` (new). Reads, not edits: `src/parse/enforce-structure.ts` (462-483), `src/realize/claim.ts`.
3. C3 (D11, D12, D14, D15), Parts 4 and 5 (realizer order: a hook over the subject; a blank verb): `src/realize/claim.ts` (`ranks` 44, `asksRole` 386, `blankRoles` 390, `blankLead` 402, `placeAt` 426), `src/realize/body-order.ts` (`STATEMENT_ORDER` 69), `src/realize/claim.test.ts`, `src/round-trip/trip-cache.test.ts` (29-38), `src/grammar/questions/core.ts` (`ask.fillAsk` 40-47).
4. C4 (D17, D18), Part 6 items 68, 78, 121, 117 (realizer terms and binders): `src/realize/terms.ts` (`lateralWord` 287-299, `moodWord` 340-354, `adjective` 414-417), `src/realize/frames-binder.ts` (`binderListOf` 71-79, `unspecifiedMemberOf` 89-98), `src/realize/frames-binder.test.ts`, `src/realize/numbers.ts` (`isPlainCount` 254), `src/realize/terms-thing.ts` (`endsBeforeFraction` 61), `src/realize/terms-thing.test.ts`, `src/realize/frames-sake.test.ts` (31). Reads, not edits: `src/parse/morph-gloss.ts` (`isFraction` 230, `isCountBefore` 241).
5. C5 (D20, D21), Part 7 (realizer spans and cites): `src/realize/realize.ts` (`insideOf` 153), `src/realize/terms-clause.ts` (`scoped` 15), `src/realize/details-aside.ts` (`labeled` 21), `src/realize/terms-quote.ts` (`citeGloss` 30-33, `fragmentGloss` 43-46), `src/realize/terms-literal.ts` (`payloadGloss` 41-56), `src/realize/terms-quote.test.ts`, `src/realize/terms-literal.test.ts`.
6. C6 (D23, D24), Part 8 (realizer writers): `src/realize/terms-list.ts` (`shared` 31-51), `src/realize/details-range.ts` (`rangeDetail` 25-31), `src/realize/terms-list.test.ts`, `src/realize/details-range.test.ts`. Reads, not edits: `src/realize/details-hinge.ts`, `src/realize/frames-hinge.ts`, `src/realize/frames.ts`.
7. C7 (D4, D7, D10, D13, D15, D16, D18, D19, D21, D22, D25, D26), the owner's close: `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt` (`npm run round-trip -- --lower`, then `--variants --lower`), `npm run engine-diff -- --diff`, the full `verify`, the Definition of Done's commands.

## Open files

None.

## Facts

- The probes at preflight match each part's *State at the refill*; `zazozon vowurol halam blozulul. zawan vebal hurxal.` already trips `ok` (`overlay:clause_hinge:*:after`), and `zazozon vowurol w(zalazun vezuyol) thomam.` is `skipped:unread overlay:may:th`.
- `hygiene-split-resolve-read-test` is done and names no reader test file for frames (`src/interpret/read.test.ts` is 990 lines today), so Part 2's reader tests go in a new `src/interpret/read-frames.test.ts`.
- A leaf that needs an edit outside its cluster's files (Part 3's one-line `verbShared` change in `src/realize/claim.ts` is C3's file) reports it instead; the owner applies it after the merge.

## Decisions settled

None yet.
