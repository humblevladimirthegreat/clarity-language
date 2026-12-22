import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "../../src/forms/map.js";
import { FORMS_REGENERATE, headingIdMoves, respellMorphNameLabels } from "./retie-forms.ts";

describe("retie-forms", () => {
  it("writes the exception list again after the set files it reads, before the row blocks that may stop on a stamp", () => {
    const names = FORMS_REGENERATE.map((script) => script[0]);
    assert.deepEqual(names, ["grammar-sets", "grammar-exceptions", "grammar-rows", "cheat-sheet-blocks"]);
    assert.deepEqual(FORMS_REGENERATE[1], ["grammar-exceptions", "--", "--write"]);
  });

  it("respells a morph line's name labels as a trade of concrete and named moves the named ending, and nothing else", () => {
    const map: FormsMap = {
      rev: "HEAD",
      commit: "0".repeat(40),
      sets: [{
        set: "parser.WORD_ENDING_CONSTRUCTIONS",
        madeOf: { kind: "slot", slot: "ending" },
        moved: [{ job: "concrete", from: "l", to: "n" }, { job: "named", from: "n", to: "l" }],
        added: [],
        removed: [],
      }],
    };
    const page = '# Page\n\nAzozon walks.\n\n> `zazozol vowuron.`\n>\n> z-Azozon | v-walk\n>\n> "Azozon walks."\n';
    const { text, changes, missed } = respellMorphNameLabels(page, map);
    assert.equal(text, '# Page\n\nAzozon walks.\n\n> `zazozol vowuron.`\n>\n> z-Azozol | v-walk\n>\n> "Azozon walks."\n');
    assert.deepEqual([changes, missed], [1, 0]);
    assert.equal(respellMorphNameLabels(page, { ...map, sets: [] }).text, page);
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
