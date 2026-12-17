# prose-in-step-witness-examples: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1, C2).

## Work map

At preflight the report had 758 lines: 307 (written row, section) gaps. C2 adopted 112 section examples, so `grammar-rows --teaching` now lists 236 lines (86 Beginner, 102 Intermediate, 48 Advanced). The leaves' page counts below are report lines; several lines can share one row and section.

- D1: every quoting `allowed` row has a teaching witness in that sentence's section, or a reason. Clusters C3 to C9, C10. Open.
- D2: the rule fails the build, the report's list is empty, no record. Cluster C11. Open.
- D3: each added example parses, uses only forms taught by then, has morph line and English. Clusters C3 to C9. Open.
- D4: no page's prose warning count rises above its baseline unrecorded. Clusters C3 to C9 (the build checks it). Open.
- D5: the Fix it check fails a rejection no row teaches on that page or earlier. Holds.
- D6: a test shows the Fix it check failing on a later-page rejection. Holds.
- D7: each section whose rows or examples changed has its stamp confirmed and its summary in step. C2 confirmed 56 sections; C10 for the rest. Open.
- D8: `grammar-tables.md`, `grammar-docs.md#marking-ageben` and `translation-exercises.md` state the rules. Cluster C11. Open.
- D9: `npm run verify -- --changed` passes. Every cluster (C3 to C11). Open.
- D10: `npm run build` is clean. Cluster C11. Open.

## Done items that hold

- D5: phase 1, C1. `lintFixIt` checks a rejected wrong form's rejection (`src/lint/practice-item-rules.ts`). With the rule as settled it finds nothing on the stage pages: the five `shortReplyNoSentence` items that the entry's anchor alone placed later are taught earlier by the reject witness on a `predication.md` row.
- D6: phase 1, C1, the test *fails a rejected Fix it form whose rejection is taught only on a later page* in `src/lint/practice-item-rules.test.ts`.

## Closed files

- `src/grammar/types.ts`
- `src/grammar/stamp.ts`
- `src/grammar/teaching.ts`
- `src/grammar/teaching.test.ts`
- `src/grammar/mark-teaching.ts`
- `src/grammar/mark-teaching.test.ts`
- `src/grammar/taught-rejections.ts`
- `src/lint/practice-item-rules.ts`
- `src/lint/practice-item-rules.test.ts`
- `src/lint/grammar-literals.ts`
- `scripts/lint-ageben-docs.ts`

## Clusters left

1. **C3 to C9, examples (leaves, pages only).** Run them at once, one leaf each. A leaf gets its pages' lines from `npm run -s grammar-rows -- --teaching PAGE…` and, for each (row, section) gap, either adds an example in the cited section, beside the quoted sentence, that the parse shows using the row, or judges that the row states a rule with no sentence of its own and gives a reason. It edits only its pages, never a grammar file, and returns its lines for `--adopt-examples --from` (Facts). Each new example parses, passes `lint:ageben` on its pages, and has its morph line and English; one batched `node scripts/parse.mjs --check-lexicon` per leaf. Settles D3, D4, part of D1, and D9 for its pages.
   - C3: `numeric-derivation.md` (35), `number-markers.md` (9), `measures-and-percent.md` (2), `special-values.md` (1), `digitless-exponents.md` (1), `open-ranges.md` (1).
   - C4: `dependents.md` (14), `fill-ask-jobs.md` (2), `because-and-iff.md` (1), `label-seams.md` (1), `predication.md` (1), `residue-and-former.md` (2), `holder.md` (1).
   - C5: `role-parts.md` (20), `clause.md` (10), `word-endings.md` (7), `proper-names.md` (1).
   - C6: `joins.md` (12), `list-structure.md` (4), `verb-and-stance-joins.md` (7), `universals-domains.md` (2), `set-joins.md` (1), `hooked-joins.md` (2).
   - C7: `hooks.md` (9), `discourse-hooks.md` (3), `in-clause-hooks.md` (3), `ranges.md` (3), `as-of.md` (8), `relations.md` (3), `locative-relations.md` (1), `same-role-words.md` (3).
   - C8: `topic.md` (11), `plurality.md` (6), `collectives.md` (5), `pronouns.md` (3), `tag-pronouns.md` (4), `resume-sense.md` (3), `speech-moves.md` (4), `tone-marks.md` (1), `conversation-length.md` (1).
   - C9: `spans.md` (7), `scope-islands.md` (4), `span-nesting.md` (1), `sakes.md` (4), `for-a-sake.md` (4), `bars.md` (1), `feelings.md` (2), `how-you-feel.md` (2), `restrictors.md` (1), `more-occasions.md` (1).
