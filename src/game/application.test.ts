/** The world as an application of the generic UI, in process (wizard-game.md#application): its tools, its queries, and a quest played by calls. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import type { CallResult } from "../generic-ui/adapter.js";
import { createUiHost, type CallMade, type UiHostOptions } from "../generic-ui/host.js";
import type { Manifest } from "../generic-ui/manifest.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { worldApplication, worldManifest } from "./application.js";
import { buildApplicationData, buildGameData } from "./build.js";
import { createEngine, type EngineData } from "./engine.js";
import { gameLexicon } from "./lexicon.js";
import { ASKER } from "./memory.js";
import { QUESTS } from "./quests.js";
import { SANDBOX, type SceneSpec } from "./scene.js";
import { HANDLERS } from "./verbs.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const lex = gameLexicon(tables);
let data: EngineData;
let manifest: Manifest;
before(warmSolver);
before(() => {
  data = buildGameData(tables);
  manifest = worldManifest(buildApplicationData(), tables);
});

/** The hall, with a bell the guard holds in sight and a cat they hold hidden. */
const HELD: SceneSpec = {
  ...SANDBOX,
  things: [...SANDBOX.things, { id: "guards-bell", thing: "bell", props: ["red"], place: { heldBy: "guard" } }, { id: "secret", thing: "cat", state: ["hidden"], place: { heldBy: "guard" } }],
};

function start(scene: SceneSpec = SANDBOX, host: Pick<UiHostOptions, "person" | "policy"> = { person: ab("azozon") }) {
  const engine = createEngine(tables, data, { scene });
  const app = worldApplication(engine, manifest, tables);
  const session = createSession(createUiHost({ applications: [app], tables, name: ab("ezuyon"), ...host }), tables);
  return {
    engine,
    app,
    say: (text: string): Promise<TurnResult> => run(text, session),
    held: async (who: string): Promise<CallResult> => app.adapter.call("held", { who: `wizard:${who}` }, "handle"),
    where: async (what: string): Promise<CallResult> => app.adapter.call("where", { what: `wizard:${what}` }, "handle"),
  };
}
/** A noun or a name under a role letter, by its concrete sense. */
const noun = (role: string, sense: string): string => onEnding(`${role}${lex.root(sense)}`, ENDING.concrete);
const named = (role: string, sense: string): string => onEnding(`${role}${lex.root(sense)}`, ENDING.named);
/** What a turn came to, less the time and the words that were said. */
const cameTo = (r: TurnResult) => [r.outcome, r.replies.map((x) => x.english), r.steps.map((s) => s.refused), r.beyond.length, r.readings.map((x) => x.refused)];

