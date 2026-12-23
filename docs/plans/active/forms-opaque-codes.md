# Handoff: forms-opaque-codes

**Status:** IN PROGRESS, 2026-12-22, phase 5 done (C4 and C5; phase 4 C3; phase 3 C2; phase 2 C1; phase 1 the map, the reproduction's first run and C9)

**Landable cut:** C5: D1 and D6 hold through it.

## Work map

- D1 (a code names its set and job and equals no member's spelling; a test): C1 the type, C2 the value and the test, holds.
- D2 (one boundary folder holds every function between a spelling and a code; the word grammar's blocks are read only through it): C6, open.
- D3 (the boundary's paths are one exported list, read by the check): C6, open.
- D4 (no interior module imports the spelling type or reads a member's spelling; a build check): C3 cleared the glosser and the realizer, C4 and C5 the parser, the reader, the solver and the round trip but for the files that move and the six lists under **Open files**; C6 writes the check, open.
- D5 (no interior code joins, slices or tests a code's letters; `defaultSpelling` gone or inside): no `Code` meets a string operation since C1; `defaultSpelling` is called only in `src/forms/` and `src/parse/word-codes.ts`, which moves; C6 checks it, open.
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
- C4 (D4 the parser): landable. Committed with C5 as *forms-opaque-codes C4, C5: the parser, the reader, the solver and the round trip ask a word for its member by job*, with the code table's *A word's letters*.
- C5 (D4 the reader, the solver, the round trip): landable. Committed with C4.
- C6 (D2, D3, D4's and D5's check): landable, with every link and path to a moved file.
- C7 (D7, D8): landable.
- C8 (D9, D10, D11): landable.
- C9 (D6): landable. Committed in f59872a86, split off C4.

Forecast: 6 phases, on course: phase 6 takes C6, C7 and C8. C6 is wide and shallow (about 335 files import a module that moves, all rewritten by one script), and its check exists in draft.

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
- `scripts/inventory-jobs.ts`
- `scripts/lib/design-search/pins.ts`
- `scripts/lib/lexicon-review-subjects.ts`
- `scripts/lib/meta-docs-identifiers.test.ts`
- `scripts/lib/meta-docs-identifiers.ts`
- `scripts/lib/sweep.test.ts`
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
- `src/forms/spelling.test.ts`
- `src/forms/spelling.ts`
- `src/forms/spoken-number.ts`
- `src/forms/word-reads.ts`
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
- `src/interpret/match.ts`
- `src/interpret/read-clauses.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read-reply.test.ts`
- `src/interpret/read-reply.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/read.test.ts`
- `src/interpret/read.ts`
- `src/interpret/reply-clause.ts`
- `src/interpret/reply.ts`
- `src/interpret/run.ts`
- `src/interpret/self-answer.ts`
- `src/interpret/solve.ts`
- `src/interpret/standing-orders.ts`
- `src/interpret/translate-acts.test.ts`
- `src/interpret/translate-bid.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-links.ts`
- `src/interpret/translate-members.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate.ts`
- `src/interpret/value.ts`
- `src/lexicon-search.ts`
- `src/lint/ageben-docs.ts`
- `src/lint/ageben-words.ts`
- `src/lint/cheat-sheet-tables.ts`
- `src/lint/template-trace.ts`
- `src/lint/word-bank-docs.ts`
- `src/lint/word-order.ts`
- `src/mind-map/build.ts`
- `src/mind-map/map.ts`
- `src/parse/ambiguity.test.ts`
- `src/parse/classify.test.ts`
- `src/parse/classify.ts`
- `src/parse/code-table.ts`
- `src/parse/construction-trace.ts`
- `src/parse/ending-jobs.test.ts`
- `src/parse/enforce-bind-rows.test.ts`
- `src/parse/enforce-rows.test.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/enforce-word.ts`
- `src/parse/enforce.ts`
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
- `src/parse/hook-jobs.ts`
- `src/parse/index.ts`
- `src/parse/inspect.ts`
- `src/parse/leaf-front.test.ts`
- `src/parse/linkers.ts`
- `src/parse/mark-context.ts`
- `src/parse/morph-gloss-labels.test.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/numeric-rows.test.ts`
- `src/parse/overlay-grade.ts`
- `src/parse/peel.ts`
- `src/parse/resolve-anaphor.ts`
- `src/parse/resolve-pointers.ts`
- `src/parse/resolve.ts`
- `src/parse/role-jobs.test.ts`
- `src/parse/role-letter-readers.test.ts`
- `src/parse/scope.test.ts`
- `src/parse/scope.ts`
- `src/parse/sentence-build.ts`
- `src/parse/sentence-parser.test.ts`
- `src/parse/series-jobs.test.ts`
- `src/parse/series.ts`
- `src/parse/set-jobs.test.ts`
- `src/parse/slot-match.test.ts`
- `src/parse/slot-match.ts`
- `src/parse/tokens.test.ts`
- `src/parse/tokens.ts`
- `src/parse/verb-items.ts`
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
- `src/round-trip/fields.ts`
- `src/round-trip/variants.ts`
- `src/search/headings.ts`
- `src/tts/numbers.ts`
- `src/tts/plan.ts`

## Clusters left

1. C6 (D2, D3, D4, D5): the word modules move into `src/forms/` with `git mv`, one script rewriting the imports, closed files included: `src/parse/word.ts`, `src/parse/word.peggy`, `src/parse/word-grammar.ts`, `src/parse/word-blocks.ts`, `src/parse/word-members.ts`, `src/parse/word-codes.ts`, `src/parse/tokenize.ts`, `src/parse/span-scan.ts`, `src/parse/number-body.ts`, `src/parse/number-marker.ts`, `src/parse/word-shape.ts`, `src/parse/word-shape-fns.ts`, `src/parse/gloss-assemble.ts`, `src/parse/hook-compounds.ts`, `src/parse/word-diff.ts`, `src/parse/leaf-front.ts`, `src/parse/code-table.ts`, `src/parse/series-parts.ts`, and the five lookup modules `src/parse/set-jobs.ts`, `src/parse/series-jobs.ts`, `src/parse/hook-members.ts`, `src/parse/ending-jobs.ts`, `src/parse/role-jobs.ts`, each with its test. Then the path list (`src/forms/boundary.ts`), the six lists of `src/parse/construction-sets.ts`, and the interior's check beside `scripts/lint-inventory-sides.ts`, run from `scripts/lint-typed.ts`.
2. C7 (D7, D8): the boundary test in `src/forms/`, and the reproduction made again in a scratch copy.
3. C8 (D9, D10, D11): `docs/meta/grammar-tables.md`, then `npm run forms -- --drill --compare` and `npm run engine-diff -- --diff`.

## Open files

- `src/parse/construction-sets.ts` `:42`, `:45`, `:65`, `:80`, `:83`, `:88`: C6. Six lists hold the default's spellings (`formsOf(TABLE)`), read by `scripts/grammar-sets.ts` `:88` to `:105` and `src/parse/construction-sets.test.ts` alone. Delete them with their entries there; `JoinSeries` (`:91`) goes with them if nothing imports it.
- `src/parse/types.ts` `:187` (`raw`) and `:242` (`senseForm`): C6. The one interior file that still names `Spelling`; the check allows it here, or the two fields' type comes from a boundary module.
- `docs/meta/grammar-tables.md#code-table`: C6 for the paths, C8 for the rest. It names `src/parse/word-codes.ts` and each lookup module by path.
- `scripts/lint-inventory-sides.ts`: C6. Its header and `SPELLING_MODULE`, `INVENTORY_MODULE` stay; the interior's check is new.

## Facts

- **C6's check, in draft:** `tmp/scratch/c6-interior-check.ts` (this worktree) lists, by type, each interior use of a `Spelling`, a `CodeText` or a `Code` as letters. Edit its `BOUNDARY` pattern to the path list. After phase 5 it finds, outside the files that move, no string operation, no lookup and no inventory read, but these, all of which compare a word as written with another word as written and are right under any trade: `src/parse/resolve.ts` `:1220`, `src/parse/enforce-act.ts` `:19`, `src/parse/gloss-structure.ts` `:167` and `:193`, `src/parse/construction-trace.ts` `:570`, `src/interpret/match.ts` `:429`, `src/interpret/read-clauses.ts` `:67`, `src/interpret/evaluate.ts` `:84`, and `src/parse/inspect.ts` `:580`, `:707`, `:712`, `:723` (maps keyed by `LexWord["raw"]`).
- **What the check should allow,** so that it has no hole: a comparison of two values typed `Spelling`, neither a call; a `Map` or `Set` whose key type is `Spelling`; a template span, or a string slot of a closed list of names a text is printed in. The draft counts 118 template spans and about 90 string slots (`spelling→string`), nearly all `word.raw` in a rejection's detail (`src/parse/enforce-structure.ts` has 18, `src/parse/inspect.ts` 12). It should fail an import from `src/forms/spelling.ts` of anything but `Code` and `CodeText`, an import from `src/forms/inventory.ts` of a function whose signature names `Spelling` or `SetForms`, a `sets` read, and `formsOf`. A template gives a plain `string`, so the check should also fail a letter test on a `const` whose initializer holds a spelling.
- **What C4 and C5 made:** `src/forms/word-reads.ts` (new) holds each lookup that needs a word's letters: `writtenJob(set, word, inventory)`, `rootEndingJob(set, word, inventory)`, `senseKey(role, stem, ending)`, `wordSenseKey(role, word)`, `overlayRoot(row)`, `pronounOn(root, ending, plural, inventory)`, `actWordParts`, `restrictorParts`, `wholeStem` (moved from `resolve.ts`), `parseWholeWord(text, parser, inventory)`, `writtenLength(word)`, `writtenAs(word, text)`, `withoutBuiltVowel`, `sameButEnding`, `withDenialAfter`.
- **By job now:** `actJobOf(word)` (`src/parse/word-codes.ts`) is an act word's set and job, by its series and ending. `isDirectiveAct(act)` (`src/parse/enforce-structure.ts`), `isTimeHook(members)` (`src/parse/hook-members.ts`), `JOIN_BY_POS` (`src/parse/tokens.ts`, keyed by role), `CLAUSE_JOINS` (`src/interpret/evaluate.ts`, by series and ending). A slot's reader gives a word's member by job (`SET_PARTS`, `src/parse/slot-match.ts`).
- **Take no inventory any more:** `isAskingAct`, `isGenitiveHookWord`, `hookJob`, `mixedSpanEnds`, `spanEndpointKind`, `numberMarkerIdentity`, `classifyTokenBranch`, `classifyToTokenType`, `lexWordToToken`, `tokensFromLexWords`, `enforceRespectively`, `enforceDirectiveRemarks`, `pointsBack`, `userReply`, `wordFields`. `denialOf` and `checkedDenialOf` take the tables. So D6's list in the code table is eight functions: `numberMarkerIdentity` reads no spelling.
- **Deleted exports:** every `formSet` set of `src/parse/series.ts` with `formSet` and `joinSeriesOf`, `linkerEnglishOf`, `clearingLinkers`, `degreeWords`, `directiveActs`, `joinByPos`, `spanEndpointKinds`, `spanVowels`, `memoryChannels`, `liveChannels`, `reportedChannels`, `extraNounHooks`.
- **A made-up overlay word in a test** needs its `kind` and `job`, which a slot reads, and a planted overlay row a job of its own kind (`overlayCodeShape` reads the row's job, not its sense form).
- **C7's reproduction:** `joinOverlayShape` is gone. The same fault is now `overlayCodeShape` (`src/parse/classify.ts`) finding its job by `code.startsWith(…)` over `codesByJob(set)` in place of `row.job`; `Code` has no string method since C1, so it should fail to compile. The first run's record is below.
- **Phase 5's checks:** `npm run engine-diff -- --diff` 0 differences after C4 and C5, the full `verify` with no new error, and the drills of `closed.turn`, `closed.polar`, `closed.stance`, `closed.discourseHook`, `parser.HOOK_EXTRA_NOUN`, `overlay.joinRelation`, `overlay.evidential`, `closed.pronoun`, `closed.linker`, `parser.DEGREE_WORDS`, `parser.TIME_JOINS` and `parser.WORD_ENDING_CONSTRUCTIONS` row-driven. The full drill was not run.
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
- **Phase 2's checks:** `npm run engine-diff -- --diff` 0 differences, the full `verify` with no new error, and the drills of `parser.HOOK_EXTRA_NOUN`, `closed.discourseHook` and `overlay.joinRelation` row-driven. The full drill was not run.
- **Phase 3's checks:** `npm run engine-diff -- --diff` 0 differences, and the drills of `closed.discourseHook`, `overlay.joinRelation`, `overlay.evidential`, `overlay.may`, `parser.WORD_ENDING_CONSTRUCTIONS`, `parser.HOOK_EXTRA_NOUN`, `closed.pronoun`, `parser.TIME_JOINS` and `closed.linker` row-driven. The full drill was not run.
- The functions of D6 (eight now) take `inventory` last and required, and `parseWords(input, parser, inventory)` its parser too. The default's marker sits on the line above the call.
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
- Autonomous, high: an overlay word's parts come from its row's job, never looked up again by its sense form; the two agree on every row whose job is of its kind.
- Autonomous, high: an interior module may print a word as written and compare two words as written, since a trade respells both alike; it may not test, cut or look up a word's letters.
