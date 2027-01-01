/** The knowledge store's packs (docs/meta/knowledge-store.md): the entry format, the types, tools, withdrawal and the sidecar. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { inForce } from "../interpret/in-force.js";
import { forceOf } from "../interpret/run.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readPlanGloss } from "../plan/read-gloss.js";
import { refusalText } from "../plan/read-plan.js";
import { entryById, liveEntries, loadPack, PackError, STORE_SPEAKER, type PackFiles } from "./pack.js";
import { ruleMap } from "./rule-map.js";
import { joinPacks, solverLog } from "./store.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const declaration = JSON.stringify({ name: "test", layer: "domain", roots: ["door"], closed: false });
const pack = (files: PackFiles) => loadPack({ "pack.json": declaration, ...files }, tables);
const problems = (files: PackFiles): readonly string[] => {
  try {
    loadPack({ "pack.json": declaration, ...files }, tables);
  } catch (error) {
    if (error instanceof PackError) return error.problems;
    throw error;
  }
  return [];
};

const TOOL = "@ open.call\nth-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open\n= Suppose A opens O.\n\n@ open.gives\nz-tag.O | g-openness | th-CAUSE | [th-if | bl-that-clause] | z-tag.A | d-←tag.O | v-open\n";
const BINDING = JSON.stringify({ application: ab("eguyen"), functions: { open: { protocol: "game", tool: "open", params: { what: { from: "d", as: "handle" } } } } });

describe("a knowledge pack", () => {
  it("reads one entry of each type from its readings, and gives one log", () => {
    const loaded = pack({
      "claims.gloss": `# a comment
@ guard
z-{lion} | g-guard
= Lion is a guard.

@ dogs
[z-everything.open | g-dog] | v-walk
= Dogs walk.

@ open-if
z-door | g-openness | [th-if | bl-that-clause] | z-{lion} | v-walk

@ not-walking
z-{lion} | [v-walk | v-not]

@ can-talk
z-{lion} | v-tell-able

@ no-opening
y-prohibition | y-statement | v-open

@ know.how
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]
`,
      "tools.gloss": TOOL,
      "tools.binding.json": BINDING,
    });
    assert.deepEqual(
      loaded.entries.map((e) => [e.id, e.type, e.commitment]),
      [
        ["guard", "fact", "yes"],
        ["dogs", "rule", "no"],
        ["open-if", "rule", "no"],
        ["not-walking", "fact", "denial"],
        ["can-talk", "fact", "no"],
        ["no-opening", "policy", "no"],
        ["know.how", "method", "no"],
        ["open.call", "tool", "no"],
        ["open.gives", "tool", "no"],
      ],
    );
    assert.equal(loaded.log.entries.length, 9);
    assert.ok(loaded.log.entries.every((e, i) => e.at === i && e.speaker === STORE_SPEAKER && e.readings.length === 1));
    assert.equal(entryById(loaded, "guard")?.english, "Lion is a guard.");
    const [fn] = loaded.manifests[0]!.functions;
    assert.equal(fn?.name, "open");
    assert.equal(fn?.record.gives.length, 1);
    assert.equal(entryById(loaded, "open.gives")?.tool, "open");
  });

  it("types an entry, and says how far it stands behind it, by the clauses of its chain", () => {
    const walks = "z-{lion} | v-walk";
    const of = (gloss: string) => pack({ "c.gloss": `@ a\n${gloss}\n` }).entries.map((e) => [e.type, e.commitment, e.owner?.kind])[0];
    assert.deepEqual(of(`[${walks} | x-and.open | z-dog | v-sit]`), ["fact", "yes", undefined]);
    assert.deepEqual(of("[z-{lion} | [v-walk | v-not] | x-and.open | z-dog | [v-sit | v-not]]"), ["fact", "denial", undefined]);
    assert.deepEqual(of(`[${walks} | x-and.open | z-dog | [v-sit | v-not]]`), ["fact", "no", undefined]);
    // Hearsay with no source is as much a fact in a chain as alone; a source's clause makes the entry the source's.
    const hearsay = "z-{lion} | th-REPORTED | v-walk";
    assert.deepEqual(of(`[${hearsay} | x-and.open | z-dog | th-REPORTED | v-sit]`), of(hearsay));
    assert.deepEqual(of(`[${walks} | x-and.open | z-dog | [th-REPORTED | bl-{hibiscus}] | v-sit]`), ["fact", "no", "told"]);
    // A guess or a plan is no fact, and neither are two of them, nor one beside a fact.
    const wrong = (gloss: string) => problems({ "c.gloss": `@ a\n${gloss}\n` }).map((p) => p.replace(/^c\.gloss:1: a: /, ""));
    for (const gloss of ["[z-{lion} | th-MAY | v-walk | x-and.open | z-dog | th-MAY | v-sit]", "[z-speaker | th-plan-itinerary | v-walk | x-and-then | z-speaker | th-plan-itinerary | v-sit]"]) assert.deepEqual(wrong(gloss), ["it is no fact, rule or policy"], gloss);
    for (const other of ["z-dog | th-MAY | v-sit", "[z-everything.open | g-dog] | v-sit"]) assert.deepEqual(wrong(`[${walks} | x-and.open | ${other}]`), ["its clauses are of more than one type"], other);
  });

  it("keeps a withdrawn entry, which is not live and still resolves", () => {
    const loaded = pack({ "p.gloss": "@ grant\nz-{lion} | v-walk | h-episode-event-ALLOW-said\n@ ban\nz-{lion} | v-walk | h-episode-event-FORBID-said\n" });
    assert.deepEqual(liveEntries(loaded).map((e) => e.id), ["ban"]);
    assert.equal(entryById(loaded, "grant")?.type, "policy");
  });

  it("drops an entry once something it was derived from no longer stands, with all that was derived from it", () => {
    const gloss = "@ grant\nz-{lion} | v-walk | h-episode-event-ALLOW-said\n@ dog\nz-dog | g-animal\n@ lion\nz-{lion} | g-guard\n@ door\nz-door | g-big\n";
    const sidecar = { "sidecar.json": JSON.stringify({ dog: { from: ["grant"] }, lion: { from: ["dog", "door"] } }) };
    const live = (more: string): string[] => liveEntries(pack({ "p.gloss": gloss + more, ...sidecar })).map((e) => e.id);
    assert.deepEqual(live(""), ["grant", "dog", "lion", "door"]);
    assert.deepEqual(live("@ ban\nz-{lion} | v-walk | h-episode-event-FORBID-said\n"), ["door", "ban"]);
  });

  it("takes only the sidecar's own fields", () => {
    const facts = { "f.gloss": "@ a\nz-{lion} | g-guard\n" };
    assert.deepEqual(entryById(pack({ ...facts, "sidecar.json": '{"a":{"from":["b"],"batch":"x"}}' }), "a")?.from, ["b"]);
    assert.deepEqual(problems({ ...facts, "sidecar.json": '{"a":{"status":"confirmed","batch":3},"c":{}}' }), ["sidecar.json: a: no field `status`", "sidecar.json: a: `batch` has the wrong shape", "sidecar.json: no entry `c`"]);
  });

  const SEND = "y-command | [d-door | d-tag.O] | v-find . y-command | x-and-then | d-←tag.O | v-open";

  it("takes a plan by its label, and a command under no other", () => {
    const loaded = pack({ "p.gloss": `@ send.plan\n${SEND}\n` });
    assert.deepEqual(loaded.entries.map((e) => [e.type, e.commitment, e.readings.length]), [["plan", "no", 2]]);
    for (const id of ["send", "send.how", "plan"]) assert.equal(problems({ "p.gloss": `@ ${id}\n${SEND}\n` }).length, 1, id);
  });

  it("refuses a plan for the reader's own reasons", () => {
    for (const gloss of ["y-command | v-wait . z-{lion} | v-walk", "y-command | v-walk . y-command | d-←tag.O | v-find"]) {
      const read = readPlanGloss(gloss, tables);
      assert.ok("refusals" in read);
      assert.deepEqual(problems({ "p.gloss": `@ a.plan\n${gloss}\n` }), read.refusals.map((r) => `p.gloss:1: a.plan: ${refusalText(r)}`));
    }
  });

  it("holds a plan that is never an order, a claim or a withdrawal", () => {
    const loaded = pack({ "p.gloss": `@ guard\nz-{lion} | g-guard\n@ send.plan\n${SEND}\n` });
    const store = joinPacks([loaded], tables);
    for (const log of [loaded.log, store.log]) {
      assert.deepEqual(inForce(log, (r) => forceOf(r) === "command"), []);
      assert.equal(inForce(log, () => true).length, 1);
    }
    assert.deepEqual(liveEntries(store).map((e) => e.id), ["guard", "send.plan"]);
    assert.deepEqual(solverLog(store, store.entries).entries.map((e) => e.at), [0]);
    assert.deepEqual(ruleMap(store, tables).units.map((u) => u.id), ["guard"]);
  });

  it("reports every problem at once", () => {
    const found = problems({ "f.gloss": "stray\n@ a\nz-{nosuchsense} | g-guard\n@ b\nz-nosuchword | g-guard\n@ c\ny-question | z-{lion} | g-guard\n@ d\n\n@ c\nz-dog | g-animal\n@ e.how\nz-dog | g-animal\n", "x.txt": "" });
    const about = ["x.txt", "stray", "`d` has no gloss", "nosuchsense", "nosuchword", "no fact, rule or policy", "already the entry", "a method is CAUSE"];
    assert.equal(found.length, about.length, found.join("\n"));
    for (const what of about) assert.ok(found.some((p) => p.includes(what)), `${what} in ${found.join("\n")}`);
    assert.ok(problems({ "t.gloss": TOOL, "t.binding.json": ab('{"application":"eguyen","functions":{}}', "eguyen") })[0]?.includes("no binding"));
  });
});
