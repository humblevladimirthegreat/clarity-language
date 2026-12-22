# Handoff: forms-words-as-parts

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight)

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (the realizer's word builders build a sequence, spelled once): C2, open.
- D2 (the glosser's leaf builders do the same, through the same step): C1, open.
- D3 (`spellBuilt` and the word step parse no string of codes; a test under an inventory that trades a series, an ending and a role letter): C1, open.
- D4 (every value made of codes is a tuple of codes): C3, open.
- D5 (`grammar-tables.md#forms-drill` and `grammar-tables.md#code-table`): C4, open.
- D6 (`npm run forms -- --drill --compare` passes, baseline unchanged): C4, open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C4, open.

Clusters:

- C1 (D2, D3): landable. The sequence type, its spelling step, the gloss index and every leaf builder: they share the index's forms, so they flip together.
- C2 (D1): landable. The realizer's word builders, which hand a sequence to the glosser's lookups. Until it lands the lookups also take a string.
- C3 (D4): landable. The joined values: `joinCodes`, `hookValueCode`, a hook's series and ending in a label lookup.
- C4 (D5, D6, D7): landable. The two doc sections, the full drill, the harness diff.

Forecast: C1 about 85k, C2 about 50k, C3 about 25k, C4 about 15k, plus a verify: 2 phases, the story's size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D2, D3): `src/forms/respell.ts`, `src/forms/parts.ts`, `src/forms/code-respell.ts` and its test, `src/parse/gloss-inverse.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-leaf.ts`, `src/parse/gloss-leaf-*.ts`, `src/parse/gloss-index-lazy.test.ts`; the index's outside readers `src/realize/words.ts`, `src/realize/acts.ts`, `src/realize/terms-stand-in.ts`, `src/realize/body-stand-in.ts`.
2. C2 (D1): `src/realize/words.ts`, `terms.ts`, `terms-blank.ts`, `terms-special.ts`, `terms-stand-in.ts`, `body-stand-in.ts`, `frames-ability.ts`, `frames-say.ts`, `frames-sake.ts`, `frames-stance.ts`; `src/generic-ui/values.ts`, `src/agent/permissions/act.ts`, `src/agent/permissions/command.ts`.
3. C3 (D4): `src/forms/spelling.ts` and its test, `src/parse/leaf-front.ts`, `src/parse/resolve.ts` (`wholeStem`), `src/parse/gloss-inverse.ts` (`hookedJoinGroups`), `src/realize/words.ts` (`hookValueCode`), `src/realize/details.ts` (`hookWord`), `src/realize/details-relation.ts`, `src/realize/terms.ts`.
4. C4 (D5, D6, D7): `docs/meta/grammar-tables.md`.

## Open files

None.

## Facts

- The word step's old rules, in order: a whole word (`Inventory.words`), an act word kept, a sense after its role letter (`Inventory.senses`), each part by its slot; then a holder's host (`hosts`) or a holder's or lateral's anchor.
- A word of a line the index takes in (`indexLineForms`) is written text, so its reading stays a parse.
- Number words: marker, digits and number words are spelled by the index's inventory where they are built, and are literal parts of the sequence.

## Decisions settled

None. The story leaves no decision open: how a sequence is typed is the owner's local choice.
