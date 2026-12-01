/** The body orders (body-order.ts): the same positions in both, but `blankPredicate`, each once, the clause last. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BODY_POSITIONS, OPENING_ORDER, OPENING_POSITIONS, STATEMENT_ORDER, VERB_FIRST_ORDER } from "./body-order.js";

describe("body order", () => {
  it("lists every position once in the statement order", () => {
    assert.deepEqual([...STATEMENT_ORDER].sort(), Object.keys(BODY_POSITIONS).sort());
  });

  it("lists every position but blankPredicate once in the verb-first order", () => {
    assert.deepEqual([...VERB_FIRST_ORDER].sort(), Object.keys(BODY_POSITIONS).filter((p) => p !== "blankPredicate").sort());
  });

  it("ends both orders with the stand-in clause", () => {
    assert.equal(STATEMENT_ORDER.at(-1), "standInClause");
    assert.equal(VERB_FIRST_ORDER.at(-1), "standInClause");
  });

  it("lists every opening position once, the body last", () => {
    assert.deepEqual([...OPENING_ORDER].sort(), Object.keys(OPENING_POSITIONS).sort());
    assert.equal(OPENING_ORDER.at(-1), "body");
  });
});
