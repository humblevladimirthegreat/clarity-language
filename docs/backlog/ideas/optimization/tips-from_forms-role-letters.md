# Tips from forms-role-letters

**Status:** IDEA, 2026-12-19 (retro of `forms-role-letters.md`)

**Related:** `scripts/hooks/context-threshold.mjs` (the `lookup-chain` nudge), `docs/meta/procedures/queues.md`

No cause of avoidable cost reached 50k weighted tokens or 5 critical-path minutes. The first launch (`a980f902`, $1.78, 584k weighted, 6 min) ended when the user aborted the story from the UI to split it, and the 72-minute gap before the second launch was that hold; both are left out as the user's choice. The phase that ran (`ae26648a`, 32 min, 2.16M weighted) did four clusters itself with no leaves, ran `verify --changed` per cluster, and fixed the one full-verify failure (`src/forms/drill.test.ts`, a fixture the realizer's output reached and no scoped check selected) without a second full verify. Its two named inefficiencies were small: the repo-wide grep at call 26 (6k result, 62k carry, of which roughly half could have been saved by leaving out `scripts`) and the `JOIN_BY_POS` drill run before (call 18) and after (call 94), about 70 s and 25k each.

## Sizes

The story ran far only against its first estimate: it was sized 4 before the user split its readers off as `forms-role-letter-readers` and resized it to 2, and phase 1's map forecast two phases where it landed in one, on about 105 template sites done by script. The miss came from the split, which no other story will meet, so nothing was resized.

- `forms-role-letter-readers` (size none): left alone; its readers are not surveyed, its cost is threading role letters through parser and interpreter readers against 1312 drill differences, not writing template sites, and its phase 1 map sizes it.
- `forms-fragment-check` (1), `forms-fragment-hand-tags` (3), `forms-fragment-tags` (2), `forms-number-shapes` (4), `forms-shape-terms` (2), `forms-word-diff` (1), `forms-word-gen-compounds` (3), `forms-word-gen-words` (2), `forms-word-shapes`: left alone, none writes a code through the table at each builder, the cost that drove this run.
- The open stories outside the epic: left alone, none does this kind of work.
