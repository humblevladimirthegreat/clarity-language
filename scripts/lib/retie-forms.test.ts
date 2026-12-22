import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FORMS_REGENERATE, headingIdMoves } from "./retie-forms.ts";

describe("retie-forms", () => {
  it("writes the exception list again after the set files it reads, before the row blocks that may stop on a stamp", () => {
    const names = FORMS_REGENERATE.map((script) => script[0]);
    assert.deepEqual(names, ["grammar-sets", "grammar-exceptions", "grammar-rows", "cheat-sheet-blocks"]);
    assert.deepEqual(FORMS_REGENERATE[1], ["grammar-exceptions", "--", "--write"]);
  });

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
