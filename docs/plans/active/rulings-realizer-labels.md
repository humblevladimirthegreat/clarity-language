# Handoff: rulings-realizer-labels

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (number leaves and titled phrases' labels through the glosser's label functions; no realizer table from a number's fields or a hook's series to an English label): C1, C2, C3; open.
- D2 (a test over the doc corpus's number words and titled phrases: realizer gloss equals glosser gloss): C2 (numbers), C3 (titled phrases); open.
- D3 (the four reproductions trip `ok`): C2 (`thruedol`, `grubal`), C3 (`aon`, `zan`); the third already trips `ok` at the start; open.
- D4 (`round-trip --variants --all-gaps`: no number-shape `noRule`, no `noSpell` on a `.named` label or titled join name): C2, C3; open.
- D5 (`docs/meta/realizer.md` says where a leaf's label comes from): C4; open.
- D6 (`engine-diff --diff` shows only this story's differences): C5; open.
- D7 (`grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings`): C5; open.
- D8 (`round-trip -- --lower` and `--variants --lower` recorded, both `--check` pass, each moved key named here): C2, C3 lower their own; C5 checks; open.
- D9 (`npm run build` clean): C5; open.
- D10 (`npm run verify -- --changed` passes): C5; open.

- C1 (D1): landable (the glosser's label code exported and shared with its own call sites; the gloss output does not change).
- C2 (D1, D2, D3, D4, D8): landable (realizer number leaves through the glosser; its ratchets lowered in the cluster).
- C3 (D1, D2, D3, D4, D8): landable (titled phrases and hook labels through the glosser; its ratchets lowered in the cluster).
- C4 (D5): landable (meta doc only).
- C5 (D6, D7, D8, D9, D10): landable (checks only).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, glosser exports** (~15k; settles part of D1). Export from the glosser, and use at its own call sites, one function per label the realizer needs: a number word's label from its stem, role letter and ending (`numberLabel` plus `numberMarkSuffix` by ending, no surface suffix), the digitless `-r` blank (`NUMBER_BLANK`), a numeric prefix's kind (`numericKindLabel`), a scale word (`SCALE_GLOSS`), a fraction (`fractionGloss`), a range hook (`spanHookGloss`), an in-clause hook (`hookInClause`), a hooked join's hook (`hookedJoinHookLabel`), a join word's series label (`fenceJoinLabel`'s, standalone included), a same-role word (`sameRoleLabel`), and the strip of `.named` from a leaf right inside `NAME[…]`. Add each name to the realizer's import allowlist. Files: `src/parse/morph-gloss-labels.ts:118-511`, `src/parse/morph-gloss.ts:225-275`, `src/parse/morph-gloss.ts:105-120`, `src/parse/morph-gloss.ts:560-575`, `src/parse/morph-gloss-tables.ts:30-50`, `src/parse/morph-gloss-tables.ts:160-235`, `src/realize/meaning.test.ts:142-165`.
2. **C2, number leaves** (~38k; D1, D2, D3, D4, D8 for numbers). `src/realize/numbers.ts` (all), `src/realize/frames-number.ts` (all), `src/realize/built.ts:60-84`; tests `src/realize/terms-number.test.ts`, `src/realize/frames-number.test.ts`, `src/realize/numbers-and-literals.test.ts`, `src/realize/numbers-digitless.test.ts`, `src/realize/numbers-plural.test.ts`; new `src/realize/number-labels.test.ts` (D2's numbers half, shard group `doc-example-index`). If the view lacks a field (a body two stems could give), also `src/interpret/read-context.ts:131-155` and its `docs/meta/interpreter.md` sentence. Then `round-trip -- --lower` and `--variants --lower`.
3. **C3, titled phrases and hook labels** (~41k; D1, D2, D3, D4, D8 for titled phrases). `src/realize/details.ts:25-78`, `src/realize/details.ts:152-181`, `src/realize/details-range.ts`, `src/realize/details-place.ts`, `src/realize/claim.ts:290-305`, `src/realize/lists.ts` (join labels `JOB`, `STANDALONE_JOB`, `UNSPECIFIED_JOB`, `FILL_ASK_JOB`, `HOOK`, `TIME_POINT_BACK`; `joinLeaf`; `listGloss`'s `NAME[…]`); their tests; new `src/realize/titled-labels.test.ts` (D2's titled half). Then both `--lower`s.
4. **C4, realizer.md** (~5k; D5). `docs/meta/realizer.md:11-23` (the import rule's sentence on `extraNoun`, and the *Number glosses* paragraph, which says the opposite of this story today) and `docs/meta/realizer.md:35-50` (where a leaf's label comes from).
5. **C5, checks** (~20k; D6, D7, D8, D9, D10). `npm run engine-diff -- --diff`, `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings`, both round-trip `--check`s, `npm run build`, the full `verify`; land.

## Open files

None.

## Facts

- The start baseline was saved with `--harness` (the engine-diff record of the fork from `main`).
- On 2026-12-18 at the start, `round-trip --variants --all-gaps` (7076 trips judged) gave 175 gaps. In scope: 27 `noRule` *a negative number on a noun* (25 `lexReading:number`, 2 `term:thing`), 23 *a stance number …* and 3 *a digitless number …* (`lexReading:number:th`), 4 `term:number` and 2 `term:blank` *a digitless number `+-` / `_-` on -r*, 2 `lexReading:number` *a digitless number*, 2 *a number with a hosted word* (`comparative-arity.md:238`, `zogozelx zodozelx zal gral blragel vuzuvem.`); `noSpell` on titled phrases: 5 `hookJob:span` and 1 `slot:newMember` with a degree word before a named hook, 8 `shared:distribute` / `shared:ordinary` and 2 `slot:newMember` titled join names, 1 `claim` (`taking-turns.named` between two `/ɡ/` numbers, `say-amounts.md:137`). Out of scope (other stories): 22 *a titled extra-noun hook with nothing before it* and 6 *an extra-noun hook on the left* (`rulings-realizer-placement`), the `slot:newMember` *a hook after a /g/ part*, `unit:h`, `overlay:*`, `hookJob:resume` and `claim` series ones.
- `npm run realize -- spell` already inverts every glosser gloss of the in-scope variants (`NAME[z-none | g-dodo] | g-obsolescence`, `z-Alazun | th-negative-label-2 | v-departure`, `z-Alazun | [d-draft | g-minus-one] | v-write`, `z-dog | NAME[v-sleep | [w-never | using.named] | bl-house]`): the work is the realizer writing the glosser's labels.
- What the glosser writes where the realizer differs today: a stance number by `numberLabel(stem, "th")` (`th-negative-label-2`, `th-plus-minus-2`); `g-minus-one` for a minus number on a noun that is no fraction; a fraction (mantissa ≥ 2 right after a plain **-l** noun or a count) by `fractionGloss` (`g-half-of`); a hook with degree words inside `NAME[…]` keeps `.named` (`NAME[z-family | [w-hesitation | taking-turns.named] | z-Azozon]`), since `gloss-structure.ts` marks only the hook unit's top-level leaves `named`; a join with no members before it in a titled join name takes the standalone job (`NAME[z-none | g-dodo]`, `NAME[z-no-options | g-dodo]`); a range between two `/ɡ/` numbers on **-n** is `NAME[[z-cat-x | g-100yo] | taking-turns | g-50yo]`.
- The view keeps a number detail's or frame's stem as `values.number`, `numberBody(stem)` (`src/interpret/read-context.ts:139`: marker symbol, groups by `formatNumberGroup` joined by `,`, then `digitlessExp`), and its marker symbol apart as `values.marker`; a number term keeps the `NumberStem` itself (`term.stem`). A numeric prefix's `built` values hold `number` and no `marker`. `parseNumberStem` (`src/parse/word.ts:113`) reads spoken stems only.
- `docs/meta/realizer.md:22` (*Number glosses*) says the realizer writes number labels itself and does not import the glosser's `numberLabel`; this story reverses that, and C4 rewrites it.

## Decisions settled

- **The import allowlist names the glosser's label functions** (Autonomous, code shape). The story's *The change* has the realizer call the glosser's label functions, which needs their names on `REALIZE_IMPORTS` in `src/realize/meaning.test.ts`; each is a named import of a function that takes a stem or a spelling, as `extraNoun` already is, so the allowlist still keeps parse-tree words out of the realizer.
- **A number's stem is rebuilt from the view** (Autonomous, following the story). The realizer reads `values.number` with `values.marker` back into a `NumberStem`; a body two stems could give, with no field to tell them apart, is a `missingValue` gap, and the reader gains the field (with its `interpreter.md` sentence) only where `number-labels.test.ts` finds one in the doc corpus.
- **A titled phrase's labels are the glosser's as written** (Autonomous, pages and tools in line): `.named` stays on a hook bracketed with its degree words, and a join with nothing before it takes the standalone job, since `spell` inverts both and the round trip compares readings.
- **Two corpus test files** (Autonomous, code shape): `number-labels.test.ts` in C2 and `titled-labels.test.ts` in C3, so the clusters share no file.
