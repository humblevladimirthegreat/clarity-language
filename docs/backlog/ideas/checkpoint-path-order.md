# Checkpoint path numbers and the reading order

**Status:** IDEA, 2026-12-14.  
**Related:** the `checkpoint.path` front matter on each stage page, `docs/grammar/.vitepress/lib/reading-order.json`, `docs/meta/procedures/drill-generation.md#recycle`, `docs/meta/learning-levels.md#cross-doc-path`, `src/lint/allowlist.ts`.

Not design authority. Found by `grammar-wording` (2026-12-12); a refill checker widened it on 2026-12-14.

## Problem

The recycle rule (`drill-generation.md#recycle`) says a checkpoint recycles what pages with a **smaller path number** introduce. The path numbers no longer follow the reading order, which the learning-order lint and the sidebar go by. The reported case: `beginner/relations.md` is `path: 13` and `beginner/very-and-slightly.md` is `path: 15`, though the reading order puts very-and-slightly first. It is not the only one. In Beginner reading order the numbers run: `knowing` 16 before `joins` 10, `spans` 14 and `causation` 15 before `hooks` 12, and `numbers`, `very-and-slightly` and `comparatives` (15) before `relations` (13). About half the Beginner pages share `path: 16`, so they never recycle one another. A drill writer who follows the rule can use a form the page has not taught, or leave out one it has.

## Sketch

Make one order the source. Either the recycle rule goes by the reading order (a checkpoint recycles every page before it in the reading order, minus same-slot siblings), and the `path` field is dropped or generated from it; or the numbers are renumbered to follow the reading order, and a lint keeps them in step.

## Open questions

- **Which order rules?** (a) The reading order: reword `drill-generation.md#recycle` and `learning-levels.md#cross-doc-path`, and remove `path` from the front matter and the allowlist table (`src/lint/allowlist.ts`), or generate it. (b) Renumber every page's `path` to its reading-order position and add a lint that fails when they drift. (c) Keep coarse numbers as levels, renumbered so no page has a smaller number than a page before it. **Recommendation:** (a). The reading order is already what the lint, the sidebar and the learner go by, and a second order kept by hand drifts again. Confidence: medium.
- Whether any existing drill uses a form that a reading-order recycle would rule out (a run of `npm run lint:ageben` after the change shows it).
