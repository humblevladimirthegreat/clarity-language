import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseCsv, serializeCsv } from "./csv.js";

describe("parseCsv", () => {
  it("reads quoted fields and skips blank lines", () => {
    const { headers, rows } = parseCsv('a,b\n1,"x, ""y"""\n\n2,\n', "t.csv");
    assert.deepEqual(headers, ["a", "b"]);
    assert.deepEqual(rows, [{ a: "1", b: 'x, "y"' }, { a: "2", b: "" }]);
  });

  it("round-trips what serializeCsv writes", () => {
    const rows = [{ a: "1", b: "x,y" }, { a: "", b: "" }];
    assert.deepEqual(parseCsv(serializeCsv(["a", "b"], rows), "t.csv").rows, rows);
  });

  it("throws on a short row, naming the file, its line and both counts", () => {
    assert.throws(() => parseCsv("a,b,c\n1,2,3\n\n4,5\n", "data/x.csv"), /^Error: data\/x\.csv:4: 2 fields, but the header has 3$/);
  });

  it("throws on a long row", () => {
    assert.throws(() => parseCsv("a,b\n1,2,3\n", "x.csv"), /x\.csv:2: 3 fields, but the header has 2/);
  });

  it("throws on an empty file", () => {
    assert.throws(() => parseCsv("\n", "x.csv"), /x\.csv: CSV is empty/);
  });

  it("throws on an empty required cell, naming the line and column", () => {
    assert.throws(() => parseCsv("a,b\n1,2\n3,\n", "x.csv", { requireCols: ["b"] }), /^Error: x\.csv:3: required column b is empty$/);
    assert.equal(parseCsv("a,b\n1,2\n,4\n", "x.csv", { requireCols: ["b"] }).rows.length, 2);
  });

  it("throws on a required column the header lacks", () => {
    assert.throws(() => parseCsv("a,b\n1,2\n", "x.csv", { requireCols: ["c"] }), /x\.csv: header has no required column c/);
  });
});
