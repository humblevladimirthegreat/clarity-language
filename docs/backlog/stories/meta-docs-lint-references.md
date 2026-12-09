---
{
  "status": "finishing",
  "epic": "meta-docs-trim.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null
}
---
Part 1 (meta-docs-trim.md#part-1-the-reference-lint): the lint `npm run lint:meta-docs`, in the build and in the scoped verify. Its references group (paths, commands, flags, identifiers, cites of a meta page from code) fails the build, and this story fixes what the group finds so the build starts green. Its shape and content groups are built in report mode only (`--report`), as the worklist of the later stories. The new *What the build checks* section of `docs/meta/meta-docs.md` states the rules that fail. Its proofs are the part's **Proof** line.
