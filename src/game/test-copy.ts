/**
 * What the tests of a trial copy over the game share (docs/meta/plan-planner.md#world): every kind of fact that the
 * game's host can answer (live.ts), a copy made of all of them, and where a copy and the world as it is then differ.
 */
import { invariant } from "../assert.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import type { Value } from "../generic-ui/values.js";
import type { ActionTag } from "../interpret/actions.js";
import { readText } from "../interpret/read.js";
import type { Claim } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Saying } from "../plan/sayings.js";
import { clausesOf, emptyCopy, revise, truthOf, type Fact, type Rules, type TrialCopy } from "../plan/trial-copy.js";
import { spellGloss } from "../knowledge/spell.js";
import { abilityWordOf, leaf, wordLeaf } from "../realize/words.js";
import { handleOf } from "./application.js";
import { buildApplicationData } from "./build.js";
import type { GameLexicon } from "./lexicon.js";
import { ABSTRACT_STATES, CAN_BE, clauseTruth, DOER_STATES, EXISTS, HOLDING, KNOWS, NEEDED, ROOM, SIZES, STATE_ADJECTIVES, THING_STATES, WIDE_KINDS } from "./live.js";
import type { EntityId, World } from "./types.js";
import { entity, traits } from "./world.js";

/**
 * A kind of fact: how it is said of A and O, and whether it is asked of these things. `nature`: what a thing is like
 * from its root alone, before it is even made. `own`: only the game itself can say it, so no act is held to it.
 */
export type Kind = { gloss: string; claim: Claim; says: Saying; tags: readonly ActionTag[]; asked: (world: World, of: readonly EntityId[]) => boolean; nature: boolean; own: boolean };

/** What the host can answer, a kind for each row of its tables, so that a row added there is compared too; and for each of `roots`, whether something is one. */
export function kindsOf(lex: GameLexicon, roots: readonly string[], tables: ClassifyTables): Kind[] {
  const word = (role: typeof ROLE.verb | typeof ROLE.adjective, concrete: string, ending: typeof ENDING.concrete | typeof ENDING.abstract = ENDING.concrete): string => {
    const text = leaf(role, lex.root(concrete), ending, tables);
    invariant(text, () => `${concrete} has no such word`);
    return text;
  };
  const able = (concrete: string): string => wordLeaf(abilityWordOf(ROLE.verb, lex.root(concrete), VOWEL.open, ENDING.concrete), tables)!;
  const kind = (gloss: string, { asked = () => true, nature = false, own = false }: Partial<Pick<Kind, "asked" | "nature" | "own">> = {}): Kind => {
    const spelled = spellGloss(gloss, tables);
    invariant("text" in spelled, () => `${gloss} does not spell`);
    const reading = readText(spelled.text, tables)[0]!;
    const [clause] = clausesOf(reading) ?? [];
    invariant(clause, () => `no fact of a copy holds ${gloss}`);
    return { gloss, claim: reading.claim, says: clause.says, tags: clause.of.map((slot) => (slot as { tag: ActionTag }).tag), asked, nature, own };
  };
  const [a, o] = ["z-tag.A |", "d-tag.O |"];
  const quality = (concrete: string, abstract = false): string => `${a} ${word(ROLE.adjective, concrete, abstract ? ENDING.abstract : ENDING.concrete)}`;
  const nature = [
    ...[...new Set([...roots, ...[...Object.keys(WIDE_KINDS), ROOM].map((concrete) => lex.root(concrete))])].map((root) => quality(lex.concrete(root))),
    ...Object.keys(SIZES).map((concrete) => quality(concrete, true)),
    ...Object.keys(CAN_BE).map((concrete) => `${o} ${able(concrete)}`),
    `${a} ${able("speech")}`,
  ];
  const states = [
    ...Object.keys(STATE_ADJECTIVES).map((concrete) => quality(concrete)),
    ...Object.keys(ABSTRACT_STATES).map((concrete) => quality(concrete, true)),
    ...Object.keys(DOER_STATES).map((concrete) => `${a} ${word(ROLE.verb, concrete)}`),
    ...Object.keys(THING_STATES).map((concrete) => `${o} ${word(ROLE.verb, concrete)}`),
    ...[...HOLDING].flatMap((concrete) => [`${a} ${o} ${word(ROLE.verb, concrete)}`, `${o} ${word(ROLE.verb, concrete)}`]),
    `${a} ${word(ROLE.verb, EXISTS, ENDING.abstract)}`,
    `${a} [in | bl-tag.O]`,
  ];
  return [
    ...nature.map((gloss) => kind(gloss, { nature: true })),
    ...states.map((gloss) => kind(gloss)),
    // What is not alive has nothing in sight.
    kind(`${a} ${o} ${word(ROLE.verb, "eye")}`, { asked: (world, [viewer]) => traits(world, viewer!, lex).animate }),
    kind(`${a} [at | bl-tag.O]`),
    kind(quality(NEEDED, true), { own: true }),
    kind(`${a} ${o} ${word(ROLE.verb, KNOWS, ENDING.abstract)}`, { own: true }),
  ];
}

