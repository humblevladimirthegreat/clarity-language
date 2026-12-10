# Code doc comments

**Status:** IN PROGRESS, 2026-12-10, phase 1 (preflight). *Decided by agent:* none.

## Work map

- **D1** (plain code mode prints each declaration's doc sentence): C1, open.
- **D2** (`--exports --undocumented`): C1, open.
- **D3** (usage text and `code-layout.md#splitting-a-file` step 1): C1, open.
- **D4** (`--undocumented src/parse` lists nothing outside the vendored files): C2 (the generated `LEAF_ENTRIES`), P1a, P1b, P2, P3, P4, open.
- **D5** (no header-less file in `src` outside the out-of-scope folders): P1b (src/parse ones), R1, R3, R4, R5, open.
- **D6** (every exported type or interface of 10 lines or more has a doc comment): C2 (`src/grammar/sets.generated.ts`), the P leaves for src/parse, R1 to R5, open.
- **D7** (fields whose name is not plain get doc comments): same leaves as D6, plus `src/grammar/types.ts` in R2, open.
- **D8** (code/grammar mismatches written down as follow-ups): every P and R leaf reports them; the owner appends them to `docs/backlog/follow-ups.md`, open.
- **D9** (parts 2 and 3 change comment lines only; `npm test` and `npm run build` pass): every P and R leaf, checked per leaf with `tmp/scratch/comment-only.mjs` and at the end with the full `verify`, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. The P and R clusters share no file and run as leaves side by side once C1 has landed (they use `--undocumented` for their gap lists).

1. **C1** outline tool (D1, D2, D3): `scripts/outline.ts`, `scripts/outline.test.ts`, `docs/meta/code-layout.md`.
2. **C2** generators emit doc comments (D4, D6): `scripts/realizer-tables.ts`, `scripts/realizer-tables.test.ts`, `scripts/grammar-sets.ts` and its test if it pins the comment, the outputs `src/parse/gloss-leaf-tables.generated.ts`, `src/realize/tables.generated.ts`, `src/grammar/sets.generated.ts`.
3. **P1a** (D4, D6, D7): `src/parse/tokens.ts`, `src/parse/types.ts`.
4. **P1b** (D4, D5): `src/parse/tokenize.ts`, `word.ts`, `peel.ts`, `index.ts`, `browser.ts`, `parse-core.ts`, `sentence-grammar.ts`, `sentence-parser.ts`, `span-scan.ts`, `unknown-words.ts`, `series.ts`, `cli-args.ts`, `cli.ts`, `cli-report.ts` (all under `src/parse/`).
5. **P2** (D4, D6, D7): `src/parse/resolve.ts` (with `Ctx` and its fields), `resolve-anaphor.ts`, `classify.ts`, `hook-compounds.ts`, `hook-jobs.ts`, `linkers.ts`, `scope.ts`, `scope-profiles.ts`, `scope-rows.ts`, `boundaries.ts`, `discourse-slots.ts`, `sentence-shapes.ts`, `overlay-grade.ts` (all under `src/parse/`).
6. **P3** (D4, D6, D7): `src/parse/morph-gloss-tables.ts`, `morph-gloss-labels.ts`, `morph-gloss-blocks.ts`, `morph-gloss.ts`, `gloss-structure.ts`, `gloss-labels.ts`, `gloss-inverse.ts`, `gloss-tree.ts`, `gloss-numbers.ts`, `gloss-assemble.ts` (all under `src/parse/`).
7. **P4** (D4, D6, D7): `src/parse/inspect.ts`, `construction-sets.ts`, `construction-trace.ts`, `ast-walk.ts`, `enforce-structure.ts`, `enforce.ts`, `enforce-word.ts`, `enforce-rows.ts`, `enforce-retired.ts`, `llm-prompt.ts`, `context-report.ts`, `ambiguity.ts`, `lexicon-check.ts`, `grammar/package-rules.ts`, `grammar/np-rules.ts`, `grammar/vp-rules.ts`, `grammar/unit-rules.ts`, `grammar/modifier-rules.ts`, `grammar/clause-rules.ts` (all under `src/parse/`).
8. **R1** interpret (D5, D6, D7): `src/interpret/read-clauses.ts`, `read-terms.ts`, `browser.ts`, `accounting-walk.ts`, `actions.ts`, `ask.ts`, `coverage.ts`, `host.ts`, `in-force.ts`, `log.ts`, `match.ts`, `read-context.ts`, `run.ts`, `solve-say.ts`, `solve.ts`, `standing.ts`, `translate-types.ts`, `types.ts`, `view.ts`.
9. **R2** grammar tables (D6, D7): `src/grammar/types.ts`, `src/grammar/rulings.ts`, `src/grammar-check/lr1.ts`.
10. **R3** lint (D5, D6, D7): `src/lint/ageben-docs.ts`, `grammar-anchors.ts`, `hints.ts`, `morph-gloss-docs.ts`, `number-speech-docs.ts`, `stale-names.ts`, `template-trace.ts`, `cheat-sheet-print.ts`, `cheat-sheet-tables.ts`, `checkpoint-inventory.ts`, `construction-order.ts`, `free-english.ts`, `learning-order.ts`, `page-lines.ts`, `practice-items.ts`, `prose-style.ts`, `section-rules.ts`, `unit-plan.ts`, `word-bank-docs.ts`.
11. **R4** subsystems (D5, D6, D7): `src/english-helper/analyze.ts`, `cues.ts`, `lexicon.ts`, `tag.ts`, `verify.ts`; `src/claritish-editor/data.ts`, `match.ts`, `types.ts`; `src/find/english.ts`, `examples.ts`, `pass.ts`; `src/retie/rebuild.ts`, `resume.ts`, `tokens.ts`, `follow.ts`, `markdown.ts`, `source.ts`; `src/mind-map/types.ts`, `links.ts`; `src/agent/ageben.ts`; `src/spec/readback.ts`.
12. **R5** top-level modules (D5, D6, D7): `src/csv.ts`, `english-in-code.ts`, `flag-label.ts`, `lexicon-compounds.ts`, `lexicon-published-lint.ts`, `lexicon-search.ts`, `markdown-files.ts`, `place-root.ts`, `repo-paths.ts`, `word-converter.ts`, `closed-words.ts`, `core-vocabulary.ts`, `flashcards-claritish.ts`, `flashcards-examples.ts`, `flashcards.ts`, `lexicon-place.ts`, `page-contracts.ts`, `root-tails-place.ts`, `sound-names.ts`, `wordnet.ts` (all under `src/`).
13. **End**: follow-ups from the leaves into `docs/backlog/follow-ups.md`, the full `verify`.

## Open files

None.

## Facts

- Measured at preflight with `outline --exports`: src/parse has 21 header-less files and about 350 undocumented exports; 128 exported types of 10 lines or more lack a doc comment (21 of them in the generated `src/grammar/sets.generated.ts`); 24 header-less files outside src/parse.
- The vendored files are `src/parse/allstar/all-star-lookahead.ts`, `atn.ts` and `dfa.ts` (they open with the TypeFox license block). `src/parse/allstar/fast-first.ts` is ours and already documented.
- `src/parse/gloss-leaf-tables.generated.ts` and `src/realize/tables.generated.ts` come from `scripts/realizer-tables.ts` (`npm run realizer-tables -- --write`); `src/grammar/sets.generated.ts` comes from `scripts/grammar-sets.ts` (`npm run grammar-sets -- --write`), which writes a `// <set id>` line comment above each type.

## Decisions settled

- **Generated files** (autonomous, code shape): a gap in a `*.generated.ts` file is closed by making its generator emit the doc comment, never by a hand edit; the generator change goes in its own commit (C2), and the regenerated output's diff is comment lines only.
- **`--undocumented` needs `--exports`** (autonomous, code shape): like `--tests`, it is an `--exports` option, and without `--exports` it is a usage error.
- **Plain-mode format** (autonomous, code shape): the doc sentence goes on the declaration's own line after ` — `, the marker `--exports` uses; an entry with no doc comment keeps its current line, and a collapsed run prints no sentence.
