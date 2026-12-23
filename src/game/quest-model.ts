/**
 * A quest's model for the reachability check, built from the verb records (wizard-game.md#quest-models). A record with its
 * roles filled by the quest's things is an action: it can be done where its needs hold, and its results are what it
 * changes. A need is read by the host's own reading of live state (`truthNow`), so the two cannot disagree. What no
 * record says is here once: who may act on what in a turn (host.ts), a call, and a fire that burns down (engine.ts).
 */
import { invariant } from "../assert.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import type { ActionCall, ActionRecord, ActionTag } from "../interpret/actions.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import type { Bound, Referent } from "../interpret/host.js";
import { throughAntecedent } from "../interpret/match.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import type { GameLexicon } from "./lexicon.js";
import { abilityOf, deniedBy, DOER_STATES, EXISTS, HOLDING, isSo, KNOWS, placeDetails, qualitiesOf, stateNamed, THING_STATES, truthNow } from "./live.js";
import { whereIs } from "./memory.js";
import type { Model, ModelState } from "./reachability.js";
import { buildWorld, PLAYER, type SceneSpec } from "./scene.js";
import type { Entity, EntityId, EntityState, World } from "./types.js";
import { HANDLERS } from "./verbs.js";
import { absent, entity, has, isRoom, moveTo, roomOf, sees, setState, traits } from "./world.js";

/**
 * What a quest says of its model. Its facts are named as {@link Model.facts} gives them: `book` is where the book is (a
 * room, a thing, whoever holds it, or `gone`), `door.open` and `player.knows.book` are `yes` or absent, and `called` is
 * who the player called. A quest may add facts of its own (`told`).
 */
export type QuestModel = {
  start: SceneSpec;
  /** The things it is about, by their ids in the scene; the player and the rooms are always there. */
  about: readonly EntityId[];
  /** Actions no verb describes: the facts each asks for, and the facts of the quest's own that it sets. */
  own?: readonly { name: string; pre: ModelState; post: ModelState }[];
  goal: ModelState;
};

/** One state of a model: the world with only the quest's things in it, and the quest's own facts. */
export type Now = { world: World; own: ModelState };

type Test = (world: World) => boolean;
type Change = (world: World) => void;
/** Who and what fills a record's roles, by tag, and by root for a noun the record leaves untagged (*the door*). */
type Fill = { tags: Partial<Record<ActionTag, EntityId>>; nouns: ReadonlyMap<string, EntityId> };

const [A, O, E] = [VOWEL.open, VOWEL.back, VOWEL.front];

/** Results that leave nothing a later need could ask about, by the verb's concrete sense: hearing, writing, growing. */
const NO_TRACE = new Set(["ear", "write", "seedling"]);

const tagOf = (term: Term): ActionTag | undefined => {
  const own = (t: Term) => (t.kind === "pronoun" ? (t.values?.["tag"] as ActionTag | undefined) : undefined);
  return own(term) ?? own(throughAntecedent(term));
};
const termsOf = (claim: Claim): Term[] => [...CLAIM_ROLES.flatMap((role) => claim.roles[role] ?? []), ...claim.details.flatMap((d) => d.hosted ?? [])];

/** Whether the fill gives every tag of an act; a thing told to do it to itself has no doer. */
const fills = ({ tags }: Fill, act: Reading): boolean => termsOf(act.claim).every((term) => {
  const tag = tagOf(term);
  return !tag || !!tags[tag] || (tag === A && !tags[A]);
});

/** The states a claim asks about. */
function statesIn(claim: Claim, lex: GameLexicon): EntityState[] {
  const verb = deniedBy(claim.verb) ?? claim.verb;
  // *Can open* is what a thing is, not how it is now.
  const ofVerb = verb?.kind === "thing" && abilityOf(verb) === undefined ? (DOER_STATES[lex.concrete(verb.root)] ?? THING_STATES[lex.concrete(verb.root)]) : undefined;
  const words = qualitiesOf(claim).flatMap((q) => (q.kind === "list" ? q.members : [q]));
  return [...(ofVerb ? [ofVerb] : []), ...words.flatMap((w) => (w.kind === "thing" ? (stateNamed(lex, w) ?? []) : []))];
}

/** Whether a claim is about what a thing is or can be (*O can burn*), which no act changes. */
const isFixed = (claim: Claim, lex: GameLexicon): boolean => {
  const verb = deniedBy(claim.verb) ?? claim.verb;
  return !statesIn(claim, lex).length && !placeDetails(claim).length && (!verb || (verb.kind === "thing" && abilityOf(verb) !== undefined));
};

/** A copy to change: `setState` and `moveTo` write an entity's fields, never what a field holds. */
function copyOf(world: World): World {
  const entities: World["entities"] = {};
  for (const id in world.entities) entities[id] = { ...entity(world, id) };
  return { ...world, entities };
}

