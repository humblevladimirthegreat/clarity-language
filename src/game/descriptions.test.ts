/**
 * Each verb handler against its action description (wizard-game.md#descriptions). The worlds are small ones built from
 * the record: a doer, a thing and a receiver of each sort, in each state a need may ask about, here or in the other room.
 * The host says which needs hold in a world. Where all do, the handler must succeed and what the act gives must then hold;
 * where one alone fails, the game must refuse and change nothing. A trial copy of the world (plan-planner.md#world) must
 * say the same of the needs, and after the act of everything the host can answer, so an act that changes what its
 * description does not say fails here; the changes no line can say yet are in trial-copy.test.ts, each with why.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, describe, it } from "node:test";

import { EVERY_CASE_ENV } from "../../scripts/lib/every-case.js";
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { isRules, readActions, tagAt, tagsIn, waysOf, type ActionCall, type ActionRecord, type ActionTag, type Tagged } from "../interpret/actions.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import type { Bound } from "../interpret/host.js";
import { emptyLog } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { warmSolver } from "../interpret/solve-warm.js";
import type { Reading, Term } from "../interpret/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { needsOf, played } from "../plan/look-ahead.js";
import { revise, rulesOf, type TrialCopy } from "../plan/trial-copy.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { buildGameData } from "./build.js";
import { newCtx, type Ctx } from "./context.js";
import { createEngine } from "./engine.js";
import { placeHook } from "./generate.js";
import { createGameHost } from "./host.js";
import { gameLexicon } from "./lexicon.js";
import { clauseTruth, isSo, type Truth } from "./live.js";
import { knowsPlaceOf } from "./memory.js";
import { buildWorld, PLAYER, type SceneSpec, type ThingSpec } from "./scene.js";
import { copyOf, differences, introduced, kindsOf, thingOf } from "./test-copy.js";
import type { EntityId, World } from "./types.js";
import { HANDLERS, outOfSight, type Doing } from "./verbs.js";
import { entity, knownTo, sees } from "./world.js";

const tables = loadDefaultTables();
const lex = gameLexicon(tables);
const index = bareGlossIndex(tables);
const described = readActions(readFileSync(new URL("../interpret/fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);
/** A query answers and does nothing, so it has no handler to hold to its record (application.test.ts tests what it says), and a rule is no act. */
const records = described.filter((r) => !isRules(r) && (r.gives.length || !r.yields.length));
let data: ReturnType<typeof buildGameData>;
let engine: ReturnType<typeof createEngine>;
before(warmSolver);
before(() => {
  data = buildGameData(tables);
  engine = createEngine(tables, data);
});

const rules = rulesOf(described, tables);

/** Who and what stands for the record's A, O and E. */
type Fill = Tagged<EntityId>;
type Check = { why: string; holds: (ctx: Ctx, fill: Fill) => boolean };

const [A, O, E] = [VOWEL.open, VOWEL.back, VOWEL.front];

const knows = (ctx: Ctx, who: EntityId, id: EntityId): boolean => sees(ctx.world, who, id) || knowsPlaceOf(ctx, who, id);

/** The needs and results the host cannot say, each with why, and what the game keeps that says it. */
const UNSAID: Record<string, Check> = {
  "find.needs-known": { why: "what a character knows is their view of the log, no state of the world", holds: (ctx, f) => knowsPlaceOf(ctx, f[A]!, f[O]!) },
  "find.gives-known": { why: "as find.needs-known", holds: (ctx, f) => knownTo(ctx.world, f[A]!).some((e) => e.id === f[O]) },
  "tell.needs-known": { why: "as find.needs-known, or they see it", holds: (ctx, f) => knows(ctx, f[E]!, f[O]!) },
  "tell.gives-known": { why: "as tell.needs-known", holds: (ctx, f) => knows(ctx, f[A]!, f[O]!) },
  "tell.gives": {
    why: "hearing is no state or act of the game; the log says who had the event, and only a talking character has a log",
    holds: (ctx, f) => !entity(ctx.world, f[E]!).talks || [...ctx.told.values()].some((t) => t.witnesses?.some((w) => w.party === f[E])),
  },
  "eat.needs-spare": { why: "what a quest needs is the game's own mark, which no character knows of", holds: (ctx, f) => !entity(ctx.world, f[O]!).critical?.length },
  "unmake.needs-spare": { why: "as eat.needs-spare", holds: (ctx, f) => !entity(ctx.world, f[O]!).critical?.length },
};

