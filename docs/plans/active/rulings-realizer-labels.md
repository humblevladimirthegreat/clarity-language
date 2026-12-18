# Handoff: rulings-realizer-labels

**Status:** IN PROGRESS, 2026-12-18, phase 1 done (C1, C2, C3).
**Landable cut:** C3: D2, D3 and D4 hold through it.

## Work map

- D1 (number leaves and titled phrases' labels through the glosser's label functions; no realizer table from a number's fields or a hook's series to an English label): C1, C2, C3 done; C2b left (the realizer's fraction decision still differs from the glosser's on four variants); open.
- D2 (a test over the doc corpus's number words and titled phrases: realizer gloss equals glosser gloss): holds.
- D3 (the four reproductions trip `ok`): holds.
- D4 (`round-trip --variants --all-gaps`: no number-shape `noRule`, no `noSpell` on a `.named` label or titled join name): holds.
- D5 (`docs/meta/realizer.md` says where a leaf's label comes from): C4; open.
- D6 (`engine-diff --diff` shows only this story's differences): C5; open.
- D7 (`grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings`): C5; open.
- D8 (`round-trip -- --lower` and `--variants --lower` recorded, both `--check` pass, each moved key named here): lowered in phase 1 (see Facts); C2b lowers again, C5 checks; open.
- D9 (`npm run build` clean): C5; open.
- D10 (`npm run verify -- --changed` passes): C5; open.

- C1 (D1): landable (done).
- C2 (D1, D2, D3, D4, D8): landable (done).
- C3 (D1, D2, D3, D4, D8): landable (done).
- C2b (D1, D8): landable (a realizer condition and its variant ratchet).
- C4 (D5): landable (meta doc only).
- C5 (D6, D7, D8, D9, D10): landable (checks only).

## Done items that hold

- D2: `src/realize/number-labels.test.ts` (383 doc number words) and `src/realize/titled-labels.test.ts` (7 doc examples with `NAME[`) pass; phase 1.
- D3: `npm run realize -- view` trips `ok` on all four (`lexReading:number:th`, `claim`, `hookJob:span`, `shared:distribute`); phase 1.
- D4: `round-trip --variants --all-gaps` after phase 1: 97 gaps (175 at the start), none a `noRule` naming a number shape, none a `noSpell` on a `.named` label or a `NAME[…]`.

## Closed files

- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/number-marker.ts`
- `src/realize/meaning.test.ts`
- `src/realize/numbers.ts`
- `src/realize/frames-number.ts`
- `src/realize/frames-number.test.ts`
- `src/realize/number-labels.test.ts`
- `src/realize/details.ts`
- `src/realize/details-range.ts`
- `src/realize/details-place.ts`
- `src/realize/claim.ts`
- `src/realize/lists.ts`
- `src/realize/terms-range.ts`
- `src/realize/titled-labels.test.ts`

## Clusters left

1. **C2b, the fraction decision** (~8k; D1, D8). The realizer decides a fraction in `src/realize/terms.ts:405-420` (`(prev ? isPlainCount(prev) : plainNoun) ? fractionLeaf(detail)`, `plainNoun` from `src/realize/terms-thing.ts:50-65`); the glosser's `isFraction` (`src/parse/morph-gloss.ts:228-245`, closed: read only) calls a minus N (N ≥ 2) a fraction right after a plain count `g+N` on **-l**, or right after a plain content noun on **-l** / **-ln** under z/d/b, a plural noun included, and the noun before a range too. Widen the realizer's condition to the glosser's, so these four variants trip `ok` instead of `noSpell` `g-minus-three` / `g-minus-five`: `zogozelx grugel.` (numbers.md:64), `zazozon dogozelx gruzal oel grawal vayebel.` (open-ranges.md:66), `zazozon dogozelx grugel oer grazal vayebel.` (open-ranges.md:115), `zodozel grugel oel grazal vowurol.` (ranges.md:246). Add a case to a test of `terms.ts`'s fraction path, `npm run test-doc-reads -- --write` it, then `npm run round-trip -- --lower` and `--variants --lower` and commit each.
2. **C4, realizer.md** (~5k; D5). `docs/meta/realizer.md:11-23`: the import rule's sentence that `extraNoun` is the one parser table the realizer reads, and the *Number glosses* paragraph (line 22), which says the realizer writes number labels itself and does not import `numberLabel`; both now say the opposite of the code. Say where a leaf's label comes from: a number leaf, a hook's, a join's and a titled phrase's labels are the glosser's label functions (Facts), called with the view's fields; `.named` inside `NAME[…]` by `namedInPackage`; the realizer decides only *when* (a fraction, a scale word, a blank) from the view. Check `docs/meta/realizer.md:44` (*a word's leaf gloss comes from the gloss index … never writes an English label*) against it. Markdown outside `docs/grammar/`: no build.
3. **C5, checks** (~20k; D6, D7, D8, D9, D10). `npm run engine-diff -- --diff` (the start record was saved with `--harness`; the story changes no parser, reader or solver output, so any difference is a regression), `npm run grammar-rows -- --check`, `npm run unassigned-rows -- --check`, `npm run grammar-rows -- --rulings` (the story logged no ruling), `npm run round-trip -- --check` and `--variants --check`, `npm run build`, the full `verify`; then land (`conducting.md#a-plan-that-lands`).

## Open files

None.

## Facts

- **Glosser exports** (C1). `src/parse/morph-gloss-labels.ts`: `numberLabel(stem, pos, inventory?)` (no inventory: the stem's markers must be written symbols, else it throws), `numericKindLabel(stem, inventory?)`, `spanHookGloss(inventory)`, `hookedJoinHookLabel(hook, pos, inventory)`, `fenceJoinLabel(series, ending, pos, ctx: MorphGlossContext, inventory)` (plain join label; `ctx.fillAsk`, `ctx.standaloneJoin`, `ctx.kindReference`), `namedInPackage(gloss)`. `src/parse/morph-gloss-tables.ts`: `numberEndingSuffix(ending)` (`""` l, `.about` m, `.named` n, `.again` r; throws on any other), `numberBlankLabel(marker, fillAsk)` (undefined for `+-`, `_-`), `scaleLabel(pos, about)` (whole leaf), `fractionLabel(n)` (whole leaf, `g-half-of`), `SCALE_GLOSS`, `FRACTION_NAMES`, `extraNoun`, `hookInClause`. `src/parse/number-marker.ts`: `writtenMarkerJob(marker)`. All are on `REALIZE_IMPORTS` in `src/realize/meaning.test.ts` (with the type `MorphGlossContext`); the glosser's own call sites use them, so its output did not change.
- **Realizer numbers** (C2). `src/realize/numbers.ts` keeps every exported name and signature, and adds `numberStem(body, marker?)` (the view's `values.number` back into a `NumberStem`: the marker from `values.marker` or else the longest at the body's start; groups as `formatNumberGroup` writes them; a whole rest that is a bare exponent is digitless; a trailing `e` / `e-` after one plain mantissa folds into the exponent as the parser's `foldDigitlessTail` does), `numberValuesLeaf`, `numberStemLeaf` and `stanceNumberLeaf`. Its own label tables are gone; `KIND_SCALE`, `SPEECH_MARKER`, `markerSymbol` and a new `SCALE_LETTER` (scale name → letter) name no English and stay. No body in the doc corpus is ambiguous, so the reader gained no field. A scale word's `.about` follows the glosser: on **-m** only, so on **-n** it writes `g-amount`.
- **Realizer titled phrases** (C3). `src/realize/details.ts`'s `spanLabels` / `inClauseLabels` are the glosser's tables; a new `titledHookWord` drops `.named` from a hook alone in `NAME[…]` and keeps it on one bracketed with a degree word or restrictor (used by `details-range.ts`, `details-place.ts`). `src/realize/lists.ts` writes join labels with `fenceJoinLabel` (a standalone join writes `none`, `no-options`) and hooked-join hooks with `hookedJoinHookLabel`; a SHARED number with no scale that hosts a word calls `numberDetailLeaf(detail, writers.landmark)`. `src/realize/terms-range.ts`'s `liftRanges` returns `{ pieces, titled }`, and `afterPhrase` wraps a titled lifted range `NAME[last | hook | end]`; a titled range among several ranges is a `noRule` gap. `SAME_ROLE_SUFFIX` in `details.ts` (an ending's suffix) stays.
- **Ratchets after phase 1.** `round-trip -- --lower`: nothing moved (ok 2475). `--variants --lower`: ok 6902 → 6977; `anaphor:content` 2 → 1, `claim` 21 → 5, `edge:force` 18 → 13, `hookJob:extraNoun` 34 → 32, `hookJob:span` 11 → 6, `lexReading:number` 1 → 0, `lexReading:number:th` 24 → 0, `lexReading:standIn` 2 → 0, `overlay:clause_hinge:th` 2 → 0, `overlay:evidential:th` 13 → 0, `shared:distribute` 6 → 0, `shared:ordinary` 10 → 4, `slot:newMember` 68 → 47; the `slot:newMember` note (63 → 68) went with it. No key rose.
- Phase 1's full `verify` passed (0 new).

## Decisions settled

- **The import allowlist names the glosser's label functions** (Autonomous, code shape). The story's *The change* has the realizer call the glosser's label functions, which needs their names on `REALIZE_IMPORTS`; each is a named import of a function or table that takes a stem, a spelling or a series, as `extraNoun` already was, so the allowlist still keeps parse-tree words out of the realizer.
- **A number's stem is rebuilt from the view** (Autonomous, following the story). The realizer reads `values.number` with `values.marker` back into a `NumberStem`; the corpus test found no body two stems could give, so the reader gained no field.
- **A titled phrase's labels are the glosser's as written** (Autonomous, pages and tools in line): `.named` stays on a hook bracketed with its degree words, and a join with nothing before it takes the standalone job, since `spell` inverts both and the round trip compares readings.
- **Where a realizer table and the glosser's function disagreed, the glosser's answer stands** (Autonomous, pages and tools in line): a named hooked-join hook (`in.named`, `using.named`) is written, not refused; a join on **-r** of any series in `parser.JOIN_SERIES` takes the glosser's member label (`something`, `wh`), not a refusal; a scale word on **-n** drops `.named`.
- **Two corpus test files** (Autonomous, code shape): `number-labels.test.ts` (C2) and `titled-labels.test.ts` (C3), so the two leaves shared no file.
