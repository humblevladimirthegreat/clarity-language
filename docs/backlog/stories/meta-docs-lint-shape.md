---
{
  "status": "finishing",
  "epic": "meta-docs-trim.md",
  "priority": 5,
  "after": [
    "meta-docs-always-loaded"
  ],
  "related": [],
  "size": 1,
  "defer_until": null
}
---
Part 5 (meta-docs-trim.md#part-5-the-shape-and-content-lint): the shape group of `npm run lint:meta-docs` (anchors on headings, section size, file size with its ratchet, the agent definitions' hard caps) starts to fail the build, and the content group (history markers, quoted tool output, restated sentences) warns on a meta page and fails on an agent definition. The caps and the ratchet files are set from the tree as the trims left it. *What the build checks* in `docs/meta/meta-docs.md` gains these rules. Its proofs are the part's **Proof** line.
