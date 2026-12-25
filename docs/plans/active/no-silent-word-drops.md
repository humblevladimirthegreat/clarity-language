# No silent word drops: handoff

**Status:** IN PROGRESS, 2026-12-25, phase 1 (preflight).

**Landable cut:** none (no cluster is on the branch yet).

## Work map

- D1 (`readParse` gives each word with no place an `unread` entry): C2, open
- D2 (the sweep still counts such a word, ratchet at zero): C2, open
- D3 (the parser throws when its tree lacks a word): C1, open
- D4 (both parser shapes keep every word): C1, open
- D5 (a test holds the walk to every word): C1, open
- D6 (`xahom xan` reads both words, `xahom xun` denies): C2, open
- D7 (the probe of 50,000 accepted altered examples): C3, open
- D8 (follow-ups for the reader shapes and the two other faults): C3, open
- D9 (`interpreter.md` section `every-word`): C2, open
- D10 (`round-trip -- --check`, `engine-diff -- --diff`): C3, open
- D11 (`npm run build`, `npm test`): C3, open
- D12 (`verify -- --changed`): each cluster

Clusters:

- C1 (D3, D4, D5): not landable (its comments cite `interpreter.md#every-word`, which C2 writes). `src/parse/tree-words.ts` (new) with `tree-words.test.ts`, `src/parse/sentence-parser.ts`, `src/parse/sentence-build.ts`, `src/parse/ast-walk.ts`, and the walk's users where the two new slots change what they do (`resolve.ts`, `enforce-rows.ts`, `inspect.ts`, `src/grammar/check-slots.ts`).
- C2 (D1, D2, D6, D9): landable. `src/interpret/coverage.ts`, `src/interpret/read.ts`, `src/interpret/types.ts`, `src/interpret/sweep.test.ts`, a reader test, `docs/meta/interpreter.md`.
- C3 (D7, D8, D10, D11): landable. The probe `tmp/scratch/drops.ts` (untracked), `docs/backlog/follow-ups.md`, and the final checks.

Forecast: C1 and C2 read about 22k tokens (`outline --cluster`, about 72k of context together), C3 runs commands; one phase, at most two, so the story's size of 2 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D3, D4, D5, D12)
2. C2 (D1, D2, D6, D9)
3. C3 (D7, D8, D10, D11)

## Open files

None.

## Facts

- The uncommitted start is `git diff` in `.claude/worktrees/reader-no-silent-drops`, off `5151fa663`; its files changed on `main` since then only in `read.ts` and `types.ts` (8 lines). Never remove that worktree before this story lands.

## Decisions settled

- **One general check, not one fix per shape** (autonomous). The story's list is many cases of one gap, so the word accounting is built once on each side and the reader shapes are not fixed one by one. The story's approach says the same.
- **A join after a linker or a topic word links back as a linker does** (autonomous). `choiceJoinOpens` (`src/grammar/dependents/linkers.ts`) says it still opens the sentence, so `linkerLink` reads it, and a `xun` there denies its clause.
