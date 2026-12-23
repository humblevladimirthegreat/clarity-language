# Equal form value table: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`equal.test.ts` holds the two pairs as *same*): C2, open.
- D2 (no `actValues` or `toneValues` in `src`): C1, open.
- D3 (`npm run engine-diff -- --diff` gives zero differences): C2, open.
- D4 (`npm run round-trip -- --check`): C2, open.
- D5 (`npm test`): C2, open; the phase's full `verify` runs it.
- D6 (`npm run verify -- --changed`): C1, open.

- C1 (D2, D6): landable. The table of form-only values and the function that reads it, with the three values `equal.ts` strips today; no verdict changes.
- C2 (D1, D3, D4, D5): landable. `side` of a `/ɡ/` span and `ending` of a linker with a gloss, each a commit of its own with its pair, and the sentence in `interpreter.md#equal-readings`.

Forecast: one phase, as the story's `size` says (`outline --cluster`: about 60k for both clusters).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D2, D6): `src/interpret/equal.ts`.
2. C2 (D1, D3, D4, D5): `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `docs/meta/interpreter.md`.

## Open files

None.

## Facts

- `side` sits only on the key `unit:writingSpan`, on a detail and on its `quote` frame (probes over `gl<…>`, `gl[…]`, `gl@<…>`, `gl(…)`), and is always `gl`.
- On a link of kind `linker`, only the nine published linkers, a resume of one, and a sentence-opening `xan` or `xun` carry `gloss`; a topic word carries `root` instead, and its `ending` tells introducing a topic from returning to it. So `ending` is form only beside a `gloss`.
- A second resume in a row (`xahor` after `xahor`) gets `root` and `label` in place of `gloss` (`linkerLink`, `src/interpret/read.ts`): a reader slip outside this story's files, for `follow-ups.md`.

## Decisions settled

None: the user settled the story's one decision, (a).
