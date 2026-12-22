# Handoff: forms-opaque-codes

**Status:** IN PROGRESS, 2026-12-22, phase 1 done (the map, the reproduction's first run, C9)

**Landable cut:** C9: D6 holds through it.

## Work map

- D1 (a code names its set and job and equals no member's spelling; a test): C1 the type, C2 the value and the test, open.
- D2 (one boundary folder holds every function between a spelling and a code; the word grammar's blocks are read only through it): C6, open.
- D3 (the boundary's paths are one exported list, read by the check): C6, open.
- D4 (no interior module imports the spelling type or reads a member's spelling; a build check): C3, C4 and C5 clear the sites, C6 writes the check, open.
- D5 (no interior code joins, slices or tests a code's letters; `defaultSpelling` gone or inside): C1, C6 checks it, open.
- D6 (the nine functions take their inventory as a required parameter; each tree caller marked): C9, holds.
- D7 (the reproduction fails `npm test`; recorded here): C7, open. Its first run, before any change, is under **Facts**.
- D8 (the boundary test for every set, word grammar included, within the test budget): C7, open.
- D9 (`grammar-tables.md#code-table` states the codes, the boundary, its paths and the test): each cluster edits what it changes, C8 closes it, open.
- D10 (`npm run forms -- --drill --compare` passes, the baseline unchanged): C8, open.
- D11 (`npm run engine-diff -- --diff` reports no reading changed): C8, open.

Clusters:

- C1 (D5, D1's type): landable, with the code table's *Type* rows edited in it.
- C2 (D1): landable, with the code table's definition of a code edited in it.
- C3 (D4, the glosser): landable.
- C4 (D4 the parser): landable.
- C5 (D4 the reader, the solver, the realizer, the round trip): landable.
- C6 (D2, D3, D4's and D5's check): landable, with every link and path to a moved file.
- C7 (D7, D8): landable.
- C8 (D9, D10, D11): landable.
- C9 (D6): landable. Committed in f59872a86, split off C4.

Forecast: 6 phases. Phase 1 the map and C9; then C1, C2, C3, C4 with C5, and C6 to C8. The order puts each shared module before its callers. Sizes by `outline --cluster`: C1's own files 101k before its call sites, C2 90k for the word grammar and 74k for classify and slot-match, C3 174k.

## Done items that hold

- D6: phase 1, the type check (a call that names no inventory does not compile), `npm run lint:inventory-sides` (each default has its reason) and the full `verify`.

## Closed files

- `src/game/build.ts`
- `src/game/recast.ts`
- `src/game/voice.ts`
- `src/interpret/log.ts`
- `src/mind-map/map.ts`
- `src/parse/peel.ts`
- `src/pegs/cli.ts`
- `src/retie/rebuild.ts`
- `src/retie/tokens.ts`
- `src/tts/plan.ts`
- `src/digit-pegs.test.ts`
- `src/parse/numeric-rows.test.ts`
- `docs/grammar/.vitepress/components/DigitPegs.vue`
- `docs/grammar/.vitepress/components/WizardSandbox.vue`

## Clusters left

1. C1 (D5, D1): `Code` becomes a type with no string operation, so each letter use is a compile error, and each is settled. `src/forms/spelling.ts`, `src/forms/inventory.ts`, `src/forms/built.ts`, `src/forms/respell.ts`, `src/forms/code-respell.ts`, `src/forms/parts.ts`, `src/parse/word-codes.ts`, `src/parse/set-jobs.ts`, `src/parse/series-jobs.ts`, `src/parse/ending-jobs.ts`, `src/parse/role-jobs.ts`, `src/parse/series-parts.ts`, `src/parse/hook-members.ts`, `src/parse/leaf-front.ts`, `src/parse/written-forms.ts`, then the callers `npm run -s typecheck` names: `roleCode` 105 uses in 37 files, `endingCode` 101 in 33, `seriesCode` 29 in 14, `codesOf` 41 in 15.
2. C2 (D1): the value of a code becomes `<set>:<job>`. `src/parse/word-members.ts`, `src/parse/word-blocks.ts`, `src/parse/word-shape-rules.ts`, `src/parse/word-shape-fns.ts`, `src/parse/word.peggy`, `src/parse/word-grammar.ts`, `src/parse/word.ts`, `src/parse/word-shape.ts`, `src/parse/hook-compounds.ts`, `src/parse/classify.ts`, `src/parse/slot-match.ts`, `src/parse/linkers.ts`, `src/parse/series.ts`, `src/parse/overlay-grade.ts`.
3. C3 (D4): label tables keyed by job, not by spelling. `src/parse/morph-gloss-tables.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss.ts`, `src/parse/gloss-inverse.ts`, `src/parse/gloss-labels.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-assemble.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/gloss-leaf-digitless.ts`.
4. C4 (D4): the parser's interior asks the word for its member. `src/parse/scope.ts`, `src/parse/mark-context.ts`, `src/parse/tokens.ts`, `src/parse/resolve.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-rows.ts`, `src/parse/inspect.ts`, `src/parse/hook-compounds.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/word-diff.ts`. The sites are under **Facts**.
5. C5 (D4): `src/interpret/self-answer.ts`, `src/interpret/reply.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/read.ts`, `src/interpret/normalize.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-links.ts`, `src/interpret/steps.ts`, `src/interpret/match.ts`, `src/interpret/value.ts`, `src/interpret/equal.ts`, `src/realize/words.ts`, `src/realize/details.ts`, `src/realize/details-place.ts`, `src/realize/details-range.ts`, `src/realize/details-relation.ts`, `src/realize/terms-range.ts`, `src/realize/built.ts`, `src/realize/lists.ts`, `src/realize/frames-occasion.ts`, `src/realize/clause-join.ts`, `src/round-trip/fields.ts`.
6. C6 (D2, D3, D4, D5): the word modules move into `src/forms/` (`src/parse/word.ts`, `src/parse/word.peggy`, `src/parse/word-grammar.ts`, `src/parse/word-blocks.ts`, `src/parse/word-codes.ts`, `src/parse/tokenize.ts`, `src/parse/span-scan.ts`, `src/parse/number-body.ts`, `src/parse/number-marker.ts`, `src/parse/word-shape.ts`), one script rewriting the imports, closed files included, the path list, and `scripts/lint-inventory-sides.ts` extended to the interior (a string operation, a template or a `+` on a code; an import of the spelling type; a read of an inventory's `sets`).
7. C7 (D7, D8): the boundary test in `src/forms/`, and the reproduction made again.
8. C8 (D9, D10, D11): `docs/meta/grammar-tables.md`, then the full drill and `npm run engine-diff -- --diff`.

## Open files

None yet.

## Facts

- The type probe (`tmp/scratch/brand.ts`): with `type Code = { readonly [SIDE]: "code" }` over a string value, a comparison with a literal, a string method and an assignment to `string` fail to compile. A template literal and `+` still compile, so C6's check must catch those. A `string & { … }` brand, as `Spelling` is, still compares with a literal.
- `engine-diff` records glosses, rejections, printed readings, verdicts and realized text, never the solver's program.
- One hook spelling sits in up to four hook sets, so a hook word has one code per set (`HookMembers`), and `hookCode` takes the first set's.

- **The reproduction, before any change** (`joinOverlayShape`, `src/parse/classify.ts`: the job found by `Object.entries(codesByJob(set)).find(([, code]) => code.length === senseForm.length && code.startsWith(senseForm))`). It compiles, but for the import it leaves unused. `npm run forms -- --drill overlay.joinRelation` finds it: 90 of 100 texts differ, where the untouched tree gives row-driven. `npm test` finds it too, against the story's text: `src/forms/drill.test.ts` (*reads a traded overlay word as its job's code*) trades this set and `overlay.listVerb`, `overlay.evidential` and `overlay.likeness`. No type error and no test under the default inventory finds it, which is what D7 asks for. The full `npm test` was not run with the fault, only the four test files that trade or classify the set.
- **A spelling read back from the word as written**, each to become a job the word holds: `src/parse/scope.ts:663` to `665` and `src/parse/morph-gloss-labels.ts:245` to `249` (the act, stance and polar words), `src/parse/mark-context.ts:139` (*contrary to*) and `:493` (the degree word), `src/interpret/read-reply.ts:572`, `src/interpret/read-context.ts:533` and `src/interpret/read-terms.ts:381` (hooks: `HookMembers` holds the job already), `src/interpret/self-answer.ts:60`.
- **A code cut or tested by letters:** `src/interpret/steps.ts:212`, `src/interpret/read-context.ts:206`, `src/interpret/match.ts:168` to `170`, `src/interpret/normalize.ts:120`, `src/realize/words.ts:52`, `src/realize/frames-occasion.ts:65` to `67`, `src/parse/resolve.ts:864`, `src/parse/enforce-structure.ts:34`, `src/parse/enforce-word.ts:31`. `hookParts` (`src/parse/hook-members.ts`) gives a hook's column and ending by job, which most of these want.
- **Letters in the word tree that no code table row holds:** `stanceVowel`, `reachVowel`, `locus` and `grade` (`src/parse/types.ts`) are typed as letters, and `src/interpret/equal.ts:278`, `src/interpret/translate-sake.ts:80`, `:122` and `:186` and `src/parse/classify.ts:613` and `:673` compare them with literals. C2 settles whether each becomes a job of `form.vowelSeries` or its own table: D1 and D5 do not hold while one is a letter.
- The nine functions of D6 take `inventory` last and required, and `parseWords(input, parser, inventory)` its parser too. The default's marker sits on the line above the call.

## Decisions settled

- Autonomous, high: a code is a string `<set>:<job>` at run time and an opaque type with no string operation at compile time. A string is a `Map` key, compares by `===` and prints in a record as it is, which an object of the two is not without interning.
- Autonomous, high: a set that names another set's members (`same`) has no codes of its own; its member's code is the named member's, so a series is one code whichever series set is asked.
- Autonomous, high: the boundary is the folder `src/forms/`, which already holds the inventories and the respeller; the word modules of `src/parse/` that read letters move into it.
- Autonomous, medium: the solver's atoms and match paths keep the letter they show today, given by one boundary function as text. It comes from the default inventory, so no trade in memory moves it.
