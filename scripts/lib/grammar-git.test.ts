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