2. **C10, apply (owner).** After the merges: the leaves' lines in one TSV through `npm run grammar-rows -- --adopt-examples --from FILE` (its commit alone), then `--render --write` and `--confirm` of every section the render lists as stale (the full list is in `tmp/logs/grammar-rows-stamps.txt`), `lint:agent-summaries`, then `--teaching` to show the list empty. Also the one gap on `review-intermediate.md` (a registry file, so the owner's): adopt a practice item's form there through `--from`. The grammar files under `src/grammar/` that the lines name. Settles D1, D7.
3. **C11, gate and docs (owner).** `scripts/grammar-rows.ts` (`--check` fails each `teachingGaps` line, so the build does; the `--teaching` help and message stop saying *never a failure*), a test of the gate (a fixture with a quoting `allowed` row and no teaching witness fails `checkGrammarFiles` or the gate function); `docs/meta/grammar-tables.md` (`#teaching-witnesses`: the rule, `noTeaching`, the gate, `--adopt-examples` under tools), `docs/meta/grammar-docs.md#marking-ageben` (the rule), `docs/meta/translation-exercises.md` (`#item-types` rules list: a rejected Fix it form's rejection must be taught on that page or earlier). Settles D2, D8, D9, D10.

## Open files

- `scripts/grammar-rows.ts`: C11 only. `runTeaching` is near line 494 and `runCheck` near line 269; the `teaching` flag's help near line 120 says *a report, never a failure*.

## Facts

- `npm run grammar-rows -- --adopt-examples [FILE…]` (no `--from`): for each gap, the first section example of more than one word whose parse's `constructions` holds the row's id or a member row's becomes `{ text, teach: true }` on the row (`adoptableExamples`, `src/grammar/teaching.ts`; written by `adoptTeaching`, `src/grammar/mark-teaching.ts`). With `--from FILE` it writes only the file's lines, tab-separated: `ROW<TAB>EXAMPLE` adds a teaching witness (or marks a plain one with that text), `ROW<TAB>noTeaching<TAB>REASON` writes `noTeaching: "REASON"` before `accept`. It exits 1 when a line's row is in no file. ROW is the written row's id: a set row's own id (`overlay.evidential.th`, `join.series`, `hook`), never a member's (`overlay.avel.w`).
- `noTeaching?: string` is on `ConstructionRow` only; `teachingGaps` skips such a row, and `teachingProblems` fails it on a row whose status is not `allowed`. The stamp leaves it out (`WORDS_ONLY`), so a reason stales no stamp; a new witness does stale every block that shows the row.
- A plain witness on a set row is copied to every member row, so one teaching witness on the set row meets the rule for all its members.
- `parseWithTables(text, tables, { constructions: true }).constructions` lists the ids a parse uses; overlay member ids and set member ids show there, adjacency pair rows (`sentence.A.B`) do not, so a leaf checks those by reading the row's `pair`/slots and the parse tree.
- The Fix it rule: `lintPracticeItems(md, tables, { page, rejectionTaught })`; `rejectionPages(files)` and `taughtBy(pages, order, page)` in `src/grammar/taught-rejections.ts`; `scripts/lint-ageben-docs.ts` passes `taughtBy(rejectionPages(GRAMMAR_FILES), pathPages(), page)`.
- Grammar files the C2 bulk touched (44) are not closed: C10's `--from` writes into them again with the tool.

## Decisions settled

- **Gate at zero (autonomous, code shape).** The gate lands in C11, once the report's list is empty, so no per-page record file is written.
- **Set rows (autonomous, following the grammar).** The rule counts a written row: a set row is met by one plain teaching witness on it, not one per member.
- **Existing examples first (autonomous, pages and tools in line).** A section example whose parse uses the row becomes the row's teaching witness before a new example is written; a new example is written only where the section shows none.
- **The reason (autonomous, code shape).** A row with no sentence of its own to show carries `noTeaching: "<reason>"`; the report and the gate skip it.
- **What teaches a rejection (autonomous, following the grammar).** A rejection is taught on a page when a row that carries its id, or names it on a reject witness, cites that page (or names it in `messageAt`), or when its registry entry's anchor is on it. A rejected wrong form whose rejection names no row fails.
- **Confirming witness-only changes (autonomous, following the grammar).** A section whose rows changed only by gaining a teaching witness that is already one of its examples is confirmed without a prose edit; its prose and summary state no witness.
