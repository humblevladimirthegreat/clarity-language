---
{
  "status": "planned",
  "epic": "follow-ups.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "meta-doc",
  "audit": "auto"
}
---
Two Markdown pages that disagree with the repo, fixed so they agree. Markdown only; no code, no rule added.

## Items

- 2026-12-05 (`backlog-tracker.md` P2): the epics `ageben-spec.md` and `mind-map-view.md` link to `meta/procedures/proposals.md`, which no longer exists; no lint flags the dead link.
- 2026-12-06 (`word-rejection-ids.md` P3): `docs/meta/grammar-tables.md` *Positions and scopes* says two kinds of row are read outside a parse tree's sites; the rows' `wordShape`s, read by the failed-word pass, are a third, and the list does not name them.

## Change

1. **Dead links.** `docs/backlog/epics/ready/ageben-spec.md` (line 164) and `docs/backlog/epics/ready/mind-map-view.md` (line 33) each link `[stop-and-alert](../../../meta/procedures/proposals.md#stop-and-alert)`. That page is gone; the section now lives at `docs/meta/procedures/conducting.md#stop-and-alert`. Retarget both links there (`../../../meta/procedures/conducting.md#stop-and-alert`), keeping the link text. The item's second half, that no lint flags a dead link under `docs/backlog/`, is out of this story: `scripts/lint-anchors.ts` skips every path `isNoLinkPath` (`scripts/lib/plan-paths.ts`) names, and widening it touches the runner's machinery, so it stays a separate item.
2. **The third kind of row.** In `docs/meta/grammar-tables.md` `#positions` (the *Positions and scopes* section), the sentence *Two kinds of row are read outside a parse tree's sites:* (about line 183) heads a two-bullet list (*A failed parse's rows*, *The act word's rows*). Make it three: add a bullet for a `noWord` row's `wordShape`, laid over a failed word by the failed-word pass (`wordShapeHit`, `src/parse/word-shape-rows.ts`), and link the section that already describes the pass (the paragraph on `wordShape` near line 135, under `#statuses`) rather than restating it. Change *Two* to *Three*.

## Files

`docs/backlog/epics/ready/ageben-spec.md`, `docs/backlog/epics/ready/mind-map-view.md`, `docs/meta/grammar-tables.md`.

**Definition of Done:** `grep -rn 'procedures/proposals.md' docs/backlog/epics docs/meta` prints nothing; `npm run -s lint:anchors` passes; `npm run verify -- --changed` passes with no new errors.
