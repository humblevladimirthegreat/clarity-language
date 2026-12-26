/** The world kept beside a run's record (kept-world.ts): what is kept and when, and a second game that goes on from it. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Args, CallResult } from "../generic-ui/adapter.js";
import type { Application } from "../generic-ui/host.js";
import type { Manifest } from "../generic-ui/manifest.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { GAME, worldApplication, worldManifest, type WorldApplication } from "./application.js";
import { buildApplicationData, buildGameData } from "./build.js";
import { createEngine, type Engine, type EngineData } from "./engine.js";
import { keptWorld, readKeptWorld, type KeptWorld } from "./kept-world.js";
import { SANDBOX, type SceneSpec } from "./scene.js";

const tables = loadDefaultTables();
let data: EngineData;
let manifest: Manifest;
before(warmSolver);
before(() => {
  data = buildGameData(tables);
  manifest = worldManifest(buildApplicationData(), tables);
});

type Game = { engine: Engine; app: WorldApplication; whole: Application; files: string[]; call: (tool: string, args: Args) => CallResult };

/** A new game, from a file's text when there is one. `files` has each text that was kept. */
function game(file?: string, scene: SceneSpec = SANDBOX): Game {
  const engine = createEngine(tables, data, { scene });
  const app = worldApplication(engine, manifest, tables);
  const files: string[] = [];
  const whole = keptWorld(app, engine, (now) => void files.push(JSON.stringify(now)), file === undefined ? undefined : readKeptWorld(file));
  return { engine, app, whole, files, call: (tool, args) => whole.adapters[GAME]!.call(tool, args) as CallResult };
}

/** Told of the book, a refused take of it, a cat that the dog chases off for some turns, the book fetched, a fire that burns on, and the book given. */
const ACTS: readonly [string, Args][] = [
  ["talk", { to: "wizard:guard", what: "book" }],
  ["take", { what: "wizard:book" }],
  ["take", { what: "wizard:magnifier" }],
  ["make", { what: "cat" }],
  ["open", { what: "wizard:door" }],
  ["go", { where: "wizard:study" }],
  ["find", { what: "wizard:book" }],
  ["take", { what: "wizard:book" }],
  ["burn", { what: "wizard:wood" }],
  ["give", { what: "wizard:book", to: "wizard:teacher" }],
];
const REFUSED = 1;

/** All that can be asked of a game: its world, its log, what the player knows and where they think it is, and each query's answers. */
function asked({ engine, app, call }: Game): unknown {
  const ids = Object.keys(engine.world.entities);
  return {
    world: engine.world,
    log: engine.log.entries.map(({ at, speaker, text, witnesses, referents }) => ({ at, speaker, text, witnesses, referents })),
    known: engine.known(),
    places: ids.map((id) => engine.placeOf(id)),
    things: app.things(),
    answers: ids.map((id) => [call("held", { who: `wizard:${id}` }), call("where", { what: `wizard:${id}` })]),
  };
}

describe("a kept world", () => {
  it("another game goes on from any act as the first one did, a refused act among them", () => {
    const first = game();
    const answers = ACTS.map(([tool, args]) => first.call(tool, args));
    assert.deepEqual(answers.flatMap((a, i) => (a.ok ? [] : [i])), [REFUSED]);
    const end = asked(first);
    for (const [i, file] of first.files.entries()) {
      const second = game(file);
      assert.deepEqual(ACTS.slice(i + 1).map(([tool, args]) => second.call(tool, args)), answers.slice(i + 1), `after act ${i}`);
      assert.deepEqual(asked(second), end, `after act ${i}`);
      assert.deepEqual(second.files, first.files.slice(i + 1), `after act ${i}`);
    }
  });

  it("is kept after each act, a refused one too, and not after a query", () => {
    const { call, files, engine } = game();
    call("held", { who: "wizard:player" });
    call("where", { what: "wizard:door" });
    assert.deepEqual(files, []);
    call("open", { what: "wizard:nothing" });
    call("take", { what: "wizard:magnifier" });
    assert.deepEqual(files.map((f) => (JSON.parse(f) as KeptWorld).acts.map((a) => a.tool)), [["open"], ["open", "take"]]);
    assert.deepEqual((JSON.parse(files[1]!) as KeptWorld).world, engine.world);
  });

  it("gives no answer to an act that could not be kept", () => {
    const engine = createEngine(tables, data);
    const whole = keptWorld(worldApplication(engine, manifest, tables), engine, () => {
      throw new Error("the disk is full");
    });
    assert.throws(() => whole.adapters[GAME]!.call("sit", {}), /the disk is full/);
  });

  it("finds things as the application does, and acts as the player of the world there is", () => {
    const { engine, app, whole } = game();
    const bell = { noun: engine.lex.root("bell"), traits: [] };
    assert.deepEqual(whole.adapters[GAME]!.find!(bell), app.adapter.find!(bell));
    engine.world = { ...engine.world, player: "guard" };
    assert.equal(whole.self, "wizard:guard");
  });

  it("refuses to go on when the acts no longer give the kept world, or can't be done", () => {
    const { call, files } = game();
    call("take", { what: "wizard:magnifier" });
    const changed: SceneSpec = { ...SANDBOX, things: [...SANDBOX.things, { id: "new-bell", thing: "bell", place: { heldBy: "guard" } }] };
    assert.throws(() => game(files[0], changed), /can't go on in this world: the game has changed .* no longer comes to the same/);
    assert.throws(() => game(files[0]!.replace('"take"', '"fetch"')), /can't go on in this world: the game has changed .* can't do fetch again/);
  });

  it("is read from its text, and no other text is one", () => {
    const world = structuredClone(game().engine.world);
    const kept: KeptWorld = { acts: [{ tool: "sit", args: {} }], world };
    assert.deepEqual(readKeptWorld(JSON.stringify(kept)), kept);
    for (const text of ["", "null", "{}", JSON.stringify({ acts: [] }), JSON.stringify({ world }), JSON.stringify({ acts: [{ tool: "sit" }], world })]) assert.throws(() => readKeptWorld(text), Error, text);
  });
});
