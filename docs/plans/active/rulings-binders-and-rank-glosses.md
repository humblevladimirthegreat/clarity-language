# Rulings on hosted-join binders and rank glosses

**Status:** IN PROGRESS, 2026-12-22, phase 1 preflight.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 `npm run engine-diff -- --diff`: C1, C2; open.
- D2 `npm run round-trip -- --check`: C1, C2; open.
- D3 `npm test`: C1, C2; open.
- D4 `npm run build`: C1 (the page) and C2; open.
- D5 `npm run verify -- --changed`: C1, C2; open.

Clusters (forecast: one phase, as the story's size):

- C1 (D1, D2, D3, D4, D5): landable. The binders: a hosted item list in a binder series gets its frame, and a count after a hosted join with no items is its shared word; with the rows and the page. ~52k.
- C2 (D1, D2, D3, D4, D5): landable. The rank gloss with a digitless exponent, `g-#2,3e`, its reader and `glosses.md`. ~41k.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/parse/scope.ts`, `src/parse/scope.test.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-audit.test.ts`, `src/parse/resolve.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/joins/structure.ts`, `src/grammar/joins/lists.ts`, `docs/grammar/intermediate/list-structure.md`
- C2 (D1, D2, D3, D4, D5): `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/morph-gloss.test.ts`, `src/realize/terms-number.test.ts`, `docs/meta/glosses.md`

## Open files

None.

## Facts

- `hostedJoin` (scope.ts) has three callers: the binder loop in `clauseFrames`, `hostedTerm` (read-terms.ts) and the `hUnit` / `gPackage` exit in `resolve.ts`, which records the shared words.
- The gloss reader for a number label is `writtenNumbers` in `src/parse/gloss-leaf-number-label.ts`, not `gloss-inverse.ts` as the story's file list says.

## Decisions settled

The story's three decisions are the user's, all of 2026-12-22: 1 (a), 2 (a), 3 (b). No other is open.
