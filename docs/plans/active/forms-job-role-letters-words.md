# forms-job-role-letters-words: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 2 done (C3, C5); phase 3 starts at C4.
**Landable cut:** C5: D2, D3 and D4 hold through it (C3 and C5 are one commit, `231ecd1ff`, and its generator commit; the phase's full verify passed).

## Work map

The Definition of Done of `forms-job-role-letters-words.md`:

- D1: a word's role typed as its job; `word.peggy` writes the job; one lookup module; the role-letter types of `src/interpret/host.ts` and `src/lexicon-search.ts` that type or a subset. Built in C1, C3 and C5 (`Pos` is `RoleJob`; `lexicon-search.ts` has no role-letter type left, `posEnglish` is keyed by `Pos`); open in C4 (`host.ts`'s `RoleLetter`).
- D2: no engine code reads a word's role by its letters. Holds (C3).
- D3: the rows' slots and the keys as they were; one conversion from a slot's letter to its job where a word is matched to a slot, its comment naming `forms-job-role-letters-rows`. Holds (C2's `slotRoles`; C3 reads a partner's `skip` letters through it too).
- D4: a parser message, morph gloss or inspect card shows the same role spelling, spelled through the lookup. Holds (C3).
- D5: `npm run engine-diff -- --diff` reports no reading changed. Cluster C6. Open.

