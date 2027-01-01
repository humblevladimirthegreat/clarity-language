# Handoff: the matcher compares the two verbs first

**Status:** IN PROGRESS, 2026-12-31, phase 1.
**Landable cut:** none (C1 is not committed yet).

## Work map

- D1: C1, open. A scratch build of `match` runs the exit and the full match side by side.
- D2: C1, open. The hash of `translate(...).program` for the joined packs is the same.
- D3: C1, open. New cases in `src/interpret/match.test.ts`.
- D4: C1, open. `npm run engine-diff -- --diff` and `npm run round-trip -- --check`.
- D5: C1, open. The commit message names the user CPU before and after.
- D6: C1, open. `npm run verify`.

- C1 (D1, D2, D3, D4, D5, D6): landable. The whole story: the two lifted functions, the early exit, and its tests.

Forecast: one phase, as the story's `size` says; `outline --cluster` gives the two files about 84k with their edits.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1: `src/interpret/match.ts` (`kindFits`, `structural`, `match`), `src/interpret/match.test.ts`. Settles D1 to D6 (D1, D2, D3, D4, D5, D6).

## Open files

none

## Facts

- The exit's reasons hold against the code: `structural`'s `thing` case needs `target.root === query.root` when neither term has a `termNumber`, `deniedMember` needs a target list, `switchOn` reads only `options.switches`, and `groupFits`, `kindFits` and `querySite.own` only reject. `contentOnD` keeps the verb's root and its `recast`, and `askedOf` gives nothing for a query with a verb.

## Decisions settled

none
