---
{
  "epic": "simplify-hooks-relations.md",
  "after": [
    "simplify-hooks-relations-restate"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
The page merges, `simplify-hooks-relations.md#merges`, as settled in `simplify-hooks-relations.md#od-page-merges` (decided (a); a page whose reading `docs/meta/learning-levels.md` keeps above beginner is cut to a line and a link instead, option (c)), with no reading change: abstract-landmarks into extra-noun-hooks (the landmark's own content grade), exactly-like into relations#likeness, moved as it stands (the readings story rewrites it for the decided likeness `-l`). Each removed page gets a redirect, its anchors move with the section, and inbound links are retargeted with `retie-docs`.

Pages: abstract-landmarks, extra-noun-hooks, exactly-like, relations; outside the cluster, every page and sidebar entry that links a removed page (the site's sidebar and redirect config included).

## Definition of Done

- Abstract-landmarks is merged into extra-noun-hooks (the landmark's own content grade), or cut to a line and a link where `learning-levels.md` keeps its reading above beginner.
- Exactly-like is moved into `relations#likeness` as it stands.
- Each removed page has a redirect, and its anchors move with its section.
- No link to a removed page remains, sidebar included (`npm run -s lint:forward-links` passes).
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
