/**
 * The planner's search over the wizard's world, held to the game itself (docs/meta/plan-planner.md#world): in small worlds
 * a plain walk over every sequence of calls finds a plan exactly where the search does, and none shorter. In the sandbox,
 * how many tools each kind of result has looked at. The search over descriptions of its own is src/plan/search.test.ts's.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { ActionTag } from "../interpret/actions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { search, type Searched } from "../plan/search.js";
import { clausesOf, revise, type TrialCopy } from "../plan/trial-copy.js";
import { worldManifest } from "./application.js";
import { buildApplicationData } from "./build.js";
import { buildWorld, PLAYER, SANDBOX, type ThingSpec } from "./scene.js";
import { copyOf, introduced, kindsOf, thingOf } from "./test-copy.js";
import { act, done, lex, rules, tables, walk, type Goal } from "./test-walk.js";
import type { World } from "./types.js";

before(warmSolver);

const manifest = worldManifest(buildApplicationData(), tables);
const kinds = kindsOf(lex, [...SANDBOX.rooms.map((r) => r.thing), ...SANDBOX.things.map((t) => t.thing), "conjure"].map((concrete) => lex.root(concrete)), tables);

/** The kinds of fact that the goals here are about, by a short name. */
const SAID = { holds: "z-tag.A | d-tag.O | v-hold", sees: "z-tag.A | d-tag.O | v-see", in: "z-tag.A | [in | bl-tag.O]", at: "z-tag.A | [at | bl-tag.O]", open: "z-tag.A | g-openness", exists: "z-tag.A | v-exist", burns: "d-tag.O | v-burn", sits: "z-tag.A | v-sit", asleep: "z-tag.A | g-sleep", hidden: "z-tag.A | g-concealment" };
/** A goal as a line: `guard holds bell`, `not door open`, and several joined by a comma. */
const goalOf = (text: string): Goal[] =>
  text.split(", ").map((one) => {
    const words = one.replace(/^not /, "").split(" ");
    const word = words.find((w) => w in SAID) as keyof typeof SAID;
    const kind = kinds.find((k) => k.gloss === SAID[word]);
    assert.ok(kind, `${text}: no kind of fact is ${SAID[word]}`);
    return { kind, of: words.filter((w) => w !== word), so: !one.startsWith("not ") };
  });

const planned = (copy: TrialCopy, goal: readonly Goal[], limit?: number): Promise<Searched> =>
  search({ copy, goal: goal.map(({ kind, of, so }) => ({ says: kind.says, of: of.map(thingOf), so })), tools: manifest.functions, rules, doer: () => thingOf(PLAYER), asking: { tables }, ...(limit === undefined ? {} : { limit }) });
const worldOf = (things: readonly ThingSpec[]): World => buildWorld({ ...SANDBOX, things: [...things] }, lex, lex.root("conjure"));

/** The copy of a world, with what a thing to be made there is like. */
function firstOf(world: World, made?: string): TrialCopy {
  const copy = copyOf(world, lex, kinds, rules);
  if (made === undefined) return copy;
  const later = structuredClone(world);
  const { object } = done({ ...act("make", PLAYER), word: made }, later);
  return revise(copy, introduced(later, lex, kinds, rules, object!), rules).copy;
}

const here = { room: "hall" };
const there = { room: "study" };
const guard: ThingSpec = { id: "guard", thing: "guard", place: here, talks: true };
const teacher: ThingSpec = { id: "teacher", thing: "teach", place: there, talks: true };
const door: ThingSpec = { id: "door", thing: "door", place: here, joins: ["hall", "study"], state: ["closed"] };

/** Small worlds, how many calls the walk goes to, and each goal with the fewest calls to it; `made` is the noun of a thing, *e1*, that can be made there. */
const WORLDS: Record<string, { things: ThingSpec[]; most: number; made?: string; goals: Record<string, number | "none"> }> = {
  "a shut door between two people": {
    things: [guard, teacher, door, { id: "bell", thing: "bell", place: here }],
    most: 4,
    goals: {
      "player holds bell": 1,
      "guard holds bell": 2,
      "guard holds bell, player in study": 4,
      "teacher holds bell": 4,
      "teacher sees bell": 3,
      "bell in study": 3,
      "not bell in hall": 1,
      "player in study": 2,
      "player sits, player in study": 3,
      "door open, not bell exists": 2,
      "not player in hall": 2,
      "guard holds teacher": "none",
      "guard in study": "none",
      "not door open": 0,
      "teacher asleep": "none",
      "not guard exists": "none",
    },
  },
  "what a box holds": {
    things: [guard, { id: "box", thing: "box", place: here, state: ["closed"] }, { id: "cookie", thing: "cookie", place: { in: "box" } }, { id: "money", thing: "money", place: { heldBy: PLAYER } }],
    most: 3,
    goals: {
      "player holds cookie": 2,
      "guard holds cookie": 3,
      "not cookie exists": 2,
      "not cookie exists, not box exists": 2,
      "guard holds money": 1,
      "guard holds money, guard holds cookie": "none",
      "guard sees cookie": 1,
      "not cookie at box": 1,
      "guard holds box": 2,
      "cookie in money": "none",
    },
  },
  "a hidden book that only the guard knows of": {
    things: [{ ...guard, knows: ["book"] }, { id: "magnifier", thing: "magnify", place: here }, { id: "book", thing: "book", place: here, state: ["hidden"] }],
    most: 4,
    goals: { "player sees book": 3, "not book hidden": 3, "player holds book": 4, "book burns": 4, "guard holds book": "none", "not book hidden, guard holds magnifier": 4 },
  },
  "a hidden book, and a magnifier to be made": {
    things: [{ ...guard, knows: ["book"] }, { id: "book", thing: "book", place: here, state: ["hidden"] }],
    most: 5,
    made: "magnify",
    goals: { "e1 exists": 1, "player holds e1": 2, "guard holds e1": 3, "player holds book": 5, "e1 in study": "none" },
  },
  "one step that several needs wait for": {
    things: [{ ...guard, place: there }, { ...door, state: ["open"] }, { id: "box", thing: "box", place: there, state: ["open"] }],
    most: 3,
    goals: { "player in study, guard holds box": 3, "guard holds box": 3, "guard holds box, box in hall": "none" },
  },
  "a step that ends what a later one needs": {
    things: [{ id: "wood", thing: "wood", place: here }, { id: "table", thing: "table", place: here }, { id: "drink", thing: "drink", place: { at: "table" } }],
    most: 3,
    goals: { "wood burns": 1, "wood burns, not wood exists": 2, "not drink exists, wood burns": 2, "not table exists, player holds drink": 2, "not table exists, not drink exists": 2, "player holds drink, not drink exists": "none" },
  },
};

