# A spelling and a code as two types

**Status:** `IN PROGRESS`, 2026-12-22, phase 2: C3 done, C4 done but for D8's drill.

**Landable cut:** C3: D1, D2, D3, D4 and D5 hold through it.

## Work map

- D1 (two distinct types, a type test in both directions): C2, holds.
- D2 (every exported function of `inventory.ts` and `word-codes.ts` typed; a code read by a function that takes a code): C2, holds.
- D3 (no `codeInventory()` call outside the code-typed functions; each `defaultFormInventory()` call marked; a build check): C3, holds.
- D4 (no cast to either type outside their module; a build check): C3, holds.
- D5 (the word parser gives a hook word its members; `hookShape` and the cast gone; a test under a trade of a hook set alone): C1, holds.
- D6 (the reproduction fails to compile at `joinOverlayShape`): C4, holds.
- D7 (the code table section states the types, their inventories and the boundary functions): C4, holds.
- D8 (`npm run forms -- --drill --compare` passes, the baseline unchanged): C4, open.
- D9 (`npm run engine-diff -- --diff` reports no reading changed): C4, holds.

Clusters:

- C1 (D5): landable.
- C2 (D1, D2, part of D3): landable.
- C3 (D3, D4): landable.
- C4 (D6, D7, D8, D9): landable.

## Done items that hold

- D1: phase 1, `src/forms/spelling.test.ts`.
- D2: phase 1, the type check.
- D3 and D4: phase 2, `npm run lint:inventory-sides` (the build's `lint inventory sides`) and `scripts/lint-inventory-sides.test.ts`.
- D6: phase 2, the errors under **Facts**.
- D7: phase 2, `grammar-tables.md#code-table`.
- D9: phase 2, `npm run engine-diff -- --diff`: 0 differences against the fork from `main` (9b72fa876).
- D5: phase 1, `src/parse/word-grammar.test.ts` (*gives a hook word its members under a trade of a hook set alone, with no classify*).

## Closed files

- `src/forms/spelling.ts`
- `src/forms/spelling.test.ts`
- `src/forms/inventory.ts`
- `src/parse/word-codes.ts`
- `src/parse/set-jobs.ts`
- `src/parse/role-jobs.ts`
- `src/parse/series-jobs.ts`
- `src/parse/ending-jobs.ts`
- `src/parse/hook-members.ts`
- `src/parse/word-grammar.ts`
- `src/parse/word-grammar.test.ts`
- `src/parse/code-table.ts`
- `src/realize/words.ts`
- `src/realize/lists.ts`
- `src/realize/meaning.test.ts`
- `scripts/lint-inventory-sides.ts`
- `scripts/lint-inventory-sides.test.ts`
- `scripts/lib/line-markers.ts`
- `scripts/lint-typed.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

- C4 (D8): the full drill's comparison, on this branch and on the fork from `main`.

## Open files

None.

## Facts

- `src/forms/spelling.ts`: types `Spelling`, `Code`, `SetForms`, `SetCodes`, `Coded<T>`. `asSpelling(text)` and `asCode(text)` start a type on a plain `string` and refuse a typed value. `heldSpelling(stem, endingCode, plural?)` builds a `sense` or `rootEnding` member as its set holds it. `joinCodes(...codes)`, `defaultSpelling(code)`, `asSetForms(forms)` and `spellingMoves(entries)` (what `movedFormInventory` takes) are the rest. `coded` is for `inventory.ts` alone.
- Its header names `scripts/lint-inventory-sides.ts`, which C3 writes; keep that name or change the header with it.
- `src/forms/inventory.ts`: `codeOfJob(set, job)`, `jobOfCodeIn(set, code)`, `codesByJob(set)`, `holdsCodes(set)`, and `codesOf(table)`, which builds a `perInventory` table from the code inventory with its spellings typed as codes. `codeInventory` is private there, and its type does not pass as a `FormInventory`.
- `src/parse/word-codes.ts`: `readCode` and `formJob` take a `Spelling`; `spellCode` and `codeMember` take a `Code` and give a `Spelling`; `overlayKey(role, senseForm)` takes a `Spelling`; `hostKey(stem, grade)` is the key of a holder's host row. `readCode` no longer spells a `seriesEnding` form from codes, which no caller asked for.
- `MorphWord.raw`, `LexOverlay.senseForm` and `OverlayRow.senseForm` are `Spelling`. `overlaySenseForm` in `classify.ts` returns a `Spelling`.
- `joinOverlayShape` now asks `jobOfCodeIn(set, code)`. The story's line cannot be typed as written, since `codeInventory` is private, so D6's scratch copy should show both `jobOfCodeIn(set, senseForm)` and the old call failing.
- The story says a trade of a hook set alone changes no word block. That holds only for the hooks on **-n** (`an`, `en`): `HookedJoinHook` and `EXTRA_NOUN_HOOKS` spell the others.
- Drilled after C2, each with 0 differences: `overlay.joinRelation`, `overlay.listVerb`, `overlay.evidential`, `closed.pronoun`, `closed.turn`, `closed.discourseHook`, `parser.HOOK_EXTRA_NOUN`, `parser.JOIN_SERIES_CONSTRUCTIONS`, `parser.WORD_ENDING_CONSTRUCTIONS`, `parser.JOIN_BY_POS`. The full drill and the engine diff have not run.
- D8: `--compare` exits 1 on those sets because three text counts grew (`parser.WORD_ENDING_CONSTRUCTIONS` 8234 to 8264), with 0 differing. The baseline (`e95b24487`) is 21 grammar commits older than this branch's fork, and this branch adds no example, so the drift looks like `main`'s; running the compare at the fork would settle it.

- D6: `joinOverlayShape` in a scratch copy of `src/parse/classify.ts`, type-checked with the tree. With `const job = jobOfCodeIn(set, senseForm);`: *TS2345 Argument of type 'Spelling' is not assignable to parameter of type 'Code'. … Type '"spelling"' is not assignable to type '"code"'.* With the story's line, `jobOfFormIn(codeInventory(), set, senseForm)`: *TS2724 '"../forms/inventory.js"' has no exported member named 'codeInventory'.* As the function is, no error.

## Decisions settled

- Where a hook word's members are read (the story leaves it to the owner; autonomous): the word parser carries its inventory, and `wordParserOf(grammar, inventory)` shares a parser and its memo only between inventories that spell every hook set alike. `parseWord` takes no inventory beside its parser, so a step after the memo would need one from every caller, and a caller that forgot it would bring the fault back.
