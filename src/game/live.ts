/**
 * What the world as it stands says of a claim's words: whether a thing has a quality, or can have an act done to it.
 * The host (host.ts) answers questions with these, the verb descriptions are tested by them (descriptions.test.ts), and a
 * quest's model reads its needs by them (quest-model.ts).
 */
import { invariant } from "../assert.js";
import { ENDING, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { Bound, Referent } from "../interpret/host.js";
import { tagAt, type Tagged } from "../interpret/actions.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import type { Claim, Detail, Term } from "../interpret/types.js";
import type { Ctx } from "./context.js";
import { placeHook } from "./generate.js";
import type { GameLexicon } from "./lexicon.js";
import { whereIs } from "./memory.js";
import type { SizeClass, Traits } from "./objects.js";
import type { EntityId, EntityState, World } from "./types.js";
import { absent, entity, has, heldBy, isRoom, roomsOf, sees, traits } from "./world.js";

export type Truth = "yes" | "no" | "unknown";

/** What a claim is read against. `gameView`: as the game knows it, so also what no one in it can say (what a quest needs, who knows where a thing is). */
export type Live = Pick<Ctx, "world" | "lex"> & { gameView?: boolean };

type Thing = Extract<Term, { kind: "thing" }>;

/** Adjectives that read as a state while it lasts (predication.md#in-progress). */
export const STATE_ADJECTIVES: Record<string, EntityState> = { sleep: "asleep", fire: "burning" };
/** Adjectives whose abstract sense is a state; the concrete one is a kind (`gowobal`, *is open hands*). */
export const ABSTRACT_STATES: Record<string, EntityState> = { "open-hands": "open", "jack-o-lantern": "hidden" };
export const SIZES: Record<string, SizeClass> = { elephant: "big", mouse: "small" };
/** *Important*, which no one in the game can say of a thing: which ones a quest needs is the game's own mark. */
export const NEEDED = "exclamation";
/** Verbs whose truth is a standing state of the doer (`sleep`, `chair` as *sit*) or of the thing (`door` as *open*, `fire` as *burn*). */
export const DOER_STATES: Record<string, EntityState> = { sleep: "asleep", chair: "sitting" };
export const THING_STATES: Record<string, EntityState> = { door: "open", fire: "burning" };
/** Verbs of having a thing in hand (`luggage` as *carry*, `hold`). */
export const HOLDING = new Set(["luggage", "hold"]);
/** The verb that, in its abstract sense, is *know*. */
export const KNOWS = "book";
/** The verb that, in its abstract sense, is *exist*. */
export const EXISTS = "stand";
/** The kind that each place one goes to is, whatever its own noun is. */
export const ROOM = "room";
/** Kinds wider than one root. */
export const WIDE_KINDS: Record<string, (of: Traits) => boolean> = { animal: (t) => t.animate, person: (t) => t.person };

/** What an act needs of the thing it is done to (*O can open*), by the verb's concrete sense. */
export const CAN_BE: Record<string, (of: Traits) => boolean> = {
  door: (t) => t.openable,
  silverware: (t) => t.edible,
  drink: (t) => t.drinkable,
  pour: (t) => t.pours,
  fire: (t) => t.flammable,
  luggage: (t) => t.portable,
  seedling: (t) => t.physical,
  construct: (t) => t.physical,
};

const yesNo = (holds: boolean): Truth => (holds ? "yes" : "no");
export const opposite = (said: Truth): Truth => (said === "unknown" ? said : yesNo(said === "no"));

/** What a *not* join denies (`gelazem gul`, `vohurol vul`), when it is one word. */
export const deniedBy = (term: Term | undefined): Term | undefined =>
  term?.kind === "list" && term.values["series"] === SERIES.not && term.members.length === 1 ? term.members[0] : undefined;

/** The state an adjective names (*asleep*, *open*), when it names one. */
export function stateNamed(lex: GameLexicon, { root, head }: Thing): EntityState | undefined {
  const concrete = lex.concrete(root);
  return STATE_ADJECTIVES[concrete] ?? (head.ending === ENDING.abstract ? ABSTRACT_STATES[concrete] : undefined);
}

/** Whether a thing is what an adjective or a kind word says, alone, denied, or in an and-list. */
export function isSo(ctx: Live, id: EntityId, quality: Term): Truth {
  const denied = deniedBy(quality);
  if (denied) return opposite(isSo(ctx, id, denied));
  if (quality.kind === "list" && quality.values["series"] === SERIES.and) {
    const said = quality.members.map((member) => isSo(ctx, id, member));
    return said.find((s) => s === "no") ?? said.find((s) => s === "unknown") ?? "yes";
  }
  if (quality.kind !== "thing") return "unknown";
  const e = entity(ctx.world, id);
  const concrete = ctx.lex.concrete(quality.root);
  const abstract = quality.head.ending === ENDING.abstract;
  if (abstract && concrete === NEEDED) return ctx.gameView ? yesNo(!!e.critical?.length) : "unknown";
  const state = stateNamed(ctx.lex, quality);
  const size = abstract ? SIZES[concrete] : undefined;
  return yesNo(
    e.props.includes(quality.root) || e.root === quality.root || (concrete === ROOM && isRoom(e)) || (!!state && has(ctx.world, id, state)) || (!!size && traits(ctx.world, id, ctx.lex).size === size) || !!WIDE_KINDS[concrete]?.(traits(ctx.world, id, ctx.lex)),
  );
}

/** The ability a verb is said with (`vohexal`, *can open*): whether it is *can*, not one of the *can't*s. Undefined for a plain verb. */
export function abilityOf(verb: Thing): boolean | undefined {
  const able = verb.frames?.find((f) => f.family === "ability");
  return able && able.values["stanceVowel"] === VOWEL.open;
}

/** Whether someone can do an act (only talking is known), or with no doer whether a thing can have it done to it. */
export function canBe(ctx: Live, verb: Thing, doer: EntityId | undefined, thing: EntityId | undefined): Truth {
  const concrete = ctx.lex.concrete(verb.root);
  let said: Truth = "unknown";
  if (doer && !thing && concrete === "speech") said = yesNo(!!entity(ctx.world, doer).talks);
  else if (!doer && thing && CAN_BE[concrete]) said = yesNo(CAN_BE[concrete](traits(ctx.world, thing, ctx.lex)));
  return abilityOf(verb) ? said : opposite(said);
}

/** Where a claim says its subject is. */
export const placeDetails = (claim: Claim): Detail[] => claim.details.filter((d) => d.kind === "place" && !!d.hosted && !!d.words[0]);

function placeHolds(world: World, id: EntityId, hook: string, landmark: EntityId): boolean {
  if (absent(world, id) || id === landmark) return false;
  const where = whereIs(world, id);
  const inside = placeHook("in");
  // *In the room* also holds of what sits at a table in that room, and of a door that leads out of it.
  if (hook === inside && isRoom(entity(world, landmark))) return roomsOf(world, id).includes(landmark);
  // A thing is at one place alone, the nearest: what it is in, at or held by, as the answer to *where is it?* says (application.ts).
  return where.landmark === landmark && (where.hook === hook || hook !== inside);
}

/** Who and what a word of a verb's description may stand for: what fills its tag, or each thing of its noun; `nouns` says which one a noun means. */
export function meant({ world }: Live, term: Term, tags: Tagged<EntityId>, nouns: ReadonlyMap<string, EntityId> = new Map()): EntityId[] {
  const tag = tagAt(term);
  if (tag) return tags[tag] === undefined ? [] : [tags[tag]];
  invariant(term.kind === "thing", () => `a verb description names someone or something by a ${term.kind}, which the game cannot read`);
  const noun = nouns.get(term.root);
  return noun === undefined ? Object.values(world.entities).flatMap((e) => (e.root === term.root && !absent(world, e.id) ? [e.id] : [])) : [noun];
}

/** Whether a clause of a verb's description holds now with its tags filled; one that names a kind (*a magnifier*) holds when it does of any such thing. */
export function clauseTruth(c: Live, claim: Claim, tags: Tagged<EntityId>, nouns?: ReadonlyMap<string, EntityId>): Truth {
  const bounds = CLAIM_ROLES.reduce<Bound<EntityId>[]>((some, role) => {
    const term = claim.roles[role];
    if (!term) return some;
    const ids = meant(c, term, tags, nouns);
    const to: Referent<EntityId>[] = ids.length ? ids.map((id) => ({ kind: "one", entity: id })) : [{ kind: "none" }];
    return some.flatMap((bound) => to.map((referent) => ({ ...bound, [role]: referent })));
  }, [{}]);
  const said = bounds.map((bound) => truthNow(c, claim, bound, (term) => meant(c, term, tags, nouns)[0]));
  return said.find((s) => s === "yes") ?? said.find((s) => s === "unknown") ?? "no";
}

/** Whether a claim about how things are now holds of the entities its roles are bound to. `landmarkOf` finds the place it names. */
export function truthNow(c: Live, claim: Claim, bound: Bound<EntityId>, landmarkOf: (term: Term) => EntityId | undefined): Truth {
  const { world, lex, gameView } = c;
  const denied = deniedBy(claim.verb);
  if (denied) return opposite(truthNow(c, { ...claim, verb: denied }, bound, landmarkOf));
  const subject = bound.subject;
  if (subject && subject.kind !== "one") return subject.kind === "none" && !claim.verb ? "no" : "unknown";
  const id = subject?.kind === "one" ? subject.entity : undefined;
  if (id) {
    for (const quality of claim.predicate) {
      const said = isSo(c, id, quality);
      if (said !== "yes") return said;
    }
    for (const place of placeDetails(claim)) {
      const landmark = landmarkOf(place.hosted!);
      if (landmark === undefined || !placeHolds(world, id, place.words[0]!.raw, landmark)) return "no";
    }
  }
  const verb = claim.verb;
  if (!verb || verb.kind !== "thing") return id ? "yes" : "unknown";
  const concrete = lex.concrete(verb.root);
  const object = bound.object;
  if (object?.kind === "several") return "unknown";
  if (object?.kind === "none") return "no";
  const thing = object?.kind === "one" ? object.entity : undefined;
  if (abilityOf(verb) !== undefined) return canBe(c, verb, id, thing);
  if (concrete === EXISTS && id) return absent(world, id) ? "no" : "yes";
  const doerState = DOER_STATES[concrete];
  if (doerState && id) return has(world, id, doerState) ? "yes" : "no";
  const thingState = THING_STATES[concrete];
  if (thingState && thing) return has(world, thing, thingState) ? "yes" : "no";
  if (concrete === "eye" && id && thing) return yesNo(!isRoom(entity(world, thing)) && sees(world, id, thing));
  if (HOLDING.has(concrete) && thing) return (id ? heldBy(world, id).some((e) => e.id === thing) : entity(world, thing).place.rel === "held" && !absent(world, thing)) ? "yes" : "no";
  if (gameView && concrete === KNOWS && verb.head.ending === ENDING.abstract && id && thing) return yesNo(sees(world, id, thing) || !!entity(world, id).knows?.includes(thing));
  return "unknown";
}