/** Results the host says from the report of the act alone, and what must have changed in the world too. */
const CHANGED: Record<string, (now: World, was: World, fill: Fill) => boolean> = {
  "grow.gives": (now, was, f) => entity(now, f[O]!).growth > entity(was, f[O]!).growth,
};

/** Needs that never fail alone, and the need that fails with them: the handler asks both, each with a refusal of its own. */
const NEVER_ALONE: Record<string, { why: string; fails: string }> = {
  "carry.needs-inanimate": { why: "nothing alive can be carried", fails: "carry.needs-able" },
  "carry.needs-size": { why: "nothing big can be carried", fails: "carry.needs-able" },
  "find.needs-thing": { why: "the game says of no room that it is in one, itself least of all", fails: "find.needs-room" },
  "burn.needs-inanimate": { why: "nothing alive can burn", fails: "burn.needs-able" },
};

/** Calls the game cannot play yet, each with why. */
const UNPLAYED: Record<string, string> = {
  "tell.call-that": "the game reads no clause in a role, so a told claim is beyond it",
  "tell.call-to": "the game reads no clause in a role, so a told command is beyond it",
};

/** What may be acted on: its place is the room, a box there that is shut, or the hand of the doer or of someone else. */
const THINGS: Record<string, Omit<ThingSpec, "id" | "place"> & { held?: "doer" | "other"; shutIn?: true }> = {
  bell: { thing: "bell" },
  "own bell": { thing: "bell", held: "doer" },
  "another's bell": { thing: "bell", held: "other" },
  "hidden book": { thing: "book", state: ["hidden"] },
  table: { thing: "table" },
  "book in a shut box": { thing: "book", shutIn: true },
  "hidden table": { thing: "table", state: ["hidden"] },
  "shut box": { thing: "box", state: ["closed"] },
  "open box": { thing: "box", state: ["open"] },
  cookie: { thing: "cookie" },
  "needed cookie": { thing: "cookie", critical: ["a-quest"] },
  drink: { thing: "drink" },
  water: { thing: "water" },
  wood: { thing: "wood" },
  "burning wood": { thing: "wood", state: ["burning"] },
  speech: { thing: "speech" },
  "mute person": { thing: "teach" },
  "talking person": { thing: "teach", talks: true },
};
/** The room that the doer is in, which every act but a search takes for no thing at all. */
const HERE = "the room";
/** Who or what an act may go to; the doer too. */
const RECEIVERS: Record<string, Omit<ThingSpec, "id" | "place">> = {
  "awake person": { thing: "guard", talks: true },
  "sleeping person": { thing: "guard", talks: true, state: ["asleep"] },
  "mute person": { thing: "guard" },
  dog: { thing: "dog" },
  "burning chair": { thing: "chair", state: ["burning"] },
};
/** What else a need may ask about: each world has all of these, or all but one. */
const ALL = { magnifier: true, money: true, knows: true, doorOpen: true, elsewhere: true, wayThere: true, thingHere: true, receiverHere: true };
const SETTINGS = [ALL, ...Object.keys(ALL).map((off) => ({ ...ALL, [off]: false }))];

type Case = { doer: EntityId | undefined; thing: string | undefined; receiver: string | undefined; setting: typeof ALL };

