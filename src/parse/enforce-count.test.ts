/**
 * The count dispatcher of enforce-rows.ts (`enforceCount`, `readCountRow`): a row's `count` over the units of a scope
 * the parser counts, on islands parsed from the sentences of scope-islands.md.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, Count, Scope } from "../grammar/types.js";
import { ConstructionError } from "./enforce.js";
import { enforceCount, readCountRow } from "./enforce-rows.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import type { IslandUnit, Unit } from "./types.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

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
  return find(parse(text, tables))!;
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

const counted = (id: NonNullable<ConstructionRow["rejection"]>, count: Count): ConstructionRow => ({
  id,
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
const zIsland = () => islandOf(ab("{ hogugem zodozel gerulol } dazozon vayebel.")).units;
const bIsland = () => islandOf(ab("zazozon { hogugem balazun } vezuyol.")).units;
const gIsland = () => islandOf(ab("zodozel gerulol { gamezem gul } gal vowurol.")).units;

describe("enforce-rows: the count dispatcher", () => {
  it("passes a one-role island through the island count rows, and refuses a scope it does not count over", () => {
    for (const units of [zIsland(), bIsland(), gIsland()]) assert.equal(raised(() => enforceCount("island", units)), undefined);
    assert.throws(() => enforceCount("talk", zIsland()), /does not count over talk/);
  });

  it("leaves a row over a new scope that still names a predicate to its site's code", () => {
    // Two /z/ phrases with no join (joinlessRun's units), two /h/ words (a perWordRole count's): no row runs on them.
    const twice = [...zIsland(), ...zIsland()];
    for (const scope of ["listPart", "unitList", "sentence", "clause"] as const) assert.equal(raised(() => enforceCount(scope, twice)), undefined);
  });

  it("reads a row's count over the scope it names, raising its rejection with the detail the scope names", () => {
    const one: Count = { slot: {}, key: "distinctRoles", max: 1, scope: "island" };
    const some: Count = { slot: {}, key: "distinctRoles", min: 1, scope: "island" };
    const minOne = counted("emptyIsland", { slot: {}, min: 1, scope: "island" });
    const maxTwo = counted("islandOneSlot", { slot: {}, max: 2, scope: "island" });
    const onUnitList = counted("emptyIsland", { slot: {}, min: 1, scope: "unitList" });
    const npRun = counted("joinlessRun", { slot: { unit: ["np"] }, max: 1, scope: "unitList" });
    const perRole = counted("joinlessRun", { slot: { unit: ["np", "vp"] }, max: 1, key: "perRole", scope: "unitList" });
    const perWordRole = counted("asOfPerHost", { slot: {}, max: 1, key: "perWordRole", scope: "clause" });
    const warrant = counted("hingeOffsetWarrant", { slot: { unit: ["np"] }, min: 2, scope: "sentence", when: { unit: ["adverb"], roles: ["adverb"] } });
    const phrases = zIsland().filter((unit) => unit.kind === "np");
    const cases: [ConstructionRow, Scope, Unit[], string | undefined][] = [
      // min: a {} slot counts every unit, and an island below it raises; an empty island names no units.
      [minOne, "island", zIsland(), undefined],
      [minOne, "island", [], "emptyIsland { }"],
      [counted("emptyIsland", { slot: {}, min: 3, scope: "island" }), "island", bIsland(), "emptyIsland { … }"],
      // max: an island above it raises.
      [maxTwo, "island", bIsland(), undefined],
      [maxTwo, "island", [...bIsland(), ...gIsland()], "islandOneSlot { … }"],
      // distinctRoles: the distinct phrase roles, not binders or units; two /b/ phrases are one role.
      [counted("islandOneSlot", one), "island", zIsland(), undefined],
      [counted("islandSlotRole", some), "island", zIsland(), undefined],
      [counted("islandOneSlot", one), "island", [...zIsland(), ...bIsland()], "islandOneSlot { … } (z + b)"],
      [counted("islandSlotRole", some), "island", bIsland().filter((unit) => unit.kind === ROLE.adverb), "islandSlotRole { … }"],
      [counted("islandOneSlot", one), "island", [...bIsland(), ...bIsland()], undefined],
      // A row runs only over the scope its count names.
      [onUnitList, "island", [], undefined],
      [onUnitList, "unitList", [], "emptyIsland emptyIsland"],
      // A slot counts the units it picks out: an island's units are the /h/ binder and one /z/ phrase.
      [npRun, "unitList", [...zIsland(), ...gIsland()], undefined],
      [npRun, "unitList", [...zIsland(), ...bIsland()], ab("joinlessRun zodozel … balazun", "zodozel", "balazun")],
      // perRole: one count per phrase role, the first unit past max named with the first of its role.
      [perRole, "unitList", [...zIsland(), ...bIsland()], undefined],
      [perRole, "unitList", [...bIsland(), ...zIsland(), ...bIsland()], ab("joinlessRun balazun … balazun", "balazun")],
      // perWordRole: one count per letter of a unit's own word; a phrase has none and is not counted.
      [perWordRole, "clause", [...zIsland(), ...gIsland().filter((unit) => unit.kind !== ROLE.adverb)], undefined],
      [perWordRole, "clause", [...zIsland(), ...bIsland()], ab("asOfPerHost hogugem … hogugem", "hogugem")],
      // when: no /h/ word, the count does not apply; one with a single phrase is below min, named by the /h/ word's unit.
      [warrant, "sentence", phrases, undefined],
      [warrant, "sentence", zIsland(), ab("hingeOffsetWarrant hogugem", "hogugem")],
      [warrant, "sentence", [...zIsland(), ...phrases], undefined],
    ];
    assert.deepEqual(
      cases.map(([row, scope, units]) => raised(() => readCountRow(row, scope, units))),
      cases.map(([, , , expected]) => expected),
    );
  });

  it("refuses a count it cannot read, naming the row", () => {
    const refused = (count: object, extra: object = {}) =>
      assert.throws(() => readCountRow({ ...counted("emptyIsland", count as Count), ...extra } as ConstructionRow, "island", zIsland()), /grammar row emptyIsland: /);
    refused({ slot: {}, min: 1, scope: "talk" });
    refused({ slot: { kind: "act" }, min: 1, scope: "island" });
    refused({ slot: {}, min: 1, scope: "island", when: { unit: ["clause"] } });
    refused({ slot: {}, scope: "island" });
    refused({ slot: {}, min: 1, scope: "island" }, { predicate: "islandHasBinder" });
    refused({ slot: {}, min: 1, scope: "island" }, { at: ["clauseEnd"] });
  });
});
