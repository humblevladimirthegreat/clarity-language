// The readers of a role letter read it as the inventory spells it (form-tables.md#code-table): under a trade of the
// subject's and the adjective's letters, each still finds its word by the letter's code.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "../forms/inventory.js";
import { membersIn } from "../forms/set-jobs.js";
import { wholeStem } from "../forms/word-reads.js";
import { spanFrontAt, writingSpanEnd } from "../forms/span-scan.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { JOIN_BY_POS } from "./tokens.js";
import { segmentUtterance } from "../forms/tokenize.js";
import { parseWord } from "../forms/word.js";
import { wordParserFor } from "../forms/word-grammar.js";
import { spellingMoves } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

const inventory = defaultFormInventory();
const traded = movedFormInventory(inventory, "form.roleLetter", spellingMoves([["z", "g"], ["g", "z"]]), "z:g traded");

describe("role letter readers under a trade", () => {
  it("holds a join token for each role of `parser.JOIN_BY_POS`, by job", () => {
    assert.deepEqual(Object.keys(JOIN_BY_POS).sort(), [...membersIn("parser.JOIN_BY_POS", "form.roleLetter")].sort());
  });

  it("finds a span's front, and a lone role letter against a brace, as the inventory spells them", () => {
    assert.equal(spanFrontAt(ab("zl[azozon]", "azozon"), 0, traded), "zl");
    assert.equal(writingSpanEnd(ab("zl[azozon]", "azozon"), 0, traded), 10);
    assert.equal(writingSpanEnd(ab("zl[azozon]", "azozon"), 0, defaultFormInventory()), undefined);
    const edge = segmentUtterance(ab("zl{ gazozon }", "gazozon"), traded).find((segment) => segment.kind === "islandEdge");
    assert.deepEqual(edge, { kind: "islandEdge", open: true, letter: "zl" });
  });

  it("cuts a word's whole stem after its front as the inventory writes it", () => {
    const word = parseWord(ab("godozel"), wordParserFor(traded));
    assert.equal(word.pos, ROLE.subject);
    assert.equal(wholeStem(word, traded), "odoze");
  });
});