const { application } = buildApplicationData().binding;

/** An entity as the world's application names it. */
export const thingOf = (id: EntityId): Value => ({ type: "handle", application, id: handleOf(id) });

/** Every fact of a world of one of the kinds, with what the world says of it now; `named`: what a copy calls an entity that has another id there. */
export function* factsOf(world: World, lex: GameLexicon, kinds: readonly Kind[], named: (id: EntityId) => EntityId = (id) => id): Generator<Fact & { at: string }> {
  const ids = Object.keys(world.entities);
  for (const { gloss, claim, says, tags, asked, own } of kinds)
    for (const of of tags.reduce<EntityId[][]>((some) => some.flatMap((had) => ids.map((id) => [...had, id])), [[]])) {
      if (!asked(world, of)) continue;
      const so = clauseTruth({ world, lex, gameView: own }, claim, Object.fromEntries(tags.map((tag, i) => [tag, of[i]])));
      yield { says, of: of.map((id) => thingOf(named(id))), so, at: `${gloss} (${of.map(named).join(", ")})` };
    }
}

/** A copy of all that is so in a world; what it does not hold is not so. */
export function copyOf(world: World, lex: GameLexicon, kinds: readonly Kind[], rules: Rules): TrialCopy {
  const { copy, clashes } = revise(emptyCopy(true), [...factsOf(world, lex, kinds)].filter((f) => f.so === "yes"), rules);
  invariant(!clashes.length, () => `the facts of a world clash with the rules: ${clashes.map((c) => `${c.rule?.label} (${c.fact.of.map((v) => (v.type === "handle" ? v.id : "")).join(", ")})`).join("; ")}`);
  return copy;
}

/** What a thing to be made is like, taken from the world it is made in, and that it does not exist yet: a copy needs both before the act. */
export const introduced = (made: World, lex: GameLexicon, kinds: readonly Kind[], rules: Rules, id: EntityId): Fact[] => [
  ...[...factsOf({ ...made, entities: { [id]: entity(made, id) } }, lex, kinds.filter((k) => k.nature))].filter((f) => f.so === "yes"),
  { says: rules.exists, of: [thingOf(id)], so: "no" },
];

/** Each fact that a copy and a world say differently. */
export const differences = (copy: TrialCopy, world: World, lex: GameLexicon, kinds: readonly Kind[], named?: (id: EntityId) => EntityId): string[] =>
  [...factsOf(world, lex, kinds.filter((k) => !k.own), named)].flatMap(({ says, of, so, at }) => {
    const said = truthOf(copy, says, of);
    return said === so ? [] : [`${at}: the copy says ${said}, the world ${so}`];
  });
