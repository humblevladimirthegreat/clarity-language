# Handoff: simplify-reference-forms

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. *Decided by agent:* S1 (bare `-n` over a `-l` holder recalls), S2 (`zwalx` after a phrase stays rejected), S3 (the per-member count is taught on number-roles), S4 (decision 6 stays prose with its pending rows).

Story `simplify-reference-forms.md`, epic `simplify-reference.md#groups` (decisions `#od-zwalx`, `#od-pseudonym`, `#od-drop`, `#od-apiece`, all settled by the user).

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `zwalx` accepted | C1 | open |
| D2 pseudonym `-n` like `-l`, D-70 / D-74 / pair table retired | C1 (page, rows, parser), C4 (design-decisions) | open |
| D3 the drop after `dorl` / `durl` as one control rule | C3 | open |
| D4 counted object: apiece or total open, `-x` total, `hrubal` + `bl-` per member | C2 | open |
| D5 `Translator.members` guard | C2 | open |
| D6 the four apiece examples rewritten | C2 | open |
| D7 each reading on its page, rows, parser, examples parse | C1, C2, C3 | open |
| D8 `design-decisions.md` and `unassigned-reserved.md` | C4 | open |
| D9 `verify --changed` passes | every cluster | open |
| D10 `npm run build` clean | C4 (last) | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 tags (D1, D2, D7).** `src/grammar/pronouns/tags.ts` (rows `tagUnbound` message, `tagNameHeld` and `tagPairMixed` removed, `tagPlural` narrowed to `-m` and to `-l` after a phrase, `tagPairAssign` message); `src/parse/resolve.ts:743-946` (`assignTag`, `introduceNames` removed, `recallTag`, `considerTag`); `src/parse/enforce-binding.ts:20-21`; `src/parse/enforce-bind-rows.ts:14-15`; `src/parse/types.ts:586-588`; `src/grammar/types.ts:254-259` (`BIND_STATES`); `src/grammar/check.ts:442-443`; `src/grammar/ids.generated.ts` (regenerated); `src/parse/discourse-slots.ts:166`; `docs/grammar/intermediate/tag-pronouns.md` (#naming-with-a-tag 36-266, #tag-pairs 267-325, practice 326-427); `docs/grammar/cheat-sheets/people-pointing.md:72-78`; tests `src/parse/enforce-bind-rows.test.ts:40-49`, `src/parse/invalid-forms.test.ts:68-80`, `src/parse/enforce-rows.test.ts:566-605`, `src/parse/resolve.test.ts:320-352`, `src/parse/morph-gloss.test.ts:286-288`, `src/round-trip/round-trip.test.ts:185-187`.
2. **C2 counted object (D4, D5, D6, D7).** `src/interpret/translate.ts` (`members`, 1196; its call at 941), `src/interpret/steps.ts:56-83` if the matcher needs the same guard; `docs/grammar/intermediate/collectives.md` (#verbs-v 104-207, summary at 105, practice item 2 at 527); `docs/grammar/intermediate/number-roles.md` (#number-as-adverb-by-marker 102-128); `docs/grammar/intermediate/review-intermediate.md:381-392` (Pick one 4); the solver's translation-table row for membership (row 10) if its text names apiece.
3. **C3 the drop (D3, D7).** `docs/grammar/intermediate/stand-in-vowels.md` (#stand-in, the drop list at 147-160, `durl` sentence at 181); `src/grammar/dependents/stand-in-vowels.ts:296-310` (noise and pending quotes).
4. **C4 records (D2, D8, D10).** `docs/meta/design-decisions.md:69,73` (D-70, D-74 retired); `docs/meta/unassigned-reserved.md:313,321` and the `zwalx` entry; then the full `verify` and `npm run build`.

## Open files

None.

## Facts

- `zwalx` after a phrase (`zodozelx zwalx`) stays rejected under `tagPlural` (invalid-forms.test.ts:80), so `tagPlural` keeps `-x` on `-m` and on a `-l` in the `tag` / `groupTag` slot.
- `hrubal bleyel` parses, and `parse.mjs --at collectives#verbs-v` flags `number.marker.scalarNeg` (home number-markers.md#marker-vowel-referential-identity, after collectives); at number-roles#number-as-adverb-by-marker it is clean.
- Solver today (probe `tmp/scratch/srf/p1.txt`): `zazozon zalazun zal dogozelx gragel vayebel.` → `zazozon dogozelx gragel vayebel.` is *yes*; with `vayebelx` *unknown*; with `hrubal bleyel` *yes*. After the guard, plain must be *unknown* and `hrubal bleyel` *yes*.
- The four apiece examples: collectives.md:178 and :527, review-intermediate.md:381 and :384 (one Pick-one item).
- dependents.md#dependent-clauses keeps its rule unchanged (decision 6 (b): "dependents keeps its rule"); it names no exception, since stand-in-vowels comes later.

## Decisions settled

- **S1 (review later, meanings):** with D-70 retired, bare `zwan` / `zwaon` / `zwanx` recall whatever holds the tag, as `zwar` does, a `-l` holder included; over a free tag they are unbound (`tagUnbound`), as `zwar` is. Reason: decision 5 (a) says bare `-n` only recalls and retires the one rule that rejected it over a `-l`.
- **S2 (review later, new learning):** `zwalx` alone is *some new ones, call them A*; after a phrase a tag `-l` takes no `-x` (`zodozelx zwal`), since the phrase carries its own number. Reason: decision 4 names only the placeholder; keeps the existing test.
- **S3 (review later, band):** the per-member count (`hrubal` + `bl-` the member's kind) is taught on number-roles#number-as-adverb-by-marker, the first section where `h-N` is taught; collectives#verbs-v states apiece or total open and verb `-x` the total, with no preview. Reason: `hrubal` uses the `ru` marker, taught after collectives.
- **S4 (autonomous, following the grammar):** decision 6 changes prose only: stand-in-vowels#stand-in states the rule as one control rule, and the pending rows (parser accepts a drop anywhere) stay pending. Reason: decision 6 (b) is "no reading change".
