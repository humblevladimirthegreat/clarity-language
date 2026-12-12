# Handoff: simplify-reference-forms

**Status:** IN PROGRESS, 2026-12-11, phase 1 ended after C1, C2, C3. *Decided by agent:* S1 (bare `-n` over a `-l` holder recalls), S2 (`zwalx` after a phrase stays rejected), S3 (the per-member count is taught on number-roles), S4 (decision 6 stays prose with its pending rows).

Story `simplify-reference-forms.md`, epic `simplify-reference.md#groups` (decisions `#od-zwalx`, `#od-pseudonym`, `#od-drop`, `#od-apiece`, all settled by the user).

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 `zwalx` accepted | C1 | holds |
| D2 pseudonym `-n` like `-l`, D-70 / D-74 / pair table retired | C1 holds; C4 (design-decisions) | open |
| D3 the drop after `dorl` / `durl` as one control rule | C3 | holds |
| D4 counted object: apiece or total open, `-x` total, `hrubal` + `bl-` per member | C2 | holds |
| D5 `Translator.members` guard | C2 | holds |
| D6 the four apiece examples rewritten | C2 (collectives) holds; C5 (review Pick one) | open |
| D7 each reading on its page, rows, parser, examples parse | C1, C2, C3 | holds |
| D8 `design-decisions.md` and `unassigned-reserved.md` | C4 | open (unassigned-reserved regenerated) |
| D9 `verify --changed` passes | every cluster | holds (phase 1 full verify PASS) |
| D10 `npm run build` clean | C6 (last) | open |

## Done items that hold

- D1, D2 (page, rows, parser), D7: phase 1, commits `6a201a12f`, `0c40c16a6`; `src/parse/resolve.test.ts`, `invalid-forms.test.ts`.
- D3: phase 1, `02096dbc5`.
- D4, D5: phase 1, `88efd61b3`; `src/interpret/solve.test.ts`, `steps.test.ts`.
- D9: phase 1 full `verify` PASS.

## Closed files

`src/grammar/pronouns/tags.ts`, `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/ids.generated.ts`, `src/parse/resolve.ts`, `src/parse/types.ts`, `src/parse/tokens.ts`, `src/parse/enforce-binding.ts`, `src/parse/enforce-bind-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/discourse-slots.ts`, the tests `src/parse/{resolve,invalid-forms,enforce-rows,enforce-bind-rows,morph-gloss}.test.ts`, `src/round-trip/round-trip.test.ts`, `docs/grammar/intermediate/tag-pronouns.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `src/grammar/dependents/stand-in-vowels.ts`, `src/interpret/steps.ts`, `src/interpret/steps.test.ts`, `src/interpret/solve.test.ts`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/intermediate/number-roles.md`, `docs/meta/unassigned-reserved.md` (generated), `scripts/lib/test-doc-reads.json`.

## Clusters left

1. **C4 records (D2, D8).** `docs/meta/design-decisions.md:69` (D-70) and `:73` (D-74): retire both (follow the page's own convention for a retired entry; grep it for "retired"). `grep -rn 'D-70\|D-74' docs src` should then find only that convention.
2. **C5 review and cheat sheet (D6).** `docs/grammar/intermediate/review-intermediate.md:381-392` (Pick one 4, *Alazun and Ahelan each cook three cookies*): make the right answer `zalazun zahelan zal dugedelx gragel hrubal bleyel vuguyol.` against `… vuguyolx.` (three in all), explanation per the facts below; rule link [Number as how often](number-roles.md#number-as-adverb-by-marker). `docs/grammar/cheat-sheets/people-pointing.md:72-78`: if hand-written, bring the `zwan`, `zwanx`, `zwaon` rows in line (no bare `zwan` bringing anyone in; `zwaon` = two pseudonyms, both together); also add a `zwalx` row if the sheet lists `zwal`. `src/grammar/joins/lists.ts:48`: add `openCount` to the steps the and-list row lists.
3. **C6 tail (D10).** Style tail: one `style-editor` over `npm run changed-sections -- d13822b85`; then `npm run build`, full `verify`, land.

## Open files

None.

## Facts

- Tags: bare `zwan` / `zwanx` / `zwaon` recall like `zwar` (a `-l` holder included); with no assignment they raise `tagUnbound` (message now "a tag -r, -m or a bare -n needs that tag assigned …"). `zeyel zwan` assigns. `zwalx` alone = some new ones, call them A (gloss `z-tag.A-x`); `zodozelx zwalx` and `… zam zwalx` raise `tagPlural` from `enforceTagHost` (enforce-structure.ts); the `tagPlural` word row now covers `-m` only. Rows `tagNameHeld`, `tagPairMixed` and bind states `nameHeld`, `pairMixed` are deleted.
- Solver: `openCount(claim)` in `src/interpret/steps.ts` (object carries a `/ɡ/` `+` count and no `/h/` `-1` number hosts a `bl-` thing) makes `claimMemberLists` return no lists, so `Translator.members` and the matcher both skip per-member claims. Plain counted → *unknown*; `hrubal bleyel` → per member.
- collectives#verbs-v now states no exception; `hrubal bleyel` is taught at number-roles#number-as-adverb-by-marker (gloss `[h-divided-by-one | bl-person]`).

- `hrubal bleyel` parses, and `parse.mjs --at collectives#verbs-v` flags `number.marker.scalarNeg` (home number-markers.md#marker-vowel-referential-identity, after collectives); at number-roles#number-as-adverb-by-marker it is clean.
- Solver today (probe `tmp/scratch/srf/p1.txt`): `zazozon zalazun zal dogozelx gragel vayebel.` → `zazozon dogozelx gragel vayebel.` is *yes*; with `vayebelx` *unknown*; with `hrubal bleyel` *yes*. After the guard, plain must be *unknown* and `hrubal bleyel` *yes*.
- The four apiece examples: collectives.md:178 and :527, review-intermediate.md:381 and :384 (one Pick-one item).
- dependents.md#dependent-clauses keeps its rule unchanged (decision 6 (b): "dependents keeps its rule"); it names no exception, since stand-in-vowels comes later.

## Decisions settled

- **S1 (review later, meanings):** with D-70 retired, bare `zwan` / `zwaon` / `zwanx` recall whatever holds the tag, as `zwar` does, a `-l` holder included; over a free tag they are unbound (`tagUnbound`), as `zwar` is. Reason: decision 5 (a) says bare `-n` only recalls and retires the one rule that rejected it over a `-l`. Alternative for the user's review: bare `-n` recalls only a pseudonym, so `zodozel zwal vowurol. zwan vayebel.` stays rejected for a new reason (a pseudonym is a constant, as `tagConstantBound` says).
- **S2 (review later, new learning):** `zwalx` alone is *some new ones, call them A*; after a phrase a tag `-l` takes no `-x` (`zodozelx zwal`), since the phrase carries its own number. Reason: decision 4 names only the placeholder; keeps the existing test.
- **S3 (review later, band):** the per-member count (`hrubal` + `bl-` the member's kind) is taught on number-roles#number-as-adverb-by-marker, the first section where `h-N` is taught; collectives#verbs-v states apiece or total open and verb `-x` the total, with no preview. Reason: `hrubal` uses the `ru` marker, taught after collectives.
- **S4 (autonomous, following the grammar):** decision 6 changes prose only: stand-in-vowels#stand-in states the rule as one control rule, and the pending rows (parser accepts a drop anywhere) stay pending. Reason: decision 6 (b) is "no reading change".
