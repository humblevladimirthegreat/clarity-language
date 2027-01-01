/** The first trial copy (docs/meta/plan-planner.md#first-copy), over the wizard's world: what its queries answer and what a log says. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { worldApplication, worldManifest } from "../game/application.js";
import { buildApplicationData, buildGameData } from "../game/build.js";
import { createEngine, type EngineData } from "../game/engine.js";
import { placeHook } from "../game/generate.js";
import { gameLexicon } from "../game/lexicon.js";
import { SANDBOX, type SceneSpec } from "../game/scene.js";
import { differences, kindsOf, thingOf } from "../game/test-copy.js";
import { createUiHost } from "../generic-ui/host.js";
import type { Manifest } from "../generic-ui/manifest.js";
import { valueKey, type Value } from "../generic-ui/values.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { buildLog, type Log } from "../interpret/log.js";
import { createSession } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { readPack } from "../knowledge/read-pack.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { firstCopy, type FirstAsking, type FirstCopy } from "./first-copy.js";
import { rulesOf, type Fact } from "./trial-copy.js";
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

/** The sandbox, with a bell and a hidden cat that the guard holds. */
const HELD: SceneSpec = {
  ...SANDBOX,
  things: [...SANDBOX.things, { id: "guards-bell", thing: "bell", props: ["red"], place: { heldBy: "guard" } }, { id: "secret", thing: "cat", state: ["hidden"], place: { heldBy: "guard" } }],
};
const kinds = kindsOf(lex, [...SANDBOX.rooms, ...HELD.things].map((t) => lex.root(t.thing)), tables);

const noun = (role: string, sense: string): string => onEnding(`${role}${lex.root(sense)}`, ENDING.concrete);
const verb = (sense: string): string => noun("v", sense);
/** The host may ask who holds what, and where a thing is. */
const LEAVE = ["hold", "point"].map((sense) => ab(`zezuyon ${verb(sense)} hwuval.`));

type World = { engine: ReturnType<typeof createEngine>; first: (given?: Partial<Pick<FirstAsking, "things" | "closed">> & { policy?: string[]; log?: Log }) => Promise<FirstCopy>; wrong: (found: FirstCopy) => string[] };

