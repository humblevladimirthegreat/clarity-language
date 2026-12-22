# Handoff: forms-words-as-parts

**Status:** IN PROGRESS, 2026-12-22, phase 1 done

**Landable cut:** none (C1's code is in, but `grammar-tables.md#forms-drill` still describes the string step until C4)

## Work map

- D1 (the realizer's word builders build a sequence, spelled once): C2, open.
- D2 (the glosser's leaf builders do the same, through the same step): C1, holds.
- D3 (`spellBuilt` and the word step parse no string of codes, with the test): C1 did all but one piece, C3 the rest, open. The test under an inventory that trades a series, an ending and a role letter is in `src/forms/code-respell.test.ts`.
- D4 (every value made of codes is a tuple of codes): C3, open.
- D5 (the two sections of `grammar-tables.md`): C4, open.
- D6 (the full drill passes, baseline unchanged): C4, open. Six sets drilled after C1 match the baseline.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C4, open, not run yet.

Clusters:

- C1 (D2): not landable (`grammar-tables.md#forms-drill` still names `respellWordAlone` as the step). Committed in 836e151f4.
- C2 (D1): not landable (the same doc section).
- C3 (D3, D4): not landable (the same doc section).
- C4 (D5, D6, D7): landable.

## Done items that hold

- D2: every `src/parse/gloss-*.ts` leaf builder returns `BuiltWord[]`, spelled by `spellBuilt`. Phase 1's full `verify` passed. 84,278 index and candidate words, spelled from their sequences under 15 trades, gave the old parse's text, but for 32 spellings under two hook trades: long compounds whose tail the old parse took for a holder's anchor.

## Closed files

- `src/parse/gloss-leaf.ts`
- `src/parse/gloss-leaf-entry.ts`
- `src/parse/gloss-leaf-ability.ts`
- `src/parse/gloss-leaf-digitless.ts`
- `src/parse/gloss-leaf-fraction.ts`
- `src/parse/gloss-leaf-greeting.ts`
- `src/parse/gloss-leaf-greeting-special.ts`
- `src/parse/gloss-leaf-holder.ts`
- `src/parse/gloss-leaf-indexed.ts`
- `src/parse/gloss-leaf-lateral.ts`
- `src/parse/gloss-leaf-name.ts`
- `src/parse/gloss-leaf-number-label.ts`
- `src/parse/gloss-leaf-resume.ts`
- `src/parse/gloss-leaf-sake.ts`
- `src/parse/gloss-leaf-scale.ts`
- `src/parse/gloss-leaf-tag.ts`
- `src/parse/gloss-built.ts`
- `src/parse/gloss-numbers.ts`
- `src/forms/code-respell.ts`

## Clusters left

1. C2 (D1): the realizer's builders. Each builds a string in a template literal and hands it to a gloss lookup; each becomes `built(…)`. `src/realize/words.ts` (`leaf`, `wordLeaf`, `listedLeaf`, `formsOf`, `restrictorLeaf`), `src/realize/terms.ts` (the calls of `fillAskGloss`, `seamGloss` and `wordLeaf`), `src/realize/terms-blank.ts`, `src/realize/terms-special.ts` and `src/realize/terms-special.test.ts`, `src/realize/terms-stand-in.ts` (`standInGlosses`, a regex over letters), `src/realize/body-stand-in.ts` (`speechActGloss`, the same), `src/realize/acts.ts` (`actGlossOf`, the same), `src/realize/frames-ability.ts`, `src/realize/frames-say.ts`, `src/realize/frames-sake.ts`, `src/realize/frames-stance.ts`, `src/generic-ui/values.ts`, `src/agent/permissions/act.ts`, `src/agent/permissions/command.ts`. Then `Entry` in `src/parse/gloss-inverse.ts` drops its string for the four lookups.
2. C3 (D3, D4): `src/forms/respell.ts`, `src/forms/spelling.ts` and `src/forms/spelling.test.ts` (`joinCodes` goes), `src/parse/leaf-front.ts` (`frontCode`), `src/parse/resolve.ts` (`wholeStem`), `src/parse/gloss-inverse.ts`, `src/realize/words.ts` (`hookValueCode`), `src/realize/details.ts` (`hookWord`, and the call of `hookValueCode`), `src/realize/details-relation.ts`, `src/realize/terms.ts` (the call of `hookValueCode`).
3. C4 (D5, D6, D7): `docs/meta/grammar-tables.md` (*Where a built word is spelled*, and the code table's paragraph that starts *Everything else comes from the row*), then `npm run forms -- --drill --compare` and `npm run engine-diff -- --diff`.

## Open files

- `src/forms/respell.ts`: `spellSequence` calls `splitHookCite` on the word and on an anchor. It joins a root with its ending and splits the text by shape (`parseHookCompoundCite`) to find a hook compound, so D3 does not hold. The builder must give those parts (`root`, `leftEnding`, `hook`) instead: `indexRootForms` knows a listed hook compound by its root's last letter, but `index.roots` holds only the root less that letter, to which a resume or a built word adds the ending. `splitHookCite` stays for the respeller's reading of text (`respellerParts`).
- `src/parse/gloss-inverse.ts`: the hook compound parts above; `hookedJoinGroups` and `builtFrontClashes` call `joinCodes`; `Entry` and `glossOne` take a string until C2 lands.
- `src/realize/words.ts`, `src/realize/acts.ts`, `src/realize/terms-stand-in.ts`, `src/realize/body-stand-in.ts`: each reads the index's words through `builtText`, and still looks a string up.

## Facts

- `src/forms/built.ts`: `BuiltPart` is `{ slot, code }`, `BuiltWord` a readonly array of them. `part(slot, code)`, `built(...partsOrRuns)` (drops empty codes), `endingPart(job)`, `frontParts(front)`, `frontPartsOf(code)`, `memberParts(code)` (a pronoun, sense form or time join as stem or series, ending, plural), `X_SEAM`, `TH_SEAM`, `W_SEAM`, `PLURAL`. `builtText(word)` is the default inventory's text, used to gloss a word and to tell words apart.
- A hook's code is whole (`uol`); the spelling step drops its **-l** before a seam. A series and an ending are two parts, never one.
- `spellBuilt(word, tables)` (`src/forms/code-respell.ts`) is the one step; it calls `spellSequence(word, to)` (`src/forms/respell.ts`), which finds an anchor from the slots (`anchorAt`).
- A word an index takes from a line is one `written` part, read by parse when spelled (`sequenceOf` gives its parts). It is text, so D3 allows the parse.
- `GlossIndex.forms` maps a gloss to a `Set<BuiltWord>`, no two spelled alike in codes; `GlossIndex.roots` still maps a sense to root strings.
- `spellParts(parts, to)` takes no `MorphWord` now, and a sense rule's word has its role letter traded too, so an inventory that trades several sets spells right.
- The realizer's import allowlist (`src/realize/meaning.test.ts`) already lets it import `built`, `builtText`, `endingPart`, `frontParts`, `memberParts`, `part`, the three seams and the two types from `src/forms/built.ts`.
- `tmp/scratch/words-diff.ts` compares every sequence's spelling with the old parse of its text under 15 trades, in about 2 minutes: run it after a change to `spellSequence`.

## Decisions settled

- Local, by the owner: a sequence is a flat list of parts, and a holder's or lateral's anchor is found from the slots, not nested.
