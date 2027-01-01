/** Admission to the knowledge store (docs/meta/knowledge-store.md#admission): confirming, the proposed layer and the gate, over the wizard pack. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { sameReadings } from "../interpret/equal.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { admit, type Admission, type Outcome } from "./admission.js";
import { derivedResults } from "./derived.js";
import { dropBatch, layerOver, propose, say, type Layer } from "./layer.js";
import { hashOf } from "./hash.js";
import { byHash, hashesOf } from "./names.js";
import { entryById, liveEntries, loadPack, PackError, type Pack, type PackFiles } from "./pack.js";
import { readPack } from "./read-pack.js";
import { spellGloss } from "./spell.js";
import { joinPacks } from "./store.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const packOf = (name: string, files: PackFiles): Pack => loadPack({ "pack.json": JSON.stringify({ name, layer: "domain", roots: [], closed: false }), ...files }, tables);
const wizard = layerOver(joinPacks([readPack("wizard", tables)], tables));
const empty = layerOver(joinPacks([], tables));

const batch = (layer: Layer, name: string, gloss: string, into = "notes", at = 0): Layer => propose(layer, { name, into, at, pack: packOf(name, { "e.gloss": gloss }) });
const admitted = (layer: Layer): Promise<Admission> => admit(layer, { tables, confirmer: "Ana", agent: ab("azozon") });
const outcomes = ({ entries }: Admission): Record<string, Outcome> => Object.fromEntries(entries.map((e) => [e.entry.id, e.outcome]));
const outcome = async (layer: Layer, id: string): Promise<Outcome | undefined> => outcomes(await admitted(layer))[id];

const ALLOW = "h-episode-event-ALLOW-said";
const FORBID = "h-episode-event-FORBID-said";
/** The agent may use the entry `id`, or may not, or no longer may: `said` is the say word with what is over it. */
const over = (layer: Layer, id: string, said: string, at: number, speaker = "Ana"): Layer => {
  const spelled = spellGloss(`d-OPAQUE["${id}"] | v-have-in-use | ${said}`, tables);
  assert.ok("text" in spelled, said);
  return say(layer, { speaker, at, text: spelled.text });
};

const RULE = "@ guards-walk\n[z-everything.open | g-guard] | v-walk\n";

describe("confirming an entry", () => {
  it("cannot let in a method that would use itself through a stored one", async () => {
    const how = (does: string, step: string): string => `z-tag.A | d-tag.O | v-${does} | th-CAUSE | [th-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-${step}`;
    const first = over(batch(empty, "a", `@ get.how\n${how("hold", "open")}\n`), "get.how", ALLOW, 1);
    const both = over(batch(first, "b", `@ open.how\n${how("open", "hold")}\n`, "notes", 2), "open.how", ALLOW, 3);
    const { entries, store } = await admitted(both);
    assert.deepEqual(entries.map((e) => [e.entry.id, e.outcome, e.gate.cycles]), [["get.how", "stored", undefined], ["open.how", "refused", [["get.how", "open.how", "get.how"]]]]);
    assert.deepEqual(store.entries.map((e) => e.id), ["get.how"]);
  });

  it("is a say record over its id, taken back by a ban or by *no longer*, and said again", async () => {
    let layer = batch(empty, "b", RULE);
    const steps: [string, Outcome][] = [[ALLOW, "stored"], [FORBID, "forbidden"], [ALLOW, "stored"], [`h-no-longer | ${ALLOW}`, "waits"], [ALLOW, "stored"]];
    assert.equal(await outcome(layer, "guards-walk"), "waits");
    for (const [i, [said, want]] of steps.entries()) {
      layer = over(layer, "guards-walk", said, i + 1);
      const now = await admitted(layer);
      assert.deepEqual([outcomes(now)["guards-walk"], now.store.entries.length], [want, want === "stored" ? 1 : 0], `after ${said}`);
    }
  });

  it("counts only from the confirmer, over that id, once the batch is proposed", async () => {
    const layer = batch(empty, "b", RULE, "notes", 5);
    assert.equal(await outcome(over(layer, "guards-walk", ALLOW, 6, "Lee"), "guards-walk"), "waits");
    assert.equal(await outcome(over(layer, "another", ALLOW, 6), "guards-walk"), "waits");
    assert.equal(await outcome(over(layer, "guards-walk", ALLOW, 4), "guards-walk"), "waits");
    assert.equal(await outcome(over(layer, "guards-walk", ALLOW, 6), "guards-walk"), "stored");
  });

  it("is needed for a rule, a tool, a method and a policy, not for a fact, and for nothing in the wizard world", async () => {
    const files = {
      "e.gloss": `${RULE}
@ dog
z-dog | g-animal

@ know.how
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]

@ no-opening
y-prohibition | y-statement | v-open
`,
      "t.gloss": "@ open.call\nth-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open\n\n@ open.gives\nz-tag.O | g-openness | th-CAUSE | [th-if | bl-that-clause] | z-tag.A | d-←tag.O | v-open\n",
      "t.binding.json": JSON.stringify({ application: ab("eguyen"), functions: { open: { protocol: "game", tool: "open", params: { what: { from: "d", as: "handle" } } } } }),
    };
    const into = (pack: string): Layer => propose(empty, { name: "b", into: pack, at: 0, pack: packOf("b", files) });
    const waits = { "guards-walk": "waits", dog: "stored", "know.how": "waits", "no-opening": "waits", "open.call": "waits", "open.gives": "waits" };
    assert.deepEqual(outcomes(await admitted(into("notes"))), waits);
    const all = await admitted(into("wizard"));
    assert.deepEqual(new Set(Object.values(outcomes(all))), new Set(["stored"]));
    assert.deepEqual(all.store.manifests.map((m) => m.functions.map((f) => f.name)), [["open"]]);
    // A tool's lines are stored together, so one confirmed line leaves it waiting.
    const half = over(into("notes"), "open.call", ALLOW, 1);
    assert.deepEqual(outcomes(await admitted(half)), waits);
    assert.equal((await admitted(over(half, "open.gives", ALLOW, 2))).store.manifests.length, 1);
  });
});

