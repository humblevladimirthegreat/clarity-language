**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

The writer is `scripts/cheat-sheet-blocks.ts`: it already writes `<!-- generated: SOURCE … -->` blocks on the cheat sheets and the stage pages (the five `join-arity` blocks), and the build's `cheat sheet blocks` job already fails a stale one. The survey left one table fit to generate: `spans-as-words.md#mention` (now a checked table, `overlay@spans-as-words.md#mention column=Ageben complete`). The `overlays` source spells the two `mention` rows `gegol` / `gegon`, but the parser reads the mention marker only as `glegol` / `glegon` (`markMentions`, `src/parse/classify.ts`): `cheat-sheets/to-english.md` shows the wrong form today.

- D1 (marker names its source, one `--write`, fenced commit): C1, C2.
- D2 (build fails a stale table): holds already through the `cheat sheet blocks` build job; C1 keeps it for the new params.
- D3 (mixed tables, orphan test): C1.
- D4 (every fit table generated): C2.
- D5 (forms and English names unchanged, or a finding): C2.
- D6 (Beginner only for a pure inventory): C2; this story generates no Beginner table.
- D7 (lint:ageben, read-by current): C1 (contract), C2 (`page-readers --write`).
- D8 (conducting, doc-style, cheat-sheets docs): C3.
- D9 (`verify --changed`): every cluster.
- D10 (`npm run build` clean): phase end.

## Done items that hold

- D2: the build's `cheat sheet blocks` job (`scripts/lib/build-jobs.ts`) runs `scripts/cheat-sheet-blocks.ts` as a check on every stage page and sheet.

## Closed files

## Clusters left

1. C1 (D1, D2, D3, D7): `scripts/cheat-sheet-blocks.ts` (`columns=` picks the source's columns by header, `hand=` keeps hand-written columns keyed by the form cell and fails an orphan or empty one, mention rows spelled `gl`), new `scripts/lib/generated-tables.ts` and `scripts/lib/generated-tables.test.ts`, `src/page-contracts.ts` (a `generatedTable` contract for stage pages), `src/lint/table-sources.ts` and `src/lint/table-sources.test.ts` (a table in a generated block is generated, not unmarked), `src/lint/table-sources-record.json`.
2. C2 (D1, D4, D5, D6, D7): `docs/grammar/intermediate/spans-as-words.md` (the `#mention` table becomes `<!-- generated: overlays kind=mention columns=Ageben|English -->`); then the fenced `cheat-sheet-blocks -- --write` (also `docs/grammar/cheat-sheets/to-english.md`) and `page-readers -- --write` (read-by blocks of `beginner/joins.md`, `advanced/join-limits.md`, `intermediate/rank-joins.md`, `intermediate/set-joins.md`, `intermediate/spans-as-words.md`).
3. C3 (D8, D9, D10; D9 and D10 are checked at the phase end): `docs/meta/procedures/conducting.md` (rebase rule), `docs/meta/doc-style.md` (what the build checks), `docs/meta/procedures/cheat-sheets.md`, `docs/meta/grammar-docs.md` (read-by blocks paragraph on markers).

## Open files

## Facts

- `BLOCK_RE` in `scripts/cheat-sheet-blocks.ts` matches `<!-- generated: SOURCE [key=value …] -->` … `<!-- /generated -->`; params are `|`-separated values.
- The `overlays` source's columns are `Ageben | English | Taught in | Stage`, English from `definition` (else `gloss`), rows sorted by form.

## Decisions settled

1. **The English of the generated `#mention` table.** Autonomous (Writing; Pages and tools in line): the generated table takes the data's English (`definition` of `data/lexicon-overlays.csv`), and the page's hand paraphrase gives way; named in the phase report as a D5 difference.
2. **Its columns.** Autonomous (Code shape): `columns=Ageben|English` drops *Taught in* and *Stage*, since every row is taught in the section the table sits in.
3. **A generated table and the table-source check.** Autonomous (Code shape): a table inside a generated block counts as generated, so it needs no table-source marker and is not counted as unmarked.
4. **Mention rows' spelling.** Autonomous (Following the grammar): the generator spells a `mention` overlay row with `gl`, as `spans-as-words.md#mention` and the parser do.
