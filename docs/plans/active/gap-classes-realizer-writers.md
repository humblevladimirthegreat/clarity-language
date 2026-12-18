# gap-classes-realizer-writers: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (one set of writers on the frame slots and the claim writer, no optional `ClauseWriter`): C1, open.
- D2 (`uom theyom blarl …` realizes; `contrary-to.md#channel-zone` shows it as an example block): C1 (the realizer), C3 (the page), open.
- D3 (`hewem bl[zalazun vezuvel]` realizes): C1, open.
- D4 (`yel zazozon balazun varn zalazun vehohel.` realizes in question order): C1, open.
- D5 (`round-trip --variants --all-gaps` lists no nested-content `noRule`): C1 (stand-in word), C2 (unspecified clause of series e and o, `hookJob:span` with no hosted phrase), open. On 2026-12-18 the nested-content `noRule`s left are 10: 6 `hookJob:span with no hosted phrase` (hooks.md:122, :158 variants `aol`, `oel` …), 3 `an unspecified clause of series e|o` (joins.md:1036, :1038 variants `xam xer`, `xam xor`, `xol xer`), 1 `a stand-in word that does not end the body` (stand-in-roles.md:175, D4's sentence).
- D6 (`round-trip --lower` and `--variants --lower` recorded; both `--check` pass): C3, open.
- D7 (`npm run build` passes): C3, open.
- D8 (`npm run verify -- --changed` passes): C3, open.

- C1 (D1, D2 realizer, D3, D4, D5 stand-in): landable.
- C2 (D5 rest): landable.
- C3 (D2 page, D6, D7, D8): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the writers** (D1, D2, D3, D4, D5; ~75k by `outline --cluster`): `src/realize/frames.ts` (FrameSlots gains the writers), `src/realize/frames-stance.ts:126-206,337-371` (`stanceWordGloss`, `sourceOf`, `placeStanceWords` lose `clause?: ClauseWriter`), `src/realize/frames-hinge.ts` (`hingeGloss`, `placeHinges`, `ClauseLandmark`), `src/realize/details.ts:150-252` (`zoneGloss`, `zoneStance`, `zoneFrame`, `DetailWriters.clause`), `src/realize/frames-span.ts` (`quoteFrame` for a cite in a detail's landmark), `src/realize/terms-quote.ts`, `src/realize/claim.ts:230-548` (`bodyPieces` `holdsSentence` placement, `claimLayout` builds the writers before `clauseFrames`), `src/realize/body-stand-in.ts`, `src/realize/body-order.ts:60-80`, `src/realize/frames-occasion.ts:55-75` (`standInLandmark`), `src/realize/realize-fns.ts`, `src/realize/terms.ts:470-490` (bar holder's `stanceWordGloss`), tests `src/realize/frames-stance.test.ts`, `src/realize/frames-span.test.ts`, `src/realize/body-stand-in.test.ts`, `src/realize/residue-hinge-scale.test.ts`.
2. **C2, the other nested-content rules** (D5; ~16k): `src/realize/clause-join.ts` (`clauseOfItsOwn`, series e and o), `src/realize/details-range.ts` (a `hookJob:span` with no hosted phrase), tests `src/realize/clause-join.test.ts`, `src/realize/details-range.test.ts`.
3. **C3, page, docs and ratchet** (D2, D6, D7, D8; ~15k): `docs/grammar/intermediate/contrary-to.md` (`#channel-zone`, line 178: the sentence as an example block), `docs/meta/realizer.md` (the writers), the ratchet files `src/round-trip/round-trip-ratchet.json`, `-ratchet-ok.txt` (by `round-trip -- --lower` and `--variants --lower`).

## Open files

None.

## Facts

- The three probes on 2026-12-18: the zone sentence fails at `standIns.skipUnwritten` (`hookJob:zone: a standIn link`; `zoneGloss` writes the zone with no clause writer, so the `blarl` stand-in is never written); the cite fails at `writeFrame` (`frame unit:writingSpan`: `quoteFrame` returns false when the cite is a detail's hosted term, not a role or the verb); the question fails at `standIns.check` (`a stand-in word that does not end the body`: `holdsSentence` moves the `b` role before the verb only for `STATEMENT_ORDER`).

## Decisions settled

None yet.
