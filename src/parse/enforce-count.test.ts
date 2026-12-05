/**
 * The count dispatcher of enforce-rows.ts (`enforceCount`, `readCountRow`): a row's `count` over the units of a scope
 * the parser counts, on islands parsed from the sentences of scope-islands.md.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import type { ConstructionRow, Count } from "../grammar/types.js";
import { createClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { COUNTED_SCOPES, enforceCount, readCountRow, SITED_SCOPES } from "./enforce-rows.js";
import { parse } from "./index.js";
import type { IslandUnit, Unit } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** The first island of a parsed sentence, found anywhere in its tree. */
function islandOf(text: string): IslandUnit {
  const seen = new Set<unknown>();
  const find = (value: unknown): IslandUnit | undefined => {
    if (value === null || typeof value !== "object" || seen.has(value)) return undefined;
    seen.add(value);
    const node = value as { kind?: unknown; island?: IslandUnit };
    if (node.kind === "island" && node.island) return node.island;
    for (const child of Object.values(value)) {
      const found = find(child);
      if (found) return found;
    }
    return undefined;
  };
  const island = find(parse(text, tables));
  assert.ok(island, `no island in ${text}`);
  return island;
}

/** What a count raises: the rejection id and its detail, or nothing. */
function raised(run: () => void): string | undefined {
  try {
    run();
    return undefined;
  } catch (error) {
    if (!(error instanceof ConstructionError)) throw error;
    return `${error.rejection} ${error.message.split(":")[0]}`;
  }
}

const counted = (id: ConstructionRow["rejection"], count: Count): ConstructionRow => ({
  id: id!,
  shape: "placement",
  rejection: id,
  count,
  status: "open",
  note: "a test row",
  accept: [],
  reject: [],
});

// `{ hogugem zodozel gerulol }`: /h/ + a /z/ phrase; `{ hogugem balazun }`: /h/ + a /b/ phrase;
// `{ gamezem gul }`: a /ɡ/ join.
const zIsland = () => islandOf("zazozon { hogugem zodozel gerulol } vayebel.").units;
const bIsland = () => islandOf("zazozon { hogugem balazun } vezuyol.").units;
const gIsland = () => islandOf("zodozel gerulol { gamezem gul } gal vowurol.").units;

