import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/grammar-git.ts";

describe("revRefusal", () => {
  it("passes a commit, and refuses a name no ref has with one line", () => {
    const { result } = replay(SCENES, "revisions");
    assert.deepEqual(result, { head: null, bad: "not a revision: BADREV" });
  });
});

describe("changedPages", () => {
  it("names a page with an accent, an untracked one, and with includeDeleted a renamed page's old path, and no file that is no page", () => {
    assert.deepEqual(replay(SCENES, "changed").result, ["docs/grammar/beginner/caf\u00e9.md", "docs/grammar/beginner/new.md", "docs/grammar/beginner/old.md", "docs/grammar/fresh.md"]);
  });
});
