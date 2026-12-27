/**
 * Acts on a world with no session (docs/meta/plan-planner.md#world): one act done as the game does it, and a plain walk
 * over every sequence of the player's calls, which holds the planner's answers to the game. Only tests walk: it tries
 * everything, and knows nothing of what a description says.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { isRules, readActions, type ActionRecord, type ActionTag, type Tagged } from "../interpret/actions.js";
import { emptyLog } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { Step } from "../plan/look-ahead.js";
import { rulesOf } from "../plan/trial-copy.js";
import { buildGameData } from "./build.js";
import { newCtx } from "./context.js";
import { createEngine } from "./engine.js";
import { placeHook } from "./generate.js";
import { gameLexicon } from "./lexicon.js";
import { knownTo, entity, isRoom } from "./world.js";
import { clauseTruth, isSo, ROOM } from "./live.js";
import { PLAYER } from "./scene.js";
import { thingOf, type Kind } from "./test-copy.js";
import type { EntityId, World } from "./types.js";
import { HANDLERS, outOfSight, type Doing, type Handler } from "./verbs.js";

export const tables = loadDefaultTables();
export const lex = gameLexicon(tables);
const described = readActions(readFileSync(new URL("../interpret/fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);
/** The description of each act, by its name. */
export const acts: ReadonlyMap<string, ActionRecord> = new Map(described.filter((r) => !isRules(r) && r.gives.length && HANDLERS[lex.concrete(r.verb!)]).map((r) => [r.name, r]));
export const rules = rulesOf(described, tables);
const data = buildGameData(tables);
const { gen, progress } = createEngine(tables, data);

export const [A, O, E] = [VOWEL.open, VOWEL.back, VOWEL.front];

/** An act and who and what is in it, by the tags of its description; `word` is the noun of what it makes or says. */
export type Act = { name: string; fill: Tagged<EntityId>; word?: string };
export const show = ({ name, fill }: Act): string => `${name}(${Object.values(fill).join(", ")})`;
export const act = (name: string, a: EntityId, o?: EntityId, e?: EntityId): Act => ({ name, fill: { [A]: a, ...(o ? { [O]: o } : {}), ...(e ? { [E]: e } : {}) } });
export const stepOf = ({ name, fill }: Act): Step => ({ act: acts.get(name)!, things: Object.fromEntries(Object.entries(fill).map(([tag, id]) => [tag, thingOf(id)])) });

/** What the *make* handler reads what to make from. */
const making = new Map<string, Doing["reading"]>();
function makes(word: string): Doing["reading"] {
  const spelled = spellGloss(`z-speaker | d-${word} | v-construct`, tables);
  assert.ok("text" in spelled);
  if (!making.has(word)) making.set(word, readText(spelled.text, tables)[0]!);
  return making.get(word);
}

const handlerOf = (name: string): Handler => HANDLERS[lex.concrete(acts.get(name)!.verb!)]!;
const isMaking = (name: string): boolean => handlerOf(name).patientScope === "create";
/** An act as its handler takes it. */
function partsOf({ name, fill, word }: Act): Omit<Doing, "ctx"> {
  const { verb, roles } = acts.get(name)!;
  const { [A]: actor, [O]: patient, [E]: other } = fill;
  const toRoom = roles.some((r) => r.tag === E && !("role" in r.place));
  return {
    verb: verb!,
    actor: actor!,
    ...(isMaking(name) ? { reading: makes(word!)! } : word !== undefined ? { topic: lex.root(word) } : patient ? { patient } : {}),
    ...(other ? (toRoom ? { place: { hook: placeHook("toward"), landmark: other } } : { recipient: other }) : {}),
  };
}
/** Whether the doer sees all that an act is about; a thing to be made is not there to be seen. */
const isInSight = (world: World, one: Act): boolean => isMaking(one.name) || outOfSight(world, one.fill[A]!, handlerOf(one.name), partsOf(one)) === undefined;

/** The act done in a world: how it came out, and what it made or paid with. */
export function done(one: Act, world: World): { outcome: string; object: EntityId | undefined } {
  const ctx = newCtx({ world, lex, gen, gateData: data.gate, progress, tables, logged: () => emptyLog({ window: 0 }) });
  const outcome = isInSight(world, one) ? handlerOf(one.name).run({ ctx, ...partsOf(one) }) : "refused";
  return { outcome, object: [...ctx.told.values()][0]?.referents?.roles[ROLE.object] };
}

/** Something to be so, or not: a kind of fact, and who and what it is asked of. */
export type Goal = { kind: Kind; of: readonly EntityId[]; so: boolean };
/** Whether it is so; of a thing not made yet, nothing is. */
export const holds = (world: World, { kind, of, so }: Goal): boolean => (of.every((id) => world.entities[id]) ? clauseTruth({ world, lex, gameView: kind.own }, kind.claim, Object.fromEntries(kind.tags.map((tag, i) => [tag, of[i]]))) : "no") === (so ? "yes" : "no");

