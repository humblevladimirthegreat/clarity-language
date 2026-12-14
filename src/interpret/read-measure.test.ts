/**
 * A `/ɡ/` stock unit on a noun (measures-and-percent.md#measure-phrases: `zodozel gozerom g+2`, *a two-meter dog*):
 * the number after the unit counts the unit, so the reader nests it as the unit's own detail; a number after any other
 * adjective stays the noun's.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readText } from "./read.js";
import type { Detail } from "./types.js";

const tables = loadDefaultTables();

/** The object's adjectives, each as its key and the keys of its own details. */
function objectDetails(text: string): { key: string; details: string[] }[] {
  const d = readText(text, tables)[0]!.claim.roles.d!;
  assert.equal(d.kind, "thing", text);
  return (d.kind === "thing" ? d.details : []).map((detail: Detail) => ({ key: detail.key, details: (detail.details ?? []).map((own) => own.key) }));
}

describe("reader: a `/ɡ/` unit's amount", () => {
  it("measures-and-percent.md#measure-phrases: a number word after the unit is the unit's detail", () => {
    assert.deepEqual(objectDetails("zazozon dodozel gozerom gradol vayebel."), [{ key: "slot:adj", details: ["lexReading:number"] }]);
  });

  it("measures-and-percent.md#measure-phrases: so is a digit number", () => {
    assert.deepEqual(objectDetails("zazozon dodozel gozerom g+2 vayebel."), [{ key: "slot:adj", details: ["lexReading:number"] }]);
  });

  it("measures-and-percent.md#stock-units: a number after a quantity word, not a unit, stays the noun's", () => {
    assert.deepEqual(objectDetails("zazozon dodozel garolem gradol vayebel."), [
      { key: "slot:adj", details: [] },
      { key: "lexReading:number", details: [] },
    ]);
  });
});