describe("the proposed layer", () => {
  it("drops a batch whole, with what was confirmed of it, and leaves the store under it alone", async () => {
    const good = batch(empty, "good", "@ dog\nz-dog | g-animal\n");
    const both = over(batch(good, "bad", `@ lion\nz-{lion} | g-guard\n\n@ dog-too\ng-animal | z-dog\n\n${RULE}`), "guards-walk", ALLOW, 1);
    const all = await admitted(both);
    assert.deepEqual(outcomes(all), { dog: "stored", lion: "stored", "dog-too": "duplicate", "guards-walk": "stored" });
    assert.deepEqual(all.store.entries.map((e) => [e.id, e.batch, e.turn]), [["dog", "good", 0], ["lion", "bad", 1], ["guards-walk", "bad", 2]]);
    assert.deepEqual((await admitted(dropBatch(both, "bad"))).store.entries.map((e) => e.id), ["dog"]);
    // The claim another batch gave too is stored from that batch.
    assert.deepEqual((await admitted(dropBatch(both, "good"))).store.entries.map((e) => e.id), ["lion", "dog-too", "guards-walk"]);
    assert.equal(both.store.entries.length, 0);
    assert.throws(() => dropBatch(both, "none"), /no batch none/);
  });

  it("refuses a batch whose name or ids are taken, or whose sidecar names another batch", () => {
    const layer = batch(empty, "b", RULE);
    const again = packOf("b", { "e.gloss": RULE, "sidecar.json": '{"guards-walk":{"batch":"x"}}' });
    assert.throws(() => propose(layer, { name: "b", into: "notes", at: 1, pack: again }), (e) => e instanceof PackError && e.problems.length === 3);
  });
});

