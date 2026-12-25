# Handoff: forms-trade-source-text

**Status:** IN PROGRESS, 2026-12-25, phase 1
**Landable cut:** none (preflight; nothing built yet)

## Work map

- D1 (after a trade of `concrete` and `named` is committed and retied, no test fails on a spelling the retie left; a test holds one case of each kind): C1, C2, C4, C5, open
- D2 (`LEXICAL_ENDING_FORMS` by set and job): C3, open
- D3 (tests under `src/forms/` and `src/retie/` build their spellings from the inventory): C4, open
- D4 (`npm run engine-diff -- --diff` clean on the untraded tree): C5, open

- C1 (D1): landable. The retie's source walk: sentences and one-word literals, names in gloss text, verdict quotes, bare endings in messages. `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/retie/source.ts`, `src/retie/follow.ts`, `docs/meta/procedures/retie.md`.
- C2 (D1): landable. Files the retie does not walk: tracked JSON, `.gloss`, `.tsv` and `.txt` fixtures. `scripts/lib/retie-forms.ts`, `scripts/lib/retie-inputs.ts` and their tests.
- C3 (D2): landable. `src/flashcards.ts` and its test, and engine literals the trial finds.
- C4 (D3): landable. The test files of `src/forms/` that fail on a tree whose spelling moved (20 at the third trial).
- C5 (D1, D4): landable. Tests elsewhere the traded tree still fails on a spelling, each named by its job; the last trial run.

## Done items that hold

None yet.

## Closed files

None.

## Clusters left

1. C1
2. C2
3. C3
4. C4
5. C5

## Open files

None.

## Facts

- The measure is a scratch worktree, `tmp/scratch/trial` (detached, `node_modules` and `.venv` linked to the main checkout): trade `concrete` and `named` in `src/grammar/forms/word-ending-constructions.ts`, `grammar-sets -- --write`, `generate:word`, commit, `forms -- --map HEAD~1`, `retie-docs -- --forms tmp/state/forms-map.json --write`, confirm the stamps, commit, `npm test`.
- `literal not read as Ageben` was 4,099 `review` lines at this phase's start: 1,629 one-word, 2,364 of several words, most of them whole sentences with a word the English list holds (`hal`, `dal`, `val`, `gul`).

## Decisions settled

- **What reads a literal as Ageben** (autonomous, Implementation): one general rule in the walk (every word parses, and one is no common English word; an English-spelled word alone goes by its neighbours), not a case per file, since the kinds are cases of one recipe.
