# Handoff: grammar-follow-ups-2026-12-16

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

Story: `grammar-follow-ups-2026-12-16.md`.

## Work map

| Item | Check | Cluster | State |
|------|-------|---------|-------|
| D1 | `grep` for the retargeted *stand-in* link in `here-there.md` | C1 | open |
| D2 | `grammar-rows --prose` on `dependents.md` and `here-there.md` | C1 | open |
| D3 | `lint:ageben` on `dependents.md` and `here-there.md` | C1 | open |
| D4 | `grammar-rows --check` (Part 1) | C1 | open |
| D5 | `parse.mjs --rejections` on the six number sentences | C2 | open |
| D6 | `grammar-rows --check` (Part 2) | C2 | open |
| D7 | `npm test -- src/parse/enforce-rows.test.ts` | C2 | open |
| D8 | `npm run engine-diff -- --diff` | C2 | open |
| D9 | `npm run verify -- --changed` | C2 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, Part 1: the link and the bolding** (D1, D2, D3, D4).
   - `docs/grammar/beginner/here-there.md:195` (the link target)
   - `docs/grammar/beginner/dependents.md:672` (unbold both `blarl` in the Fix it 1 answer; the generated row block and stamp of `#beginner-fix-it` if the render names it)
   - `src/grammar/dependents/stand-ins.ts:156` (the `standInHost` cite's quote)
2. **C2, Part 2: the number rows** (D5, D6, D7, D8, D9).
   - `src/grammar/types.ts:288-296` (`percentGroups` on `NumberBody`)
   - `src/parse/number-body.ts:9`, `:140-150` (`BODY_FIELDS`, `bodyMatches`)
   - `src/parse/number-body.test.ts:66-75` (the new field's test)
   - `src/grammar/render.ts:136`
   - `src/grammar/numbers/measures.ts:58-100` (row `number.percentGroups`)
   - `src/grammar/numbers/special-values.ts:120-150` (`negativeLabelSpecial`'s slots)
   - `src/grammar/numeric-prefixes.ts:825-870` (twin `numeric.reserved.negativeLabelSpecial`)
   - `src/parse/enforce-word.ts` (only if the new rejection or the twin needs a line there)
   - `src/grammar/ids.generated.ts` (generated, `grammar-sets --write`)
   - `docs/grammar/intermediate/measures-and-percent.md`, `docs/grammar/advanced/special-values.md` (generated row blocks and stamps)
   - `docs/meta/unassigned-reserved.md` (only if the row family's tests ask for the twin's reservation)

## Open files

None.

## Facts

- The story's line numbers have drifted: the Fix it 1 answer is at `dependents.md` line 672, the `standInHost` cite at `stand-ins.ts` line 156, `number.percentMarker` at `measures.ts` line 60, `number.percentExponent` at line 94.
- The start baseline ran with `--harness`, so `engine-diff --diff` compares against the branch's fork from `main`.

## Decisions settled

None: the story leaves no decision open.
