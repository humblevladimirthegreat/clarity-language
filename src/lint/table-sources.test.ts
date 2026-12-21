import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { candidates, checkPage, checkRecord, checkTable, pageTables, parseTableSourceMarker, recordOf, sourceIndex, type SourceRow } from "./table-sources.ts";

const SETS = { "closed.turn": { members: ["yal", "yel", "yol", "yul"] }, "overlay.may": { members: ["omal", "omam"] } };
const ROWS: SourceRow[] = [
  { kind: "closed", form: "yel", anchor: "questions.md#question" },
  { kind: "closed", form: "yem", anchor: "questions.md#question" },
  { kind: "overlay", form: "omal", anchor: "knowing.md#may", pos: "th" },
  { kind: "overlay", form: "omam", anchor: "knowing.md#may", pos: "th" },
];
const index = sourceIndex(SETS, ROWS);

const page = (marker: string, rows: string[], header = "| Ageben | English |") =>
  ["## Turns {#turns}", "", marker, header, "|---|---|", ...rows, ""].join("\n");
const findings = (markdown: string) => pageTables(markdown).tables.flatMap((t) => checkTable(t, index));

describe("parseTableSourceMarker", () => {
  it("reads the sources, the column and complete", () => {
    assert.deepEqual(parseTableSourceMarker("closed.turn"), { sources: ["closed.turn"], column: undefined, complete: false });
    assert.deepEqual(parseTableSourceMarker(" closed.polar+closed.stance column=Ageben complete "), {
      sources: ["closed.polar", "closed.stance"],
      column: "Ageben",
      complete: true,
    });
    assert.deepEqual(parseTableSourceMarker("closed@questions.md#question column=2").column, 2);
  });

  it("refuses an unknown word, an empty source, a repeat and column 0", () => {
    assert.throws(() => parseTableSourceMarker(""), /names no source/);
    assert.throws(() => parseTableSourceMarker("closed.turn all"), /unknown word `all`/);
    assert.throws(() => parseTableSourceMarker("closed.turn+"), /empty source/);
    assert.throws(() => parseTableSourceMarker("closed.turn complete complete"), /twice/);
    assert.throws(() => parseTableSourceMarker("closed.turn column=0"), /from 1/);
  });
});

describe("pageTables", () => {
  it("ties a marker to the table after it, through a cheat-sheet marker, and reports a stray one", () => {
    const md = ["<!-- table-source: closed.turn -->", "<!-- cheat-sheet: talking -->", "| A |", "|---|", "| `yel` |", "", "<!-- table-source: closed.turn -->", "", "prose", "", "| B |", "|---|", "| x |"].join("\n");
    const { tables, strayMarkers } = pageTables(md);
    assert.equal(tables[0]!.marker?.body, "closed.turn");
    assert.equal(tables[1]!.marker, undefined);
    assert.deepEqual(strayMarkers, [7]);
  });
});

