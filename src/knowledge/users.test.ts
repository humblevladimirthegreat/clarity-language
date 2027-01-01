/** What uses an entry or a tool (docs/meta/knowledge-store.md#users): a method's steps, and what was derived from it. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPack } from "./pack.js";
import { usersOf } from "./users.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const call = (tool: string) => ({ protocol: "game", tool, params: { what: { from: "d", as: "handle" } } });
const store = loadPack(
  {
    "pack.json": JSON.stringify({ name: "test", layer: "domain", roots: [], closed: false }),
    "tools.gloss": `@ find.call
th-NOTIONAL-rehearse | z-tag.A | [d-book | d-tag.O] | v-find

@ find.gives
z-tag.A | [d-book | d-tag.O] | v-hold | th-CAUSE | [th-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-find

@ open.call
th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open
`,
    "tools.binding.json": JSON.stringify({ application: ab("eguyen"), functions: { find: call("find"), open: call("open") } }),
    "entries.gloss": `@ know.how
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]

@ hold.how
z-tag.A | d-tag.O | v-hold | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-see | x-and-then | z-←tag.A | d-←tag.O | v-carry]

@ finders
[z-everything.open | g-guard] | d-book | v-find

@ derived
z-{lion} | d-book | v-find

@ again
z-{lion} | g-guard
`,
    "sidecar.json": JSON.stringify({ derived: { from: ["finders", "again"] }, again: { from: ["find.gives"] } }),
  },
  tables,
);
const users = (name: string): string[] => usersOf(store, name, tables).map((e) => e.id);

describe("what uses a stored name", () => {
  it("is each method with the tool as a step, and each entry derived from it", () => {
    // `hold.how` has the tool's result and no such step; `finders` and `derived` say its act and do not do it.
    assert.deepEqual(users("find"), ["know.how", "again"]);
    assert.deepEqual(users("open"), []);
    assert.deepEqual(users("finders"), ["derived"]);
  });
});