/** Every call that the player could make in a world, whatever a description needs. `made`: the noun of a thing that can be made here, once. */
function* callsIn(world: World, made?: string): Generator<Act> {
  const all = Object.values(world.entities);
  for (const [name, { calls, verb }] of acts) {
    if (isMaking(name)) {
      if (made !== undefined && world.nextId === 1) yield { name, fill: { [A]: PLAYER }, word: made };
      continue;
    }
    const isSaid = verb === lex.root("speech");
    for (const { roles, reading } of calls) {
      const tags = roles.flatMap((r) => r.tag ?? []);
      if (!tags.includes(A) || reading.frames.some((f) => f.content?.length)) continue;
      const fits = (tag: ActionTag): EntityId[] => all.filter((e) => e.id !== PLAYER && isRoom(e) === (roles.find((r) => r.tag === tag)?.kind === lex.root(ROOM))).map((e) => e.id);
      for (const fill of tags.reduce<Tagged<EntityId>[]>((some, tag) => (tag === A ? some : some.flatMap((had) => fits(tag).filter((id) => !Object.values(had).includes(id)).map((id) => ({ ...had, [tag]: id })))), [{ [A]: PLAYER }]))
        if (roles.every((r) => !r.tag || !r.kind || isSo({ world, lex }, fill[r.tag]!, r.term) === "yes")) yield { name, fill, ...(isSaid && tags.includes(O) ? { word: lex.concrete(entity(world, fill[O]!).root) } : {}) };
    }
  }
}

/** A thing grown again may drop from the hand, which no line says (trial-copy.test.ts), so the walk grows each thing once. */
const isUnlined = (world: World, { name, fill }: Act): boolean => name === "grow" && entity(world, fill[O]!).growth > 0;

/** What a world is, as far as an act can change it. */
const stateOf = ({ entities }: World): string => JSON.stringify(Object.values(entities).map(({ id, place, state, growth, knows, returnsIn }) => [id, place, [...state].sort(), growth, knows, returnsIn]));

/** What a walk found: the fewest calls to each goal, or none, and with `whole` whether every state there is was seen. */
export type Walked = { least: (number | undefined)[]; whole: boolean; states: number };

/** A standing instruction as a count that a walk keeps: what it is after an act, or undefined where the act may not be done, and whether all that is asked for is done. */
export type Keeping = { next: (had: number, one: Act, before: World, after: World) => number | undefined; isClear: (had: number) => boolean };

/**
 * Every sequence of up to `most` calls, over the game itself, for goals of one thing or more together; two that lead to
 * one state are walked on as one. It ends once each goal was reached. With `keeps`, only those that keep an instruction.
 */
export function walk(start: World, goals: readonly (readonly Goal[])[], most: number, made?: string, keeps: Keeping = { next: () => 0, isClear: () => true }): Walked {
  type At = { world: World; had: number };
  const isOver = ({ world, had }: At, goal: readonly Goal[]): boolean => keeps.isClear(had) && goal.every((g) => holds(world, g));
  const keyOf = ({ world, had }: At): string => `${had} ${stateOf(world)}`;
  const first: At = { world: start, had: 0 };
  const least: (number | undefined)[] = goals.map((g) => (isOver(first, g) ? 0 : undefined));
  const seen = new Set([keyOf(first)]);
  let now = [first];
  for (let calls = 1; calls <= most && now.length && least.includes(undefined); calls++) {
    const next: At[] = [];
    for (const { world, had } of now)
      for (const one of callsIn(world, made)) {
        if (isUnlined(world, one) || !isInSight(world, one)) continue;
        const after = structuredClone(world);
        if (done(one, after).outcome !== "ok") continue;
        // The log is what remembers an answer, and the walk keeps none.
        const { [E]: listener } = one.fill;
        if (one.word !== undefined && listener) {
          const told = knownTo(world, listener).filter((e) => e.root === lex.root(one.word!)).map((e) => e.id);
          const player = entity(after, PLAYER);
          player.knows = [...new Set([...(player.knows ?? []), ...told])].sort();
        }
        const kept = keeps.next(had, one, world, after);
        if (kept === undefined) continue;
        const to: At = { world: after, had: kept };
        const key = keyOf(to);
        if (seen.has(key)) continue;
        seen.add(key);
        next.push(to);
        goals.forEach((g, i) => (least[i] ??= isOver(to, g) ? calls : undefined));
      }
    now = next;
  }
  return { least, whole: !now.length, states: seen.size };
}