/** A world to make first copies of; `wrong` is each fact that a copy tells of the things it knows and the world denies. */
function world(scene: SceneSpec = SANDBOX): World {
  const engine = createEngine(tables, data, { scene });
  const app = worldApplication(engine, manifest, tables);
  return {
    engine,
    first: ({ policy = LEAVE, things = engine.known().map(({ id }) => ({ thing: thingOf(id) })), ...given } = {}) => {
      const host = createUiHost({ applications: [app], tables, name: ab("ezuyon"), policy: policy.map((text, at) => ({ speaker: "policy", at, text })) });
      return firstCopy({ host, functions: manifest.functions, session: createSession(host, tables), rules: rulesOf([manifest], tables), things, ...given });
    },
    wrong: ({ copy }) => differences(copy, engine.world, lex, kinds).filter((d) => !d.includes("the copy says unknown") && /\(([^)]*)\)/.exec(d)![1]!.split(", ").every((id) => copy.things.has(keyOf(id)))),
  };
}
const told = (...lines: string[]): Log => buildLog(lines.map((text, at) => ({ speaker: ab("ahelan"), at, text })), tables);
/** How a copy has it with *A | O | verb* or *A in O*, said in morph gloss as `kindsOf` has it. */
const so = ({ copy }: FirstCopy, gloss: RegExp, ...ids: string[]): Fact["so"] => {
  const kind = kinds.find((k) => gloss.test(k.gloss));
  assert.ok(kind, String(gloss));
  return copy.facts.get(kind.says.key)?.get(ids.map(keyOf).join("\u0000"))?.so ?? (copy.closed ? "no" : "unknown");
};
const HOLDS = /^z-tag.A \| d-tag.O \| v-hold$/;
const OPEN = /^d-tag.O \| v-open$/;
const AT = /\[at \|/;
const IN = /\[in \|/;
const shownAs = (v: Value): string => (v.type === "handle" ? v.id.slice("wizard:".length) : String(v.value));
const shown = (facts: readonly Fact[]): string[] => facts.map((f) => `${f.so} ${f.of.map(shownAs).join(" ")}`);
const keyOf = (id: string): string => valueKey(thingOf(id));

const PACK = readPack("wizard", tables).log;

describe("the first copy", () => {
  it("holds what the queries answer, and nothing that the world denies", async () => {
    const at = world(HELD);
    const found = await at.first();
    assert.deepEqual(at.wrong(found), []);
    assert.deepEqual([so(found, HOLDS, "guard", "guards-bell"), so(found, HOLDS, "guard", "magnifier"), so(found, AT, "guards-bell", "guard"), so(found, AT, "magnifier", "table")], ["yes", "no", "yes", "yes"]);
    // No query says it, and there is no log.
    assert.equal(so(found, OPEN, "door"), "unknown");
    assert.deepEqual([...new Set(found.calls.map((c) => c.tool))].sort(), ["held", "where"]);
    assert.ok(found.untold.some((u) => u.name === "point" && u.inputs[0]!.label === undefined && /do not know where a school/.test(u.why)));
  });

  it("asks about the place that an answer names too", async () => {
    const { copy, calls } = await world().first({ things: [{ thing: thingOf("magnifier") }] });
    assert.deepEqual(calls.filter((c) => c.tool === "where").map((c) => c.args["what"]), ["wizard:magnifier", "wizard:table"]);
    assert.ok(copy.things.has(keyOf("hall")));
  });

  it("with a log that says all there is, is the whole world", async () => {
    const at = world();
    const found = await at.first({ log: PACK, closed: true });
    // Closed, it never says that it can't tell.
    assert.deepEqual([at.wrong(found), [...found.copy.facts.values()].flatMap((of) => [...of.values()]).filter((f) => f.so === "unknown")], [[], []]);
    assert.deepEqual([shown(found.overruled), shown(found.doubted)], [[], []]);
    // What the pack says of acts, and what follows from how things are, is no fact.
    assert.ok(found.beyond.length > 200);
  });

  it("goes by the application where the log is behind it, with all that follows", async () => {
    const at = world();
    const { engine, first } = at;
    const act = (sense: string, rest: Omit<Parameters<typeof engine.act>[0], "verb">): void => assert.equal(engine.act({ verb: lex.root(sense), ...rest }).outcome, "ok", sense);
    act("luggage", { patient: "magnifier" });
    const here = await first({ log: PACK });
    assert.deepEqual([so(here, HOLDS, "player", "magnifier"), so(here, AT, "magnifier", "table"), so(here, IN, "magnifier", "hall")], ["yes", "no", "yes"]);
    assert.deepEqual([shown(here.overruled), shown(here.doubted), at.wrong(here)], [["yes magnifier table"], [], []]);
    act("door", { patient: "door" });
    act("walk", { place: { hook: placeHook("toward"), landmark: "study" } });
    const there = await first({ log: PACK });
    // Only a door is in two rooms, and nothing here says that the player is none.
    assert.deepEqual([so(there, IN, "magnifier", "study"), so(there, IN, "player", "study"), so(there, IN, "player", "hall")], ["yes", "yes", "unknown"]);
    assert.deepEqual([shown(there.overruled), shown(there.doubted)], [[], ["yes player hall"]]);
    // The pack says that the door is shut, and no query says anything else.
    assert.deepEqual(at.wrong(there).map((d) => d.replace(/:.*/, "")), ["z-tag.A | g-openness (door)", "d-tag.O | v-open (door)"]);
  });

  it("calls a query only where the gate allows it, by each noun that a thing is known by", async () => {
    const at = world();
    const none = await at.first({ policy: [] });
    assert.deepEqual([none.calls, none.copy.facts.size], [[], 0]);
    assert.ok(none.untold.length && none.untold.every((u) => /not allowed/.test(u.why)));
    const banned = await at.first({ policy: [...LEAVE, ab(`zezuyon dual ${noun("g", "bell")} ${verb("point")} hwovul.`)], log: PACK });
    assert.deepEqual(banned.untold.filter((u) => /forbidden/.test(u.why)).map((u) => u.inputs.map(shownAs)), [["bell"]]);
    assert.ok(banned.calls.some((c) => c.args["what"] === "wizard:magnifier") && !banned.calls.some((c) => c.args["what"] === "wizard:bell"));
  });

  it("tells nothing that the log both says and denies, and leaves out what is no plain fact", async () => {
    const door = noun("z", "door");
    const [open, shut, heard] = [ab(`${door} gowobam.`), ab(`${door} gowobam gul.`), ab(`thohem blarl ${door} gowobam.`)];
    const at = world();
    const things = [{ thing: thingOf("door") }];
    assert.equal(so(await at.first({ things, log: told(open) }), OPEN, "door"), "yes");
    const both = await at.first({ things, log: told(open, shut) });
    assert.deepEqual([so(both, OPEN, "door"), shown(both.doubted)], ["unknown", ["yes door", "no door"]]);
    const other = await at.first({ things, log: told(ab(`zohel gowobam ${heard}`).replace(ab(`${door} gowobam.`), ab("zohel gowobam.")), ab(`${noun("z", "elephant")} gowobam.`)) });
    assert.deepEqual([so(other, OPEN, "door"), other.beyond.length], ["unknown", 2]);
  });

  it("can't tell what only may be so or was only heard, also where the log says all there is", async () => {
    const door = noun("z", "door");
    const [open, shut, may, heard] = [ab(`${door} gowobam.`), ab(`${door} gowobam gul.`), ab(`${door} gowobam thomam.`), ab(`${door} gowobam thebam.`)];
    const things = [{ thing: thingOf("door") }];
    for (const closed of [false, true])
      for (const [text, how] of [[may, "may"], [heard, "channel"]] as const) {
        const found = await world().first({ things, log: told(text), closed });
        assert.deepEqual([so(found, OPEN, "door"), found.unsure.map((u) => u.how), found.beyond.length], ["unknown", [how], 0], text);
        // A plain word of the log tells it, whichever comes first.
        for (const [plain, is] of [[open, "yes"], [shut, "no"]] as const)
          for (const lines of [[text, plain], [plain, text]]) assert.equal(so(await world().first({ things, log: told(...lines), closed }), OPEN, "door"), is, lines.join(" "));
      }
  });

  it("looks at what was only heard, where a query can", async () => {
    const heard = ab(`${noun("z", "guard")} ${noun("d", "magnify")} vohurol thebam.`);
    const looked = await world().first({ things: [], log: told(heard) });
    assert.deepEqual([so(looked, HOLDS, "guard", "magnifier"), looked.unsure.map((u) => u.how)], ["no", ["channel"]]);
    const unasked = await world().first({ things: [], log: told(heard), policy: [] });
    assert.equal(so(unasked, HOLDS, "guard", "magnifier"), "unknown");
  });
});