describe("enforce-rows: the count dispatcher", () => {
  it("counts over the island, a list part, a unit list, a sentence and a clause, beside the scopes sited for a partner", () => {
    assert.deepEqual(COUNTED_SCOPES, ["island", "listPart", "unitList", "sentence", "clause"]);
    assert.equal(SITED_SCOPES.includes("island"), false);
    assert.throws(() => enforceCount("talk", zIsland()), /does not count over talk/);
  });

  it("passes a one-role island through the island count rows, and the rows that count another scope stay unread", () => {
    for (const units of [zIsland(), bIsland(), gIsland()]) assert.equal(raised(() => enforceCount("island", units)), undefined);
  });

  it("leaves a row over a new scope that still names a predicate to its site's code", () => {
    // Two /z/ phrases with no join (joinlessRun's units), two /h/ words (a perLetter count's): no row runs on them.
    const twice = [...zIsland(), ...zIsland()];
    for (const scope of ["listPart", "unitList", "sentence", "clause"] as const) assert.equal(raised(() => enforceCount(scope, twice)), undefined);
  });

  it("reads min: a {} slot counts every unit, and an island below it raises the row's rejection", () => {
    const row = counted("emptyIsland", { slot: {}, min: 1, scope: "island" });
    assert.equal(raised(() => readCountRow(row, "island", zIsland())), undefined);
    assert.equal(raised(() => readCountRow(row, "island", [])), "emptyIsland { }");
    const three = counted("emptyIsland", { slot: {}, min: 3, scope: "island" });
    assert.equal(raised(() => readCountRow(three, "island", bIsland())), "emptyIsland { … }");
  });

  it("reads max: an island above it raises the row's rejection", () => {
    const row = counted("islandOneSlot", { slot: {}, max: 2, scope: "island" });
    assert.equal(raised(() => readCountRow(row, "island", bIsland())), undefined);
    assert.equal(raised(() => readCountRow(row, "island", [...bIsland(), ...gIsland()])), "islandOneSlot { … }");
  });

  it("reads distinctRoles: the distinct phrase roles, not binders or units", () => {
    const one: Count = { slot: {}, key: "distinctRoles", max: 1, scope: "island" };
    const some: Count = { slot: {}, key: "distinctRoles", min: 1, scope: "island" };
    for (const units of [zIsland(), bIsland(), gIsland()]) {
      assert.equal(raised(() => readCountRow(counted("islandOneSlot", one), "island", units)), undefined);
      assert.equal(raised(() => readCountRow(counted("islandSlotRole", some), "island", units)), undefined);
    }
    // Two islands' units together: two binders and a /z/ and a /b/ phrase.
    assert.equal(raised(() => readCountRow(counted("islandOneSlot", one), "island", [...zIsland(), ...bIsland()])), "islandOneSlot { … } (z + b)");
    // The binder alone fills no role.
    const binder: Unit[] = bIsland().filter((unit) => unit.kind === "h");
    assert.equal(binder.length, 1);
    assert.equal(raised(() => readCountRow(counted("islandSlotRole", some), "island", binder)), "islandSlotRole { … }");
    // Two /b/ phrases are one role.
    assert.equal(raised(() => readCountRow(counted("islandOneSlot", one), "island", [...bIsland(), ...bIsland()])), undefined);
  });

  it("runs a row only over the scope its count names", () => {
    const row = counted("emptyIsland", { slot: {}, min: 1, scope: "unitList" });
    assert.equal(raised(() => readCountRow(row, "island", [])), undefined);
    assert.equal(raised(() => readCountRow(row, "unitList", [])), "emptyIsland emptyIsland");
    const talk = counted("emptyIsland", { slot: {}, min: 1, scope: "talk" });
    assert.throws(() => readCountRow(talk, "island", []), /grammar row emptyIsland: the parser counts only over island, listPart, unitList, sentence, clause, not talk/);
  });

  it("reads a slot: it counts the units the slot picks out", () => {
    const row = counted("joinlessRun", { slot: { unit: ["np"] }, max: 1, scope: "unitList" });
    // An island's units: the /h/ binder and one /z/ phrase; two islands' units hold two phrases.
    assert.equal(raised(() => readCountRow(row, "unitList", [...zIsland(), ...gIsland()])), undefined);
    assert.equal(raised(() => readCountRow(row, "unitList", [...zIsland(), ...bIsland()])), "joinlessRun zodozel … balazun");
  });

  it("reads perRole: one count per phrase role, the first unit past max named with the first of its role", () => {
    const row = counted("joinlessRun", { slot: { unit: ["np", "vp"] }, max: 1, key: "perRole", scope: "unitList" });
    assert.equal(raised(() => readCountRow(row, "unitList", [...zIsland(), ...bIsland()])), undefined);
    assert.equal(raised(() => readCountRow(row, "unitList", [...bIsland(), ...zIsland(), ...bIsland()])), "joinlessRun balazun … balazun");
  });

  it("reads perLetter: one count per letter of a unit's own word; a phrase has none and is not counted", () => {
    const row = counted("asOfPerHost", { slot: {}, max: 1, key: "perLetter", scope: "clause" });
    assert.equal(raised(() => readCountRow(row, "clause", [...zIsland(), ...gIsland().filter((unit) => unit.kind !== "h")])), undefined);
    assert.equal(raised(() => readCountRow(row, "clause", [...zIsland(), ...bIsland()])), "asOfPerHost hogugem … hogugem");
  });

  it("reads when: the count applies only to a scope with a unit the when slot picks out", () => {
    const row = counted("hingeOffsetWarrant", { slot: { unit: ["np"] }, min: 2, scope: "sentence", when: { unit: ["h"], letters: ["h"] } });
    const phrases = zIsland().filter((unit) => unit.kind === "np");
    // No /h/ word: the count does not apply. One with a single phrase: below min, named by the /h/ word's unit.
    assert.equal(raised(() => readCountRow(row, "sentence", phrases)), undefined);
    assert.equal(raised(() => readCountRow(row, "sentence", zIsland())), "hingeOffsetWarrant hogugem");
    assert.equal(raised(() => readCountRow(row, "sentence", [...zIsland(), ...phrases])), undefined);
  });

  it("refuses a count it cannot read, naming the row", () => {
    const refused = (count: object, extra: object = {}) =>
      assert.throws(() => readCountRow({ ...counted("emptyIsland", count as Count), ...extra } as ConstructionRow, "island", zIsland()), /grammar row emptyIsland: /);
    refused({ slot: { kind: "act" }, min: 1, scope: "island" });
    refused({ slot: {}, min: 1, scope: "island", when: { unit: ["clause"] } });
    refused({ slot: {}, scope: "island" });
    refused({ slot: {}, min: 1, scope: "island" }, { predicate: "islandHasBinder" });
    refused({ slot: {}, min: 1, scope: "island" }, { at: ["clauseEnd"] });
  });
});
