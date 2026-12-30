# A pair's truth from what each word reaches

**Status:** IN PROGRESS, 2026-12-30, phase 1.

**Landable cut:** none (no cluster is committed yet).

The story is `pair-truth-by-reach.md`; its idea holds (checked in phase 1: `inside` in `src/truth-check/pairs.ts` has a branch for each kind of pair, and a pair no branch names falls to the outer rule's truth).

## Work map

- D1 (every idea built or dropped): C1, open
- D2 (`inside` with no branch for a kind of pair, each line of the table quotes its page): C1, open
- D3 (`full-check -- --check truth-check` passes, each changed pair has its page sentence): C1 and C2, open
- D4 (no pair counted before is left out): C1, open
- D5 (`engine-diff -- --diff`): C2, open
- D6 (`round-trip -- --check`): C2, open
- D7 (`npm test`): C2, open
- D8 (`verify -- --changed`): C2, open

Clusters:

- C1 (D1, D2, D3, D4): not landable (the page still describes the old count).
- C2 (D3, D5, D6, D7, D8): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: the table and the count. `src/truth-check/reach.ts` (new: each word's reach, with its page sentence), `src/truth-check/pairs.ts` (`inside` from the table), `src/truth-check/world.ts` (a phrase that covers what is said around it), `src/truth-check/pairs.test.ts`, `src/truth-check/reach.test.ts` (new: each quote is on its page).
2. C2: the page and the runs. `docs/meta/truth-check.md` (*Pairs of rules*), then `full-check -- --check truth-check`, `engine-diff -- --diff`, `round-trip -- --check`, the full `verify`.

## Open files

None.

## Facts

- `tmp/scratch/old.json` holds what the count said after every inside-built sentence before the story (14,745 sentences), written by `tmp/scratch/save-old.ts`; `tmp/scratch/tc/` holds the draft and `compare.ts`, which lists each sentence whose verdicts change.
- The solver's answers are in no cache at the start of the run; the first `npm run full-check -- --check truth-check` keeps them in `tmp/cache/truth-check.json`.

## Decisions settled

- **What a phrase that covers is, in a small world** (autonomous, Code shape): a phrase names the parts of the sentence around it that it covers, and `ground` reads such a part inside the phrase's own truth. So a sentence built both ways gets one truth, and which way it was built stops mattering.
- **A pair whose two truths the old count kept** (autonomous, Following the design): it keeps both unless a page sentence settles which word covers which.
