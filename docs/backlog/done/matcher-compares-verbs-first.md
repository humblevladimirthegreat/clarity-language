---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "refactor",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `refactor`, audit `auto`), from the 2026-12-31 refill (scout S2): the solver's matcher compares the two verbs first, and refuses a pair whose verbs can't fit before it sets up a match. No answer changes.

It runs at `xhigh`: an early exit that refuses a pair the full match accepts would lose an answer, and a check on short logs could miss it.

## The change

All of it is in `src/interpret/match.ts`.

1. Lift two small functions that are made again on every call to module level, unchanged: `adjectives` in `kindFits` (line 487) and `kindItself` in `structural` (line 663).
2. At the top of `match` (line 1058), when `options.switches` and `options.referent` are both absent, take each claim's **verb root**, and return `undefined` when the query has one and the target has either a different one or no verb at all.
3. A claim's verb root is the `root` of `throughAntecedent(claim.verb)` (`src/interpret/steps.ts:106`), and only when that term is a `thing` with no `termNumber` and `isExistenceVerb(claim.verb)` (`steps.ts:420`) is false. In every other case the root is unknown, and the full match runs. The existence verb must stay out, since `withoutPresence` (`match.ts:975`) drops it from a query.
4. Keep no table of the roots: a `WeakMap` was no faster, and would go stale when a claim changed.

Why the exit is safe, to check again against the code: `structural` needs equal roots for two things that are no numbers; `deniedMember` needs a list; `widened`, `generalized` and `inferred` need a switch; `groupFits`, `kindFits` and `querySite.own` only reject; `askedOf` gives nothing for a query with a verb. A failed match leaves nothing behind, since its state is its own.

When the check of both paths side by side finds a pair that the exit refuses and the full match accepts, and the verb root can't be narrowed to let it through, land step 1 alone.

**Files:** `src/interpret/match.ts` and `src/interpret/match.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-29/S2.md`, `## matcher-compares-verbs-first`. Measured on one `translate` of the joined core, wizard and episodes packs (303 readings):

- It calls `match` 501,283 times. In 309,227 of them the two verbs differ in root or kind, and in 76,597 the query has a verb and the target none: 77% can never fit.
- User CPU of the first call and of the sixth, in one process: 1,786 and 868 ms before; 1,225 and 651 ms with step 1; 1,140 and 517 ms with both. The program's hash was the same each time.
- Run side by side over all those calls, the exit never refused a pair that the full match accepts.
- In a profile of `src/knowledge/slice.test.ts`, the slowest test file in `scripts/lib/test-times.tsv`, `match` was 5.8 of 14.3 s.
- The gain grows with the square of the log's length, so it is small on short logs.

## Definition of Done

- A scratch build of `match` that runs the exit and the full match side by side finds no pair where they differ, over the joined packs' `translate` and over the test files under `src/interpret/`, `src/knowledge/`, `src/game/`, `src/plan/`, `src/agent/` and `src/argument/`, given to `npm test --` by name. It is undone after, and the commit message gives its counts of calls and of early exits.
- The hash of `translate(...).program` for the joined packs is the same before and after.
- `npm test -- src/interpret/match.test.ts` passes, with new cases for a query with the existence verb, a recast verb, a verb that is a number, and a list of verbs.
- `npm run engine-diff -- --diff` shows no difference, and `npm run round-trip -- --check` no change.
- The commit message names the user CPU of that `translate` before and after.
- `npm run verify` passes.
