import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { allowlistRow, allowlistRows, formatAllowlist, sittingPaths, withCheckpointPath } from "./allowlist.js";
import { blankEditorData, editFrontMatter, readFrontMatter } from "./page-front-matter.js";

const later = `---
band: intermediate
checkpoint:
  path: 5
  status: exists
  setting: a waiting room
  introduces: Complex chaining
  notes: >-
    Top up the existing checkpoint; **\`gl-\`** is Beginner on
    \`left-bound-adjectives.md\`
---

# Longer chains
`;

describe("allowlistRow", () => {
  it("reads checkpoint front matter; a folded note is one line", () => {
    assert.deepEqual(allowlistRow("longer-chains.md", later), {
      file: "longer-chains.md",
      band: "intermediate",
      status: "exists",
      setting: "a waiting room",
      introduces: "Complex chaining",
      path: "5",
      notes: "Top up the existing checkpoint; **`gl-`** is Beginner on `left-bound-adjectives.md`",
    });
  });
  it("is Beginner with no band, and undefined with no checkpoint", () => {
    const orientation = "---\ncheckpoint:\n  status: skip\n  notes: orientation\n---\n# Why\n";
    assert.equal(allowlistRow("purpose.md", orientation)?.band, "beginner");
    assert.equal(allowlistRow("x.md", "---\nband: advanced\n---\n# X\n"), undefined);
    assert.equal(allowlistRow("x.md", "# X\n"), undefined);
  });
});

describe("sittingPaths / withCheckpointPath", () => {
  it("numbers sittings from 1 in reading order", () => {
    assert.deepEqual([...sittingPaths(["a.md", "b.md"])], [["a.md", 1], ["b.md", 2]]);
  });
  it("sets the path in place and keeps the rest of the entry", () => {
    const out = withCheckpointPath(later, 9);
    assert.equal(out, later.replace("path: 5", "path: 9"));
    assert.equal(withCheckpointPath(out, 9), out);
  });
  it("adds a missing path first in the entry, and leaves a page with no checkpoint alone", () => {
    const md = "---\nband: beginner\ncheckpoint:\n  status: skip\n  notes: none\n---\n# A\n";
    assert.equal(withCheckpointPath(md, 3), md.replace("checkpoint:\n", "checkpoint:\n  path: 3\n"));
    assert.equal(withCheckpointPath("# A\n", 3), "# A\n");
  });
});

describe("formatAllowlist", () => {
  it("prints the Beginner table, then the later table with a Band column, in reading order", () => {
    const rows = allowlistRows([
      { file: "longer-chains.md", markdown: later },
      { file: "purpose.md", markdown: "---\ncheckpoint:\n  status: skip\n  notes: orientation\n---\n" },
      { file: "a.md", markdown: "---\nband: beginner\ncheckpoint:\n  path: 3\n  status: generate\n---\n" },
    ]);
    const lines = formatAllowlist(rows, ["purpose.md", "a.md", "longer-chains.md"]).split("\n");
    assert.deepEqual(lines.slice(0, 5), [
      "### Beginner path",
      "",
      "| Path | File | Status | Setting | Introduces (test these) | Sibling OK / notes |",
      "|------|------|--------|---------|-------------------------|--------------------|",
      "| — | `purpose.md` | skip | — | — | orientation |",
    ]);
    assert.equal(lines[5], "| 3 | `a.md` | **generate** | — | — |  |");
    assert.equal(lines[10], "|------|------|------|--------|---------|-------------------------|-------|");
    assert.match(lines[11]!, /^\| 5 \| `longer-chains.md` \| Intermediate \| \*\*exists\*\* \| a waiting room \| Complex chaining \| Top up/);
  });
});

describe("editFrontMatter", () => {
  it("adds a key beside band and keeps the body", () => {
    const md = "---\nband: beginner # the sitting's band\n---\n\n# A\n";
    const next = editFrontMatter(md, (doc) => doc.set("checkpoint", doc.createNode({ status: "skip", notes: "x" })));
    assert.equal(next, "---\nband: beginner # the sitting's band\ncheckpoint:\n  status: skip\n  notes: x\n---\n\n# A\n");
    assert.deepEqual(readFrontMatter(next)["checkpoint"], { status: "skip", notes: "x" });
  });
  it("adds a fence to a page with none, and drops one left empty", () => {
    const added = editFrontMatter("# A\n", (doc) => doc.set("band", "advanced"));
    assert.equal(added, "---\nband: advanced\n---\n\n# A\n");
    assert.equal(editFrontMatter(added, (doc) => doc.delete("band")), "# A\n");
  });
});

describe("blankEditorData", () => {
  it("blanks the editor keys' blocks to spaces and keeps band, offsets and lines", () => {
    const md = "---\nband: advanced\ncheckpoint:\n  status: skip\n  notes: `ba` \u2014 x\nmovedFrom:\n  - from: /a.html\ntitle: T\n---\n\n# A `be`\n";
    const out = blankEditorData(md);
    assert.equal(out.length, md.length);
    assert.equal(out.split("\n").length, md.split("\n").length);
    assert.ok(!out.includes("ba`") && !out.includes("\u2014") && !out.includes("/a.html"));
    assert.ok(out.includes("band: advanced") && out.includes("title: T") && out.endsWith("# A `be`\n"));
  });
  it("leaves a page with no front matter as it is", () => {
    assert.equal(blankEditorData("# A\ncheckpoint: x\n"), "# A\ncheckpoint: x\n");
  });
});
