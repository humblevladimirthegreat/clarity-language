# A resume's label in the realizer: handoff

**Status:** IN PROGRESS (2026-12-23, phase 1: mapped)

**Landable cut:** none (no cluster committed yet)

Story: `resume-antecedent-label.md`. Its one open decision is settled by the user (option (a), one label and one leaf).

## Work map

Forecast: one phase, one cluster of ~46k tokens read, `size` 1 kept.

- D1 (C1): the four test files, the first with every pair of the table and the nine page examples: open.
- D2 (C1): one `firstResumed` in `src/interpret`: open.
- D3 (C1): `npm run engine-diff -- --diff` changes only glosses of words on **-r**: open.
- D4 (C1): `npm run round-trip -- --check`: open.
- D5 (C1): `npm test`: open.
- D6 (C1): `npm run verify -- --changed`: open.

- C1 (D1, D2, D3, D4, D5, D6): landable. One walk, one record, one label, one leaf, their tests.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6): the reader (`src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/read-resumed-frame.ts`, `src/interpret/read-recast.ts`), the parser's label (`src/parse/morph-gloss.ts`), the view (`src/realize/meaning.ts`), the leaves (`src/realize/terms.ts`, `src/realize/terms-pronoun.ts`, `src/realize/frames-stance.ts`, `src/realize/link-linker.ts`) and `src/realize/residue-resume-gloss.test.ts`; `docs/meta/realizer.md` where it states the view's fields.

## Open files

None.

## Facts

- The parser's label of a resume is `antecedentResumePieces` in `src/parse/morph-gloss.ts`; it takes the stem of a role compound after another role compound by `roleStemPieces`, not `senseLabel`.
- The nine page examples are `docs/grammar/beginner/roles.md:280`, and in the recipe pages `say-people-places.md:124`, 183, 726, 995, 1151, 1157, 1181 and `say-reasons.md:917`.

## Decisions settled

None beyond the story's own.
