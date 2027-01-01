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
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** The object's adjectives, each as its key and the keys of its own details. */
function objectDetails(text: string): { key: string; details: string[] }[] {
  const d = readText(text, tables)[0]!.claim.roles.object!;
  assert.equal(d.kind, "thing", text);
  return (d.kind === "thing" ? d.details : []).map((detail: Detail) => ({ key: detail.key, details: (detail.details ?? []).map((own) => own.key) }));
}

describe("reader: a `/ɡ/` unit's amount", () => {
  it("nests a number word or a digit after a unit as the unit's detail; after a quantity word it stays the noun's", () => {
    const unitAmount = [{ key: "slot:adj", details: ["lexReading:number"] }];
    const rows: [text: string, details: ReturnType<typeof objectDetails>][] = [
      [ab("zazozon dodozel gozerom gradol vayebel."), unitAmount],
      [ab("zazozon dodozel gozerom g+2 vayebel."), unitAmount],
      [ab("zazozon dodozel garolem gradol vayebel."), [{ key: "slot:adj", details: [] }, { key: "lexReading:number", details: [] }]],
    ];
    for (const [text, details] of rows) assert.deepEqual(objectDetails(text), details, text);
  });
});
