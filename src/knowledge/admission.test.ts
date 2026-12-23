/** Admission to the knowledge store (docs/meta/knowledge-store.md#admission): confirming, the proposed layer and the gate, over the wizard pack. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { admit, type Admission, type Outcome } from "./admission.js";
import { dropBatch, layerOver, propose, say, type Layer } from "./layer.js";
import { loadPack, PackError, type Pack, type PackFiles } from "./pack.js";
import { readPack } from "./read-pack.js";
import { spellGloss } from "./spell.js";
import { joinPacks } from "./store.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const packOf = (name: string, files: PackFiles): Pack => loadPack({ "pack.json": JSON.stringify({ name, layer: "domain", roots: [], closed: false }), ...files }, tables);
const wizard = layerOver(joinPacks([readPack("wizard", tables)]));
const empty = layerOver(joinPacks([]));

const batch = (layer: Layer, name: string, gloss: string, into = "notes", at = 0): Layer => propose(layer, { name, into, at, pack: packOf(name, { "e.gloss": gloss }) });
const admitted = (layer: Layer): Promise<Admission> => admit(layer, { tables, confirmer: "Ana", agent: "azozon" });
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
      "t.binding.json": JSON.stringify({ application: "eguyen", functions: { open: { protocol: "game", tool: "open", params: { what: { from: "d", as: "handle" } } } } }),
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
    const { entries } = await admit(layer, { tables, confirmer: "Ana", agent: "azozon", compare: () => ({ verdict: "unsettled" }) });
    assert.deepEqual(entries.map((e) => [e.outcome, e.gate.unsettled]), [["stored", []], ["stored", ["dog"]]]);
  });

  it("does not store what follows from its slice, and names what it follows from", async () => {
    const layer = batch(layerOver(joinPacks([readPack("core", tables), readPack("wizard", tables)])), "b", "@ paid\nz-{hibiscus} | d-money | v-pay | b-{lion}\n\n@ has-money\nz-{lion} | d-money | v-hold\n");
    const { entries, store } = await admitted(layer);
    assert.deepEqual(entries.map((e) => [e.outcome, e.gate.follows]), [["stored", undefined], ["follows", ["paid.holds-money", "guard.animal", "paid"]]]);
    assert.equal(store.entries.at(-1)?.id, "paid");
  });

  it("flags a denial and reports a clash with its core, and leaves both to the confirmer", async () => {
    const { of } = await reports("@ no-guard\nz-{lion} | [g-guard | g-not]\n\n@ open-door\nz-door | g-openness\n");
    assert.deepEqual([of("no-guard").outcome, of("no-guard").gate.denies, of("no-guard").gate.clashes.map((c) => c.entries)], ["waits", ["guard.kind"], [["guard.kind"]]]);
    assert.deepEqual([of("open-door").outcome, of("open-door").gate.denies, of("open-door").gate.clashes.map((c) => c.entries)], ["waits", [], [["door.closed"]]]);
    const asked = batch(wizard, "b", "@ open-door\nz-door | g-openness\n", "wizard");
    assert.equal(await outcome(over(asked, "open-door", ALLOW, 1), "open-door"), "stored");
  });
});
