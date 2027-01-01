import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { parse } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { CLASSES, type ClassRow } from "./classes.js";
import { readParse, readText } from "./read.js";
import { ab } from "../ageben-marks.js";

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
  it("in a hook job (readHook), a detail (detailOf) and a link (link)", () => {
    const rows: [text: string, key: string][] = [
      [ab("zazozon danal aon blabewol varuyol."), "hookJob:extraNoun"],
      [ab("zanal theyomalazun thalom zuol garolem."), "slot:bar"],
      [ab("zanal theyomalazun thalom zuol garolem."), "shared:scale"],
    ];
    for (const [text, key] of rows) withoutRow(key, () => assert.throws(() => readText(text, tables), new RegExp(`no classification row for ${key}`)));
  });
});

describe("reader: a quote's sub-parse", () => {
  const text = ab("zazozon v[vezohul].");

  it("a rejection is read as an unparsed quote", () => {
    assert.ok(readText(ab("zazozon d[azozon th(odoze)] vezuyol."), tables).some((r) => r.unread.some((u) => u.reason === "quoteParse")));
  });

  it("a cite whose words are no sentence keeps them in order, an aside among them read (span-nesting.md#nesting)", () => {
    const [reading] = readText(ab("zazozon d[ th(hugowul) azozon ] vezuyol."), tables);
    const cite = reading!.claim.roles.object;
    assert.ok(cite?.kind === "quote" && reading!.unread.length === 0);
    assert.deepEqual(
      cite.fragment?.map((part) => ("spelling" in part ? part.spelling : `${part.aside}(${part.readings.length})`)),
      ["stance(1)", ab("azozon")],
    );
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
    const text = ab("zanal theyomalazun thalom zuol garolem.");
    const result = parse(text, tables);
    const noOverlays = { ...tables, overlays: new Map() } as ClassifyTables;
    assert.throws(() => readParse(result, { tables: noOverlays }), /has no host overlay row/);
  });
});
