import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { parse } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { CLASSES, type ClassRow } from "./classes.js";
import { readParse, readText } from "./read.js";

// The reader fails loudly on a state it was not written for (code-layout.md#fail-loudly): a constant key with no
// classification row, a quote whose sub-parse fails through a bug, a holder word with no host overlay row.

const tables = loadDefaultTables();

/** Runs `run` with the classification table missing `key`, restoring the row after. */
function withoutRow<T>(key: string, run: () => T): T {
  const table = CLASSES as Record<string, ClassRow>;
  const row = table[key];
  assert.ok(row, `fixture: ${key} has a row`);
  delete table[key];
  try {
    return run();
  } finally {
    table[key] = row;
  }
}

describe("reader: a missing row for a constant key throws", () => {
  it("a hook job with no row (readHook)", () => {
    const text = "zazozon danal aon blabewol varuyol.";
    assert.ok(readText(text, tables).length);
    withoutRow("hookJob:extraNoun", () => assert.throws(() => readText(text, tables), /no classification row for hookJob:extraNoun/));
  });

  it("a detail on a constant key (detailOf)", () => {
    const text = "zanal theyomalazun thalom zuol garolem.";
    assert.ok(readText(text, tables).length);
    withoutRow("slot:bar", () => assert.throws(() => readText(text, tables), /no classification row for slot:bar/));
  });

  it("a link on a constant key (link)", () => {
    const text = "zanal theyomalazun thalom zuol garolem.";
    withoutRow("shared:scale", () => assert.throws(() => readText(text, tables), /no classification row for shared:scale/));
  });
});

describe("reader: a quote's sub-parse", () => {
  const text = "zazozon v[vezohul].";

  it("a rejection is read as an unparsed quote", () => {
    const readings = readText("zazozon v[qqq].", tables);
    assert.ok(readings.some((r) => r.unread.some((u) => u.reason === "quoteParse")));
  });

  it("a bug in the sub-parse throws instead of reading as an unparsed quote", () => {
    const result = parse(text, tables);
    const broken = new Proxy(tables, {
      get(target, prop, receiver) {
        if (prop === "published") throw new TypeError("broken tables");
        return Reflect.get(target, prop, receiver);
      },
    }) as ClassifyTables;
    assert.throws(() => readParse(result, { tables: broken }), /broken tables/);
  });
});

describe("reader: a holder word's host", () => {
  it("a holder word with no host overlay row throws (holderFrame)", () => {
    const text = "zanal theyomalazun thalom zuol garolem.";
    const result = parse(text, tables);
    const noOverlays = { ...tables, overlays: new Map() } as ClassifyTables;
    assert.throws(() => readParse(result, { tables: noOverlays }), /has no host overlay row/);
  });
});
