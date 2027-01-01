import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/git-diff.ts";

describe("git diff --name-only", () => {
  const { result: r, root } = replay(SCENES, "names");

  it("gives each name as it is, an accent and a quote mark unquoted and the space at either end kept, and both paths of a renamed file", () => {
    assert.deepEqual(r.between, [" lead.md", "caf\u00e9.md", "gone.md", "new.md", "old.md", 'q"uote.md', "sp ace.md", "trail.md "]);
    assert.deepEqual(r.trimmed, r.between);
  });

  it("compares a commit with the work tree, staged or not, and leaves out an untracked file", () => {
    assert.deepEqual(r.workTree, [" lead.md", "new.md", "newer.md", "trail.md "]);
    assert.deepEqual(r.both, [" lead.md", "caf\u00e9.md", "gone.md", "newer.md", "old.md", 'q"uote.md', "sp ace.md", "trail.md "]);
  });

  it("narrows the answer to the pathspecs", () => {
    assert.deepEqual(r.under, [["new.md"], ["old.md"]]);
  });

  it("gives no path for an empty answer", () => {
    assert.deepEqual(r.none, [{ ok: true, paths: [] }, []]);
  });

  it("hands on git's failure, or throws it, never an empty answer", () => {
    const out = "fatal: bad revision 'nosuch'";
    assert.deepEqual(r.failed, { ok: false, out, reason: "no-such-ref" });
    assert.deepEqual(r.thrown, ["nosuch -- same.md", "HEAD nosuch --"].map((asked) => `git diff --name-only --no-renames -z ${asked} failed in ${root} (no-such-ref): ${out}`));
  });
});
