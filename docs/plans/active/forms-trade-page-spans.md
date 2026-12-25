# Handoff: forms-trade-page-spans

**Status:** IN PROGRESS, 2026-12-25, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (a command or English in a code span is never respelled): C1, open.
- D2 (a sentence in an HTML `<code>` body, and a number word cited alone): C1, open.
- D3 (one rule for a name's English): C2, open.
- D4 (the two untagged endings): C3, open.

Clusters:

- C1 (D1, D2): landable. `src/retie/tokens.ts`, `src/retie/markdown.ts`, `src/retie/source.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/retie/retie-tokens.test.ts`.
- C2 (D3): landable. `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `src/forms/retie-committed.test.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/lint/word-bank-docs.ts`, `docs/meta/procedures/retie.md`.
- C3 (D4): landable. `docs/grammar/advanced/join-limits.md`, `docs/grammar/intermediate/set-joins.md`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2): `src/retie/tokens.ts`, `src/retie/markdown.ts`, `src/retie/source.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/retie/retie-tokens.test.ts`.
- C2 (D3): `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `src/forms/retie-committed.test.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/lint/word-bank-docs.ts`, `docs/meta/procedures/retie.md`.
- C3 (D4): `docs/grammar/advanced/join-limits.md`, `docs/grammar/intermediate/set-joins.md`.

## Open files

None.

## Facts

- An in-memory walk of the whole tree under the trade of `concrete` and `named` takes 90 s: `walkForms` with a hand-written map, on the untraded tree.
- Measured before any fix: `npm rul` in 160 files; 5,312 `review` lines say *does not read as Ageben*, 21 of them on the grammar pages, nearly all the others the word `run`.

## Decisions settled

- **What a command is** (autonomous, code shape): a span of more than one word is a command or English when, outside its payloads, it holds an option (`--write`) or a word the old grammar does not read that is common English or has a letter Ageben has not (`npm`). The English word list alone is no test: 560 real sentences on the grammar pages hold a word it lists (`hal`).
- **A name's English** (autonomous, pages and tools in line): a name's English is the name as spelled, so it moves with its word, as the lexicon retie already does (`followProse`). Keeping *Azozon* beside `azozol` would leave the learner two names for one person.