describe("the world as an application", () => {
  it("every verb is a tool, and no query has a handler", () => {
    const senses = (query: boolean) => manifest.functions.filter((f) => f.query === query).map((f) => lex.concrete(f.root));
    assert.deepEqual(senses(false).sort(), Object.keys(HANDLERS).sort());
    assert.deepEqual(senses(true), ["hold", "point"]);
  });

  it("an act that is refused changes nothing but the turn, as each act's binding says", async () => {
    const acts = manifest.functions.filter((f) => !f.query);
    // These take anything that is in sight: what the game refuses them for, descriptions.test.ts tries.
    const takesAll = ["see", "sit", "write", "peek", "sleep"];
    // Each is refused as another thing is: the magnifier and the drink as the bell, the chair as the table.
    const alike = ["magnifier", "drink", "chair"];
    const { engine, app } = start({ ...HELD, things: [...HELD.things.filter(({ id }) => !alike.includes(id)), { id: "cake", thing: "bread", place: { room: "hall" } }] });
    const refused = new Set<string>();
    for (const { name, binding } of acts) {
      assert.equal(binding.try, true, name);
      if (takesAll.includes(name)) continue;
      const of = Object.entries(binding.params).map(([param, { as, optional }]) => [...(optional ? [{}] : []), ...(as === "handle" ? app.things().map((t) => t.handle) : ["book", "sleep"]).map((value) => ({ [param]: value }))]);
      for (const args of of.reduce<Record<string, string>[]>((calls, values) => calls.flatMap((call) => values.map((value) => ({ ...call, ...value }))), [{}])) {
        const { entities, facts, addressee } = structuredClone(engine.world);
        if ((await app.adapter.call(binding.tool, args)).ok) engine.reset();
        else {
          refused.add(name);
          assert.deepEqual({ entities: engine.world.entities, facts: engine.world.facts, addressee: engine.world.addressee }, { entities, facts, addressee }, `${name} ${JSON.stringify(args)}`);
        }
      }
    }
    assert.deepEqual(acts.flatMap((f) => (refused.has(f.name) ? [] : [f.name])), takesAll);
  });

  it("deliver-book is played from start to goal by tool calls alone", async () => {
    const { engine, say } = start();
    const calls: unknown[] = [];
    for (const text of [
      ab(`yol d<book> vezuyol ${named("b", "lion")}.`),
      ab(`yol ${noun("d", "magnify")} velobal.`),
      ab(`yol ${noun("d", "door")} vohel.`),
      ab(`yol vavobol oel ${noun("bl", "room")}.`),
      ab(`yol ${noun("d", "book")} vumewel.`),
      ab(`yol ${noun("d", "book")} velobal.`),
      ab(`yol ${noun("d", "book")} vewal ${named("b", "hibiscus")}.`),
    ]) {
      const turn = await say(text);
      assert.equal(turn.outcome, "ok", `${text}: ${JSON.stringify(cameTo(turn))}`);
      calls.push(...turn.effects.map((e) => [(e.data as CallMade).tool, (e.data as CallMade).args]));
    }
    assert.deepEqual(calls, [
      ["talk", { to: "wizard:guard", what: "book" }],
      ["take", { what: "wizard:magnifier" }],
      ["open", { what: "wizard:door" }],
      ["go", { where: "wizard:study" }],
      ["find", { what: "wizard:book" }],
      ["take", { what: "wizard:book" }],
      ["give", { what: "wizard:book", to: "wizard:teacher" }],
    ]);
    assert.ok(QUESTS.find((q) => q.id === "deliver-book")!.goal(engine.world, engine.log));
    assert.ok(engine.world.facts.includes("quest:deliver-book"));
    assert.ok(engine.log.entries.length > 0 && engine.log.entries.every((e) => e.speaker !== ASKER), "the player typed no line of the game's");
  });

  it("the book cannot be named, nor found, before someone tells of it", async () => {
    const { app } = start();
    assert.deepEqual(await app.adapter.call("find", { what: "wizard:book" }), { ok: false, reason: "There is no wizard:book here." });
    assert.deepEqual(await app.adapter.find!({ noun: lex.root("book"), traits: [] }), []);
  });

  it("a query says what someone in view holds, and is no turn of the game", async () => {
    const { engine, say, held } = start(HELD);
    const english = async (text: string) => (await say(text)).replies[0]?.english;
    assert.equal(await english(ab(`yel dar ${named("z", "lion")} vohurol.`)), "a bell.");
    assert.equal(await english(ab(`yel ${named("z", "lion")} ${noun("d", "bell")} vohurol.`)), "Yes.");
    assert.equal(await english(ab(`yel ${named("z", "lion")} ${noun("d", "dog")} vohurol.`)), "No.");
    assert.deepEqual(await held("player"), { ok: true, values: [{ value: "wizard:money", label: "some money" }] });
    assert.deepEqual([engine.world.turn, engine.log.entries.length], [0, 0]);
  });

  it("the host acts as the player: you is them, and I too when the host was given no person", async () => {
    const [YOU, I] = [ab("yel dar zawan vohurol."), ab("yel dar zuwen vohurol.")];
    const english = async (say: (text: string) => Promise<TurnResult>, text: string) => (await say(text)).replies[0]?.english;
    const alone = start(SANDBOX, {});
    assert.deepEqual([await english(alone.say, YOU), await english(alone.say, I)], ["some money.", "some money."]);
    const { say } = start();
    assert.equal(await english(say, YOU), "some money.");
    // With a person's name given, *I* is that person, whom the world does not know: no handle, so no call.
    assert.equal((await say(I)).outcome, "beyond");
    // Where am I? Do you hold money?
    assert.equal(await english(alone.say, ab("yel zuwen el blar.")), "at a school.");
    assert.equal(await english(alone.say, ab(`yel zawan ${noun("d", "money")} vohurol.`)), "Yes.");
    assert.equal(alone.engine.log.entries.length, 0);
    // A rule about the host by name holds for the player's handle.
    const banned = start(SANDBOX, { policy: [{ speaker: "policy", at: 0, text: ab("zezuyon dezuyon voyol hwuvul.") }] });
    const where = await banned.say(ab("yel zawan el blar."));
    assert.match(where.readings[0]!.refused!, /^forbidden/);
    assert.equal(await english(banned.say, ab("yel zuwen el blar.")), "at a school.");
  });

  it("where a thing is: what it is at, in or held by, and no turn of the game", async () => {
    const { engine, say, where } = start(HELD);
    const told = async (sense: string) => (await say(ab(`yel ${noun("z", sense)} el blar.`))).replies[0]?.english;
    assert.deepEqual([await told("magnify"), await told("door")], ["at a table.", "at a school."]);
    assert.deepEqual(await where("guards-bell"), { ok: true, values: [{ value: "wizard:guard", label: ab("Alazun", "Alazun"), name: onEnding(lex.root("lion"), ENDING.named) }] });
    assert.equal((await say(ab(`yel ${named("z", "lion")} el ${noun("bl", "school")}.`))).replies[0]?.english, "Yes.");
    assert.deepEqual([engine.world.turn, engine.log.entries.length], [0, 0]);
  });

  it("where a hidden thing is: untold until someone says, and then as they said", async () => {
    const { engine, say, where } = start(HELD);
    const ask = (sense: string) => say(ab(`yel ${noun("z", sense)} el blar.`));
    // The cat is hidden in the guard's hand and the book in the study; there is no elephant.
    for (const sense of ["cat", "book"]) assert.deepEqual(cameTo(await ask(sense)), cameTo(await ask("elephant")), sense);
    assert.equal((await ask("cat")).outcome, "refused");
    assert.deepEqual(await where("secret"), { ok: false, reason: "There is no wizard:secret here." });
    await say(ab(`yol d<book> vezuyol ${named("b", "lion")}.`));
    assert.equal((await ask("book")).replies[0]?.english, "at a room.");
    assert.ok(engine.world.entities["book"]!.state.includes("hidden"));
  });

  it("a place that is hidden from the player is not told, nor where a room is", async () => {
    const { engine, where } = start(HELD);
    const { player, book } = engine.world.entities;
    player!.knows = ["book"];
    assert.deepEqual(await where("book"), { ok: true, values: [{ value: "wizard:study", label: "a room" }] });
    book!.place = { rel: "in", of: "secret" };
    assert.deepEqual(await where("book"), { ok: false, reason: "You do not know where a book is." });
    assert.deepEqual(await where("hall"), { ok: false, reason: "You do not know where a school is." });
  });

  it("a hidden thing gets the answer of a thing that is not there", async () => {
    // The cat is hidden in the guard's hand; there is no elephant.
    const ask = async (line: (sense: string) => string) => {
      const [hidden, none] = [cameTo(await start(HELD).say(line("cat"))), cameTo(await start(HELD).say(line("elephant")))];
      assert.deepEqual(hidden, none);
      return hidden;
    };
    assert.equal((await ask((sense) => ab(`yel ${named("z", "lion")} ${noun("d", sense)} vohurol.`)))[0], "refused");
    assert.equal((await ask((sense) => ab(`yel dar ${noun("z", sense)} vohurol.`)))[0], "refused");
    const { held } = start(HELD);
    const gone = (r: CallResult) => (r.ok ? r : r.reason.replace(/wizard:\S+/, "it"));
    assert.equal(gone(await held("secret")), "There is no it here.");
    assert.equal(gone(await held("nothing")), "There is no it here.");
    assert.deepEqual(await held("guard"), { ok: true, values: [{ value: "wizard:guards-bell", label: "a bell" }] });
  });

  it("someone the player knows of and does not see: the query says only that", async () => {
    const { engine, held } = start();
    engine.world.entities["player"]!.knows = ["teacher"];
    assert.deepEqual(await held("teacher"), { ok: false, reason: ab("You do not see Ahelan here.", "Ahelan") });
  });
});
