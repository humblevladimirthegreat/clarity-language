/**
 * Small wizard's worlds with goals to plan for, each with the fewest calls to it, for the tests of the planner over the
 * game (docs/meta/plan-planner.md#world).
 */
import { invariant } from "../assert.js";
import { revise, type TrialCopy } from "../plan/trial-copy.js";
import { worldManifest } from "./application.js";
import { buildApplicationData } from "./build.js";
import { buildWorld, PLAYER, SANDBOX, type ThingSpec } from "./scene.js";
import { copyOf, introduced, kindsOf } from "./test-copy.js";
import { act, done, lex, rules, tables, type Goal } from "./test-walk.js";
import type { World } from "./types.js";

export const manifest = worldManifest(buildApplicationData(), tables);
export const kinds = kindsOf(lex, [...SANDBOX.rooms.map((r) => r.thing), ...SANDBOX.things.map((t) => t.thing), "conjure"].map((concrete) => lex.root(concrete)), tables);

/** The kinds of fact that the goals here are about, by a short name. */
export const SAID = { holds: "z-tag.A | d-tag.O | v-hold", sees: "z-tag.A | d-tag.O | v-see", in: "z-tag.A | [in | bl-tag.O]", at: "z-tag.A | [at | bl-tag.O]", open: "z-tag.A | g-openness", exists: "z-tag.A | v-exist", burns: "d-tag.O | v-burn", sits: "z-tag.A | v-sit", asleep: "z-tag.A | g-sleep", hidden: "z-tag.A | g-concealment" };
/** A goal as a line: `guard holds bell`, `not door open`, and several joined by a comma. */
export const goalOf = (text: string): Goal[] =>
  text.split(", ").map((one) => {
    const words = one.replace(/^not /, "").split(" ");
    const word = words.find((w) => w in SAID) as keyof typeof SAID;
    const kind = kinds.find((k) => k.gloss === SAID[word]);
    invariant(kind, () => `${text}: no kind of fact is ${SAID[word]}`);
    return { kind, of: words.filter((w) => w !== word), so: !one.startsWith("not ") };
  });

export const worldOf = (things: readonly ThingSpec[]): World => buildWorld({ ...SANDBOX, things: [...things] }, lex, lex.root("conjure"));

/** The copy of a world, with what a thing to be made there is like. */
export function firstOf(world: World, made?: string): TrialCopy {
  const copy = copyOf(world, lex, kinds, rules);
  if (made === undefined) return copy;
  const later = structuredClone(world);
  const { object } = done({ ...act("make", PLAYER), word: made }, later);
  return revise(copy, introduced(later, lex, kinds, rules, object!), rules).copy;
}

export const here = { room: "hall" };
const there = { room: "study" };
const guard: ThingSpec = { id: "guard", thing: "guard", place: here, talks: true };
const teacher: ThingSpec = { id: "teacher", thing: "teach", place: there, talks: true };
const door: ThingSpec = { id: "door", thing: "door", place: here, joins: ["hall", "study"], state: ["closed"] };

/** Small worlds, how many calls the walk goes to, and each goal with the fewest calls to it; `made` is the noun of a thing, *e1*, that can be made there. */
export const WORLDS: Record<string, { things: ThingSpec[]; most: number; made?: string; goals: Record<string, number | "none"> }> = {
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
