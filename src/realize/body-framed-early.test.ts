/**
 * The `framedEarly` body position (body-framed-early.ts, frames-order.ts): a frame a framed noun covers that covers a
 * later frame goes right after the framed nouns (clause.md#which-covers-which), and the sentence reads back as written.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BodyContext } from "./body-order.js";
import { STATEMENT_ORDER, VERB_FIRST_ORDER } from "./body-order.js";
import { FRAMED_EARLY_PIECE } from "./body-framed-early.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";

const tables = loadDefaultTables();

/** Each reading of a text realized, joined back into one turn. */
function inTurn(text: string): string {
  return realizeTurn(project(readTurn(text, tables), tables), tables)
    .map((out) => ("ageben" in out ? out.ageben : out.gap.detail))
    .join(" ");
}

describe("the framedEarly body position", () => {
  it("fills framedEarly from the context, right after before in both orders", () => {
    assert.deepEqual(FRAMED_EARLY_PIECE.keys, ["framedEarly"]);
    assert.deepEqual(FRAMED_EARLY_PIECE.value({ framedEarly: ["say"] } as unknown as BodyContext), ["say"]);
    for (const order of [STATEMENT_ORDER, VERB_FIRST_ORDER]) assert.equal(order.indexOf("framedEarly"), order.indexOf("before") + 1);
  });

  it("writes a say word a framed noun covers right after the framed noun", () => {
    assert.equal(inTurn("zual godozel hwuvam thomam vowurol."), "zual godozel hwuvam thomam vowurol.");
  });
});
