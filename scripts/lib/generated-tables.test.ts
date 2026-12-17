import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { keepHandColumns, parseTable, pickColumns, renderTable, type GridTable } from "./generated-tables.ts";

const fresh: GridTable = {
  header: ["Ageben", "English"],
  rows: [
    ["`omal`", "may"],
    ["`omam`", "may not"],
  ],
};

describe("parseTable and renderTable", () => {
  it("read back what they write, an escaped pipe inside its cell", () => {
    const table: GridTable = { header: ["Ageben", "English"], rows: [["`a`", "this \\| that"]] };
    assert.deepEqual(parseTable(renderTable(table)), table);
  });

  it("refuse text that is not a pipe table", () => {
    assert.throws(() => parseTable("just prose\n"), /not a pipe table/);
  });
});

describe("pickColumns", () => {
  it("keeps the named columns in the named order", () => {
    assert.deepEqual(pickColumns(fresh, ["English"]), { header: ["English"], rows: [["may"], ["may not"]] });
  });

  it("throws on a column the source lacks", () => {
    assert.throws(() => pickColumns(fresh, ["Cue"]), /no column `Cue`/);
  });
});

describe("keepHandColumns", () => {
  const old = renderTable({
    header: ["Ageben", "English", "Cue"],
    rows: [
      ["`omam`", "old English", "*m* for *mere*"],
      ["`omal`", "may", "*l* for *likely*"],
    ],
  });

  it("writes the source's cells and keeps each hand cell by its form", () => {
    const { table, orphans, empty } = keepHandColumns(fresh, old, ["Cue"]);
    assert.deepEqual(table.rows, [
      ["`omal`", "may", "*l* for *likely*"],
      ["`omam`", "may not", "*m* for *mere*"],
    ]);
    assert.deepEqual([orphans, empty], [[], []]);
  });

  it("fails a form that left the source as an orphan cell", () => {
    const shrunk: GridTable = { header: fresh.header, rows: [fresh.rows[0]!] };
    const { orphans } = keepHandColumns(shrunk, old, ["Cue"]);
    assert.deepEqual(orphans, ["`omam` (Cue: *m* for *mere*)"]);
  });

  it("reports a new form with no hand cell", () => {
    const grown: GridTable = { header: fresh.header, rows: [...fresh.rows, ["`omar`", "may well"]] };
    const { table, empty } = keepHandColumns(grown, old, ["Cue"]);
    assert.deepEqual(table.rows[2], ["`omar`", "may well", ""]);
    assert.deepEqual(empty, ["`omar` has no hand-written `Cue` cell"]);
  });

  it("throws when the block's table lacks the hand column", () => {
    assert.throws(() => keepHandColumns(fresh, renderTable(fresh), ["Cue"]), /no column `Cue`/);
  });
});
