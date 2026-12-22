**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight)

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

- D1 (`reverse rank` shows `uo`, fewer `data-form=none` in `english.md`, 2 before): C1, open.
- D2 (`npm run build`): C1 and C2 (C2 only if `can-and-cant.md` changes), open.
- D3a (`zazozon hodaxarn.`, `hodaxarl.`, `hodaxarm.` refused under `odaEnding`): C2, open.
- D3b (the two hooked-reply texts refused under the hook word's own row): C3, open.
- D4 (`npm run engine-diff -- --diff`: the 43 cases move to the hook rows, no other change): C2 and C3, checked at C4, open.
- D5 (`npm run verify -- --changed`): every cluster, open.

- C1 (D1, D2): landable.
- C2 (D3a, D2): landable (the row, its `unassigned-reserved.md` entry and any page sentence in one commit).
- C3 (D3b): landable.
- C4 (D4, D5): landable (the close: harness diff, full verify).

Forecast: one phase. C1 ~13k, C2 ~30k (most of it `can-and-cant.md`, read only at `#ability-fallback`), C3 ~40k by slices, plus the close.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1 (D1, D2, D5): Part 1 recipe-track and dated-channel wording. `docs/grammar/english.md:195` (agent summary, `ue`), `:207` (falls short row), `:292` (place summary), `:306` (landmark direction); `docs/grammar/say-people-places.md:430` (giving recipe **Needs:**), `:1301` (`#` closer); `docs/grammar/intermediate/measures-and-percent.md:100`; `docs/grammar/advanced/stance-bars.md:125`. Tags through `npm run forms -- --tag-fragments`, never by hand.
2. C2 (D3, as D3a; D2, D5): Part 2 item 22. `src/grammar/intention/ability.ts:238` (row `odaEnding`, rejected slot at 241, `reject` list), `:312` (`reserved.odaEnding`); `docs/meta/unassigned-reserved.md:258`; `docs/grammar/beginner/can-and-cant.md#ability-fallback` only if its sentence reads as allowing a stand-in ending.
3. C3 (D3, as D3b; D5): Part 2 item 21. `src/parse/resolve.ts:1144` (`fillAnswers`, throw at 1199), `:1023` (`buildResolve`), `src/parse/types.ts` (`ResolveInfo`), `src/parse/enforce.ts:265` (`enforceResult`; the hook rows run in `structureVisitor` at its line 306), `src/parse/invalid-forms.test.ts` (the two texts).
4. C4 (D4, D5): the close: `npm run engine-diff -- --diff`, full `verify`.

## Open files

none

## Facts

- The baseline ran with `--harness` at the phase's start.
- `parseIn` (`src/parse/parse-core.ts:82`) runs `resolve` before `enforceResult`; both hook rows (`hookResumeNoun` through `enforceUnitListHook`, `hookStandIn` through `enforceAfterRow`) run in `structureVisitor` (`src/parse/enforce-structure.ts:584` and 586).

## Decisions settled

none
