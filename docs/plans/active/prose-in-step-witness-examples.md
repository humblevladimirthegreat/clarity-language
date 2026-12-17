# prose-in-step-witness-examples: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

Measured at preflight with `grammar-rows --teaching` and a probe that parses every example of each gap's section with `constructions: true`: 307 (written row, section) gaps, 758 report lines (the report counts each member of a set row and each quote apart). 114 gaps already have a section example whose parse names the row's construction id (adoptable); 193 do not, on about 50 pages (16 Beginner, 29 Intermediate, 6 Advanced). Fix it: 96 items on stage pages, 64 wrong forms parse, 27 raise a rejection taught on that page or earlier, and 5 raise `shortReplyNoSentence` (anchor `fill-ask-jobs.md#short-replies`, later): on `dependents.md`, `causation.md`, `social-ties.md` (two) and `label-seams.md`. The total fits the three phases forecast, so the story is not split.

- D1: every quoting `allowed` row has a teaching witness in that sentence's section, or a reason. Clusters C2, C3 to C9, C10. Open.
- D2: the rule fails the build, the report's list is empty, no record. Cluster C11. Open.
- D3: each added example parses, uses only forms taught by then, has morph line and English. Clusters C3 to C9. Open.
- D4: no page's prose warning count rises above its baseline unrecorded. Clusters C3 to C9 (checked by the build). Open.
- D5: the Fix it check fails a rejection no row teaches on that page or earlier; findings fixed in the item. C1 (check), C3 to C9 (the five items). Open.
- D6: a test shows the Fix it check failing on a later-page rejection. C1. Open.
- D7: each section whose rows or examples changed has its stamp confirmed and its summary in step. C2, C10. Open.
- D8: `grammar-tables.md`, `grammar-docs.md#marking-ageben` and `translation-exercises.md` state the rules. C11. Open.
- D9: `npm run verify -- --changed` passes. Every cluster. Open.
- D10: `npm run build` is clean. C11. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, code (owner).** `src/grammar/types.ts` (a `noTeaching` reason on a construction row), `src/grammar/teaching.ts` and `teaching.test.ts` (gaps skip a reasoned row; the adoptable examples), `src/grammar/mark-teaching.ts` and `mark-teaching.test.ts` (append a teaching witness, write a reason), `scripts/grammar-rows.ts` (`--adopt-examples`, with `--from FILE` for explicit lines), `src/lint/practice-item-rules.ts` and its test (the Fix it rule), `scripts/lint-ageben-docs.ts` (passes what each rejection is taught on), possibly a new `src/grammar/taught-rejections.ts`. Settles D5 (check), D6.
2. **C2, bulk adopt (owner).** `grammar-rows --adopt-examples` alone in its commit, then `--render --write` and the stamp confirms in their own commit; `lint:agent-summaries`. The grammar files under `src/grammar/` it touches. Settles part of D1, D7.
3. **C3 to C9, examples (leaves, pages only).** Each leaf adds an example in the cited section for each gap left on its pages (or names a reason), fixes the Fix it items there, and returns lines for `--adopt-examples --from`: `row<TAB>example` or `row<TAB>noTeaching<TAB>reason`. It edits no grammar file. Settles D3, D4, D5 (the five items), part of D1, and D9 for its pages.
   - C3: `numeric-derivation.md`, `number-markers.md`, `measures-and-percent.md`, `special-values.md`, `digitless-exponents.md`, `open-ranges.md`.
   - C4: `dependents.md`, `because-and-iff.md`, `causation.md`, `label-seams.md`, `predication.md`, `social-ties.md`, `fill-ask-jobs.md`, `residue-and-former.md`, `holder.md`.
   - C5: `role-parts.md`, `clause.md`, `word-endings.md`, `proper-names.md`.
   - C6: `joins.md`, `list-structure.md`, `verb-and-stance-joins.md`, `universals-domains.md`, `set-joins.md`, `hooked-joins.md`.
   - C7: `hooks.md`, `discourse-hooks.md`, `in-clause-hooks.md`, `ranges.md`, `as-of.md`, `relations.md`, `locative-relations.md`, `same-role-words.md`.
   - C8: `plurality.md`, `collectives.md`, `topic.md`, `pronouns.md`, `tag-pronouns.md`, `resume-sense.md`, `speech-moves.md`, `tone-marks.md`, `conversation-length.md`.
   - C9: `spans.md`, `scope-islands.md`, `span-nesting.md`, `sakes.md`, `for-a-sake.md`, `bars.md`, `feelings.md`, `how-you-feel.md`, `restrictors.md`, `more-occasions.md`.
4. **C10, apply (owner).** The leaves' lines through `--adopt-examples --from`, `--render --write`, stamp confirms; the one gap on `review-intermediate.md` (a registry file, so the owner's). Settles D1, D7.
5. **C11, gate and docs (owner).** `scripts/grammar-rows.ts` and `src/grammar/check.ts` (`--check` fails a teaching gap), a test; `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/meta/translation-exercises.md`. Settles D2, D8, D9, D10.

## Open files

None.

## Facts

- `grammar-rows --teaching [PAGE|BAND…]` is the report (`teachingGaps`, `src/grammar/teaching.ts`); it runs on expanded rows. A plain (non-`{member}`) witness on a set row is copied to every member row, so one teaching witness on the set row meets the rule for all its members.
- `parseWithTables(text, tables, { constructions: true }).constructions` lists the construction ids a parse uses; overlay member ids (`overlay.avel.w`) and set ids (`join.series`) show there, adjacency pair rows (`sentence.A.B`) do not.
- A rejection's id is `ConstructionError.rejection` (`src/parse/enforce.ts`), its entry's anchor `ConstructionError.anchor`; a row carries `rejection ?? id` (`carriedRejection`, `src/grammar/registry.ts`).
- The stamp hashes witness text, so a new witness stales the stamps of every block that shows the row; marking teaching does not.

## Decisions settled

- **Gate at zero (autonomous, code shape).** The gate lands in C11, once the report's list is empty, so no per-page record file is written.
- **Set rows (autonomous, following the grammar).** The rule counts a written row: a set row is met by one plain teaching witness on it, not one per member.
- **Existing examples first (autonomous, pages and tools in line).** A section example whose parse uses the row becomes the row's teaching witness before a new example is written; a new example is written only where the section shows none.
- **The reason (autonomous, code shape).** A row with no sentence of its own to show carries `noTeaching: "<reason>"`; the report and the gate skip it.
- **What teaches a rejection (autonomous, following the grammar).** A rejection is taught on a page when a row that carries its id, or names it on a reject witness, cites that page, or when its registry entry's anchor is on it.
