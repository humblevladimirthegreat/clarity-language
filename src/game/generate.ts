/**
 * The sentence generator's shapes. Each shape writes a morph gloss from world state, plus its English;
 * the voice spells the gloss and parses it, so the generator can show an odd line but never an unparsed one.
 * Shapes give alternatives in preference order when a first mention or a resume might read another way.
 * The shapes here name world objects or wizard lines: describing a thing, saying where it is, reporting an action, a
 * list of things, *which one?* about a scene noun, and the greeting and thanks chunks. Shapes any host can use (yes, no,
 * fill answers, *which one?*, a list as one role, and the one-tree check) are in src/interpret/reply.ts.
 */
import { CLOSED, namedEnglish } from "../closed-roots.js";
import { listGroup, whatIsItLikeDraft, type Draft as ReplyDraft } from "../interpret/reply.js";
import type { GameLexicon } from "./lexicon.js";
import type { Voice } from "./voice.js";
import { entity } from "./world.js";
import { type MemberJob, memberText } from "../parse/set-jobs.js";
import type { EntityId, Spoken, World, WorldEvent } from "./types.js";
import { frontLeaf, HOSTED, type LeafFront } from "../parse/leaf-front.js";
import { ROLE } from "../grammar/jobs.generated.js";

/** English for a thing whose concrete sense is not a noun (`magnify` is a *magnifier*). */
export const NOUN_ENGLISH: Record<string, string> = {
  magnify: "magnifier",
  teach: "teacher",
  footprints: "footprints",
  eye: "eye",
  speech: "speech",
  construct: "builder",
};

/** Things English counts as stuff, not one of a kind (*some wood*). */
const MASS_NOUNS = new Set(["wood", "water", "money"]);

/** The code of a place hook the game writes or reads, by its member of the extra-noun hooks (hooks.md#extra-noun). */
export const placeHook = (member: MemberJob<"parser.HOOK_EXTRA_NOUN">): string => memberText("parser.HOOK_EXTRA_NOUN", member);

/** Hooks the generator writes, by English (hooks.md#extra-noun). */
const HOOK_MEMBER_ENGLISH: Partial<Record<MemberJob<"parser.HOOK_EXTRA_NOUN">, string>> = { at: "at", in: "in", from: "from", for: "for" };
export const HOOK_ENGLISH: Record<string, string> = Object.fromEntries(
  Object.entries(HOOK_MEMBER_ENGLISH).map(([member, english]) => [placeHook(member as MemberJob<"parser.HOOK_EXTRA_NOUN">), english]),
);

/** A one-word fixed line; its front is read when the line is used, as the inventory spells it then. */
const fixedLine = (front: LeafFront, label: string, english: string): ReplyDraft => ({
  get gloss() {
    return frontLeaf(front, label);
  },
  english,
});

/** Fixed lines: glosses spelled at build time, with their English. */
export const FIXED = {
  confused: fixedLine(ROLE.act, "question", "Huh?"),
  yes: fixedLine(ROLE.act, "yes", "Yes."),
  no: fixedLine(ROLE.act, "no", "No."),
  sure: fixedLine(ROLE.act, "sure", "Sure."),
  thanks: fixedLine(ROLE.stance, "relatedness-met-for-a-while", "Thank you, that meant a lot to me."),
} as const;

/** Whose *I* and *you* a line uses. */
export type View = { speaker?: EntityId; listener?: EntityId };

/** A reply draft, with the entities it mentions (they count as known after it is said). */
export type Draft = ReplyDraft & { mentions: EntityId[] };

export type Generator = {
  voice: Voice;
  lex: GameLexicon;
  /** The first draft that spells and parses. */
  say(drafts: Draft[]): (Spoken & { mentions: EntityId[] }) | undefined;
  fixed(line: keyof typeof FIXED): Spoken | undefined;
  /** English for an entity: *I*, *you*, a name, or *the* / *a* thing. */
  english(world: World, id: EntityId, view: View): string;
  /** A noun leaf for an entity under `front`; `fresh` writes a first mention (**-l**) even for a known thing. */
  mention(world: World, id: EntityId, front: LeafFront, view: View, fresh?: boolean): string;
  nounEnglish(root: string): string;
  verbLeaf(root: string): string;
  hookLeaf(hook: string): string;
};

