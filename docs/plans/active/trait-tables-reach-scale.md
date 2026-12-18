# trait-tables-reach-scale: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

## Work map

- D1 (total maps from `FrameReach` and `SCOPES` onto `TRAIT_REACHES`, in `traits.ts`): C2, open.
- D2 (`ConstructionRow.reach` renamed `dependsOn` across rows, `check.ts`, readers, `render.ts`): C2, open.
- D3 (the `expandRows` snapshot test, set up and passing): C1 (golden taken before any edit), C2 (golden's key renamed), open.
- D4 (`grammar-tables.md` *What a row holds* and *Positions and scopes* name the scale and `dependsOn`): C3, open.
- D5 (`engine-diff --diff` shows no difference): C4, open; the start record of `c28d7b5c4` is saved (`tmp/state/engine-diff.json`).
- D6 (`grammar-rows -- --check` passes): C4, open.
- D7 (`unassigned-rows -- --check` passes): C4, open.
- D8 (`verify -- --changed` passes): C4, open.
- D9 (`npm run build` clean after the blocks are refreshed): C4, open.
- D10 (decision 1 built as decided: the owner refreshes the stale blocks, committed alone): C4, open.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1, the snapshot (D3): new `src/grammar/expand-rows.test.ts` and its golden `src/grammar/fixtures/expand-rows.jsonl`, written from today's rows before any other edit.
2. C2, the scale and the rename (D1, D2, D3): `src/grammar/traits.ts`, `src/grammar/trait-badge.ts` (its partial `FORM_REACH`, lines 83-90 and 129, becomes the total map), `src/parse/scope.ts` (`FrameReach`, line 53), `src/grammar/types.ts` (`SCOPES` 128-136, `Reach` 389-390, the field 688-689), `src/grammar/render.ts` (line 16 comment, line 370 `fact`), `src/grammar/stamp.test.ts` (line 45), `src/grammar/check.ts` (only where `tsc` says), and the 12 grammar files with a written `reach`: `joins/universals.ts`, `hooks/discourse.ts`, `hooks/joined.ts`, `knowing/holder.ts`, `knowing/channels.ts`, `residue/core.ts`, `pronouns/resume.ts`, `pronouns/pointers.ts`, `pronouns/tags.ts`, `relations/as-of.ts`, `roles/core.ts`, `topic.ts`; then the golden refreshed.
3. C3, the meta page (D4): `docs/meta/grammar-tables.md` lines 7-27 (*What a row holds*) and 96-100 (*Positions and scopes*).
4. C4, the blocks and the checks (D5, D6, D7, D8, D9, D10): `npm run grammar-rows -- --render --write` and `--confirm` on each section whose block shows a renamed row, committed alone; then `grammar-rows -- --check`, `unassigned-rows -- --check`, `engine-diff -- --diff`, `verify -- --changed`, the full `verify`.

## Open files

none.

## Facts

- Counts on 2026-12-18: 28 written rows state `reach` (38 after `expandRows`, 1035 expanded rows in all), values `none`, `antecedent`, `clause`, `fence`, `priorSentence`.
- `Reads.reach` (types.ts line 547) and `forms[].reach` are `FrameReach` and keep their name; only `ConstructionRow.reach` is renamed. The `Shape` value `reach` is not the field and stays.
- Names this story adds: `FRAME_REACH_LEVELS: Readonly<Record<FrameReach, TraitReach>>` and `SCOPE_REACH_LEVELS: Readonly<Record<Scope, TraitReach>>` in `src/grammar/traits.ts`; type `DependsOn` and field `ConstructionRow.dependsOn` in `src/grammar/types.ts`; the block fact label `depends on`.
- The golden is refreshed with `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, as `src/interpret/translate.test.ts` refreshes its goldens.

## Decisions settled

- **Who refreshes the stale blocks** (story decision 1): the user's (a), the owner with `--render --write`, committed alone.
- **The snapshot's form** (autonomous, Code shape): a committed golden of `expandRows` over `GRAMMAR_FILES`, one row per line with its file, refreshed by `UPDATE_GOLDEN=1` as the solver goldens are, so the test stays as the guard the epic asks for, and a story that changes a row shows the change in the golden's diff, row by row.
- **The block label** (autonomous, Writing): the rendered fact reads `depends on`, as `notAt` reads `not at` and `onFailure` `on failure`.
- **The stale stamps** (autonomous, Pages and tools in line): the rename changes the rows hash of each block that shows a renamed row, so those sections take `--confirm`, the route `grammar-tables.md#stamps` gives for a rows change; no hash is made blind to the rename.
- **`FORM_REACH`** (autonomous, Code shape): the badge's partial map is the total `FRAME_REACH_LEVELS` less `clause`, so the badge reads the total map and the partial one goes.