/** The small world of a case, and who stands for A, O and E in it. */
function build({ doer, thing, receiver, setting }: Case, toRoom: boolean): { world: World; fill: Fill } {
  const here = setting.elsewhere ? "hall" : "study";
  const holder = doer ?? PLAYER;
  const room = { room: here };
  const o = thing === undefined || thing === HERE ? undefined : THINGS[thing]!;
  const there = { room: setting.elsewhere ? "study" : "hall" };
  const { held, shutIn, ...what } = o ?? { thing: "" };
  const at = setting.thingHere ? room : there;
  const things: ThingSpec[] = [
    { id: "door", thing: "door", place: { room: "hall" }, joins: ["hall", "study"], state: [setting.doorOpen ? "open" : "closed"] },
    { id: "someone", thing: "nerd", talks: true, place: room, ...(setting.knows && thing ? { knows: ["thing"] } : {}) },
    { id: "cat", thing: "cat", place: room, ...(setting.knows && thing ? { knows: ["thing"] } : {}) },
    ...(setting.magnifier ? [{ id: "magnifier", thing: "magnify", place: { heldBy: holder } }] : []),
    ...(setting.money ? [{ id: "money", thing: "money", place: { heldBy: holder } }] : []),
    ...(o ? [{ ...what, id: "thing", place: held ? { heldBy: held === "doer" ? holder : holder === "cat" ? "someone" : "cat" } : shutIn ? { in: "case" } : at }] : []),
    ...(shutIn ? [{ id: "case", thing: "box", place: at, state: ["closed" as const] }] : []),
    ...(receiver && receiver !== "doer" ? [{ ...RECEIVERS[receiver]!, id: "receiver", place: setting.receiverHere ? room : there, ...(setting.knows && thing ? { knows: ["thing"] } : {}) }] : []),
  ];
  const scene: SceneSpec = { start: here, rooms: [{ id: "hall", thing: "school" }, { id: "study", thing: "room" }, { id: "attic", thing: "bed" }], things };
  const world = buildWorld(scene, lex, lex.root("conjure"));
  if (setting.knows && thing) entity(world, PLAYER).knows = ["thing"];
  const goal = toRoom ? (setting.wayThere ? "study" : "attic") : receiver === "doer" ? holder : receiver && "receiver";
  return { world, fill: { ...(doer ? { [A]: doer } : {}), ...(o ? { [O]: "thing" } : thing ? { [O]: here } : {}), ...(goal ? { [E]: goal } : {}) } };
}

const ctxOf = (world: World): Ctx => newCtx({ world, lex, gen: engine.gen, gateData: data.gate, progress: engine.progress, tables, logged: () => emptyLog({ window: 0 }) });

const read = (gloss: string): Reading => readText(glossToAgeben(gloss, tables, index), tables)[0]!;
const nouns = new Map<string, Term>();
/** The noun a player would call an entity by. */
function nounOf(world: World, id: EntityId): Term {
  const name = id === PLAYER ? "speaker" : lex.concrete(entity(world, id).root);
  const term = nouns.get(name) ?? read(`z-${name} | v-sleep`).claim.roles.subject!;
  nouns.set(name, term);
  return term;
}

/** What the host answers when the player, who is there, is asked whether a result holds. */
function hostSays(ctx: Ctx, { ...reading }: Reading, fill: Fill): Truth {
  const { world } = ctx;
  const host = createGameHost(() => asked);
  const asked: Ctx = { ...ctx, world: { ...world, addressee: PLAYER }, named: [], about: new Map() };
  const idOf = (term: Term | undefined): EntityId | undefined => {
    const tag = term && tagAt(term);
    return tag && fill[tag];
  };
  const bound: Bound<EntityId> = {};
  const roles = { ...reading.claim.roles };
  for (const role of CLAIM_ROLES) {
    const term = roles[role];
    if (!term) continue;
    const id = idOf(term);
    bound[role] = id ? { kind: "one", entity: id } : host.refer(term, { reading, role, side: "query" } as Parameters<typeof host.refer>[1]);
    if (!id) continue;
    // The noun keeps the adjectives said of the tag (`zwor gelazem gul`).
    const noun = nounOf(world, id);
    roles[role] = "details" in term && term.details?.length ? ({ ...noun, details: term.details } as Term) : noun;
  }
  const details = reading.claim.details.map((d) => {
    const id = idOf(d.hosted);
    return id ? { ...d, hosted: nounOf(world, id) } : d;
  });
  const claim = { ...reading.claim, roles, details };
  // The hinge that makes a line a need or a result is no part of what is asked.
  const frames = reading.frames.filter((f) => f.family !== "hinge");
  const held = host.holds!(claim, bound, { ...reading, claim, frames }, undefined as never) as { holds: boolean }[];
  return held.length ? (held[0]!.holds ? "yes" : "no") : "unknown";
}

