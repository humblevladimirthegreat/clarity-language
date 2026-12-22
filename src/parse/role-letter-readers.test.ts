// The readers of a role letter read it as the inventory spells it (grammar-tables.md#code-table): under a trade of the
// subject's and the adjective's letters, each still finds its word by the letter's code.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "../forms/inventory.js";
import { wholeStem } from "./resolve.js";
import { spanFrontAt, writingSpanEnd } from "./span-scan.js";
import { ROLE } from "./role-jobs.js";
import { joinByPos } from "./tokens.js";
import { segmentUtterance } from "./tokenize.js";
import { parseWord } from "./word.js";
import { wordParserFor } from "./word-grammar.js";
import { spellingMoves } from "../forms/spelling.js";

const inventory = defaultFormInventory();
const traded = movedFormInventory(inventory, "form.roleLetter", spellingMoves([["z", "g"], ["g", "z"]]), "z:g traded");

describe("role letter readers under a trade", () => {
  it("keys each join token by the letter's code", () => {
    assert.equal(joinByPos(traded)[ROLE.subject], joinByPos(inventory)[ROLE.subject]);
    assert.equal(joinByPos(traded)[ROLE.adjective], joinByPos(inventory)[ROLE.adjective]);
  });

  it("finds a span's front, and a lone role letter against a brace, as the inventory spells them", () => {
    assert.equal(spanFrontAt("zl[azozon]", 0, traded), "zl");
    assert.equal(writingSpanEnd("zl[azozon]", 0, traded), 10);
    assert.equal(writingSpanEnd("zl[azozon]", 0, defaultFormInventory()), undefined);
    const edge = segmentUtterance("zl{ gazozon }", traded).find((segment) => segment.kind === "islandEdge");
    assert.deepEqual(edge, { kind: "islandEdge", open: true, letter: "zl" });
  });

  it("cuts a word's whole stem after its front as the inventory writes it", () => {
    const word = parseWord("godozel", wordParserFor(traded));
    assert.equal(word.pos, ROLE.subject);
    assert.equal(wholeStem(word, traded), "odoze");
  });
});
