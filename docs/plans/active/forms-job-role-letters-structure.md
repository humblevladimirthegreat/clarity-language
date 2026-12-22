# forms-job-role-letters-structure: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

Story `forms-job-role-letters-structure.md`; the lookup is `src/parse/role-jobs.ts` (`ROLE`, `RoleJob`, `roleJob`, `roleCode`, `roleOfCode`, `roleOfCodeIn`, `roleSpelling`), built by `forms-job-role-letters-words`.

- D1 (no engine code reads a tree field holding a `form.roleLetter` member by letters; each typed as the job): C1 (unit kind, fence level), C2 (role and say parts). Open.
- D2 (parser messages, morph glosses, inspect cards and highlights spell such a field as before, through the lookup): C1 and C2 for their fields, checked in C3. Open.
- D3 (`npm run engine-diff -- --diff` reports no reading changed): C3. Open. The start record of the fork is saved (`tmp/state/engine-diff.json`, phase 1's baseline with `--harness`).

- C1 (D1, D2): landable.
- C2 (D1, D2): landable.
- C3 (D2, D3): landable.

Forecast: 2 phases (C1 and the start of C2 in phase 1; C2's rest and C3 in phase 2), the story's `size` of 2.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1 (D1, D2): the unit kind `h` and a noun list's fence level.** `Unit`'s `{ kind: "h"; unit: HUnit }` becomes `{ kind: typeof ROLE.adverb; … }`; `NpCoord.level` becomes `NpLevel`. One script converts the comparisons (`kind === "h"`, `kind: "h"`, `case "h"`, `level === "z"`, …) and adds the `ROLE` import, then one typecheck lists the rest. Code: `src/parse/types.ts`, `src/parse/enforce-structure.ts`, `src/parse/sentence-build.ts`, `src/parse/scope.ts`, `src/parse/verbless.ts`, `src/parse/gloss-structure.ts`, `src/parse/verb-items.ts`, `src/parse/slot-match.ts`, `src/parse/stance-joins.ts`, `src/parse/grammar/vp-rules.ts`, `src/parse/grammar/unit-rules.ts`, `src/parse/grammar/np-rules.ts`, `src/parse/grammar/package-rules.ts`, `src/parse/sentence-shapes.ts`, `src/parse/sentence-grammar.ts`, `src/parse/mark-context.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce.ts`, `src/parse/resolve.ts`, `src/parse/resolve-pointers.ts`, `src/parse/hook-jobs.ts`, `src/parse/construction-trace.ts`, `src/parse/carry.ts`, `src/parse/ast-walk.ts`, `src/interpret/reply-clause.ts`, `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-resumed-frame.ts`, `src/lint/word-order.ts`. Tests: `src/parse/parse.test.ts`, `src/parse/sentence-parser.test.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/enforce-count.test.ts`, `src/parse/slot-match.test.ts`, and any other the typecheck names.
2. **C2 (D1, D2): a role compound's or pointer's part and a say word's part.** `RolePart` and `SayPart` (`src/parse/types.ts`), `AnaphorBind.part`, and the `slot: "h" | "th"` of `bindSlotContentPointer` become jobs. `"family.part": { code: "part" }` in `src/grammar/shape-rows.ts` (the say word, role pointer and role compound shapes) becomes `{ job: "part" }`, then `npm run grammar-sets -- --write` and `npm run generate:word` rewrite `src/parse/word.peggy`'s generated blocks. Code: `src/parse/types.ts`, `src/grammar/shape-rows.ts`, `src/parse/word.peggy` (generated), `src/parse/slot-match.ts`, `src/parse/resolve.ts`, `src/parse/resolve-pointers.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce-structure.ts`, `src/parse/construction-trace.ts`, `src/parse/inspect.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-labels.ts`, `src/forms/parts.ts`, `src/find/rewrite.ts`, `src/round-trip/fields.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/interpret/translate.ts`, `src/interpret/steps.ts`, `src/game/host.ts`. Tests: `src/parse/word.test.ts`, `src/parse/slot-match.test.ts`, `src/parse/enforce-bind-rows.test.ts`, `src/interpret/read-values.test.ts`, and any other the typecheck names.
3. **C3 (D2, D3): the check.** `npm run engine-diff -- --diff` against the fork's record, a probe of the inspect card, morph gloss and parser messages of a role compound, a role pointer, a say word and an `/h/` unit, then the full `verify` and the landing.

## Open files

none.

## Facts

- `RoleJob` members and their letters: `subject` z, `object` d, `extraNoun` b, `verb` v, `adjective` g, `nextDescriber` w, `adverb` h, `stance` th, `joiner` x, `act` y (`src/grammar/forms/role-letter.ts`).
- A word's `pos` is already its `RoleJob` (`Pos = RoleJob`); compare with `ROLE.<job>`.
- The keys, construction ids (`role.part.z`, `pointer.part.z`), the rows' slots (`letters`, `slot.part`, `seam`) and readings' `values.part` keep their letters until `forms-job-role-letters-rows`: where a tree field's job meets one of them, `roleCode(job)` spells it (or `roleOfCode` reads it), with a comment naming that story.
- Approach check: three fields of one recipe (unit kind, fence level, parts): kept, one script per cluster converts every read site of its fields in one pass, which is the general change; no change short of touching each read site removes the letters.

## Decisions settled

- **The unit kind's job** (autonomous, Code shape): the `/h/`-or-`/th/` unit's kind is `ROLE.adverb`, the job of the letter `h` it held; the unit kind `np` and the other non-letter kinds stay.
- **The fence level's type** (autonomous, Code shape): `NpLevel = Extract<RoleJob, "subject" | "object" | "extraNoun">`, exported from `src/parse/types.ts`; `NpSlot` (`src/parse/sentence-shapes.ts`) is that type.
- **Where the story stops** (autonomous, Code shape): fields of the parse tree (`src/parse/types.ts`) and the parser's own types that hold one of them flip. Another layer's own letter types (the realizer's `RolePos` and meaning view, the agent readback's `at`) flip only where they are typed from a tree field; otherwise they stay, read through `roleCode` where they meet the tree.