/** The labels the host had no answer for. */
const unsaid = new Set<string>();
function holds(label: string, said: Truth, ctx: Ctx, fill: Fill): boolean {
  if (said !== "unknown") return said === "yes";
  unsaid.add(label);
  const check = UNSAID[label];
  assert.ok(check, `the host cannot say whether ${label} holds: teach it to (live.ts), or name it in UNSAID with why`);
  return check.holds(ctx, fill);
}

/** Whether a call fills every tag of a line's act; a thing told to do it to itself has no doer. */
const filled = (act: Reading, fill: Fill): boolean => tagsIn(act).every((tag) => fill[tag] || (tag === A && !fill[A]));

/** The needs of a record that do not hold; what one asks of the doer it cannot ask of a thing that does it to itself. */
function failing(record: ActionRecord, ctx: Ctx, fill: Fill): string[] {
  const says = (clause: Reading, tags: Fill): Truth => clauseTruth(ctx, clause.claim, tags);
  const failed = record.needs.filter(({ entry, reading, condition, when }) => {
    if (!filled(reading, fill) || (!fill[A] && tagsIn(condition).includes(A))) return false;
    return waysOf(when, fill, Object.keys(ctx.world.entities), (clause, tags) => says(clause, tags) === "yes").some((tags) => !holds(entry.label, says(condition, tags), ctx, tags));
  });
  return failed.map((n) => n.entry.label);
}

/** Whether the solver is asked, and an act played on a copy, in every case, as the full check's `act-descriptions` does (docs/meta/full-check.md#checks). */
const every = !!process.env[EVERY_CASE_ENV];

/** Every case of a call; `fits`: each role is of the kind the call gives it. `unseen`: something it is about is out of the doer's sight. */
function* casesOf(sense: string, call: ActionCall): Generator<{ at: string; ctx: Ctx; fill: Fill; doing: Doing; fits: boolean; unseen: boolean }> {
  const handler = HANDLERS[sense]!;
  const role = (tag: ActionTag) => call.roles.find((r) => r.tag === tag);
  const toRoom = !!role(E) && !("role" in role(E)!.place);
  const doers = !role(A) ? [undefined] : handler.spell ? [PLAYER] : [PLAYER, "someone", ...(handler.creature ? ["cat"] : [])];
  for (const doer of doers)
    for (const thing of role(O) ? [...Object.keys(THINGS), ...(handler.patientScope === "search" ? [HERE] : [])] : [undefined])
      for (const receiver of role(E) && !toRoom ? [...Object.keys(RECEIVERS), "doer"] : [undefined])
        for (const setting of SETTINGS) {
          const { world, fill } = build({ doer, thing, receiver, setting }, toRoom);
          const ctx = ctxOf(world);
          const fits = call.roles.every((r) => !r.tag || !r.kind || isSo(ctx, fill[r.tag]!, r.term) === "yes");
          // What someone is asked about need not be there: they know of it or not.
          const topic = sense === "speech" && fill[O];
          const made = handler.patientScope === "create" && fill[O];
          const doing: Doing = {
            ctx,
            verb: lex.root(sense),
            ...(doer ? { actor: doer } : {}),
            ...(made ? { reading: read(`z-speaker | d-${THINGS[thing!]!.thing} | v-${sense}`) } : topic ? { topic: entity(world, topic).root } : fill[O] ? { patient: fill[O] } : {}),
            ...(toRoom ? { place: { hook: placeHook("toward"), landmark: fill[E]! } } : fill[E] ? { recipient: fill[E] } : {}),
          };
          const off = Object.entries(setting).flatMap(([name, on]) => (on ? [] : [`no ${name}`]));
          const unseen = !made && outOfSight(world, doer ?? PLAYER, handler, doing) !== undefined;
          // A thing told to do it to itself hears only who sees it, and no need is about who that is.
          if (unseen && !doer) continue;
          yield { at: [call.entry.label, doer ?? "itself", thing, receiver, ...off].filter(Boolean).join(", "), ctx, fill, doing, fits, unseen };
        }
}

