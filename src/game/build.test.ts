import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildGateData, readPage, ruleFromFix } from "./build.js";

// Made-up roots: only the word shape matters here.
const fix = (wrong: string, right: string) => ruleFromFix(wrong, right, "why", "page.md#fix", "kind");

describe("ruleFromFix", () => {
  it("reads a role-letter slip", () => {
    assert.deepEqual(fix("zababal vowowol el dababal.", "zababal vowowol el blababal."), {
      kind: "prefix",
      from: "d",
      to: "bl",
      errorKind: "kind",
      source: "page.md#fix",
      why: "why",
    });
  });

  it("reads an ending slip", () => {
    assert.equal(fix("ababal", "ababam")?.kind, "ending");
  });

  it("reads one word for another", () => {
    assert.deepEqual(
      [fix("zababal yol vowowol.", "zababal yul vowowol.")?.kind, fix("zababal yol vowowol.", "zababal yul vowowol.")?.from],
      ["word", "yol"],
    );
  });

  it("reads a turn word moved to the front", () => {
    assert.equal(fix("zababal vowowol yel.", "yel zababal vowowol.")?.kind, "front");
  });

  it("skips a slip that is not one edit", () => {
    assert.equal(fix("zababal vowowol.", "zababal dububul vowowol."), undefined);
  });
});

describe("buildGateData", () => {
  const tables = loadDefaultTables();
  const nowhere = "no-such-page.md#no-such-section";

  it("throws on a missing path page", () => {
    assert.throws(() => readPage("no-such-page.md"), /no-such-page\.md/);
  });

  it("throws on a construction anchor that does not resolve", () => {
    const [key, row] = [...tables.overlays][0]!;
    const overlays = new Map([...tables.overlays, [`${key}-x`, { ...row, senseForm: `${row.senseForm}x`, anchor: nowhere }]]);
    assert.throws(() => buildGateData({ ...tables, overlays }), /construction overlay\..*no-such-page\.md#no-such-section/);
  });

  it("throws on a core root whose anchor does not resolve", () => {
    const [, row] = [...tables.published].find(([, r]) => r.core)!;
    const published = new Map([...tables.published, ["zzz", { ...row, root: "zzz", core: nowhere }]]);
    assert.throws(() => buildGateData({ ...tables, published }), /core root zzz: anchor no-such-page\.md#no-such-section/);
  });
});