export function createGenerator(voice: Voice, lex: GameLexicon): Generator {
  const nounEnglish = (root: string) => {
    const concrete = lex.concrete(root);
    return NOUN_ENGLISH[concrete] ?? concrete.replace(/-/g, " ");
  };
  const gen: Generator = {
    voice,
    lex,
    say(drafts) {
      for (const draft of drafts) {
        const spoken = voice.say(draft.gloss, draft.english);
        if (spoken) return { ...spoken, mentions: draft.mentions };
      }
      return undefined;
    },
    fixed: (line) => voice.say(FIXED[line].gloss, FIXED[line].english),
    english(world, id, view) {
      if (id === view.speaker) return "I";
      if (id === view.listener) return "you";
      const e = entity(world, id);
      if (e.name) return namedEnglish(e.name);
      const noun = nounEnglish(e.root);
      if (world.mentioned.includes(id)) return `the ${noun}`;
      return MASS_NOUNS.has(lex.concrete(e.root)) ? `some ${noun}` : `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;
    },
    mention(world, id, front, view, fresh = false) {
      if (id === view.speaker) return voice.leaf(front, CLOSED.microphone, "n");
      if (id === view.listener) return voice.leaf(front, CLOSED.headphones, "n");
      const e = entity(world, id);
      if (e.name) return voice.leaf(front, e.name, "n");
      return voice.leaf(front, e.root, !fresh && world.mentioned.includes(id) ? "r" : "l");
    },
    nounEnglish,
    verbLeaf: (root) => voice.leaf(ROLE.verb, root, "l"),
    hookLeaf: (hook) => HOOK_ENGLISH[hook] ?? hook,
  };
  return gen;
}

const join = (parts: (string | undefined)[]) => parts.filter(Boolean).join(" | ");

/** Report an action: who did what to whom (statement order: subject, object, verb, recipient, then the place). */
export function reportDrafts(gen: Generator, world: World, event: WorldEvent, view: View, english: string): Draft[] {
  const drafts: Draft[] = [];
  const mentions = [event.agent, event.patient, event.recipient, event.place?.landmark].filter((id): id is EntityId => !!id);
  for (const fresh of [false, true]) {
    const m = (id: EntityId | undefined, front: LeafFront) => (id ? gen.mention(world, id, front, view, fresh) : undefined);
    const place = event.place ? `[${gen.hookLeaf(event.place.hook)} | ${m(event.place.landmark, HOSTED)}]` : undefined;
    drafts.push({ gloss: join([m(event.agent, ROLE.subject), m(event.patient, ROLE.object), gen.verbLeaf(event.verb), m(event.recipient, ROLE.extraNoun), place]), english, mentions });
  }
  return drafts;
}

/** A list as the object: `z-listener | [d-dog | d-table | d-and] | v-see` (joins.md#and-lists-a). */
export function listDrafts(gen: Generator, world: World, subject: EntityId, items: EntityId[], verb: string, view: View, english: string): Draft[] {
  const drafts: Draft[] = [];
  for (const fresh of [false, true]) {
    const objects = items.map((id) => gen.mention(world, id, ROLE.object, view, fresh));
    const list = listGroup(objects);
    drafts.push({ gloss: join([gen.mention(world, subject, ROLE.subject, view), list, gen.verbLeaf(verb)]), english, mentions: items });
  }
  return drafts;
}

/** Describe a thing: `z-←book | g-red`. */
export function describeDrafts(gen: Generator, world: World, id: EntityId, prop: string, view: View, english: string): Draft[] {
  return [{ gloss: join([gen.mention(world, id, ROLE.subject, view), gen.voice.leaf(ROLE.adjective, prop, "l")]), english, mentions: [id] }];
}

/** Say where a thing is: `z-book | [at | bl-←table]`. */
export function whereDrafts(gen: Generator, world: World, id: EntityId, hook: string, landmark: EntityId, view: View, english: string): Draft[] {
  return [false, true].map((fresh) => ({
    gloss: `${gen.mention(world, id, ROLE.subject, view, fresh)} | [${gen.hookLeaf(hook)} | ${gen.mention(world, landmark, HOSTED, view, fresh)}]`,
    english,
    mentions: [id, landmark],
  }));
}

/** A greeting: the speaker's own name as a citation (word-endings.md#greeting). */
export function greetingDrafts(gen: Generator, nameRoot: string): Draft[] {
  return [{ gloss: gen.voice.leaf(undefined, nameRoot, "n"), english: "Hello.", mentions: [] }];
}

/** Which one? about a scene noun: `y-question | g-wh | z-←dog` (*What is the dog like?*). */
export function whichDrafts(gen: Generator, root: string): Draft[] {
  return [{ ...whatIsItLikeDraft({ leaf: gen.voice.leaf(ROLE.subject, root, "r"), english: gen.nounEnglish(root) }), mentions: [] }];
}
