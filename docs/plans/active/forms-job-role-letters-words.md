# forms-job-role-letters-words: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 done (C1, C2); phase 2 starts at C3.
**Landable cut:** C2: no Done item holds through it yet (C2 moves every caller to the lookup with no reading changed; D1, D2 and D4 hold only once C3 flips the values).

## Work map

The Definition of Done of `forms-job-role-letters-words.md`:

- D1: a word's role typed as its job; `word.peggy` writes the job; one lookup module; the role-letter types of `src/interpret/host.ts` and `src/lexicon-search.ts` that type or a subset. The module is built (C1); open in C3 (the type and the peggy), C5 (`lexicon-search.ts`), C4 (`host.ts`).
- D2: no engine code reads a word's role by its letters. C2 moved the callers; open in C3 (the flip makes a letter test fail to compile, and fixes what is left).
- D3: the rows' slots and the keys as they were; one conversion from a slot's letter to its job where a word is matched to a slot, its comment naming `forms-job-role-letters-rows`. Built in C2 (`slotRoles`); holds once C3 flips.
- D4: a parser message, morph gloss or inspect card shows the same role spelling, spelled through the lookup. C2 spelled the string sites through `roleCode` / `roleSpelling`; open in C3 (the tests, the rest).
- D5: `npm run engine-diff -- --diff` reports no reading changed. Cluster C6. Open.