- C1 (D1): landable. Done.
- C2 (D2, D3, D4): landable. Done.
- C3 (D1, D2, D3, D4): landable. Done.
- C5 (D1): landable. Done (in C3's commit).
- C4 (D1): not landable (a claim's role keys flip at once, landable only once its tests pass).
- C6 (D5): landable.

Forecast: C4 ~110k, C6 ~30k: phase 3 takes both. Three phases, as `size` says.

## Done items that hold

- D2: phase 2, C3: `npm run typecheck` clean with `Pos` the jobs, the full `npm test` and the phase's full `verify` green.
- D3: phase 2, C3: `src/parse/enforce-rows.test.ts`, `src/parse/slot-match.test.ts`.
- D4: phase 2, C3: `src/parse/inspect.test.ts`, `src/parse/morph-gloss.test.ts`, the full `verify`.

## Closed files

- `src/parse/role-jobs.test.ts`
- `src/parse/role-letter-readers.test.ts`
- `src/parse/enforce-rows.test.ts`
- `src/parse/code-table.ts`
- `src/parse/word-codes.ts`
- `src/parse/slot-match.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/enforce-word.ts`
- `src/parse/enforce-recast.ts`
- `src/parse/enforce-retired.ts`
- `src/parse/enforce.ts`
- `src/parse/tokens.ts`
- `src/parse/resolve.ts`
- `src/parse/resolve-anaphor.ts`
- `src/parse/resolve-pointers.ts`
- `src/parse/scope.ts`
- `src/parse/sentence-build.ts`
- `src/parse/construction-trace.ts`
- `src/parse/inspect.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/written-forms.ts`
- `src/parse/ast-walk.ts`
- `src/parse/gloss-structure.ts`
- `src/parse/hook-jobs.ts`
- `src/parse/linkers.ts`
- `src/parse/mark-context.ts`
- `src/parse/stance-joins.ts`
- `src/parse/verb-items.ts`
- `src/parse/verbless.ts`
- `src/find/edits.ts`
- `src/find/query.ts`
- `src/forms/code-respell.ts`
- `src/forms/drill.ts`
- `src/forms/parts.ts`
- `src/forms/respell.ts`
- `src/flashcards-letters.ts`
- `src/lint/ageben-docs.ts`
- `src/tts/numbers.ts`
- `src/tts/plan.ts`
- `src/parse/role-jobs.ts`
- `src/parse/types.ts`
- `src/grammar/shape-rows.ts`
- `src/parse/word.peggy`
- `src/generated/word-parser.js`
- `src/parse/gloss-inverse.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/classify.ts`
- `src/parse/browser.ts`
- `src/lint/word-bank-docs.ts`
- `src/lexicon-search.ts`
- `src/english-helper/lexicon.ts`
- `src/english-helper/describe.ts`
- `src/english-helper/wordnet-index.ts`
- `scripts/lib/lexicon-review-subjects.ts`
- `scripts/grammar-sets.ts`
- `src/realize/numbers.ts`
- `src/realize/terms.ts`
- `src/realize/lists.ts`
- `src/realize/meaning.test.ts`
- `src/realize/number-labels.test.ts`
- `docs/grammar/.vitepress/components/InspectCard.vue`
- `src/forms/respell.test.ts`
- `src/lexicon-search.test.ts`
- `src/english-helper/lexicon.test.ts`
- `src/place-root.test.ts`
- `src/parse/enforce-bind-rows.test.ts`
- `src/parse/holder-rulings.test.ts`
- `src/parse/inspect.test.ts`
- `src/parse/morph-gloss-labels.test.ts`
- `src/parse/parse.test.ts`
- `src/parse/resolve.test.ts`
- `src/parse/scope.test.ts`
- `src/parse/slot-match.test.ts`
- `src/parse/word-codes.test.ts`
- `src/parse/word-grammar.test.ts`
- `src/parse/word.test.ts`

## Clusters left

1. **C4, a claim's roles** (D1). `src/interpret/host.ts:25` (`RoleLetter`) and `src/interpret/types.ts:78` (`roles: Partial<Record<"z" | "d" | "b", Term>>`) to `Extract<Pos, "subject" | "object" | "extraNoun">`. The phase 1 trial flip gave 315 compile errors, about half in tests (`read.test.ts` 43, `read-audit.test.ts` 28, `translate.ts` 25, `translate-helpers.ts` 18, `src/game/host.ts` 18, `read-values.test.ts` 14, …); most are `.roles.z`-style property reads (TS2339), which a script can rename by the error's position. The uncaught ones: the `["z", "d", "b"] as const` loops (`src/interpret/translate.ts:469,1138,1151,1259,1285`, `translate-helpers.ts:337,345`, `translate-links.ts:63,129,135`, `translate-body.ts:171`, `translate-members.ts:31`, `solve.ts:230`, `solve-questions.ts:55`, `actions.ts:136`, `coverage.ts:196`, `run.ts:173`, `cli.ts:131`, `src/game/host.ts:30,477,488`, `src/game/engine.ts:258`, `src/game/recast.ts:42`, `src/realize/meaning.ts:62`, `src/realize/frames-binder.ts:144`, `src/realize/details-island.ts:15`, `src/english-helper/analyze.ts:509`); and each place a claim's role key becomes a string: the solver's atoms `${r}(…)` (`translate.ts:469`), the reading text (`cli.ts:131`), `placeOf(claim, l)[0]` (`translate.ts:1259`), the mind map's `node.role` (`src/mind-map/build.ts`, shown by `MindMapNode.vue` through `roleTitle(roleLetters, node.role)`, which is keyed by letter): those keep the letter through `roleCode`. Drop `roleOfCode` from `src/interpret/read-reply.ts:188`; `citedLetter` and `cite` there (about line 578-592) return and take `"z" | "d" | "b"`, a claim's role key, and flip with it. Files: the ones above, `src/interpret/read*.ts`, `reply-clause.ts`, `steps.ts`, `src/round-trip/fields.ts`, and their tests.
2. **C6, the close** (D5). `npm run engine-diff -- --diff` (the start record is saved), the full `verify`, the Definition of Done checked, the handoff deleted.

## Open files

- `src/interpret/read-reply.ts:188`: `keep(roleOfCode(letter))` on a claim's role keys, `roleOfCode` dropped in C4; `citedLetter` (about line 578) builds its letter with `roleCode(blank.pos)` until the keys flip.
- `src/interpret/read.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-clauses.ts`, `src/interpret/read-recast.ts`, `src/interpret/reply-clause.ts`, `src/interpret/steps.ts`, `src/interpret/translate-helpers.ts`, `src/round-trip/fields.ts`, `src/interpret/read.test.ts`, `src/interpret/read-values.test.ts`: done for a word's role (C2, C3); C4 flips their claim-role reads.
- `src/english-helper/analyze.ts:509`: done for a word's role (C5's `ROLE.verb`); C4's claim-role loop.

## Facts

- The lookup is `src/parse/role-jobs.ts`: `ROLE_SET = "form.roleLetter"`; `type RoleJob` (`"subject" | "object" | "extraNoun" | "verb" | "adjective" | "nextDescriber" | "adverb" | "stance" | "joiner" | "act"`); `ROLE` (each role by its job, `ROLE.subject === "subject"`); `roleJob(pos: Pos): RoleJob` (a membership check); `isRole(value): value is Pos`; `roleCode(pos: Pos): string` (the default inventory's spelling, for a code or key); `roleOfCode(code: string): Pos` (throws on a non-member) and `roleOfCodeIn(code): Pos | undefined`; `roleSpelling(pos: Pos, inventory: FormInventory): string`. `Pos` (`src/parse/types.ts`) is `RoleJob`. `src/parse/browser.ts` exports `roleCode` for the site.
- `slotRoles(letters: readonly string[]): readonly Pos[]` in `src/parse/slot-match.ts` is the one conversion from a row slot's letters (memoized per array), with the comment naming `forms-job-role-letters-rows`; `formMatches`, `wordRuleAllows(id, pos: Pos | undefined)` and a partner's `skip` (`enforce-rows.ts`) read it.
- Still letters, by design until `forms-job-role-letters-structure`: a noun phrase's `coord.level`, a reply group's `letter` (`reply-clause.ts`), `RolePart`, a role compound's `part`. A role joins them as `roleCode(pos)`; a level becomes a role through `levelRole` (`src/parse/resolve.ts`, a `NounRole`). Also still letters: an overlay row's `pos` (`OverlayRow.pos`, `overlayKey(roleCode(pos), …)`), `english_by_pos` in the CSV (read through `roleOfCodeIn` in `parseEnglishByPos`), the realizer's gloss leaves and `values["pos"]` / `values["part"]` / `values.title` / a fragment's `aside` (all `roleCode`), and the lexicon review's subject keys.
- `bodyPosOk` in `word.peggy`'s initializer gets the role part's code (the rule's `of` passes the part's text), so it compares with `"h"` and `"g"`, not the jobs; the shape rows' `pos: { job: "pos" }` fields give the word its job. The word grammar's shape blocks come from `npm run grammar-sets -- --write`, then `npm run generate:word`.
- `grammar-sets`'s probe of `parser.JOIN_BY_POS` spells `joinByPos`'s role keys with `roleSpelling` (`scripts/grammar-sets.ts`), since the table lists letters.
- The realizer's import allowlist (`REALIZE_IMPORTS`, `src/realize/meaning.test.ts`) takes `ROLE`, `roleCode`, `roleOfCodeIn` and the type `RoleJob` from `role-jobs.ts`. The realizer's `pos` is a gloss code, made a role with `roleOfCodeIn` where a parser function takes `Pos` (`lists.ts`, `numbers.ts`).
- `posEnglish` (`PosEnglishMap` in `src/lexicon-search.ts`) is keyed by `Pos`; `ROLE_LETTERS` and `RoleLetter` are gone from it; `posEnglishLemmaList` keeps the old order through `POS_ENGLISH_ORDER`. `LexiconSuggestion.roles` (`src/english-helper/lexicon.ts`) is `Pos[]`; `describe.ts` and `wordnet-index.ts` print and key them by `roleCode`.
- **The widening scan** `tmp/scratch/widen-scan.mjs` (this checkout only) now flags unions of a job with other literals too (`Pos | ""`, `"gl" | "bl" | Pos`), which phase 1's version missed (`resolve.ts` `spellFront`, `morph-gloss.ts`'s prefix, `find/query.ts`'s role, `read-terms.ts`'s aside and title, which phase 1 had judged false positives). It lists about 140 sites, most of them false positives (frame families, slots, English word classes holding a word like `verb`). For C4 the trial flip of a claim's roles is the better guide.
- `engine-diff`'s `read` kind records the text `npm run reading` prints, so a claim's role printed by its key must stay the letter (`roleCode`).
- The start record of `engine-diff` is saved (`tmp/state/engine-diff.json`, of `cb0984839`, the branch's fork).
- The phase 2 full `verify` passed (0 new).
- Root-cause idea: `docs/backlog/ideas/root-cause/realizer-allowlist-job-lookups.md` (the realizer's allowlist takes each `*-jobs.ts` lookup by hand).
- Approach check: preflight: kept, the work list is one set's flip across fields, not three or more cases of one recipe.
- Approach check: `realizer-allowlist-job-lookups.md`: kept, C4 and C6 add no allowlist entry.

## Decisions settled

1. **Where a claim's roles go.** The Definition of Done names `src/interpret/host.ts`'s `RoleLetter`, which is the key type of a claim's roles (`src/interpret/types.ts:78`), so C4 flips a claim's roles to the jobs in this story; where a claim's role meets a key or the solver's atoms, which keep their letters until `forms-job-role-letters-rows`, the letter comes from `roleCode`. Autonomous (following the story).
2. **The two-step migration**: `ROLE` holds the letters through C2, so every caller moved with no reading changed, and C3 flips `ROLE` and `Pos` together. Autonomous (code shape).
3. **`RoleJob` written out by hand**, held to `form.roleLetter` by the module's test, not generated by `grammar-sets`, which makes no type for a `form.*` table. Autonomous (code shape).
4. **A table or set of roles is keyed by `ROLE.<job>`** (computed keys), not read through `roleCode`; `roleCode` is only for a string that leaves the engine's own comparisons (a key into data or rows, an id, a gloss, a reading value, an atom). Autonomous (code shape).
