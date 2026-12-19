# forms-role-letters: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (the code table spells a role letter by a row): C1, open.
- D2 (every site the grep lists that writes a role letter spells it through the table, or names why not; the handoff lists them): C2 (parse-side writers), C3 (realize-side writers), the site list under **Facts**; open.
- D3 (a test realizes and glosses under a two-letter trade, each word written with its traded letter): C4, open.
- D4 (`src/parse/word.test.ts` passes with no test changed): every cluster, checked at the phase's end.
- D5 (`npm run engine-diff -- --diff` gives zero differences): every cluster, checked at the phase's end.
- D6 (`npm run verify -- --changed` passes): every cluster.

- C1 (D1): landable.
- C2 (D2, parse side): landable.
- C3 (D2, realize side): landable.
- C4 (D3, D4, D5, D6, and the docs): landable.

Forecast: C1 ~15k, C2 ~49k, C3 ~83k, C4 ~20k by `outline --cluster` (each site is a one-line edit, so the reads are slices): two phases, as the story's `size` says. No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D1): `src/parse/code-table.ts` (the `CodePart` union, `CODE_TABLE`), `src/parse/word-codes.ts` (`spellCode`, a `spellRole` helper), `src/parse/word-codes.test.ts`, `src/parse/slot-match.ts:58-91` (`codePartReader`'s switch gains the new part).
2. **C2** (D2, parse side): the surface writers of the gloss inverse: `src/parse/gloss-inverse.ts` (lines 198, 230, 244, 272, 322, 358, 417: `POS`, `gl`, `bl` prefixes and `row.pos`), `src/parse/gloss-leaf-ability.ts:37`, `src/parse/gloss-leaf-lateral.ts:20`, `src/parse/gloss-built.ts:137`, `src/parse/gloss-leaf-number-label.ts:182`, `src/parse/gloss-leaf-resume.ts:22,40,47,49`, `src/parse/gloss-leaf-digitless.ts:28`, `src/parse/gloss-numbers.ts:44,52`, `src/parse/gloss-assemble.ts:72`.
3. **C3** (D2, realize side): `src/realize/words.ts:53,57,96,124`, `src/realize/terms.ts:377,526`, `src/realize/terms-blank.ts:42-43`, `src/realize/terms-special.ts:22`, `src/realize/terms-stand-in.ts:30-31`, `src/realize/frames-stance.ts:166`, `src/realize/frames-sake.ts:95`, `src/realize/frames-ability.ts:21`.
4. **C4** (D3, D4, D5, D6; D4 to D6 are checked after every cluster too): a new test under `src/realize/` (realize and gloss under `traded("form.roleLetter", …)`, as `src/parse/word-grammar.test.ts:27` builds one); `docs/meta/grammar-tables.md#code-table` (the role-letter row); the story's site list checked.

## Open files

none.

## Facts

- The drill of `parser.JOIN_BY_POS` (2026-12-19, `--all`): 6967 of 8030 differ; first at `realize` 5168, `parse` 1750, `read` 49. The realize ones are mostly `gap noSpell` (`slot:newMember` 1312, `claim` 812, `overlay:evidential:th` 552, `edge:force` 271, `lexReading:sake` 190, then overlays on `th` and `h`).
- The morph gloss writes every role letter as its code (`z-Azozon`), and the drill compares it unchanged, so a gloss label site (`${pos}-…`) is no writer of a spelled letter: it stays. The writers are the sites that build a surface word (`${pos}${…}`) for the word parser to read back.
- The gloss index (`buildGlossIndex`, gloss-inverse.ts) is generate-and-test over every letter of `POS`, so a root form spelled with any letter is found under its traded gloss; the sites that write one letter from a gloss leaf or a row (`row.pos`, a leaf's `pos`, the `gl` and `bl` prefixes) are the ones that miss.
- The sites the grep lists that write no spelled role letter, each to stay with its reason: error and message texts (`frames-stance.ts:39,49`, `frames-occasion.ts:26`, `claim.ts:121,442`, `frames-hinge.ts:136`, `details-aside.ts:39`, `details-g-span.ts:44`, `terms.ts:106`, `terms-special.ts:23`, `frames-sake.ts:96`, `details-hinge.ts:52`, `lists.ts:182`, `terms-literal.ts:88`, `word-shape.ts:48,64`, `enforce-rows.ts:491`, `resolve.ts:1172`, `evaluate.ts:337`, `actions.ts:319`); morph gloss labels, which write the code (`frames-stance.ts:177`, `terms-blank.ts:43`, `details-hinge.ts:35`, `terms-pronoun.ts` all 8, `terms.ts:131,135,144,149,228,230,232,236,293,305,477,548`, `details-likeness.ts:33`, `details-aside.ts:40`, `numbers.ts:112,114`, `built.ts:67-80`, `lists.ts:122`, `body-stand-in.ts:87`, `terms-quote.ts` all 3, `terms-literal.ts:52`, `details-g-span.ts:45`, `acts.ts:287`, `morph-gloss-tables.ts:521`, `morph-gloss-labels.ts:547`, `morph-gloss.ts:482`, `reply.ts:175,190`, `terms-stand-in.ts:31`); keys and paths by code (`terms.ts:204`, `scope.ts:287,434`, `word-codes.ts:142` `overlayKey`, `tags.ts:19`, `match.ts:518,543`, `translate.ts:1140`, `standing-orders.ts:171`, `enforce-rows.ts:576`, `llm-prompt.ts:152`, `cli.ts:127`); a code compared, which is a reader (`frames.ts:91`), story `forms-role-letter-readers`.

## Decisions settled

- **A part, not a case of `spellCode`** (Autonomous): `CodePart` gains `roleLetter`, a word's role letter as written, with the row `{ set: "form.roleLetter", part: "roleLetter", slot: false }`; `spellCode("form.roleLetter", code, inventory)` then writes it with no new branch, and the readers story reads it with `readCode`. The story allows either; a part keeps the table the one place a set read by code is named.
