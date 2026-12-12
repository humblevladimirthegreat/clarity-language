# grammar-leftovers: handoff

**Status:** IN PROGRESS, 2026-12-12, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Part 1: `npm run -s lint:ageben` | C1 | open |
| D2 | Part 2: `grep -rnF '10^K' docs/grammar src/grammar` prints nothing | C2 | open |
| D3 | Part 2: `npm test -- src/grammar/registry.test.ts` | C2 | open |
| D4 | Part 2: `grep -c 'y_0e' docs/meta/unassigned-reserved.md` prints `0` | C2 | open |
| D5 | Part 3: `el blarl` / `al blarl` rows on `joins-hooks.md` | C3 | open |
| D6 | Part 3: Attach column on `consonants.md#role-letters`, flashcard letter test | C3 | open |
| D7 | Part 3: `lint:cheat-sheet-print` for `word-shape-clause`, `joins-hooks`, `consonants` | C3 | open |
| D8 | Part 3: `npm run build` | all | open |
| D9 | `npm run verify -- --changed` | all | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 (Part 1, carry examples):** `docs/grammar/intermediate/evidentiality.md` (590-723 `#carry-forward`, 770-897 Practice), `docs/grammar/intermediate/notional.md` (27-160, 161-260 Practice), `docs/grammar/intermediate/holder.md` (35-186 `#naming-a-holder`, 426-569 Practice). Settles D1.
2. **C2 (Part 2, numbers wording):** `docs/grammar/intermediate/digitless-exponents.md` (`#exponents` 196-297, its summary), `docs/grammar/cheat-sheets/numbers.md` (`#big-small` ~173, 408-409), `src/grammar/numbers/exponents.ts` (~132), `docs/grammar/advanced/special-values.md` (404, 440, 451-452, 533), `docs/grammar/advanced/numeric-derivation.md` (554, 590, 607, 624), `docs/grammar/intermediate/number-markers.md` (263-469 wording pass) and the `src/grammar/numbers/` row files quoting a changed sentence, `docs/meta/unassigned-reserved.md` (line 77). Settles D2, D3, D4.
3. **C3 (Part 3, cheat sheet rows):** `docs/grammar/cheat-sheets/joins-hooks.md` (221-234 Handy phrases), `docs/grammar/cheat-sheets/consonants.md` (25-43 Role letters), `docs/grammar/cheat-sheets/word-shape-clause.md` (only if its breaks move); print checks. Settles D5, D6, D7.

Then D8 and D9 over the whole branch.

## Open files

None.

## Facts

- Chromium in this container misses system libraries (`libnss3`, `libatk`, …); the print lint needs `npx playwright install --with-deps chromium` once (`cheat-sheets.md#print-breaks`).
- `left-bound-adjectives.md#left-bound-adjectives` states the attachment: plain `/ɡ/` binds left, `gl-` binds right, to the next noun.

## Decisions settled

1. **`y_0e` replacement in `unassigned-reserved.md`** (autonomous, pages and tools in line): pick a zero × exponent spelling outside `special-values.md#zero-exponent`'s table, checked with one `parse.mjs` call. Open until C2.
2. **`gl-` note on `consonants.md#role-letters`** (autonomous, stated by an owner): `left-bound-adjectives.md` states `gl-` binds right, so the note goes in, worded as that page words it.
3. **Installing Chromium's system libraries** (autonomous): the story and `cheat-sheets.md#print-breaks` spell it out; Playwright is already a dependency.
