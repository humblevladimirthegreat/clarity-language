/**
 * A trial copy of the wizard's world beside the world itself (docs/meta/plan-planner.md#world), over sequences of acts:
 * each step's needs hold in the copy where the game takes the act, and after each step both say the same of every kind
 * of fact the host can answer. One act at a time, in every small world, is descriptions.test.ts's.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, describe, it } from "node:test";

import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { isRules, readActions, type ActionRecord, type Tagged } from "../interpret/actions.js";
import { emptyLog } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { needsOf, played } from "../plan/look-ahead.js";
import { emptyCopy, revise, rulesOf } from "../plan/trial-copy.js";
import { buildGameData } from "./build.js";
import { newCtx, type Ctx } from "./context.js";
import { createEngine } from "./engine.js";
import { placeHook } from "./generate.js";
import { gameLexicon } from "./lexicon.js";
import { buildWorld, PLAYER, SANDBOX } from "./scene.js";
import { copyOf, differences, factsOf, introduced, kindsOf, thingOf } from "./test-copy.js";
import type { EntityId, World } from "./types.js";
import { isSo, ROOM } from "./live.js";
import { absent, addEntity, entity, isRoom } from "./world.js";
import { HANDLERS, outOfSight, type Doing } from "./verbs.js";

const tables = loadDefaultTables();
const lex = gameLexicon(tables);
const described = readActions(readFileSync(new URL("../interpret/fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);
const acts = new Map(described.filter((r) => !isRules(r) && r.gives.length && HANDLERS[lex.concrete(r.verb!)]).map((r) => [r.name, r]));
const rules = rulesOf(described, tables);
let engine: ReturnType<typeof createEngine>;
let gate: ReturnType<typeof buildGameData>["gate"];
before(async () => {
  const data = buildGameData(tables);
  gate = data.gate;
  engine = createEngine(tables, data);
  await warmSolver();
});

const [A, O, E] = [VOWEL.open, VOWEL.back, VOWEL.front];
/** What can be made here, by its noun. */
const MADE = "bell";
const kinds = kindsOf(lex, [...SANDBOX.rooms.map((r) => r.thing), ...SANDBOX.things.map((t) => t.thing), MADE, "cat", "conjure"].map((concrete) => lex.root(concrete)), tables);

const ctxOf = (world: World): Ctx => newCtx({ world, lex, gen: engine.gen, gateData: gate, progress: engine.progress, tables, logged: () => emptyLog({ window: 0 }) });
const makes = (): Doing["reading"] => {
  const spelled = spellGloss(`z-speaker | d-${MADE} | v-construct`, tables);
  assert.ok("text" in spelled);
  return readText(spelled.text, tables)[0]!;
};

/** An act and who and what is in it, by the tags of its description. */
type Act = { name: string; fill: Tagged<EntityId> };
const show = ({ name, fill }: Act): string => `${name}(${Object.values(fill).join(", ")})`;

/** The act done in a world: how it came out, and what it made or paid with. */
function done({ name, fill }: Act, world: World): { outcome: string; object: EntityId | undefined } {
  const verb = acts.get(name)!.verb!;
  const handler = HANDLERS[lex.concrete(verb)]!;
  const toRoom = acts.get(name)!.roles.some((r) => r.tag === E && !("role" in r.place));
  const ctx = ctxOf(world);
  const doing: Doing = {
    ctx,
    verb,
    actor: fill[A]!,
    ...(name === "make" ? { reading: makes()! } : fill[O] ? { patient: fill[O] } : {}),
    ...(fill[E] ? (toRoom ? { place: { hook: placeHook("toward"), landmark: fill[E] } } : { recipient: fill[E] }) : {}),
  };
  const outcome = name !== "make" && outOfSight(world, fill[A]!, handler, doing) !== undefined ? "refused" : handler.run(doing);
  return { outcome, object: [...ctx.told.values()][0]?.referents?.roles[ROLE.object] };
}

const stepOf = ({ name, fill }: Act): { act: ActionRecord; things: Record<string, ReturnType<typeof thingOf>> } => ({
  act: acts.get(name)!,
  things: Object.fromEntries(Object.entries(fill).map(([tag, id]) => [tag, thingOf(id)])),
});

