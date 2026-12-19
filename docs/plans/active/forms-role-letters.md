# forms-role-letters: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (landing).

**Landable cut:** C4: D1, D2, D3, D4, D5 and D6 hold through it.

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

- D1: C1 (`roleLetter` part, `spellRole`, `src/parse/word-codes.test.ts`).
- D2: C2, C3; the sites written through the table and those left are under **Facts**.
- D3: C4 (`src/realize/role-letters.test.ts`).
- D4, D5, D6: `src/parse/word.test.ts` passes unchanged, `engine-diff --diff` gives 0 differences, `verify --changed` passes (phase 1).

## Closed files

- `src/parse/code-table.ts`, `src/parse/word-codes.ts`, `src/parse/word-codes.test.ts`, `src/parse/slot-match.ts`
- `src/parse/gloss-inverse.ts`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-leaf-lateral.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/gloss-leaf-resume.ts`, `src/parse/gloss-leaf-digitless.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-assemble.ts`
- `src/realize/words.ts`, `src/realize/terms.ts`, `src/realize/terms-blank.ts`, `src/realize/terms-special.ts`, `src/realize/terms-stand-in.ts`, `src/realize/frames-stance.ts`, `src/realize/frames-sake.ts`, `src/realize/frames-ability.ts`, `src/realize/meaning.test.ts`, `src/realize/role-letters.test.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

none.

## Open files

none.

## Facts

- The drill of `parser.JOIN_BY_POS` (2026-12-19, `--all`): 6967 of 8030 differ; first at `realize` 5168, `parse` 1750, `read` 49. The realize ones are mostly `gap noSpell` (`slot:newMember` 1312, `claim` 812, `overlay:evidential:th` 552, `edge:force` 271, `lexReading:sake` 190, then overlays on `th` and `h`).
- The morph gloss writes every role letter as its code (`z-Azozon`), and the drill compares it unchanged, so a gloss label site (`${pos}-…`) is no writer of a spelled letter: it stays. The writers are the sites that build a surface word (`${pos}${…}`) for the word parser to read back.
- The gloss index (`buildGlossIndex`, gloss-inverse.ts) is generate-and-test over every letter of `POS`, so a root form spelled with any letter is found under its traded gloss; the sites that write one letter from a gloss leaf or a row (`row.pos`, a leaf's `pos`, the `gl` and `bl` prefixes) are the ones that miss.
- **Written through the table** (`spellFront`, or `spellRole` for one letter): `gloss-inverse.ts` (pronoun, overlay, series, hooked-join, say-word, root, collision and front-clash surfaces), `gloss-leaf-ability.ts:37`, `gloss-leaf-lateral.ts:20` (and its `z-` anchor), `gloss-built.ts:137`, `gloss-leaf-number-label.ts:182`, `gloss-leaf-resume.ts:22,40,47,49`, `gloss-leaf-digitless.ts:28` (and the `b`/`bl` offset), `gloss-numbers.ts:44,52`, `gloss-assemble.ts:72`, `words.ts:53,57,96,124`, `terms.ts:377,518,526`, `terms-blank.ts:42`, `terms-special.ts:22`, `terms-stand-in.ts:30`, `frames-stance.ts:166`, `frames-sake.ts:95`, `frames-ability.ts:21`.
- **Letters inside a word, left as written** (no grep site; for `forms-role-letter-readers` or a later story): the role-part letters of say words (`hw…`, `gloss-inverse.ts` `indexSayForms`) and of role compounds (`PART_BY_LABEL`, `gloss-leaf-resume.ts`), the `l` of `gl` / `bl`, the seam `th` of sake and lateral words.
- The drill of `parser.JOIN_BY_POS` after C3: 2619 of 8030 differ (was 6967); first at `realize` 820 (was 5168), `parse` 1750 and `read` 49 unchanged (the readers). The realize gaps left lead with `slot:newMember` 243, `lexReading:sake` 192, `lexReading:restrictor` 95, `xFamily:holder` 78.
- The sites the grep lists that write no spelled role letter, each to stay with its reason: error and message texts (`frames-stance.ts:39,49`, `frames-occasion.ts:26`, `claim.ts:121,442`, `frames-hinge.ts:136`, `details-aside.ts:39`, `details-g-span.ts:44`, `terms.ts:106`, `terms-special.ts:23`, `frames-sake.ts:96`, `details-hinge.ts:52`, `lists.ts:182`, `terms-literal.ts:88`, `word-shape.ts:48,64`, `enforce-rows.ts:491`, `resolve.ts:1172`, `evaluate.ts:337`, `actions.ts:319`); morph gloss labels, which write the code (`frames-stance.ts:177`, `terms-blank.ts:43`, `details-hinge.ts:35`, `terms-pronoun.ts` all 8, `terms.ts:131,135,144,149,228,230,232,236,293,305,477,548`, `details-likeness.ts:33`, `details-aside.ts:40`, `numbers.ts:112,114`, `built.ts:67-80`, `lists.ts:122`, `body-stand-in.ts:87`, `terms-quote.ts` all 3, `terms-literal.ts:52`, `details-g-span.ts:45`, `acts.ts:287`, `morph-gloss-tables.ts:521`, `morph-gloss-labels.ts:547`, `morph-gloss.ts:482`, `reply.ts:175,190`, `terms-stand-in.ts:31`); keys and paths by code (`terms.ts:204`, `scope.ts:287,434`, `word-codes.ts:142` `overlayKey`, `tags.ts:19`, `match.ts:518,543`, `translate.ts:1140`, `standing-orders.ts:171`, `enforce-rows.ts:576`, `llm-prompt.ts:152`, `cli.ts:127`); a code compared, which is a reader (`frames.ts:91`), story `forms-role-letter-readers`.

- Root-cause idea `surface-words-spelled-once.md`: a word built from codes, spelled once by the respeller's word step.
- Approach check: `surface-words-spelled-once.md`: kept, no cluster is left in this story.

## Decisions settled

- **A part, not a case of `spellCode`** (Autonomous): `CodePart` gains `roleLetter`, a word's role letter as written, with the row `{ set: "form.roleLetter", part: "roleLetter", slot: false }`; `spellCode("form.roleLetter", code, inventory)` then writes it with no new branch, and the readers story reads it with `readCode`. The story allows either; a part keeps the table the one place a set read by code is named.
