# claims-reader-brief: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (`--claims` prints and writes the same as before): C1, open. The output of before is in `tmp/scratch/claims-before.out` and `tmp/scratch/claims-before.log`.
- D2 (a new test: every unconfirmed sentence and group and no other, targets, a closed group's words and what it leaves out, a phrase with no section): C1, open.
- D3 (`--brief` without `--claims`, and an unknown target, exit 2): C1, open.
- D4 (*Who compares* names the command): C1, open.
- D5 (`npm run grammar-rows -- --check` passes): C1, open.
- D6 (`npm run verify` passes): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable. A new module `scripts/lib/claims-brief.ts` and its test, the flag in `scripts/grammar-rows.ts`, the narrowing in `src/grammar/claim-stamps.ts`, the paragraph in `docs/meta/grammar-tables.md`.

Forecast: 1 phase, about 60k of context; the story's size is 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lib/claims-brief.ts`, `scripts/lib/claims-brief.test.ts`, `scripts/lib/grammar-rows-claims.ts`, `scripts/grammar-rows.ts`, `scripts/grammar-rows.test.ts`, `src/grammar/claim-stamps.ts`, `src/grammar/claim-words.ts`, `docs/meta/grammar-tables.md`, `scripts/lib/test-doc-reads.json`.

## Open files

None.

## Facts

- `confirmed` (`src/grammar/claim-stamps.ts`) already narrows by target and throws on one that nothing is of; `--brief` reuses it.

## Decisions settled

- **Which groups are closed** (autonomous, code shape). A group is open when one of its words has the dictionary's first root (which stands for any root), a name, or a number body, and closed otherwise. It is read from the words, so a new group needs no mark.
- **The set a closed group leaves words out of** (autonomous, code shape). The slot's own `set`; for a slot that lists roots or overlay kinds, every closed set of roots, when those sets hold all of its roots; else the sets its words are in; else the words of the same family in the same places. A slot whose listed roots no set holds says so in the file.
- **What a target takes** (autonomous, code shape). A target narrows what is unconfirmed, as `--confirm-claims` does; a confirmed sentence is not written again.
- **A phrase and its plural** (autonomous, code shape). They are one phrase when a heading is looked for, and only a heading with an agent summary counts.
- **`--claims --brief`** (autonomous, code shape). It takes the place of the list, so `tmp/logs/grammar-rows-claims.txt` is left alone.

## Decisions for the user

None.