describe("checkTable", () => {
  it("passes forms the source holds, and skips English and placeholders", () => {
    assert.deepEqual(findings(page("<!-- table-source: closed.turn -->", ["| `yel` / `yol` | *ask* `ROOT…` |", "| `yel …` | *x* |"])), []);
  });

  it("fails a form its source lacks", () => {
    assert.deepEqual(findings(page("<!-- table-source: closed.turn -->", ["| `yel` | *ask* |", "| `yem` | *ask, soft* |"])), [
      "`yem` is in no source of the table (closed.turn)",
    ]);
  });

  it("fails a complete table that lacks a member", () => {
    assert.deepEqual(findings(page("<!-- table-source: closed@questions.md#question complete -->", ["| `yel` | *ask* |"])), [
      "complete table lacks `yem` of closed@questions.md#question",
    ]);
  });

  const two = (first: string, second: string, rows1: string[], rows2: string[]) =>
    ["## Turns {#turns}", "", first, "| Ageben | English |", "|---|---|", ...rows1, "", second, "| Ageben | English |", "|---|---|", ...rows2, ""].join("\n");
  const pageFindings = (markdown: string) => [...checkPage(pageTables(markdown).tables, index).values()].flat();
  const COMPLETE = "<!-- table-source: closed@questions.md#question complete -->";

  it("passes two complete same-source tables that together hold the set", () => {
    assert.deepEqual(pageFindings(two(COMPLETE, COMPLETE, ["| `yel` | a |"], ["| `yem` | b |"])), []);
  });

  it("fails two complete same-source tables once when a member is in neither, naming both lines", () => {
    const sets = sourceIndex({}, [...ROWS, { kind: "closed", form: "yal", anchor: "questions.md#question" }]);
    const tables = pageTables(two(COMPLETE, COMPLETE, ["| `yel` | a |"], ["| `yem` | b |"])).tables;
    assert.deepEqual([...checkPage(tables, sets).values()].flat(), [
      "complete tables at lines 3, 8 lack `yal` of closed@questions.md#question",
    ]);
    assert.deepEqual(checkPage(tables, sets).get(tables[1]!), []);
  });

  it("still fails a complete table beside a same-source table not marked complete", () => {
    const partial = "<!-- table-source: closed@questions.md#question -->";
    assert.deepEqual(pageFindings(two(COMPLETE, partial, ["| `yel` | a |"], ["| `yem` | b |"])), [
      "complete table lacks `yem` of closed@questions.md#question",
    ]);
  });

  it("matches an overlay member with its PoS letter, in the named column", () => {
    const md = page("<!-- table-source: overlay.may column=Ageben complete -->", ["| *may* | `thomal` |", "| *might* | **`thomam`** |"], "| English | Ageben |");
    assert.deepEqual(findings(md), []);
  });

  it("matches a `g` overlay member as a left-bound adjective", () => {
    const local = sourceIndex({}, [{ kind: "overlay", form: "egol", anchor: "spans-as-words.md#mention", pos: "g" }]);
    const md = page("<!-- table-source: overlay@spans-as-words.md#mention complete -->", ["| **`glegol`** | x |"]);
    assert.deepEqual(pageTables(md).tables.flatMap((t) => checkTable(t, local)), []);
  });

  it("checks a phrase's or a template's first word", () => {
    assert.deepEqual(findings(page("<!-- table-source: closed.turn complete -->", ["| `yal blarl` / `yel …` | x |", "| `yol` / `yul` | x |"])), []);
    assert.deepEqual(findings(page("<!-- table-source: closed.turn -->", ["| `yem blarl` | x |", "| `ROOT…` | x |"])), [
      "`yem` is in no source of the table (closed.turn)",
    ]);
  });

  it("fails an unknown source, a missing column and a bad marker", () => {
    assert.deepEqual(findings(page("<!-- table-source: closed.nothing -->", ["| `yel` | x |"])), ["unknown table source `closed.nothing`"]);
    assert.deepEqual(findings(page("<!-- table-source: closed.turn column=Cue -->", ["| `yel` | x |"])), ["the table has no column headed `Cue`"]);
    assert.deepEqual(findings(page("<!-- table-source: closed.turn every -->", ["| `yel` | x |"])), [
      "bad table-source marker: unknown word `every` (known: column=HEADER|N, complete)",
    ]);
  });
});

describe("the record of unmarked tables", () => {
  it("fails a page whose count grew, or that has no record, and passes one that shrank", () => {
    assert.deepEqual(checkRecord({ "a.md": 2, "b.md": 1 }, { "a.md": 3, "b.md": 1 }), []);
    const grown = checkRecord({ "a.md": 4, "c.md": 1 }, { "a.md": 3 });
    assert.equal(grown.length, 2);
    assert.match(grown[0]!, /^a\.md: 4 unmarked table\(s\), record 3/);
    assert.match(grown[1]!, /^c\.md: 1 unmarked table\(s\), record 0/);
  });

  it("counts a new unmarked table on a page against its record", () => {
    const md = page("<!-- table-source: closed.turn -->", ["| `yel` | x |"]);
    const count = (markdown: string) => pageTables(markdown).tables.filter((t) => !t.marker).length;
    const record = recordOf({ "turns.md": count(md) });
    assert.deepEqual(record, {});
    assert.deepEqual(checkRecord({ "turns.md": count(`${md}\n| New |\n|---|\n| y |\n`) }, record).length, 1);
  });
});

describe("candidates", () => {
  it("names the sources matching two or more forms of a column, Cue columns skipped", () => {
    const md = page("", ["| `yel` | `yal` |", "| `yol` | `yul` |"], "| Ageben | Cue |");
    const [table] = pageTables(md).tables;
    assert.deepEqual(candidates(table!, index, ["closed.turn", "overlay.may"]), [{ source: "closed.turn", column: 1, hits: 2, forms: 2, members: 4 }]);
  });
});