- C1 (D1): landable. Done.
- C2 (D2, D3, D4): landable. Done.
- C3 (D1, D2, D3, D4): not landable (the flip of `Pos`, `ROLE`, the peggy and every producer is one change, landable only once its tests pass).
- C5 (D1): landable.
- C4 (D1): not landable (a claim's role keys flip at once, landable only once its tests pass).
- C6 (D5): landable.

Forecast: C3 ~80k, C5 ~15k (likely folded into C3, Facts), C4 ~110k, C6 ~30k: phase 2 takes C3 and C5, and C4 when its context allows; phase 3 takes what is left and C6. Three phases, as `size` says.

## Done items that hold

none yet (C1 and C2 are in, and each item waits on the flip of C3).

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

## Clusters left

1. **C3, the flip** (D1, D2, D3, D4).
   - `src/parse/role-jobs.ts`: `ROLE`'s values to the jobs (`subject: "subject"`, …, `satisfies { readonly [J in RoleJob]: J }`); `JOB_OF_ROLE` and `roleJob` then check membership only; `roleOfCode` / `roleOfCodeIn` return the job.
   - `src/parse/types.ts:32`: `export type Pos = RoleJob` (a type import from `./role-jobs.js`; `role-jobs.ts` imports only the type `Pos` back, so the cycle is type-only).
   - `src/grammar/shape-rows.ts`: the 7 parts `{ name: "pos", set: "form.roleLetter", … }` whose field is `pos: { code: "pos" }` (`prefixedWord.1` at about line 70, `prefixedWord.2` at 77, the rest up to `RolePrefix.1` and `RolePrefix.2` at 607-608) to `pos: { job: "pos" }` (`valueJs` of `src/parse/word-shape-rules.ts:233` emits the code-to-job lookup for a `job` value, as `NounEnding.*` does). Then `npm run generate:word`, `npm run grammar-rows -- --render --write`, and `--confirm PAGE#ID` for each section whose stamp only the flip moved.
   - `src/parse/word.peggy:4-8`, the hand-written `bodyPosOk`: `pos === "h"` to `pos === "adverb"`, `pos === "g"` to `pos === "adjective"` (the initializer writes jobs as strings, as line 62 does for endings).
   - Every other producer of a word's `pos`, which the type check names (TS2322 of a letter assigned to `Pos`): the closed words and pronouns of `src/parse/word.ts`, `src/realize/numbers.ts:98` (`pos as Pos`), and any `as Pos` cast; a producer that reads a letter from data takes `roleOfCode`.
   - The compile errors left by design after C2: `src/parse/gloss-inverse.ts` (`POS` at line 38, `rootSense(…, { pos })` at 345, `group(…)` at 707-708, the say-word loop at 715): the gloss leaves keep their letters until `forms-job-role-letters-close`, so a gloss letter becomes a role through `roleOfCode`; `src/parse/morph-gloss-labels.ts:841-858` (`bank[pos]`, a `"v"` argument); `src/parse/classify.ts:420` (`bank[pos]`); `src/lint/word-bank-docs.ts:153` (`packed[morph.pos]`): the banks are `posEnglish` of `src/lexicon-search.ts`, keyed by its `RoleLetter`, so C5 goes with this cluster (index by `roleCode(pos)` for one commit, or flip C5 at once).
   - `src/interpret/` where a claim's roles are built from a word's role: a claim's role keys stay the letters until C4, so such a site keys by `roleCode(pos)` (the type check names each, `Record<"z" | "d" | "b", …>` indexed by `Pos`); `src/interpret/read-reply.ts:187` already converts a claim's key with `roleOfCode(letter)`.
   - The tests that hold a word's `pos` to a letter: `src/forms/respell.test.ts:60,62` and `src/parse/morph-gloss-labels.test.ts:28` fail to compile; the rest fail at run time (`pos: "z"` in an expected value): convert each to `ROLE.<job>`.
   - Then the widening scan again (Facts), the scoped verify, `test-doc-reads -- --write` on the changed tests.
2. **C5, `lexicon-search.ts`** (D1). `src/lexicon-search.ts:10-14` (`ROLE_LETTERS`, `RoleLetter`) and `:144` (`POS_PREFIXES`) to `Pos`, the CSV's letter columns read through `roleOfCode` where the rows are loaded; `src/english-helper/lexicon.ts:11-66`; the `bank[pos]` sites above; their tests.
3. **C4, a claim's roles** (D1). `src/interpret/host.ts:25` (`RoleLetter`) and `src/interpret/types.ts:78` (`roles: Partial<Record<"z" | "d" | "b", Term>>`) to `Extract<Pos, "subject" | "object" | "extraNoun">`. The trial flip gave 315 compile errors, about half in tests (`read.test.ts` 43, `read-audit.test.ts` 28, `translate.ts` 25, `translate-helpers.ts` 18, `src/game/host.ts` 18, `read-values.test.ts` 14, …); most are `.roles.z`-style property reads (TS2339), which a script can rename by the error's position. The uncaught ones: the `["z", "d", "b"] as const` loops (`src/interpret/translate.ts:469,1138,1151,1259,1285`, `translate-helpers.ts:337,345`, `translate-links.ts:63,129,135`, `translate-body.ts:171`, `translate-members.ts:31`, `solve.ts:230`, `solve-questions.ts:55`, `actions.ts:136`, `coverage.ts:196`, `run.ts:173`, `cli.ts:131`, `src/game/host.ts:30,477,488`, `src/game/engine.ts:258`, `src/game/recast.ts:42`, `src/realize/meaning.ts:62`, `src/realize/frames-binder.ts:144`, `src/realize/details-island.ts:15`, `src/english-helper/analyze.ts:509`); and each place a claim's role key becomes a string: the solver's atoms `${r}(…)` (`translate.ts:469`), the reading text (`cli.ts:131`), `placeOf(claim, l)[0]` (`translate.ts:1259`): those keep the letter through `roleCode`. Drop `roleOfCode` from `src/interpret/read-reply.ts:187`.
4. **C6, the close** (D5). `npm run engine-diff -- --diff` (the start record is saved), the full `verify`, the Definition of Done checked, the handoff deleted.

## Open files

- `src/parse/role-jobs.ts`: the flip of `ROLE` and its functions (C3).
- `src/parse/classify.ts:420`: `bank[pos]` (C3 or C5).
- `src/parse/morph-gloss-labels.ts:841-858`: `bank[pos]` and the `"v"` argument (C3).
- `src/lint/word-bank-docs.ts:153`: `packed[morph.pos]` (C3 or C5).
- `src/interpret/read-reply.ts:187`: `keep(roleOfCode(letter))` on a claim's role keys, `roleOfCode` dropped in C4.
- `src/interpret/read.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-clauses.ts`, `src/interpret/read-recast.ts`, `src/interpret/reply-clause.ts`, `src/interpret/steps.ts`, `src/interpret/translate-helpers.ts`, `src/round-trip/fields.ts`: done for C2; C3 may key a claim role by `roleCode` here, and C4 flips their claim-role reads.

## Facts

- The lookup is `src/parse/role-jobs.ts`: `ROLE_SET = "form.roleLetter"`; `type RoleJob` (`"subject" | "object" | "extraNoun" | "verb" | "adjective" | "nextDescriber" | "adverb" | "stance" | "joiner" | "act"`, the table's order, held to the table by its test); `ROLE` (each role by its job, now `ROLE.subject === "z"`, typed as the literal); `roleJob(pos: Pos): RoleJob`; `isRole(value): value is Pos`; `roleCode(pos: Pos): string` (the default inventory's spelling, for a code or key); `roleOfCode(code: string): Pos` (throws on a non-member) and `roleOfCodeIn(code): Pos | undefined`; `roleSpelling(pos: Pos, inventory: FormInventory): string`.
- `slotRoles(letters: readonly string[]): readonly Pos[]` in `src/parse/slot-match.ts` is the one conversion from a row slot's letters (memoized per array), with the comment naming `forms-job-role-letters-rows`; `formMatches` (`slot.letters`) and `wordRuleAllows(id, pos: Pos | undefined)` of `src/parse/enforce-rows.ts` read it.
- After C2: `CODE_TABLE`'s `after` is `readonly Pos[]` (`[ROLE.act]`, `[ROLE.adverb]`); `CodeSite.pos` (`src/parse/word-codes.ts`) is `Pos`; `joinByPos(inventory)` (`src/parse/tokens.ts`) is keyed by `Pos`; the token tables `CONTENT_BY_POS`, `TAG_BY_POS`, `ODO_BY_POS`, `WRITING_SPAN_BY_POS`, the sets `ROLE_FRAME_POS`, `CLAUSE_ROLE_POS`, `NUMBER_POS`, `HOST_POS`, the two `NOUN_LETTERS` and `DIGITLESS_SCALE` are keyed by `ROLE.<job>`. A reading's `values["pos"]`, a construction trace id, a morph gloss's role prefix, `posPrefix` (`written-forms.ts`, `tts/numbers.ts`), the round trip's reader field `pos`, the find tool's `role` and every `overlayKey(…)` take `roleCode(pos)`; the inspect card's chip and PoS row take `roleSpelling(pos, defaultFormInventory())`.
- Left as they are, since they compare a role only with another role: `countKey`'s `perLetter` (`enforce-rows.ts:633`), `resumeKind` (`resolve-anaphor.ts:19`), `ctx.asOf` (`resolve.ts:880`). `NextUnit.letter` (`enforce-rows.ts`) and `unitRole` (`enforce-structure.ts:364`) mix a fence level (still a letter until `forms-job-role-letters-structure`) with a word's role, so the role is put in as `roleCode(pos)`; `group.letter` in `reply-clause.ts:408` is compared with `roleCode(b.pos)` for the same reason. `SLOT_PARTS` (`enforce-word.ts:20`, `resolve-pointers.ts:32`) holds a role compound's `part`, a parse-tree field of `forms-job-role-letters-structure`, and stays.
- The trial flip of `Pos` in phase 1 gave 247 errors (236 TS2367 comparisons, converted in C2 by a script that replaced the first role-letter literal at or after each error's column; 4 TS2345, 4 TS2322, 3 TS7053, which are the C3 items above). No `case "z":` on a role failed.
- **The widening scan**: `tmp/scratch/widen-scan.mjs` (if this checkout still has it; else rebuild it with the TypeScript API: with `Pos` and `ROLE` flipped to the jobs in memory through a compiler host that overrides `src/parse/types.ts` and `src/parse/role-jobs.ts`, list every expression whose type is a union of job literals and that sits in a template span, a `+`, an `in`, an index into a table with no job key, a comparison with a `string`, or a contextual type that takes any `string`). Run as `node tmp/scratch/widen-scan.mjs --no-tests`; after C2 it lists 15 sites, all intended (the ones above, `role-jobs.ts` itself, and two false positives in `read-terms.ts:239,745` and `slot-match.ts:259`). Run it again after the flip, without its overrides if `Pos` is already the jobs.
- The trial flip of a claim's roles gave 315 errors, about 155 of them in tests.
- `engine-diff`'s `read` kind records the text `npm run reading` prints, so a claim's role printed by its key must stay the letter (`roleCode`).
- The start record of `engine-diff` is saved (`tmp/state/engine-diff.json`, of `cb0984839`, the branch's fork).
- The phase 1 full `verify` passed (0 new).
- Approach check: preflight: kept, the work list is one set's flip across fields, not three or more cases of one recipe.

## Decisions settled

1. **Where a claim's roles go.** The Definition of Done names `src/interpret/host.ts`'s `RoleLetter`, which is the key type of a claim's roles (`src/interpret/types.ts:78`), so C4 flips a claim's roles to the jobs in this story; where a claim's role meets a key or the solver's atoms, which keep their letters until `forms-job-role-letters-rows`, the letter comes from `roleCode`. Autonomous (following the story).
2. **The two-step migration**: `ROLE` holds the letters through C2, so every caller moved with no reading changed, and C3 flips `ROLE` and `Pos` together. Autonomous (code shape).
3. **`RoleJob` written out by hand**, held to `form.roleLetter` by the module's test, not generated by `grammar-sets`, which makes no type for a `form.*` table. Autonomous (code shape).
4. **A table or set of roles is keyed by `ROLE.<job>`** (computed keys), not read through `roleCode`; `roleCode` is only for a string that leaves the engine's own comparisons (a key into data or rows, an id, a gloss, a reading value, an atom). Autonomous (code shape).
