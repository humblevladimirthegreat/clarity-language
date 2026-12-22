# Handoff: forms-opaque-codes

**Status:** IN PROGRESS, 2026-12-22, phase 4 done (C3; phase 3 C2; phase 2 C1; phase 1 the map, the reproduction's first run and C9)

**Landable cut:** C3: D1 and D6 hold through it.

## Work map

- D1 (a code names its set and job and equals no member's spelling; a test): C1 the type, C2 the value and the test, holds.
- D2 (one boundary folder holds every function between a spelling and a code; the word grammar's blocks are read only through it): C6, open.
- D3 (the boundary's paths are one exported list, read by the check): C6, open.
- D4 (no interior module imports the spelling type or reads a member's spelling; a build check): C3 cleared the glosser and the realizer, C4 and C5 clear the rest, C6 writes the check, open.
- D5 (no interior code joins, slices or tests a code's letters; `defaultSpelling` gone or inside): no `Code` meets a string operation since C1; `defaultSpelling` is still called in `src/interpret/translate-links.ts` (C5), and C6 checks it, open.
- D6 (the nine functions take their inventory as a required parameter; each tree caller marked): C9, holds.
- D7 (the reproduction fails `npm test`; recorded here): C7, open. Its first run, before any change, is under **Facts**.
- D8 (the boundary test for every set, word grammar included, within the test budget): C7, open.
- D9 (`grammar-tables.md#code-table` states the codes, the boundary, its paths and the test): each cluster edits what it changes, C8 closes it, open.
- D10 (`npm run forms -- --drill --compare` passes, the baseline unchanged): C8, open.
- D11 (`npm run engine-diff -- --diff` reports no reading changed): C8, open.

Clusters:

- C1 (D5, D1's type): landable. Committed as *forms-opaque-codes C1: a code is an opaque type …*, with the code table's *Type* rows.
- C2 (D1): landable. Committed as *forms-opaque-codes C2: a code's value is its set and job …*, with the code table's definition of a code.
- C3 (D4, the glosser): landable. Committed as *forms-opaque-codes C3: the glosser's label tables are keyed by job …*, with the docs it changes.
- C4 (D4 the parser): landable.
- C5 (D4 the reader, the solver, the realizer, the round trip): landable.
- C6 (D2, D3, D4's and D5's check): landable, with every link and path to a moved file.
- C7 (D7, D8): landable.
- C8 (D9, D10, D11): landable.
- C9 (D6): landable. Committed in f59872a86, split off C4.

Forecast: 6 phases, on course. Phase 1 the map and C9, phase 2 C1, phase 3 C2, phase 4 C3; then C4 with C5, and C6 to C8. The order puts each shared module before its callers. Sizes by `outline --cluster`: C1's own files 101k before its call sites, C2 90k for the word grammar and 74k for classify and slot-match, C3 154k (one phase, its context at 300k at the end).

## Done items that hold

- D1: phase 3, `src/forms/spelling.test.ts` (*are never the same value*), under the default inventory; C7's boundary test repeats it under each traded one.
- D6: phase 1, the type check (a call that names no inventory does not compile), `npm run lint:inventory-sides` (each default has its reason) and the full `verify`.

## Closed files

- `docs/grammar/.vitepress/components/DigitPegs.vue`
- `docs/grammar/.vitepress/components/GlossOverlay.vue`
- `docs/grammar/.vitepress/components/InspectCard.vue`
- `docs/grammar/.vitepress/components/WizardSandbox.vue`
- `scripts/cheat-sheet-blocks.ts`
- `scripts/grammar-sets.test.ts`
- `scripts/grammar-sets.ts`
- `scripts/inventory-jobs.ts`
- `scripts/lib/design-search/pins.ts`
- `scripts/lib/lexicon-review-subjects.ts`
- `scripts/lib/meta-docs-identifiers.test.ts`
- `scripts/lib/meta-docs-identifiers.ts`
- `scripts/lint-inventory-sides.test.ts`
- `src/agent/permissions/act.ts`
- `src/agent/permissions/check.test.ts`
- `src/agent/permissions/command.ts`
- `src/agent/permissions/readback.ts`
- `src/digit-pegs.test.ts`
- `src/english-helper/analyze.ts`
- `src/english-helper/describe.ts`
- `src/english-helper/detectors.ts`
- `src/english-helper/verify.ts`
- `src/english-helper/wordnet-index.ts`
- `src/find/edits.ts`
- `src/find/query.ts`
- `src/find/rewrite.ts`
- `src/flashcards-claritish.ts`
- `src/flashcards-endings.ts`
- `src/flashcards-letters.ts`
- `src/flashcards-sets.ts`
- `src/forms/closed-stems.ts`
- `src/forms/inventory.ts`
- `src/forms/name-labels.ts`
- `src/forms/spelling.ts`
- `src/forms/spoken-number.ts`
- `src/game/build.ts`
- `src/game/generate.ts`
- `src/game/host.ts`
- `src/game/recast.ts`
- `src/game/voice.ts`
- `src/generic-ui/host.ts`
- `src/generic-ui/manifest.ts`
- `src/generic-ui/terms.ts`
- `src/grammar/check.test.ts`
- `src/grammar/expand.test.ts`
- `src/grammar/expand.ts`
- `src/grammar/joins/arity.test.ts`
- `src/grammar/render.ts`
- `src/grammar/shape-rows.ts`
- `src/grammar/types.ts`
- `src/interpret/actions.test.ts`
- `src/interpret/actions.ts`
- `src/interpret/claim-roles.ts`
- `src/interpret/cli.ts`
- `src/interpret/evaluate.ts`
- `src/interpret/evidence.test.ts`
- `src/interpret/evidence.ts`
- `src/interpret/host.ts`
- `src/interpret/labels.ts`
- `src/interpret/log.ts`
- `src/interpret/read-clauses.ts`
- `src/interpret/read-reply.test.ts`
- `src/interpret/read.test.ts`
- `src/interpret/run.ts`
- `src/interpret/solve.ts`
- `src/interpret/standing-orders.ts`
- `src/interpret/translate-acts.test.ts`
- `src/interpret/translate-bid.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-members.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate.ts`
- `src/lexicon-search.ts`
- `src/lint/cheat-sheet-tables.ts`
- `src/lint/template-trace.ts`
- `src/lint/word-bank-docs.ts`
- `src/lint/word-order.ts`
- `src/mind-map/build.ts`
- `src/mind-map/map.ts`
- `src/parse/classify.test.ts`
- `src/parse/code-table.ts`
- `src/parse/construction-sets.test.ts`
- `src/parse/ending-jobs.test.ts`
- `src/parse/enforce-bind-rows.test.ts`
- `src/parse/enforce-rows.test.ts`
- `src/parse/enforce-word.ts`
- `src/parse/gloss-built.ts`
- `src/parse/gloss-inverse.test.ts`
- `src/parse/gloss-inverse.ts`
- `src/parse/gloss-labels.ts`
- `src/parse/gloss-leaf-ability.ts`
- `src/parse/gloss-leaf-digitless.ts`
- `src/parse/gloss-leaf-fraction.ts`
- `src/parse/gloss-leaf-holder.ts`
- `src/parse/gloss-leaf-lateral.ts`
- `src/parse/gloss-leaf-number-label.ts`
- `src/parse/gloss-leaf-resume.ts`
- `src/parse/gloss-leaf-sake.ts`
- `src/parse/gloss-leaf-scale.ts`
- `src/parse/gloss-numbers.ts`
- `src/parse/leaf-front.test.ts`
- `src/parse/morph-gloss-labels.test.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/numeric-rows.test.ts`
- `src/parse/overlay-grade.ts`
- `src/parse/peel.ts`
- `src/parse/role-jobs.test.ts`
- `src/parse/scope.test.ts`
- `src/parse/sentence-build.ts`
- `src/parse/series-jobs.test.ts`
- `src/parse/set-jobs.test.ts`
- `src/parse/slot-match.test.ts`
- `src/parse/word-codes.test.ts`
- `src/parse/word-members.ts`
- `src/parse/word-shape-rules.test.ts`
- `src/parse/word-shape-rules.ts`
- `src/parse/written-forms.ts`
- `src/pegs/cli.ts`
- `src/realize/act-and-denial.test.ts`
- `src/realize/acts.ts`
- `src/realize/built.ts`
- `src/realize/claim.ts`
- `src/realize/clause-join.test.ts`
- `src/realize/clause-join.ts`
- `src/realize/details-aside.ts`
- `src/realize/details-place.ts`
- `src/realize/details-range.test.ts`
- `src/realize/details-range.ts`
- `src/realize/details-relation.ts`
- `src/realize/details.ts`
- `src/realize/frames-say.ts`
- `src/realize/frames-stance.ts`
- `src/realize/link-linker.ts`
- `src/realize/lists.ts`
- `src/realize/meaning.test.ts`
- `src/realize/meaning.ts`
- `src/realize/rows.test.ts`
- `src/realize/terms-list.ts`
- `src/realize/terms-pronoun.ts`
- `src/realize/terms-range.ts`
- `src/realize/terms-special.test.ts`
- `src/realize/terms.ts`
- `src/realize/words.ts`
- `src/retie/follow.ts`
- `src/retie/markdown.ts`
- `src/retie/rebuild.ts`
- `src/retie/tokens.ts`
- `src/root-tails.ts`
- `src/search/headings.ts`
- `src/tts/numbers.ts`
- `src/tts/plan.ts`

## Clusters left

1. C4 (D4): the parser's interior asks the word for its member. `src/parse/linkers.ts`, `src/parse/series.ts`, `src/parse/hook-jobs.ts`, `src/parse/mark-context.ts`, `src/parse/scope.ts`, `src/parse/resolve.ts`, `src/parse/tokens.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `src/parse/hook-compounds.ts`, `src/parse/construction-sets.ts`, `src/parse/construction-trace.ts`, `src/parse/classify.ts`, `src/parse/slot-match.ts`, `src/parse/inspect.ts`, `src/parse/enforce-rows.ts`, `src/parse/role-letter-readers.test.ts`. Take `series.ts` with the callers of its sets first (small sites, one script), then `classify.ts` with `slot-match.ts`. The sites are under **Open files**.
2. C5 (D4): `src/interpret/self-answer.ts`, `src/interpret/reply.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-links.ts`, `src/interpret/match.ts`, `src/interpret/value.ts`, `src/round-trip/fields.ts`. No file of `src/realize/` has a site left.
3. C6 (D2, D3, D4, D5): the word modules move into `src/forms/` (`src/parse/word.ts`, `src/parse/word.peggy`, `src/parse/word-grammar.ts`, `src/parse/word-blocks.ts`, `src/parse/word-members.ts`, `src/parse/word-codes.ts`, `src/parse/tokenize.ts`, `src/parse/span-scan.ts`, `src/parse/number-body.ts`, `src/parse/number-marker.ts`, `src/parse/word-shape.ts`), one script rewriting the imports, closed files included, the path list, and `scripts/lint-inventory-sides.ts` extended to the interior (a string operation, a template or a `+` on a code; an import of the spelling type; a read of an inventory's `sets`; a comparison, a string method, a key or a `has` on a value typed `Spelling`). `src/parse/gloss-assemble.ts` goes with it.
4. C7 (D7, D8): the boundary test in `src/forms/`, and the reproduction made again.
5. C8 (D9, D10, D11): `docs/meta/grammar-tables.md`, then the full drill and `npm run engine-diff -- --diff`.

## Open files

- `src/parse/classify.ts`: C4. `overlaySenseForm` `:142` builds an overlay lookup key, a `Spelling`, and imports the type; `overlayCodeShape` and `joinOverlayShape` take one. The key, the lookup of a word's overlay row and `pronounJobOf` go to the boundary. A follow-up in `docs/backlog/follow-ups.md` names this function: delete it with the move.
- `src/parse/slot-match.ts`: C4. `SET_PARTS` spells a word's part (`:80` to `:122`, `:149`) and compares it with `setMembers` (`:156`, `:166`), the inventory's spellings; it should give the member's job, and `setMembers` and `memberRoot` (`:182` to `:185`) jobs.
- `src/parse/classify.ts` `:565`, `:826`, `:845`, `:1078`: C4. Each joins a stem and an ending into a spelling (`heldSpelling`, `asSpelling`) to look up a row or a code.
- `src/parse/series.ts`: C4. `formSet` and every set it makes (`:48` to `:87`) and `joinSeriesOf` are sets of spellings. Nothing reads `barSeries`, `scaleSeries`, `kindSeries`, `pointBackHooks`, `timeJoins`, `binderSeries`, `sequenceSeries`, `stackedJoinRPos`, `respectivelyEndings`, `stackedRExemptVowels` or `joinSeriesOf` any more, nor `memoryChannels`, `liveChannels`, `reportedChannels` (`src/parse/enforce-structure.ts` `:204` to `:208`) and `spanVowels` (`src/parse/hook-jobs.ts` `:72`): delete them. `rankSeries` is read by `src/forms/spelling.test.ts` `:88` alone.
- `src/parse/linkers.ts` `:29` to `:49`, `:79`: C4. `linkerEnglishOf` keys a table by spelling, and `clearingLinkers` is a set of spellings; a linker is a root and an ending, so a boundary lookup gives its `parser.LINKER_ENGLISH` job and `LINKER_TAG` its label.
- C4's reads of a word's `raw` for its job, where the word holds it: `src/parse/scope.ts` `:683` to `:685` (`actPartsJob(series, ending)`), `src/parse/enforce-structure.ts` `:804`, `:814` and `src/parse/enforce.ts` `:269` (`directiveActs`), `src/parse/mark-context.ts` `:138` (`members.extraNoun`), `:484` to `:513` (`degreeWords`), `src/parse/hook-jobs.ts` `:191` (`members.discourseHook`), `src/parse/resolve.ts` `:784` (`timeHooks`, by `members`), `src/parse/hook-compounds.ts` `:22`, `:68`, `:99` to `:107`, `:127`, `:131`.
- C4's number markers: `markerJob(marker, inventory)` in `src/parse/resolve.ts` `:213`, `src/parse/mark-context.ts` `:205` and `:211`, `src/parse/scope.ts` `:320` becomes `writtenMarkerJob(marker)`, and `spanEndpointKinds` (`src/parse/hook-jobs.ts` `:56` to `:68`) a table by that job. `numberMarkerIdentity` then takes no inventory (`src/interpret/value.ts` `:211` and `src/parse/construction-trace.ts` `:82` drop theirs), and leaves the list of the nine in `docs/meta/grammar-tables.md#code-table`.
- `src/parse/tokens.ts` `:465` (`joinByPos`): C4. A table by the job of `parser.JOIN_BY_POS`.
- `src/parse/construction-sets.ts` `:42` to `:88`: C4. `formsOf(TABLE)` holds the default's spellings at module load; `grammar-sets` compares them with the table, and the trace may read them.
- `src/parse/gloss-assemble.ts` `:63`: C6. It joins a front's spelling (`frontSpelling`) to a written span; the join is a boundary function's.
- `scripts/lint-inventory-sides.ts`: C6 adds the interior's check.
- C5's sites: `src/interpret/read-reply.ts` `:572` (`members.extraNoun`), `src/interpret/read-terms.ts` `:381` (`members.discourseHook`), `src/interpret/read-context.ts` `:137` (`MARKER_SYMBOL`, a table no parsed stem needs), `src/interpret/match.ts` `:168` to `:170` (`plainWords` cuts a word's `raw`), `src/interpret/translate-body.ts` `:150` and `src/interpret/translate-links.ts` `:122` (each writes a hook word's `raw`; the first imports `Spelling`), `src/interpret/self-answer.ts` `:60`, `src/interpret/reply.ts` `:215` and `src/round-trip/fields.ts` `:72` and `:113` (each spells a member).

## Facts

- The type probe (`tmp/scratch/brand.ts`): with `type Code = { readonly [SIDE]: "code" }` over a string value, a comparison with a literal, a string method and an assignment to `string` fail to compile. A template literal and `+` still compile, so C6's check must catch those. A `string & { … }` brand, as `Spelling` is, still compares with a literal.
- `engine-diff` records glosses, rejections, printed readings, verdicts and realized text, never the solver's program.
- One hook spelling sits in up to four hook sets, so a hook word has one code per set (`HookMembers`), and `hookCode` takes the first set's.

- **The reproduction, before any change** (`joinOverlayShape`, `src/parse/classify.ts`: the job found by `Object.entries(codesByJob(set)).find(([, code]) => code.length === senseForm.length && code.startsWith(senseForm))`). It compiles, but for the import it leaves unused. `npm run forms -- --drill overlay.joinRelation` finds it: 90 of 100 texts differ, where the untouched tree gives row-driven. `npm test` finds it too, against the story's text: `src/forms/drill.test.ts` (*reads a traded overlay word as its job's code*) trades this set and `overlay.listVerb`, `overlay.evidential` and `overlay.likeness`. No type error and no test under the default inventory finds it, which is what D7 asks for. The full `npm test` was not run with the fault, only the four test files that trade or classify the set.
- **What C1 made** (`docs/meta/grammar-tables.md#code-table`): `Code` is opaque. `CodeText` is a string with a mark of its own, which `asSpelling`, `asCode` and every `Code` parameter refuse; `codeText(code)` gives it and `jobOfText(set, text)` reads it back (`src/forms/inventory.ts`), `codeOfText(sets, text)` to a code (`src/parse/word-codes.ts`). `codesIn(set)` is a set's codes as a `ReadonlySet`. `heldSpelling` and `defaultSpelling` moved to `src/forms/inventory.ts`. `codesOf`, `Coded`, `hookCodeKeyed`, `hookedJoinHookSpellings`, `hookedJoinCodeLabel`, `roleOfCode`, `roleOfCodeIn`, `endingOfCode` and `seriesOfCode` are gone.
- **Lookups beside each other:** `roleCode` / `roleText` / `roleOfText` / `roleOfTextIn`, `endingCode` / `endingText` / `endingOfText`, `seriesCode` / `seriesText` / `seriesOfText`, `memberCode` / `memberText` / `memberOfText`, `hookCode` / `hookText` / `hookMembersOfText`, `extraNounCode` / `extraNounText`. A set test takes the job: `seriesIn("parser.RANK_SERIES", series)`, `endingIn(set, ending)`, `endingsIn(set)`. `joinSeriesNames(series)` and `standaloneJoinGloss(series)` give a series' label by job.
- **Hooks:** `joinHook(word)` gives the hook's `HookMembers`. `hookVowelsText(column)` and `hookColumnOfText(vowels)` are a reading's `values.series`, and `hookedJoinHookLabel(job, pos)` takes the `parser.HOOK_EXTRA_NOUN` job.
- **Built words** (`src/forms/built.ts`): a `BuiltPart` is `{ slot, text, code? }`. `codePart(slot, code)` makes a coded part, `part(slot, text)` one of letters no set holds, `textParts(text)` the parts of a stem and an ending written as text. A builder compares `code`; the spelling step alone reads `text`.
- **What C2 made:** a code's value is `<set>:<job>` (`codeNamed`, `namedBy` in `src/forms/spelling.ts`, imported by `src/forms/inventory.ts` alone, which the lint's rule `code-maker` holds). `asCode`, `lettersOf`, `coded` and `CodeSite.overlays` are gone. A member with `same` has the named member's code (`spellingRoot`), unless it cuts letters off it. `codeText` and `defaultSpelling` look the job up in the default inventory.
- **Two codes, one spelling:** `closed.discourseHook.addToEarlier` and `closed.pointBackHook.inThere` are both `ar`. So `hookMembersOfCode` goes by the code's text, and a list of hook codes takes `distinctlySpelled` (`src/parse/word-codes.ts`), not a `Set<Code>`.
- **The word grammar** gives a member's text or its job, never a code. A shape value is `{ text: … }`, once `{ code: … }`, and the template's function is `shapeText`. `parseWord` finds a hook's job by its text.
- **Senses and grades** (`src/parse/word-codes.ts`): `senseParts(set, job)` gives a stem and an ending, `hostSplits(root)` a holder's host, grade and holder, `hostGradeOf(letter)` a grade, `tailRoot(stance, horizon, locus)` a lateral's anchor, and `hostKey(stem, grade)` takes the ending's job. `family.grade` is a job (`concrete`, `abstract`, `resume`), and `stanceGrade` takes the row's `job`.
- **For C6's check:** the letter list of C1 was found by a checker script, `tmp/scratch/code-letters.ts` (a `Code` in a template, a `+`, a `join`, a `String()`), which found none after C1. A `CodeText` still flows into string methods: in the interior `src/realize/terms.ts`, `src/realize/link-linker.ts`, `src/realize/acts.ts` and `src/interpret/read-clauses.ts` join one to a root for a gloss label or a message, which the check must allow, and the sites under **Open files** test one, which it must not.
- **Phase 2's checks:** `npm run engine-diff -- --diff` 0 differences, the full `verify` with no new error, and the drills of `parser.HOOK_EXTRA_NOUN`, `closed.discourseHook` and `overlay.joinRelation` row-driven. The full drill was not run.
- **Interior files that import `Spelling`** (phase 4, `grep`): `src/parse/set-jobs.ts`, `series-jobs.ts`, `hook-members.ts`, `classify.ts`, `ending-jobs.ts`, `role-jobs.ts`, `types.ts` (`raw`, `senseForm`), `number-marker.ts`, `hook-compounds.ts`, `series.ts` and `src/interpret/translate-body.ts`. The five lookup modules (`set-jobs.ts`, `series-jobs.ts`, `hook-members.ts`, `ending-jobs.ts`, `role-jobs.ts`) each hold a `…Spelling` function, so C6 moves them or those functions into the boundary.
- **Phase 3's checks:** `npm run engine-diff -- --diff` 0 differences, and the drills of `closed.discourseHook`, `overlay.joinRelation`, `overlay.evidential`, `overlay.may`, `parser.WORD_ENDING_CONSTRUCTIONS`, `parser.HOOK_EXTRA_NOUN`, `closed.pronoun`, `parser.TIME_JOINS` and `closed.linker` row-driven. The full drill was not run.
- The nine functions of D6 take `inventory` last and required, and `parseWords(input, parser, inventory)` its parser too. The default's marker sits on the line above the call.
- **What C3 made.** The label tables are by job: `DISCOURSE_HOOK_GLOSS`, `DISCOURSE_ADD_NAMED`, `HOOK_IN_CLAUSE_GLOSS`, `EXTRA_NOUN_LABEL`, `HOOK_EXTRA_NOUN_GLOSS` (`src/parse/morph-gloss-tables.ts`). `hookLabel(members, ctx)` takes the word's `HookMembers`; `extraNounHookLabel` and `inClauseHookLabel` read a hook by `{ column, ending }`. `joinMarkerLabel(word, ctx)`, `fenceJoinLabel(series, ending, pos, ctx)`, `numberLabel(stem, pos)`, `numericKindLabel(stem)`, `builtLeaf(values, pos, stem)`, `placeDetails` and `liftRanges` take no inventory. An act word's gloss comes from `actPartsJob`. `hookLabels`, `byForm`, `everyByForm`, `glossEndings` and `digitSyllables` are gone.
- **New boundary modules of C3:** `src/forms/spoken-number.ts` (`spokenPart`, `plainSpokenPart`: a written number as one spoken part), `src/forms/closed-stems.ts` (`namesClosedForm(root)`, `pronounStem(job, inventory)`, `onEnding(stem, ending)`), and `writtenNameRoot(text, inventory)` in `src/forms/name-labels.ts`. `overlayCode(row)` and `sensePartsOf(row)` (`src/parse/word-codes.ts`) give an overlay row's code, and its stem and ending, by its job.
- **A parsed number marker is always the written symbol** (`NumberMarker`, `src/parse/types.ts`), whichever writing the word used, so its job is `writtenMarkerJob(marker)` and needs no inventory.
- **`grammar-sets` reads a set of spellings from its form table alone:** a parser export of its name is compared only when `parserInventories` lists one, so C4 may delete any.
- **Phase 4's checks:** `npm run engine-diff -- --diff` 0 differences, the full `verify` with no new error, and the drills of `closed.discourseHook`, `parser.HOOK_EXTRA_NOUN`, `parser.WORD_ENDING_CONSTRUCTIONS`, `closed.turn`, `closed.polar`, `closed.pronoun`, `parser.DEGREE_WORDS` and `overlay.joinRelation` row-driven (`parser.SPAN_VOWELS` has no trade to make). The full drill was not run.

## Decisions settled

- Autonomous, high: a code is a string `<set>:<job>` at run time and an opaque type with no string operation at compile time. A string is a `Map` key, compares by `===` and prints in a record as it is, which an object of the two is not without interning.
- Autonomous, high: a set that names another set's members (`same`) has no codes of its own; its member's code is the named member's, so a series is one code whichever series set is asked.
- Autonomous, high: the boundary is the folder `src/forms/`, which already holds the inventories and the respeller; the word modules of `src/parse/` that read letters move into it.
- Autonomous, medium: the solver's atoms and match paths keep the letter they show today, given by one boundary function as text. It comes from the default inventory, so no trade in memory moves it.
- Blocking, accepted at high confidence (ledger line `forms-opaque-codes-1`): the realizer may import the hook lookups and the text lookups of a code; it loses the six names that read a code by its letters.
- Autonomous, high: a code's letters as text are a type of their own (`CodeText`), so text never passes for a code or a word's spelling, and C6's check can find it by type.
- Autonomous, high: a member named by `same` has the named member's code (its spelling root), whether the reference is the whole set's or one member's.
- Autonomous, medium: the seam vowels (`stanceVowel`, `reachVowel`, `locus`, `pointerVowel`, a tag's `vowels`, a say word's `reach` and `answer`) stay typed letters, as a root's are, and are no codes: `form.vowelSeries` is in neither the code table nor `src/grammar/sets.generated.ts`, and the drill trades it in no inventory. About 220 sites, the rows and the construction ids name them so. A follow-up asks for them by job. `family.grade`, an ending, became one.
- Autonomous, high: a discourse hook's job on a reading comes from its word, so a read given no tables names it too; it named none before, for want of an inventory. No reading with tables changes.
