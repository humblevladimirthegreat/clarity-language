---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [
    "reader-dropped-words",
    "reader-classification-keys",
    "morph-gloss-labels"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Finish four gaps the mind map was left with: a frame nested in another frame shows nested, a pronoun whose antecedent is a list points at the list's bracket (with its line drawn to the bracket, not across it), and the outline's `shared` prefix stops leaking into the indent.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`mind-map-view.md` P4): "a frame nested in another frame's `inner` draws as two flat badges (`uom thagom` gives `[contrary to] [plan]`; `npm run -s mind-map -- 'zazozon vowurol uom thagom.'`). Add `Badge.inner?: Badge[]` in `src/mind-map/types.ts` and show it in `build.ts`, `MindMapNode.vue` and `printMap` in `src/mind-map/cli.ts`."
- 2026-12-07 (`mind-map-view.md` P4): "`CrossLink` cannot name a bracket, so a pronoun whose antecedent is a join word points at the clause node, not the list (`npm run -s mind-map -- 'zazozon zahelan zal vowurol. zwuzer vehohel.'`)."
- 2026-12-07 (`mind-map-view.md` P4): "`printMap` in `src/mind-map/cli.ts` (line 91) carries a shared node's `shared ` prefix into its children's indent, so `--all` prints `shared   role b bahelan` (`npm run -s mind-map -- --all 'zodozel zogozel zal om bahelan vowurol.'`)."
- 2026-12-07 (`mind-map-view.md` P4): "in the Map view's wide layout, an anaphor's dashed cross-link line crosses the bracket line (`zazozon zahelan zal vowurol. zwuzer vehohel.` at 1280px); cosmetic, `docs/grammar/.vitepress/lib/mind-map-layout.ts`."

**State at the refill (2026-12-08):** all four reproduce. `npm run -s mind-map -- 'zazozon vowurol uom thagom.'` prints `clause vowurol (walk) [contrary to] [plan]`: `Builder.badges` (`src/mind-map/build.ts` line 235) pushes a frame's `inner` frames as sibling badges. The cross-links are now made in `src/mind-map/place.ts`: `target` (line 114) resolves a list's join word to its bracket's owner node with the list's wording as label, and `links` (line 171) pushes `{ kind, to: owner.id, label, path }`, so the pronoun's marker names the list but points at the clause. `printMap`'s `walk` (`src/mind-map/cli.ts` line 83) passes `` `${inner}  shared ` `` as the shared node's indent, so its children print `shared   role b bahelan (Ahelan)`. In `layoutMap` (`docs/grammar/.vitepress/lib/mind-map-layout.ts` lines 213 to 226) a cross line runs between the two node boxes' edge points, so a line to the clause crosses the list's bracket line drawn left of the members.

**The change.**

1. Nested frames: add `inner?: Badge[]` to `Badge` in `src/mind-map/types.ts` (line 5); in `Builder.badges` (`build.ts` line 235) put a frame's `inner` frames in its badge's `inner`, recursively, instead of pushing them flat (the `unordered` index pairs still index the top-level badges only). `printMap` (`cli.ts` line 65) prints a badge with inner ones as `[contrary to [plan]]`, nesting the brackets as the frames nest, so the outline keeps one bracket per frame. `MindMapNode.vue` (`badgeItems`, line 41) shows the inner badges inside their outer badge's chip. Every other caller of `Badge` (the audit, `place.ts`, the layout's size measure) reads the nested ones where it read the flat ones.
2. A link to a list: add `bracket?: number` to `CrossLink` (`types.ts` line 7), the index into the owner node's `brackets`; set it in `place.ts` `links` when `target` resolved through `bracketByJoin`. `printMap` prints such a marker's target as today (the list's wording). In `layoutMap`, a cross line whose link has `bracket` ends at the midpoint of that bracket's vertical line (the `BracketBox` `x`, halfway between `top` and `bottom`) instead of the owner box's edge, which also removes the crossing of item 4; a folded owner keeps today's end on the owner box.
3. Shared prefix: give `walk` in `printMap` a separate prefix argument, so a shared node prints `shared` before its own line and its children indent with spaces only (`        role b bahelan (Ahelan)` under `      shared detail om (…)`).
4. Tests: `src/mind-map/build.test.ts` (nested badge for `uom thagom`), `src/mind-map/place.test.ts` (the `zwuzer` link names bracket 0 of the first clause), `src/mind-map/cli.test.ts` (the nested badge and the `--all` shared indent), and `docs/grammar/.vitepress/lib/mind-map-layout.test.ts` (for the two-sentence passage at width 1280, the cross line ends on the bracket's line and meets no bracket's vertical segment elsewhere).

**Files:** `src/mind-map/types.ts`, `src/mind-map/build.ts`, `src/mind-map/place.ts`, `src/mind-map/cli.ts`, `docs/grammar/.vitepress/components/MindMapNode.vue`, `docs/grammar/.vitepress/lib/mind-map-layout.ts`, and the four test files above.

**Definition of Done:** `npm test -- src/mind-map/build.test.ts src/mind-map/place.test.ts src/mind-map/cli.test.ts src/mind-map/links.test.ts src/mind-map/audit.test.ts docs/grammar/.vitepress/lib/mind-map-layout.test.ts` passes; `npm run -s mind-map -- 'zazozon vowurol uom thagom.'` prints `[contrary to [plan]]`; `npm run -s mind-map -- --all 'zodozel zogozel zal om bahelan vowurol.'` has no `shared   role` line; `npm run verify -- --changed` passes; the Map view is checked in a browser at 1280px: `zazozon vowurol uom thagom.` shows the nested badge chip, and `zazozon zahelan zal vowurol. zwuzer vehohel.` shows the dashed line ending at the bracket.