/**
 * A world with what no longer matters left out, so that states that play alike are one. Someone asleep or out of sight must
 * be called again, and knowing where a thing is matters only while it is hidden, since nothing hides one again.
 */
export function settle(world: World): World {
  const called = world.addressee;
  if (called && (has(world, called, "asleep") || !sees(world, world.player, called))) delete world.addressee;
  for (const e of Object.values(world.entities)) if (e.knows?.length) e.knows = e.knows.filter((id) => world.entities[id] && has(world, id, "hidden"));
  return world;
}

/** The scene's world with only `about`, the player, the rooms, and what those are at, in or held by. */
function smallWorld(scene: SceneSpec, about: readonly EntityId[], lex: GameLexicon): World {
  // The player by what they are, not by name: a description asks whether a doer is an animal or a person.
  const world = buildWorld(scene, lex, lex.root("conjure"));
  const kept = new Map<EntityId, Entity>();
  const keep = (id: EntityId): void => {
    if (kept.has(id)) return;
    kept.set(id, entity(world, id));
    keep(whereIs(world, id).landmark);
  };
  for (const id of [...scene.rooms.map((r) => r.id), PLAYER, ...about]) keep(id);
  return settle({ ...world, entities: Object.fromEntries(kept) });
}

/** Build a quest's model. Throws on a need or a result it cannot read, so that no part of a description is passed over. */
export function buildModel(quest: QuestModel, records: readonly ActionRecord[], lex: GameLexicon): Model<Now> {
  const start = smallWorld(quest.start, quest.about, lex);
  const things = [PLAYER, ...quest.about];
  const rooms = Object.values(start.entities).filter(isRoom);
  const own = quest.own ?? [];
  const actions: Model<Now>["actions"][number][] = [];
  /** The states a fact is kept of: those a rule of the game, a need, the goal, or an action of the quest's own asks about. */
  const asked = new Set<EntityState>(["hidden", "open", "asleep", "burning"]);
  for (const { condition, when } of records.flatMap((r) => r.needs)) for (const { claim } of [condition, ...(when ? [when] : [])]) for (const state of statesIn(claim, lex)) asked.add(state);

  const told = new Set(own.flatMap(({ post }) => Object.keys(post)));
  const known = new Set([...things, "called"]);
  for (const key of told) invariant(!known.has(key.split(".")[0]!), () => `the quest's own action sets ${key}, which is the world's to say`);
  for (const key of [...own.flatMap(({ pre }) => Object.keys(pre)), ...Object.keys(quest.goal)]) {
    const [id, state] = key.split(".");
    invariant(told.has(key) || known.has(id!), () => `${key} is no fact of the quest's things, nor one its own actions set`);
    if (state && state !== "knows") asked.add(state as EntityState);
  }

  /** The entities a word of a record may stand for. */
  const meant = (world: World, term: Term, { tags, nouns }: Fill): EntityId[] => {
    const tag = tagOf(term);
    if (tag) return tags[tag] ? [tags[tag]] : [];
    invariant(term.kind === "thing", () => `a verb description names someone or something by a ${term.kind}, which a quest model cannot read`);
    const noun = nouns.get(term.root);
    return noun ? [noun] : Object.values(world.entities).flatMap((e) => (e.root === term.root && !absent(world, e.id) ? [e.id] : []));
  };

  /** Whether a claim of a record holds; one that names a kind (*a magnifier*) holds when it does of any such thing. */
  function holds(world: World, claim: Claim, fill: Fill, label: string): boolean {
    let bounds: Bound<EntityId>[] = [{}];
    for (const role of CLAIM_ROLES) {
      const term = claim.roles[role];
      if (!term) continue;
      const ids = meant(world, term, fill);
      const to: Referent<EntityId>[] = ids.length ? ids.map((id) => ({ kind: "one", entity: id })) : [{ kind: "none" }];
      bounds = bounds.flatMap((bound) => to.map((referent) => ({ ...bound, [role]: referent })));
    }
    return bounds.some((bound) => {
      const said = truthNow({ world, lex, gameView: true }, claim, bound, (term) => meant(world, term, fill)[0]);
      invariant(said !== "unknown", () => `a quest model cannot tell whether ${label} holds: teach live.ts to`);
      return said === "yes";
    });
  }

  /** What makes a result so; undefined when it changes no fact. */
  function bringing({ claim, frames }: Reading, fill: Fill, label: string): Change | undefined {
    // *Has seen* is a memory, which no need asks about.
    if (frames.some((f) => f.family === "phase")) return undefined;
    const one = (term: Term | undefined): EntityId => {
      const ids = term ? meant(start, term, fill) : [];
      invariant(ids.length === 1, () => `the result ${label} is about ${ids.length} things, not one`);
      return ids[0]!;
    };
    const { subject, object } = { subject: claim.roles[ROLE.subject], object: claim.roles[ROLE.object] };
    const changes: Change[] = [];
    /** Whether a thing is hidden at the start: finding any other changes nothing, nor does knowing where it is ({@link settle}). */
    const hidden = (id: EntityId): boolean => has(start, id, "hidden");
    const set = (id: EntityId, state: EntityState, on: boolean): void => {
      invariant(state !== "hidden" || !on, () => `the result ${label} hides something, which settle takes no act to do`);
      if (state === "hidden" ? !hidden(id) : state !== "gone" && !asked.has(state)) return;
      changes.push((world) => {
        setState(world, id, state, on);
        if (state === "open") setState(world, id, "closed", !on);
      });
    };
    for (const quality of qualitiesOf(claim)) {
      const word = deniedBy(quality) ?? quality;
      const state = word.kind === "thing" ? stateNamed(lex, word) : undefined;
      invariant(state, () => `the result ${label} is no state a quest model can bring about`);
      set(one(subject), state, word === quality);
    }
    for (const place of placeDetails(claim)) {
      const [id, room] = [one(subject), one(place.hosted)];
      invariant(isRoom(entity(start, room)), () => `the result ${label} moves something to a place that is no room`);
      changes.push((world) => moveTo(world, id, { rel: "room", room }));
    }
    const verb = deniedBy(claim.verb) ?? claim.verb;
    if (verb) {
      invariant(verb.kind === "thing", () => `the result ${label} has no plain verb`);
      const concrete = lex.concrete(verb.root);
      const on = verb === claim.verb;
      if (NO_TRACE.has(concrete)) return undefined;
      if (DOER_STATES[concrete]) set(one(subject), DOER_STATES[concrete], on);
      else if (THING_STATES[concrete]) set(one(object), THING_STATES[concrete], on);
      else if (concrete === EXISTS && !on) set(one(subject), "gone", true);
      else if (HOLDING.has(concrete) && on) {
        const [by, id] = [one(subject), one(object)];
        changes.push((world) => moveTo(world, id, { rel: "held", by }));
      } else if (concrete === KNOWS && verb.head.ending === ENDING.abstract && on) {
        const [who, id] = [one(subject), one(object)];
        if (hidden(id)) changes.push((world) => {
          const e = entity(world, who);
          e.knows = [...new Set([...(e.knows ?? []), id])];
        });
      } else if (concrete === "eye" && on) set(one(object), "hidden", false);
      else invariant(false, () => `the result ${label} is nothing a quest model can bring about`);
    }
    if (!changes.length) return undefined;
    return (world) => {
      for (const change of changes) change(world);
      invariant(holds(world, claim, fill, label), () => `the result ${label} was brought about, and does not hold`);
    };
  }

  /** Who may do an act at all, as the game takes a turn: the player, or someone called and awake; a spell is the player's, or a called thing does it to itself. */
  function mayAct(sense: string, { tags }: Fill): Test | undefined {
    const handler = HANDLERS[sense]!;
    const doer = tags[A];
    if (doer === PLAYER) return () => true;
    const called = doer ?? tags[O]!;
    const { animate, obeys } = traits(start, called, lex);
    const { talks } = entity(start, called);
    const may = doer ? (talks ? !handler.spell : animate && obeys && !!handler.creature) : !talks && !animate && !!handler.selfPatient;
    return may ? (world) => world.addressee === called : undefined;
  }

  /** Each way the quest's things fill a call's roles, with what must be in reach for the act. */
  function* ways(sense: string, call: ActionCall): Generator<{ fill: Fill; inReach: Test }> {
    const nouns = new Map<string, EntityId>();
    let filled: { tags: Fill["tags"]; nouns: ReadonlyMap<string, EntityId> }[] = [{ tags: {}, nouns }];
    let toRoom = false;
    for (const role of call.roles) {
      const isObject = "role" in role.place && role.place.role === ROLE.object;
      // The noun *money* in *A pays E money* is what the results call O.
      const tag = role.tag ?? (isObject ? O : undefined);
      invariant(tag, () => `${call.entry.label} has a role with no tag`);
      const place = !("role" in role.place);
      toRoom ||= place;
      const ids = place ? rooms.map((r) => r.id) : things.filter((id) => !role.kind || isSo({ world: start, lex }, id, role.term) === "yes");
      // One thing fills one role: no act of the game is done to its own doer.
      filled = filled.flatMap((had) => ids.filter((id) => !Object.values(had.tags).includes(id)).map((id) => ({ tags: { ...had.tags, [tag]: id }, nouns: role.tag || !role.kind ? had.nouns : new Map([...had.nouns, [role.kind, id]]) })));
    }
    for (const fill of filled) {
      const { tags } = fill;
      const viewer = tags[A] ?? PLAYER;
      // A thing asked about by its word need not be there, and only the player asks so.
      const topic = sense === "speech" && !!tags[O];
      if (topic && viewer !== PLAYER) continue;
      const hidden = HANDLERS[sense]!.patientScope === "search";
      const near: Test = (world) => (!tags[O] || topic || sees(world, viewer, tags[O], { hidden })) && (toRoom || !tags[E] || sees(world, viewer, tags[E]));
      if (!toRoom) yield { fill, inReach: near };
      // A room is reached by a door from the next one, and that is the door the record means.
      else
        for (const door of quest.about) {
          const { joins, root } = entity(start, door);
          const from = joins?.includes(tags[E]!) ? joins.find((room) => room !== tags[E]) : undefined;
          if (from) yield { fill: { tags, nouns: new Map([...fill.nouns, [root, door]]) }, inReach: (world) => near(world) && roomOf(world, viewer) === from };
        }
    }
  }

  const step = (name: string, can: Test, change: Change): void => {
    actions.push({
      name,
      next({ world, own: facts }) {
        if (!can(world)) return undefined;
        const after = copyOf(world);
        change(after);
        return { world: settle(after), own: facts };
      },
    });
  };

  for (const record of records) {
    invariant(!record.gaps.length && record.verb, () => `the description of ${record.name} has gaps: ${record.gaps.map((g) => g.why).join("; ")}`);
    const sense = lex.concrete(record.verb);
    const handler = HANDLERS[sense];
    // A query changes nothing, and what is made is new, so it is none of the quest's things.
    if (!handler || handler.patientScope === "create") continue;
    for (const call of record.calls) {
      // A told clause is beyond the game (*tell the guard to sit*).
      if (call.roles.some((role) => role.term.kind === "clause")) continue;
      for (const { fill, inReach } of ways(sense, call)) {
        const { tags } = fill;
        // The player only dozes, and is awake when the act is over.
        if (sense === "sleep" && tags[A] === PLAYER) continue;
        const may = mayAct(sense, fill);
        if (!may) continue;
        const changes = record.gives.flatMap((give) => (fills(fill, give.act) ? (bringing(give.result, fill, give.entry.label) ?? []) : []));
        if (!changes.length) continue;
        // What a need asks of the doer it cannot ask of a thing that does it to itself.
        const needs = record.needs.filter((need) => fills(fill, need.reading) && (tags[A] || !termsOf(need.condition.claim).some((term) => tagOf(term) === A)));
        const fixed = needs.filter((need) => !need.when && isFixed(need.condition.claim, lex));
        if (!fixed.every(({ entry, condition }) => holds(start, condition.claim, fill, entry.label))) continue;
        const met: Test = (world) =>
          needs.every(({ entry, condition, when }) => fixed.some((need) => need.entry === entry) || (when && !holds(world, when.claim, fill, entry.label)) || holds(world, condition.claim, fill, entry.label));
        const name = [tags[A] ?? tags[O], handler.english[1], ...(tags[A] && tags[O] ? [tags[O]] : []), ...(tags[E] ? [`to ${tags[E]}`] : [])].join(" ");
        step(name, (world) => may(world) && inReach(world) && met(world), (world) => {
          for (const change of changes) change(world);
        });
      }
    }
  }

  for (const id of quest.about) {
    // host.ts `respondToCall`: a call wakes someone who talks.
    step(`${PLAYER} calls ${id}`, (world) => sees(world, PLAYER, id), (world) => {
      world.addressee = id;
      if (entity(world, id).talks) setState(world, id, "asleep", false);
    });
    // engine.ts `tick`: a fire burns down, and only what a quest needs is left whole.
    step(`the fire on ${id} burns down`, (world) => !absent(world, id) && has(world, id, "burning"), (world) => {
      setState(world, id, "burning", false);
      if (!entity(world, id).critical?.length) setState(world, id, "gone");
    });
  }

  function facts({ world, own: said }: Now): ModelState {
    const out: Record<string, string> = { ...said };
    for (const id of things) {
      if (absent(world, id)) {
        out[id] = "gone";
        continue;
      }
      const e = entity(world, id);
      out[id] = whereIs(world, id).landmark;
      for (const state of e.state) if (asked.has(state)) out[`${id}.${state}`] = "yes";
      for (const known of e.knows ?? []) if (things.includes(known)) out[`${id}.knows.${known}`] = "yes";
    }
    if (world.addressee) out["called"] = world.addressee;
    return out;
  }

  for (const { name, pre, post } of own) {
    actions.push({
      name,
      next(now) {
        const all = facts(now);
        return Object.entries(pre).every(([key, value]) => all[key] === value) ? { world: now.world, own: { ...now.own, ...post } } : undefined;
      },
    });
  }
  return { start: { world: start, own: {} }, actions, facts, goal: quest.goal };
}
