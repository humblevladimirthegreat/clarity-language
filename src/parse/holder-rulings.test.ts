/**
 * The holder rulings (holder.md#what-the-holder-covers): only an evidential or MAY stance takes a holder seam
 * (`holderHost`, NOTIONAL reserved), and a clause has one holder (`holderTwice`), while a dependent or a new sentence
 * may have its own.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { slotMatches } from "./enforce-rows.js";
import { parse } from "./index.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);

function rejectionOf(text: string): string | undefined {
  try {
    parse(text, tables);
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("holder rulings: the host", () => {
  for (const text of ["zalazun theyomazozon vudurul.", "zalazun thebarazozon vudurul.", "zalazun thomamazozon vudurul."]) {
    it(`a channel or MAY takes a seam: ${text}`, () => assert.equal(rejectionOf(text), undefined));
  }
  for (const text of ["zalazun thagomazozon vudurul.", "zalazun thememazozon vudurul.", "zalazun theyumazozon vudurul."]) {
    it(`any other /th/ stance takes none: ${text}`, () => assert.equal(rejectionOf(text), "holderHost"));
  }
  it("a plan under a holder stays a word of its own", () => assert.equal(rejectionOf("zazozon thebamazozon thagom vowurol."), undefined));
});

describe("holder rulings: one holder per clause", () => {
  for (const text of ["zalazun theyomazozon thebamalazun vudurul.", "zalazun theyomazozon vudurul theyomalazun."]) {
    it(`two seam words in one clause: ${text}`, () => assert.equal(rejectionOf(text), "holderTwice"));
  }
  for (const text of [
    "zalazun theyomazozon vudurul. zalazun thebamalazun vezuvel.",
    "wawethum goyom zarl zalazun wawethum goyom theyomazozon.",
    "zalazun theyomazozon thomam vudurul.",
  ]) {
    it(`a holder of its own in another sentence, or a stance beside one: ${text}`, () => assert.equal(rejectionOf(text), undefined));
  }
  it("the x seam slot picks out a holder word only", () => {
    const holder = { raw: "theyomazozon", pos: "th", family: { kind: "x", xFamily: "holder" } } as never;
    const stance = { raw: "theyom", pos: "th", family: { kind: "content", roots: ["eyo"] } } as never;
    assert.equal(slotMatches({ letters: ["th"], seam: "x" }, holder), true);
    assert.equal(slotMatches({ letters: ["th"], seam: "x" }, stance), false);
  });
});
