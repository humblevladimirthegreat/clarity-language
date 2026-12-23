/** The core pack (docs/meta/knowledge-store.md#core-pack), and the wizard pack's roots reviewed against it (#shared-roots). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { translate } from "../interpret/translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { rootOf } from "../realize/words.js";
import { rootIndex } from "./index-roots.js";
import { readPack } from "./read-pack.js";
import { reviewRoots } from "./root-review.js";

const tables = loadDefaultTables();
const core = readPack("core", tables);

describe("the core pack", () => {
  it("holds rules only, each one the solver has a row for", () => {
    assert.deepEqual(core.entries.filter((e) => e.type !== "rule").map((e) => e.id), []);
    assert.deepEqual(translate(core.log, { lexicon: tables }).left, []);
  });

  it("has a rule for each root it declares", () => {
    const { roots } = rootIndex(core, tables);
    assert.deepEqual(core.declaration.roots.filter((sense) => !roots.has(rootOf({ sense }, tables)!)), []);
  });
});

describe("the wizard pack's roots against the core's", () => {
  // Before you add a sense to `own`, check that the core has no other root for the same idea.
  it("are the core's own, lead to one by a bridging rule, or name an idea the core has no root for", () => {
    const review = reviewRoots(readPack("wizard", tables), core, tables);
    const as = (what: string): string[] => review.filter((r) => r.as === what).map((r) => r.sense);
    assert.deepEqual(as("core"), ["door", "eye", "footprints", "hold", "luggage", "magnify", "money", "present", "sleep", "speech"]);
    assert.deepEqual(review.flatMap((r) => (r.as === "bridge" ? [[r.sense, ...r.by]] : [])), [
      ["peek", "peek.sees"],
      ["run", "run.goes", "run.goes-to-room"],
      ["walk", "walk.goes", "walk.goes-to-room"],
    ]);
    assert.deepEqual(as("own"), ["chair", "construct", "drink", "eraser", "fire", "point", "pour", "seedling", "silverware", "write"]);
  });
});