describe("names and hashes", () => {
  const DOG = "@ dog\nz-dog | g-animal\n";
  const again = (id: string, from?: string[]): PackFiles => ({ "e.gloss": `@ ${id}\ng-animal | z-dog\n`, ...(from && { "sidecar.json": JSON.stringify({ [id]: { from } }) }) });
  const from = (layer: Layer, name: string, files: PackFiles, at = 0): Layer => propose(layer, { name, into: "notes", at, pack: packOf(name, files) });
  const TOOL = (need: string): PackFiles => ({
    "t.gloss": `@ open.call\nth-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open\n\n@ open.gives\nz-tag.O | ${need} | th-CAUSE | [th-if | bl-that-clause] | z-tag.A | d-←tag.O | v-open\n`,
    "t.binding.json": JSON.stringify({ application: ab("eguyen"), functions: { open: { protocol: "game", tool: "open", params: { what: { from: "d", as: "handle" } } } } }),
  });

  it("move only when the caller says so and the confirmer agrees, and the old entry is still found by its hash", async () => {
    const { store } = await admitted(batch(empty, "a", `${DOG}\n@ lion\nz-{lion} | g-guard\n`));
    const old = await hashOf(entryById(store, "dog")!.readings, tables);
    const pack = packOf("b", { "e.gloss": "@ dog\nz-dog | g-big\n" });
    assert.throws(() => propose(layerOver(store), { name: "b", into: "notes", at: 0, pack }), PackError);
    const asked = propose(layerOver(store), { name: "b", into: "notes", at: 0, pack, moves: ["dog"] });
    const waiting = await admitted(asked);
    assert.deepEqual([outcomes(waiting), waiting.entries[0]!.gate.moves, entryById(waiting.store, "dog")!.gloss], [{ dog: "waits" }, ["dog"], "z-dog | g-animal"]);
    const { store: moved } = await admitted(over(asked, "dog", ALLOW, 1));
    assert.deepEqual(liveEntries(moved).map((e) => [e.id, e.gloss]), [["lion", "z-{lion} | g-guard"], ["dog", "z-dog | g-big"]]);
    assert.deepEqual((await byHash(moved, old, tables)).map((e) => e.gloss), ["z-dog | g-animal"]);
    assert.deepEqual((await byHash(moved, await hashOf(entryById(moved, "dog")!.readings, tables), tables)).map((e) => e.gloss), ["z-dog | g-big"]);
    assert.deepEqual(await byHash(moved, "1.none", tables), []);
    // Every turn is still one entry's own.
    assert.equal(new Set(moved.entries.map((e) => e.turn)).size, moved.log.entries.length);
  });

  it("move a tool with all its lines and its function", async () => {
    const { store } = await admitted(over(over(from(empty, "a", TOOL("g-openness")), "open.call", ALLOW, 1), "open.gives", ALLOW, 1));
    const [old] = await hashesOf(store.entries, tables);
    const layer = propose(layerOver(store), { name: "b", into: "wizard", at: 0, pack: packOf("b", TOOL("g-big")), moves: ["open"] });
    const { store: moved } = await admitted(over(over(layer, "open.call", ALLOW, 1), "open.gives", ALLOW, 1));
    assert.deepEqual([moved.entries.length, moved.manifests.flatMap((m) => m.functions.map((f) => f.name))], [2, ["open"]]);
    assert.deepEqual((await byHash(moved, old!, tables)).map((e) => e.id), ["open.call", "open.gives"]);
    assert.notEqual((await hashesOf(moved.entries, tables))[0], old);
  });

  it("report what uses a tool whose description changes, before anyone confirms it", async () => {
    const HOW = "@ know.how\nz-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-open | x-and-then | z-←tag.A | d-←tag.O | v-see]\n";
    const { store } = await admitted(propose(empty, { name: "a", into: "wizard", at: 0, pack: packOf("a", { ...TOOL("g-openness"), "e.gloss": `${HOW}\n${DOG}` }) }));
    const changed = (need: string, moves: string[]) => admitted(propose(layerOver(store), { name: "b", into: "notes", at: 0, pack: packOf("b", TOOL(need)), moves }));
    assert.deepEqual((await changed("g-big", ["open"])).entries.map((e) => [e.outcome, e.gate.usedBy]), [["waits", ["know.how"]], ["waits", ["know.how"]]]);
    // The same description again changes nothing.
    assert.deepEqual((await changed("g-openness", ["open"])).entries.map((e) => [e.outcome, e.gate.usedBy]), [["duplicate", undefined], ["duplicate", undefined]]);
  });

  it("are looked up before anything is compared", async () => {
    let compared = 0;
    const layer = batch(batch(empty, "a", DOG), "b", "@ dog-too\ng-animal | z-dog\n\n@ lion\nz-{lion} | g-guard\n");
    const compare: typeof sameReadings = (...texts) => (compared++, sameReadings(...texts));
    const { entries } = await admit(layer, { tables, confirmer: "Ana", agent: ab("azozon"), compare });
    assert.deepEqual([entries.map((e) => e.outcome), compared], [["stored", "duplicate", "stored"], 1]);
  });

  it("keep one entry for a claim, which stands while one of its sources holds", async () => {
    const layer = from(from(batch(empty, "a", DOG), "b", again("dog-too")), "c", again("dog-more", ["lion"]));
    const { store } = await admitted(layer);
    assert.deepEqual(store.entries.map((e) => [e.id, e.batch, e.joined]), [["dog", "a", [{ id: "dog-too", batch: "b" }, { id: "dog-more", batch: "c", from: ["lion"] }]]]);
    assert.equal(entryById(store, "dog-too"), store.entries[0]);
    assert.deepEqual((await admitted(dropBatch(layer, "a"))).store.entries.map((e) => e.id), ["dog-too"]);
    // What is left was derived from an entry that is not there.
    const rest = await admitted(dropBatch(dropBatch(layer, "a"), "b"));
    assert.deepEqual([rest.entries.map((e) => [e.outcome, e.gate.unsupported]), rest.store.entries.length], [[["waits", ["lion"]]], 0]);
  });

  it("carry what the confirmer said of a claim to the other batches that gave it, and to no later one", async () => {
    const rule = (id: string): string => RULE.replace("guards-walk", id);
    const both = over(batch(batch(empty, "a", RULE), "b", rule("they-walk")), "guards-walk", ALLOW, 1);
    assert.deepEqual(outcomes(await admitted(both)), { "guards-walk": "stored", "they-walk": "duplicate" });
    const dropped = dropBatch(both, "a");
    assert.deepEqual(outcomes(await admitted(dropped)), { "they-walk": "stored" });
    assert.deepEqual(outcomes(await admitted(batch(dropBatch(dropped, "b"), "c", RULE, "notes", 2))), { "guards-walk": "waits" });
    // A ban holds for the claim, whatever its name.
    assert.deepEqual(new Set(Object.values(outcomes(await admitted(over(both, "they-walk", FORBID, 2))))), new Set(["forbidden"]));
  });
});

