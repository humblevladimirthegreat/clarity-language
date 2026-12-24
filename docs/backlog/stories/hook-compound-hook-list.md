---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "lookup",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `auto`), from the 2026-12-24 refill (scout S2's `hook-compound-hook-list`, with `leaf-front-pattern-memo`, left out for rank on 2026-12-23): two functions of the word layer build the same small list or pattern again on every call; each keeps it, built from its source at first use. No parse or output changes.

## The change

**1. The hooks, longest first.** `parseHookCompoundCite` (`src/forms/hook-compounds.ts:92`) loops over `longestFirst(inventory, "parser.HOOK_EXTRA_NOUN", membersIn("parser.EXTRA_NOUN_HOOKS", "parser.HOOK_EXTRA_NOUN"))` (line 98). `longestFirst` (`src/forms/word-members.ts:22`) maps the hooks to their spellings, checks them for doubles, copies and sorts them, on every call, though the list depends only on the inventory.

- Add a module-level `WeakMap<FormInventory, readonly { spelling: string; job: string }[]>` and a function `hooksLongestFirst(inventory)` that fills it with that same call; line 98 loops over what it returns. `JOB_BY_FORM` (`src/forms/inventory.ts:54`) already keeps a table per inventory this way.
- A throw of `longestFirst` (two jobs with one spelling) keeps nothing, so it throws again on the next call, as today.
- Leave the other callers of `longestFirst` (`word-blocks.ts`, `word-shape-rules.ts`) as they are: they build a grammar once.

**2. The leaf fronts' pattern.** `leafPattern` (`src/forms/leaf-front.ts:71`) runs `frontPattern` (a `map`, a `sort` and a `join`) on every call, a hit included, to build the key it looks up.

- Keep each `fronts` array's `frontPattern` in a `WeakMap<readonly LeafFront[], string>` keyed by the array.
- Key `patterns` by that front pattern and then by `label` (`Map<string, Map<string, RegExp>>`), so a hit builds no source string. Build the source as line 72 writes it on a miss only. A caller that passes an inline array costs what it does today.

**Files:** `src/forms/hook-compounds.ts`, `src/forms/leaf-front.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23-2/S2.md`, `## hook-compound-hook-list` and `## leaf-front-pattern-memo`. Part 1, counted with the old and the new code run on every call, 0 differences in every run; the times include the timer:

| Command | Calls | Old | New |
|---|---|---|---|
| `round-trip.ts --variants --check --no-cache` | 936,136 | 5,065 ms | 908 ms |
| `lint-ageben-docs.ts --no-cache` | 328,095 | 1,603 ms | 269 ms |
| `gloss-inverse.test.ts` | 370,542 | 1,538 ms | 302 ms |
| `round-trip-ratchet.test.ts` | 212,697 | 1,384 ms | 234 ms |

- CPU profiles with no wrapper agree: 3,029 ms before and 168 ms after in the variants run, 1,427 and 48 ms in the page lint.
- Whole runs are noisier. The first three variants pairs were 50.9, 49.4, 49.6 s of user CPU before and 46.2, 47.3, 44.6 s after; of seven later pairs under changing load, four were lower and three higher. Scout S1 tried the same change on five test files and `round-trip --check`, which make far fewer calls, and saw no gain in whole runs. So judge the gain by the function's own time in a profile.
- Part 2, by profile: 915 and 207 ms in the variants run, 462 and 38 ms in `gloss-inverse.test.ts`, 337 and 63 ms in the round trip. It is too small for a story alone and has the same proof.

## Definition of Done

- The output and exit code of `npm run round-trip -- --variants --check --no-cache` are the same before and after, apart from the run's seconds.
- CPU profiles of that command before and after (`node --cpu-prof --import tsx scripts/round-trip.ts --variants --check --no-cache`) show the time in `parseHookCompoundCite` and in `leafPattern` cut by more than half; the merge commit names the four figures.
- `npm run engine-diff -- --diff` reports no difference.
- `npm run round-trip -- --check` reports no change.
- `npm test -- src/forms/hook-compound-trade.test.ts src/forms/leaf-front.test.ts src/forms/drill.test.ts` passes, then `npm test`.
- `npm run verify` passes.
