import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { headingIdMoves } from "./retie-forms.ts";

describe("retie-forms", () => {
  it("moves the id of a heading that spells a moved form, never a pinned one, keyed by page", () => {
    const before = "# Page\n\n### Only when (`hal`)\n\n### Again (`hal`) {#again}\n";
    const after = "# Page\n\n### Only when (`han`)\n\n### Again (`han`) {#again}\n";
    const moves = headingIdMoves([
      { file: "/repo/docs/grammar/beginner/restrictors.md", before, after },
      { file: "/repo/docs/grammar/cheat-sheets/roles.md", before, after },
    ]);
    assert.deepEqual([...moves], [
      ["restrictors.md#only-when-hal", "restrictors.md#only-when-han"],
      ["cheat-sheets/roles.md#only-when-hal", "cheat-sheets/roles.md#only-when-han"],
    ]);
  });
});