const kinds = kindsOf(lex, [...new Set([...Object.values({ ...THINGS, ...RECEIVERS }).map((t) => t.thing), "school", "room", "bed", "door", "nerd", "cat", "magnify", "money", "conjure"])].map((concrete) => lex.root(concrete)), tables);

/** Who and what is in an act, as a copy names them. */
const thingsOf = (fill: Fill) => Object.fromEntries(Object.entries(fill).map(([tag, id]) => [tag, thingOf(id)]));

/** A copy of each world before an act: its needs and the act itself are held to the same one. */
const copies = new WeakMap<World, TrialCopy>();
function copyBefore(was: World): TrialCopy {
  const copy = copies.get(was) ?? copyOf(was, lex, kinds, rules);
  copies.set(was, copy);
  return copy;
}

/** What a copy of the world before an act says otherwise than the world after it, once the act is played on the copy. */
function unsaidChanges(record: ActionRecord, was: World, now: World, fill: Fill, object: EntityId | undefined): string[] {
  const made = record.name === "make" && object;
  const { copy, clashes } = revise(copyBefore(was), made ? introduced(now, lex, kinds, rules, made) : [], rules);
  const after = played(copy, { act: record, things: thingsOf({ ...fill, ...(made ? { [O]: made } : {}) }) }, rules);
  return [...[...clashes, ...after.clashes].map((c) => `${c.rule?.label} denies what the act changes`), ...differences(after.copy, now, lex, kinds)];
}

/** Each need that the solver, asked about a copy of the world, does not say holds or fails as it does. */
async function needsToldWrong(record: ActionRecord, was: World, fill: Fill, failed: readonly string[]): Promise<string[]> {
  const found = await needsOf(copyBefore(was), { act: record, things: thingsOf(fill) }, { tables });
  return found.flatMap(({ need, so }) => (so === (failed.includes(need.entry.label) ? "no" : "yes") ? [] : [`the copy says ${so} of ${need.entry.label}`]));
}

