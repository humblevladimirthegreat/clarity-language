/** The wizard pack (docs/meta/wizard-game.md#pack): the folder is what the engine gives, every entry reads, and structural search runs over it. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { allReadings } from "../interpret/read.js";
import { isRule } from "../knowledge/entry-type.js";
import { narrowLog, rootIndex } from "../knowledge/index-roots.js";
import { entryById, liveEntries } from "../knowledge/pack.js";
import { packFiles, packFolder, readPack } from "../knowledge/read-pack.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { search } from "../search/search.js";
import { buildApplicationData } from "./build.js";
import { gameLexicon } from "./lexicon.js";
import { WIZARD_PACK, wizardPack } from "./pack.js";
import { SANDBOX } from "./scene.js";
import { HANDLERS } from "./verbs.js";

const tables = loadDefaultTables();
const pack = readPack(WIZARD_PACK, tables);

describe("the wizard pack", () => {
  it("is what the engine gives", () => {
    assert.deepEqual(packFiles(packFolder(WIZARD_PACK)), wizardPack(buildApplicationData(), tables), "stale: run `npm run wizard-pack -- --write`");
  });

  it("spells, parses and reads every entry, as a tool, a rule of the tools or a fact", () => {
    // `loadPack` refuses a pack with an entry that does not: here each is one sentence, whole.
    for (const entry of pack.entries) {
      const spelled = spellGloss(entry.gloss, tables);
      assert.equal("text" in spelled && spelled.text, entry.text, entry.id);
      assert.equal(entry.readings.length, 1, entry.id);
      assert.deepEqual(allReadings(entry.readings).flatMap((r) => r.unread), [], entry.id);
      assert.equal(entry.type, entry.file !== "tools.gloss" ? "fact" : isRule(entry.id) ? "rule" : "tool", entry.id);
    }
    assert.equal(liveEntries(pack).length, pack.entries.length);
  });

  it("has a tool for each verb handler, bound in process", () => {
    const lex = gameLexicon(tables);
    const [manifest] = pack.manifests;
    const tools = new Set(manifest!.functions.map((fn) => lex.concrete(fn.root)));
    assert.deepEqual(Object.keys(HANDLERS).filter((verb) => !tools.has(verb)), []);
    assert.ok(manifest!.functions.every((fn) => fn.binding.protocol === "game"));
  });

  it("says where each thing of the scene starts, and how it is", () => {
    for (const { id } of SANDBOX.things) assert.ok(pack.entries.some((e) => new RegExp(`^${id}\\.(in|at|held)$`).test(e.id)), id);
    assert.equal(entryById(pack, "box.closed")?.gloss, "z-box | [g-openness | g-not]");
    assert.equal(entryById(pack, "money.held")?.gloss, "z-speaker | d-money | v-hold");
  });

  it("answers a structural search, and the same through the root index", () => {
    const spelled = spellGloss("y-question | z-wh | [at | bl-table]", tables);
    assert.ok("text" in spelled);
    const query = spelled.text;
    const found = (log: typeof pack.log) => search(query, [{ id: pack.declaration.name, log }], { tables }).headings.map((g) => [g.heading.title, g.matches.map((m) => pack.entries[m.turn]!.id)]);
    assert.deepEqual(found(pack.log), [["Asserted", ["magnifier.at", "bell.at", "drink.at"]], ["Not settled", ["lying.rule-at-room", "sight.rule-room"]]]);
    const narrow = narrowLog(pack, rootIndex(pack, tables), query, { tables, widen: true });
    assert.ok(narrow.entries.length < 10, `the index leaves ${narrow.entries.length} entries to match`);
    assert.deepEqual(found(narrow), found(pack.log));
  });
});