describe("the gate, on the wizard pack", () => {
  const reports = async (gloss: string) => {
    const { entries, store } = await admitted(batch(wizard, "b", gloss, "wizard"));
    return { added: store.entries.length - wizard.store.entries.length, of: (id: string) => entries.find((e) => e.entry.id === id)! };
  };

  it("refuses what is stored, whatever its word order, and keeps what a source says of it", async () => {
    const { added, of } = await reports("@ same\ng-guard | z-{lion}\n\n@ told\nz-{lion} | g-animal | [th-REPORTED | bl-{hibiscus}]\n");
    assert.deepEqual([of("same").outcome, of("same").gate.duplicate], ["duplicate", "guard.kind"]);
    // The solver would claim a source's sentence as the store's own, so what Hibiscus says is kept as hers.
    assert.equal(of("told").outcome, "stored");
    assert.equal(added, 1);
  });

  it("reports an unsettled pair and refuses nothing for it", async () => {
    // No pair of texts is unsettled today (src/interpret/equal.test.ts), so the verdict is given.
    const layer = batch(batch(empty, "a", "@ dog\nz-dog | g-animal\n"), "b", "@ lion\nz-{lion} | g-guard\n");
    const { entries } = await admit(layer, { tables, confirmer: "Ana", agent: ab("azozon"), compare: () => ({ verdict: "unsettled" }) });
    assert.deepEqual(entries.map((e) => [e.outcome, e.gate.unsettled]), [["stored", []], ["stored", ["dog"]]]);
  });

  it("does not store what follows from its slice, and names what it follows from", async () => {
    const layer = batch(layerOver(joinPacks([readPack("core", tables), readPack("wizard", tables)], tables)), "b", "@ paid\nz-{hibiscus} | d-money | v-pay | b-{lion}\n\n@ has-money\nz-{lion} | d-money | v-hold\n");
    const { entries, store } = await admitted(layer);
    assert.deepEqual(entries.map((e) => [e.outcome, e.gate.follows]), [["stored", undefined], ["follows", ["paid.holds-money", "guard.animal", "paid"]]]);
    assert.equal(store.entries.at(-1)?.id, "paid");
  });

  it("works no slice out again when it is asked again with the results it kept", async () => {
    const derived = derivedResults(tables);
    const layer = batch(wizard, "b", "@ dog-walks\nz-dog | v-walk\n\n@ lion-walks\nz-{lion} | v-walk\n");
    const first = await admit(layer, { tables, confirmer: "Ana", agent: ab("azozon"), derived });
    const made = { ...derived.made };
    assert.deepEqual(await admit(layer, { tables, confirmer: "Ana", agent: ab("azozon"), derived }), first);
    assert.deepEqual([made, derived.made], [{ slice: 2, rules: 2, run: 0 }, made]);
  });

  it("flags a denial and reports a clash with its core, and leaves both to the confirmer", async () => {
    const { of } = await reports("@ no-guard\nz-{lion} | [g-guard | g-not]\n\n@ open-door\nz-door | g-openness\n");
    assert.deepEqual([of("no-guard").outcome, of("no-guard").gate.denies, of("no-guard").gate.clashes.map((c) => c.entries)], ["waits", ["guard.kind"], [["guard.kind"]]]);
    assert.deepEqual([of("open-door").outcome, of("open-door").gate.denies, of("open-door").gate.clashes.map((c) => c.entries)], ["waits", [], [["door.closed"]]]);
    const asked = batch(wizard, "b", "@ open-door\nz-door | g-openness\n", "wizard");
    assert.equal(await outcome(over(asked, "open-door", ALLOW, 1), "open-door"), "stored");
  });
});