describe("verb descriptions", () => {
  it("every handler has one, and every one has a handler", () => {
    assert.deepEqual(described.flatMap((r) => r.gaps), []);
    assert.deepEqual(records.map((r) => lex.concrete(r.verb!)).sort(), Object.keys(HANDLERS).sort());
  });

  for (const record of records) {
    const sense = lex.concrete(record.verb!);
    it(`${record.name}: the handler does what its description says, and refuses when one need fails`, async () => {
      const alone = new Set<string>();
      const given = new Set<string>();
      const wrong: string[] = [];
      /** Cases that differ only in what no need asks about are played once. */
      const played = new Set<string>();
      /** The solver is asked in the first case of each call where all needs hold, and where each one fails; with every case to run, in all of them. */
      const asked = new Set<string>();
      /** An act is played on a copy in the first case of each doer, thing and receiver that it is done with; with every case to run, in all of them. */
      const copied = new Set<string>();
      for (const call of record.calls) {
        if (UNPLAYED[call.entry.label]) continue;
        for (const { at, ctx, fill, doing, fits, unseen } of casesOf(sense, call)) {
          const failed = failing(record, ctx, fill);
          for (const label of failed) if (NEVER_ALONE[label] && !failed.includes(NEVER_ALONE[label].fails)) wrong.push(`${at}: ${label} fails without ${NEVER_ALONE[label].fails}`);
          const key = `${at.split(", no ")[0]}: ${failed.join()}`;
          // A role of another kind than the call's promises nothing, but a need that fails must still be refused.
          if (failed.length > 1 || (!failed.length && !fits) || played.has(key)) continue;
          played.add(key);
          const was = structuredClone(ctx.world);
          const solved = `${call.entry.label} ${failed.join()}`;
          if (!asked.has(solved) || every) wrong.push(...(await needsToldWrong(record, was, fill, failed)).map((line) => `${at}: ${line}`));
          asked.add(solved);
          const outcome = unseen ? "refused" : HANDLERS[sense]!.run(doing);
          if (failed.length) {
            alone.add(failed[0]!);
            if (outcome !== "refused") wrong.push(`${at}: ${failed[0]} fails, and the handler says ${outcome}`);
            else assert.deepEqual(ctx.world, was, `${at}: refused, and the world changed`);
            continue;
          }
          if (outcome !== "ok") {
            wrong.push(`${at}: every need holds, and the handler says ${outcome}: ${JSON.stringify(ctx.lines.at(-1))}`);
            continue;
          }
          // A thing the act made, or the money it found, is what the event says it was done to.
          const object = [...ctx.told.values()][0]?.referents?.roles[ROLE.object];
          const after: Fill = { ...fill, ...(object ? { [O]: object } : {}) };
          const sorts = at.split(", no ")[0]!.split(", ").map((sort, i) => `${call.entry.label} ${i} ${sort}`);
          if (sorts.some((sort) => !copied.has(sort)) || every) for (const line of unsaidChanges(record, was, ctx.world, fill, object)) wrong.push(`${at}: ${line}`);
          for (const sort of sorts) copied.add(sort);
          for (const { entry, result, act, when } of record.gives)
            for (const tags of waysOf(when, after, Object.keys(was.entities), (clause, filled) => clauseTruth({ world: was, lex }, clause.claim, filled) === "yes")) {
              if (![...tagsIn(act), ...tagsIn(result)].every((tag) => tags[tag] || (tag === A && !doing.actor))) continue;
              given.add(entry.label);
              if (CHANGED[entry.label]?.(ctx.world, was, tags) === false) wrong.push(`${at}: ${entry.label} is told, but nothing changed`);
              if (!holds(entry.label, hostSays(ctx, result, tags), ctx, tags)) wrong.push(`${at}: ${entry.label} does not hold`);
            }
        }
      }
      assert.deepEqual(wrong, []);
      assert.deepEqual([...given].sort(), record.gives.map((g) => g.entry.label).sort(), "each result is checked");
      assert.deepEqual([...alone].sort(), record.needs.map((n) => n.entry.label).filter((label) => !NEVER_ALONE[label]).sort(), "each need fails alone in some world, or NEVER_ALONE says why not");
    });
  }

  it("the room one is in is refused to a search", () => {
    const call = records.find((r) => r.name === "find")!.calls[0]!;
    const outcomes = [...casesOf("magnify", call)].flatMap(({ at, doing }) => (at.includes(HERE) ? [HANDLERS["magnify"]!.run(doing)] : []));
    assert.deepEqual([...new Set(outcomes)], ["refused"]);
  });

  it("what the test names as an exception is still one", () => {
    const labels = new Set(records.flatMap((r) => [...r.calls, ...r.needs, ...r.gives].map((x) => x.entry.label)));
    for (const label of [...Object.keys(NEVER_ALONE), ...Object.keys(UNPLAYED), ...Object.keys(CHANGED)]) assert.ok(labels.has(label), label);
    assert.deepEqual([...unsaid].sort(), Object.keys(UNSAID).sort());
  });
});