/** Play acts on a world and on a copy of it, and hold one to the other after each. */
async function playBoth(world: World, sequence: Iterable<Act>): Promise<string[]> {
  let copy = copyOf(world, lex, kinds, rules);
  const shown: string[] = [];
  for (const act of sequence) {
    const at = [...shown, show(act)].join(", then ");
    const { outcome, object } = done(act, world);
    assert.equal(outcome, "ok", `${at}: the game refuses it`);
    const step = act.name === "make" ? stepOf({ ...act, fill: { ...act.fill, [O]: object! } }) : stepOf(act);
    if (act.name === "make") copy = revise(copy, introduced(world, lex, kinds, rules, object!), rules).copy;
    for (const { need, so } of await needsOf(copy, step, { tables })) assert.equal(so, "yes", `${at}: ${need.entry.label}`);
    const next = played(copy, step, rules);
    assert.deepEqual(next.clashes.map(({ fact, rule }) => `${rule?.label} denies ${fact.says.key} of ${fact.of.map((v) => (v.type === "handle" ? v.id : "")).join(", ")}`), [], at);
    copy = next.copy;
    assert.deepEqual(differences(copy, world, lex, kinds), [], at);
    shown.push(show(act));
  }
  return shown;
}

const sandbox = (): World => buildWorld(SANDBOX, lex, lex.root("conjure"));
const act = (name: string, a: EntityId, o?: EntityId, e?: EntityId): Act => ({ name, fill: { [A]: a, ...(o ? { [O]: o } : {}), ...(e ? { [E]: e } : {}) } });

/** The same draws every time, from a seed. */
function* draws(seed: number): Generator<number, never> {
  for (let n = seed; ; n += 0x6d2b79f5) {
    const mixed = Math.imul(n ^ (n >>> 15), n | 1);
    yield ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  }
}

/** What an act changes that no line of its description says, each with why, and a play after which the copy is wrong about it. */
const NO_LINE: Record<string, { why: string; world: () => World; play: Act[]; wrong: RegExp }> = {
  "a thing grown twice drops from the hand": {
    why: "how often a thing has grown is a count the game keeps, and nothing in its world can be asked for it",
    world: sandbox,
    play: [act("grow", PLAYER, "money"), act("grow", PLAYER, "money")],
    wrong: /v-hold \(player, money\)/,
  },
  "whoever runs into a room, or is made there, may chase another out of it or be chased": {
    why: "only the first that could be chased goes, for three turns, and a line can say it only of each one",
    world: () => {
      const world = sandbox();
      world.entities["door"]!.state = ["open"];
      const cat = addEntity(world, lex.root("cat"), { rel: "room", room: "study" });
      assert.equal(cat, "e1");
      return world;
    },
    play: [act("run", "dog", undefined, "study")],
    wrong: /v-exist \(e1\)/,
  },
};
/** Whether an act does what {@link NO_LINE} says no line covers. Nothing drawn chases: no cat is there. */
const unlined = (world: World, { name, fill }: Act): boolean => name === "grow" && entity(world, fill[O]!).growth > 0 && entity(world, fill[O]!).place.rel === "held";

/** Verbs that change nothing the host can answer; descriptions.test.ts plays each one. */
const IDLE = new Set(["see", "peek", "write", "tell"]);

/** `length` acts, each drawn until it is one that the game takes as the world is then. A verb is drawn first, so that every one is as likely as another. */
function* drawn(world: World, seed: number, length: number): Generator<Act> {
  const random = draws(seed);
  const pick = <T>(from: readonly T[]): T => from[Math.floor(random.next().value * from.length)]!;
  const taken = (): Act | undefined => {
    const [name, record] = pick([...acts].filter(([one]) => !IDLE.has(one)));
    const handler = HANDLERS[lex.concrete(record.verb!)]!;
    // A told clause is beyond the game, and what a word is said for is no fact of the world.
    const call = pick(record.calls.filter((c) => c.roles.some((r) => r.tag === A) && !(name === "tell" && c.entry.label !== "tell.call")));
    for (let tries = 0; tries < 40; tries++) {
      // The game also lets a room be looked at or burned, which no one sees as a thing and no description promises.
      const ids = Object.values(world.entities).flatMap((e) => (isRoom(e) === (call.roles.find((r) => r.tag === E)?.kind === lex.root(ROOM)) ? [e.id] : []));
      const fill = Object.fromEntries(call.roles.flatMap(({ tag }) => (!tag || (tag === O && name === "make") ? [] : [[tag, tag !== A ? pick(ids) : handler.spell ? PLAYER : pick(["player", "guard", "teacher", "dog"].filter((id) => !absent(world, id)))]])));
      if (!call.roles.every((r) => !r.tag || !fill[r.tag] || !r.kind || isSo({ world, lex }, fill[r.tag]!, r.term) === "yes")) continue;
      if (!unlined(world, { name, fill }) && done({ name, fill }, structuredClone(world)).outcome === "ok") return { name, fill };
    }
    return undefined;
  };
  for (let n = 0; n < length; ) {
    const next = taken();
    if (!next) continue;
    yield next;
    n++;
  }
}