/** What each result of a tool is asked of in the sandbox, by its line; a result that another line states too is asked once. */
const RESULTS: Record<string, string> = {
  "find.gives-seen": "player cookie",
  "tell.gives": "guard player",
  "tell.gives-known": "player book",
  "give.gives": "guard magnifier",
  "open.gives": "box",
  "burn.gives": "wood",
  "sit.gives": "player",
  "write.gives": "bell",
  "peek.gives": "player table",
  "sleep.gives-asleep": "player",
  "sleep.gives-lying": "player",
  "pour.gives-out": "chair",
  "grow.gives": "bell",
  "make.gives": "e1",
  "make.gives-here": "player study",
  "unmake.gives": "bell",
};
/** The tools looked at for a goal in the room one is in: what it takes, and what it takes to see it. */
const FEW = 4;
/** Goals of the sandbox in the other room, where *go*, *walk* and *run* are three tools for one step, and the most tools looked at for each. */
const FAR: Record<string, number> = { "player in study": 4, "guard holds seedling": 7, "teacher holds bell": 8 };

describe("the planner's search in the wizard's world", () => {
  for (const [name, { things, most, made, goals }] of Object.entries(WORLDS))
    it(`finds a plan where a walk over every call does, and none shorter: ${name}`, async () => {
      const world = worldOf(things);
      const copy = firstOf(world, made);
      const all = Object.keys(goals).map(goalOf);
      const { least } = walk(world, all, most, made);
      const found = await Promise.all(all.map((goal) => planned(copy, goal, most)));
      const said = (way: number | undefined): number | "none" => way ?? "none";
      const lines = Object.keys(goals).map((goal, i) => {
        const one = found[i]!;
        assert.ok(one.kind === "plans" || one.kind === "none", `${goal}: ${one.kind}`);
        return [goal, { walked: said(least[i]), planned: said(one.kind === "plans" ? one.plans[0]!.length : undefined) }];
      });
      assert.deepEqual(Object.fromEntries(lines), Object.fromEntries(Object.entries(goals).map(([goal, n]) => [goal, { walked: n, planned: n }])));
    });

  it("looks at few tools for each kind of result that a tool states", async () => {
    const copy = firstOf(worldOf(SANDBOX.things.map((t) => (t.id === "chair" ? { ...t, state: ["burning"] } : t.id === "wood" ? { ...t, place: here } : t))), "magnify");
    const stated = new Map(manifest.functions.flatMap((f) => f.record.gives.map((g) => [clausesOf(g.result)!.map((c) => `${c.so} ${c.says.key}`).join(), g] as const)));
    assert.deepEqual(Object.keys(RESULTS).sort(), [...stated.values()].map((g) => g.entry.label).sort());
    const looked: Record<string, string[]> = {};
    for (const { entry, result } of stated.values()) {
      const of = RESULTS[entry.label]!.split(" ");
      const tags = [...new Set(clausesOf(result)!.flatMap((c) => c.of.map((slot) => (slot as { tag: ActionTag }).tag)))];
      const goal = clausesOf(result)!.map(({ says, of: slots, so }) => ({ says, of: slots.map((slot) => thingOf(of[tags.indexOf((slot as { tag: ActionTag }).tag)]!)), so }));
      const found = await search({ copy, goal, tools: manifest.functions, rules, doer: () => thingOf(PLAYER), asking: { tables } });
      looked[entry.label] = [...found.looked.keys()].map((t) => t.name);
    }
    assert.deepEqual(Object.entries(looked).filter(([, tools]) => tools.length > FEW), []);
    // The wizard never falls asleep, and is not sitting.
    assert.deepEqual(Object.keys(looked).filter((label) => !looked[label]!.length), ["sleep.gives-asleep", "sleep.gives-lying"]);
    for (const [goal, most] of Object.entries(FAR)) {
      const found = await planned(copy, goalOf(goal));
      assert.ok(found.kind === "plans" && found.looked.size <= most, `${goal}: ${[...found.looked.keys()].map((t) => t.name).join(", ")}`);
    }
  });

  it("has goals enough, some that nothing brings about, and some of four calls or more", () => {
    const all = Object.values(WORLDS).flatMap(({ goals }) => Object.values(goals));
    assert.ok(all.length >= 30 && all.includes("none") && all.some((n) => n !== "none" && n >= 4));
  });
});
