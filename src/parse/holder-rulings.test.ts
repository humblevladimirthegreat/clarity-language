/**
 * The holder rulings (holder.md#what-the-holder-covers): only an evidential or MAY stance takes a holder seam
 * (`holderHost`, NOTIONAL reserved), and a clause has one holder (`holderTwice`), while a dependent or a new sentence
 * may have its own.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ConstructionError } from "./enforce.js";
import { slotMatches } from "./slot-match.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { ROLE } from "../grammar/jobs.generated.js";

const tables = loadDefaultTables();

function rejectionOf(text: string): string | undefined {
  try {
    parse(text, tables);
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("holder rulings", () => {
  it("takes a seam on a channel or MAY stance only, and one holder a clause", () => {
    const cases: [string, string | undefined][] = [
      // A channel or MAY takes a seam; any other /th/ stance takes none.
      ["zalazun theyomazozon vudurul.", undefined],
      ["zalazun thebarazozon vudurul.", undefined],
      ["zalazun thomamazozon vudurul.", undefined],
      ["zalazun thagomazozon vudurul.", "holderHost"],
      ["zalazun theyumazozon vudurul.", "holderHost"],
      // A plan under a holder stays a word of its own.
      ["zazozon thebamazozon thagom vowurol.", undefined],
      // Two seam words in one clause.
      ["zalazun theyomazozon thebamalazun vudurul.", "holderTwice"],
      ["zalazun theyomazozon vudurul theyomalazun.", "holderTwice"],
      // A holder of its own in another sentence, or a stance beside one.
      ["zalazun theyomazozon vudurul. zalazun thebamalazun vezuvel.", undefined],
      ["wawethum goyom zarl zalazun wawethum goyom theyomazozon.", undefined],
      ["zalazun theyomazozon thomam vudurul.", undefined],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, rejectionOf(text)]),
      cases,
    );
  });

  it("the x seam slot picks out a holder word only", () => {
    const holder = { raw: "theyomazozon", pos: ROLE.stance, family: { kind: "x", xFamily: "holder" } } as never;
    const stance = { raw: "theyom", pos: ROLE.stance, family: { kind: "content", roots: ["eyo"] } } as never;
    assert.equal(slotMatches({ roles: ["stance"], seam: "x" }, holder), true);
    assert.equal(slotMatches({ roles: ["stance"], seam: "x" }, stance), false);
  });
});