/** Sequences written out: what each is for. The first gives one thing on twice. */
const WRITTEN: Record<string, Act[]> = {
  "a thing given on twice": [act("carry", PLAYER, "bell"), act("give", PLAYER, "bell", "guard"), act("give", "guard", "bell", PLAYER)],
  "a thing given on twice, across rooms": [act("carry", "guard", "magnifier"), act("give", "guard", "magnifier", PLAYER), act("open", PLAYER, "door"), act("go", PLAYER, undefined, "study"), act("give", PLAYER, "magnifier", "teacher")],
  "what is carried goes along, and stays behind once given": [act("open", PLAYER, "door"), act("carry", PLAYER, "drink"), act("walk", PLAYER, undefined, "study"), act("drink", PLAYER, "drink")],
  "money paid on": [act("pay", PLAYER, undefined, "guard"), act("pay", "guard", undefined, PLAYER)],
  "what a box held": [act("open", "guard", "box"), act("carry", "guard", "cookie"), act("eat", "guard", "cookie")],
  "a box is unmade with what is in it": [act("open", PLAYER, "box"), act("unmake", PLAYER, "box")],
  "what an unmade holder held": [act("pay", PLAYER, undefined, "dog"), act("unmake", PLAYER, "dog"), act("carry", "guard", "money"), act("give", "guard", "money", PLAYER)],
  "a fire put out": [act("carry", PLAYER, "drink"), act("open", PLAYER, "door"), act("go", PLAYER, undefined, "study"), act("burn", PLAYER, "wood"), act("pour", PLAYER, "drink", "wood")],
};
/** Drawn sequences, by their seeds. */
const SEEDS = 24;

describe("a trial copy of the wizard's world", () => {
  for (const [name, sequence] of Object.entries(WRITTEN)) it(`stays right: ${name}`, async () => void (await playBoth(sandbox(), sequence)));

  it("tells nothing that the world denies when half of the facts were left out", () => {
    const wrong: string[] = [];
    let told = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const world = sandbox();
      if (seed % 2) for (const id of ["door", "box"]) world.entities[id]!.state = ["open"];
      const random = draws(seed + 100);
      let copy = revise(emptyCopy(), [...factsOf(world, lex, kinds)].filter(() => random.next().value < 0.5), rules).copy;
      const shown: string[] = [];
      for (const one of drawn(world, seed, 4)) {
        const { object } = done(one, world);
        if (one.name === "make") copy = revise(copy, introduced(world, lex, kinds, rules, object!), rules).copy;
        const next = played(copy, one.name === "make" ? stepOf({ ...one, fill: { ...one.fill, [O]: object! } }) : stepOf(one), rules);
        copy = next.copy;
        shown.push(show(one));
        const said = differences(copy, world, lex, kinds).filter((line) => !line.includes("the copy says unknown"));
        told += [...copy.facts.values()].reduce((n, of) => n + of.size, 0);
        wrong.push(...[...said, ...next.clashes.map((c) => `${c.rule?.label} clashes`)].map((line) => `${shown.join(", then ")}: ${line}`));
      }
    }
    assert.deepEqual(wrong.slice(0, 12), []);
    assert.ok(told > 0);
  });

  for (const [name, { world: start, play, wrong }] of Object.entries(NO_LINE))
    it(`is still wrong where no line says it: ${name}`, async () => {
      const world = start();
      let copy = copyOf(world, lex, kinds, rules);
      for (const one of play) {
        assert.equal(done(one, world).outcome, "ok", show(one));
        copy = played(copy, stepOf(one), rules).copy;
      }
      assert.match(differences(copy, world, lex, kinds).join("\n"), wrong);
    });

  it(`stays right over ${SEEDS} sequences of four acts, drawn from what the game takes`, async () => {
    const used = new Set(Object.values(WRITTEN).flatMap((sequence) => sequence.map(({ name }) => name)));
    for (let seed = 1; seed <= SEEDS; seed++) {
      const world = sandbox();
      if (seed % 2) for (const id of ["door", "box"]) world.entities[id]!.state = ["open"];
      const shown = await playBoth(world, drawn(world, seed, 4));
      for (const one of shown) used.add(one.split("(")[0]!);
    }
    assert.deepEqual([...acts.keys()].filter((name) => !used.has(name) && !IDLE.has(name)), [], "each verb that changes something is written or drawn");
  });
});
