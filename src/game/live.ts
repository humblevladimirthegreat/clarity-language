/**
 * What the world as it stands says of a claim's words: whether a thing has a quality, or can have an act done to it.
 * The host (host.ts) answers questions with these, and the verb descriptions are tested by them (descriptions.test.ts).
 */
import { ENDING, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { Claim, Term } from "../interpret/types.js";
import { traitsOf, type Ctx } from "./context.js";
import type { SizeClass, Traits } from "./objects.js";
import type { EntityId, EntityState } from "./types.js";
import { entity, has } from "./world.js";

export type Truth = "yes" | "no" | "unknown";

type Thing = Extract<Term, { kind: "thing" }>;

/** Adjectives that read as a state while it lasts (predication.md#in-progress). */
const STATE_ADJECTIVES: Record<string, EntityState> = { sleep: "asleep", fire: "burning" };
/** Adjectives whose abstract sense is a state; the concrete one is a kind (`gowobal`, *is open hands*). */
const ABSTRACT_STATES: Record<string, EntityState> = { "open-hands": "open", "jack-o-lantern": "hidden" };
const SIZES: Record<string, SizeClass> = { elephant: "big", mouse: "small" };
/** What no one in the game can say of a thing: which ones a quest needs is the game's own mark. */
const UNKNOWABLE = new Set(["exclamation"]);
/** Kinds wider than one root. */
const WIDE_KINDS: Record<string, (traits: Traits) => boolean> = { animal: (t) => t.animate, person: (t) => t.person };

/** What an act needs of the thing it is done to (*O can open*), by the verb's concrete sense. */
const CAN_BE: Record<string, (traits: Traits) => boolean> = {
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

/** What a claim says its subject is: its predicate, or in a clause of nothing else the adjectives on the subject (`zwor gelazem gul`). */
export function qualitiesOf({ predicate, verb, roles: { subject } }: Claim): readonly Term[] {
  if (predicate.length || verb || !subject || !("details" in subject)) return predicate;
  return (subject.details ?? []).flatMap((d) => (d.kind === "adjective" && d.hosted ? [d.hosted] : []));
}

/** Whether a thing is what an adjective or a kind word says, alone, denied, or in an and-list. */
export function isSo(ctx: Ctx, id: EntityId, quality: Term): Truth {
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
  if (abstract && UNKNOWABLE.has(concrete)) return "unknown";
  const state = STATE_ADJECTIVES[concrete] ?? (abstract ? ABSTRACT_STATES[concrete] : undefined);
  const size = abstract ? SIZES[concrete] : undefined;
  return yesNo(
    e.props.includes(quality.root) || e.root === quality.root || (!!state && has(ctx.world, id, state)) || (!!size && traitsOf(ctx, id).size === size) || !!WIDE_KINDS[concrete]?.(traitsOf(ctx, id)),
  );
}

/** The ability a verb is said with (`vohexal`, *can open*): whether it is *can*, not one of the *can't*s. Undefined for a plain verb. */
export function abilityOf(verb: Thing): boolean | undefined {
  const able = verb.frames?.find((f) => f.family === "ability");
  return able && able.values["stanceVowel"] === VOWEL.open;
}

/** Whether someone can do an act (only talking is known), or with no doer whether a thing can have it done to it. */
export function canBe(ctx: Ctx, verb: Thing, doer: EntityId | undefined, thing: EntityId | undefined): Truth {
  const concrete = ctx.lex.concrete(verb.root);
  let said: Truth = "unknown";
  if (doer && !thing && concrete === "speech") said = yesNo(!!entity(ctx.world, doer).talks);
  else if (!doer && thing && CAN_BE[concrete]) said = yesNo(CAN_BE[concrete](traitsOf(ctx, thing)));
  return abilityOf(verb) ? said : opposite(said);
}
