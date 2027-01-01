/**
 * A trial copy of the wizard's world beside the world itself (docs/meta/plan-planner.md#world), over sequences of acts:
 * each step's needs hold in the copy where the game takes the act, and after each step both say the same of every kind
 * of fact the host can answer. One act at a time, in every small world, is descriptions.test.ts's.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { casesToRun } from "../../scripts/lib/every-case.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { needsOf, played } from "../plan/look-ahead.js";
import { emptyCopy, revise } from "../plan/trial-copy.js";
import { isSo, ROOM } from "./live.js";
import { buildWorld, PLAYER, SANDBOX } from "./scene.js";
import { copyOf, differences, factsOf, introduced, kindsOf } from "./test-copy.js";
import { A, act, acts, done, E, lex, O, rules, show, stepOf, tables, type Act } from "./test-walk.js";
import type { World } from "./types.js";
import { HANDLERS } from "./verbs.js";
import { absent, addEntity, entity, isRoom } from "./world.js";

before(warmSolver);

/** What can be made here, by its noun. */
const MADE = "bell";
const kinds = kindsOf(lex, [...SANDBOX.rooms.map((r) => r.thing), ...SANDBOX.things.map((t) => t.thing), MADE, "cat", "conjure"].map((concrete) => lex.root(concrete)), tables);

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
      const one: Act = { name, fill, ...(name === "make" ? { word: MADE } : {}) };
      if (!unlined(world, one) && done(one, structuredClone(world)).outcome === "ok") return one;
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
/** The seeds of drawn sequences from 1 to `most`, or the few that `npm test` keeps (docs/meta/testing.md#full-check-cases), each with the acts it alone tries. */
const seeds = (most: number, kept: Readonly<Record<string, string>>): number[] => casesToRun(Array.from({ length: most }, (_, i) => i + 1), String, kept);
const WHOLE = seeds(24, { 1: "go, unmake, run", 5: "walk, grow, unmake what was grown", 9: "eat, sleep", 11: "walk twice, sit", 20: "make, carry, pour" });
const HALF = seeds(6, { 4: "open, sit, pour", 5: "walk, grow, unmake", 6: "open, drink, carry" });
/** The sandbox that a seed's acts are drawn in: with an odd one, the door and the box are open. */
function worldFor(seed: number): World {
  const world = sandbox();
  if (seed % 2) for (const id of ["door", "box"]) world.entities[id]!.state = ["open"];
  return world;
}

describe("a trial copy of the wizard's world", () => {
  for (const [name, sequence] of Object.entries(WRITTEN)) it(`stays right: ${name}`, async () => void (await playBoth(sandbox(), sequence)));

  for (const seed of HALF)
    it(`tells nothing that the world denies when half of the facts were left out: seed ${seed}`, () => {
      const wrong: string[] = [];
      let told = 0;
      const world = worldFor(seed);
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

  it("stays right over sequences of four acts, drawn from what the game takes", async () => {
    const used = new Set(Object.values(WRITTEN).flatMap((sequence) => sequence.map(({ name }) => name)));
    for (const seed of WHOLE) {
      const world = worldFor(seed);
      const shown = await playBoth(world, drawn(world, seed, 4));
      for (const one of shown) used.add(one.split("(")[0]!);
    }
    assert.deepEqual([...acts.keys()].filter((name) => !used.has(name) && !IDLE.has(name)), [], "each verb that changes something is written or drawn");
  });
});
