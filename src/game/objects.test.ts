import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { FIXED, NOUN_ENGLISH } from "./generate.js";
import { gameLexicon } from "./lexicon.js";
import { OVERRIDES, traitsOf } from "./objects.js";
import { QUESTS } from "./quests.js";
import { SANDBOX } from "./scene.js";
import { HANDLERS } from "./verbs.js";

const lex = gameLexicon(loadDefaultTables());
const traits = (concrete: string) => traitsOf(lex.root(concrete), lex);

describe("tail defaults", () => {
  it("sets each trait from the row's tail, and an override fixes a row odd in play", () => {
    // Creatures move, people talk, food is eaten, small tools are carried; big things block and are not carried,
    // places that hold are entered; a feeling has no body. Overrides: silverware, door, book, and the dog's chase.
    const table: [string, keyof ReturnType<typeof traits>, unknown][] = [
      ["dog", "animate", true],
      ["dog", "person", false],
      ["guard", "person", true],
      ["cookie", "edible", true],
      ["magnify", "portable", true],
      ["tree", "blocks", true],
      ["tree", "portable", false],
      ["school", "enterable", true],
      ["think", "physical", false],
      ["silverware", "edible", false],
      ["door", "openable", true],
      ["book", "portable", true],
      ["dog", "chases", ["cat"]],
    ];
    for (const [concrete, trait, want] of table) assert.deepEqual(traits(concrete)[trait], want, `${concrete} ${trait}`);
  });
});

describe("game data names published rows", () => {
  it("every handler, override, and scene thing", () => {
    const concretes = [
      ...Object.keys(HANDLERS),
      ...Object.keys(OVERRIDES),
      ...Object.keys(NOUN_ENGLISH),
      ...Object.values(OVERRIDES).flatMap((o) => o.chases ?? []),
      ...SANDBOX.rooms.map((r) => r.thing),
      ...SANDBOX.things.flatMap((t) => [t.thing, ...(t.name ? [t.name] : []), ...(t.props ?? [])]),
    ];
    for (const concrete of concretes) assert.doesNotThrow(() => lex.root(concrete), concrete);
  });

  it("every quest and every fixed line has a gloss", () => {
    for (const quest of QUESTS) assert.ok(quest.walkthroughs.length > 0 && quest.walkthroughs.every((s) => s.length > 0), quest.id);
    for (const line of Object.values(FIXED)) assert.ok(line.gloss && line.english);
  });
});
