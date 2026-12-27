/**
 * The wizard pack (docs/meta/wizard-game.md#pack): the game as a pack of the knowledge store, written from the engine.
 * Its tools are the verb descriptions with their in-process binding, and its facts are the sandbox's starting state,
 * each said only where the game's own tables (live.ts) say it. No line spells a root: a word is its gloss, a name its
 * concrete sense. Pure: the caller passes the texts, and `npm run wizard-pack` writes the files.
 */
import { invariant } from "../assert.js";
import { namedEnglish } from "../closed-roots.js";
import { nameLabel } from "../forms/name-labels.js";
import { HOSTED } from "../forms/leaf-front.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { closed } from "../interpret/reply.js";
import { parseEntries } from "../knowledge/entries.js";
import type { PackDeclaration, PackFiles } from "../knowledge/pack.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { worldManifest, type ApplicationData } from "./application.js";
import { createGenerator, placeHook } from "./generate.js";
import { gameLexicon, type GameLexicon } from "./lexicon.js";
import { ABSTRACT_STATES, CAN_BE, KNOWS, NEEDED, ROOM, SIZES, STATE_ADJECTIVES, WIDE_KINDS } from "./live.js";
import { buildWorld, PLAYER_KIND, SANDBOX } from "./scene.js";
import type { Entity, EntityId, EntityState, World } from "./types.js";
import { HANDLERS } from "./verbs.js";
import { createVoice } from "./voice.js";
import { isRoom, traits } from "./world.js";

/** The pack's name, and its folder under data/packs/. */
export const WIZARD_PACK = "wizard";


type Line = { id: string; gloss: string; english: string };
/** The two senses of a root a fact is said in. */
type Sense = typeof ENDING.concrete | typeof ENDING.abstract;

const HEADER = "# Written by `npm run wizard-pack -- --write` from src/game/; do not edit.\n";
const entriesText = (lines: readonly Line[]): string => `${HEADER}\n${lines.map((l) => `@ ${l.id}\n${l.gloss}\n= ${l.english}\n`).join("\n")}`;
const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
const capital = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** Names as the pack writes them: a `{concrete}` slot in a gloss, and the sense as a name (*Lion*) in English. */
function namesOf(tables: ClassifyTables): { slots: (gloss: string) => string; english: (text: string) => string } {
  const rows = [...tables.published.values()];
  const byLabel = new Map(rows.map((row) => [nameLabel(row.root, tables.inventory), row.concrete]));
  const byEnglish = new Map(rows.map((row) => [namedEnglish(row.root), row.concrete]));
  return {
    slots: (gloss) =>
      gloss.replace(/(?<=[-←])[A-Z][a-z]+\b/g, (name) => {
        const sense = byLabel.get(name);
        invariant(sense, () => `no published root is named ${name} in ${gloss}`);
        return `{${sense}}`;
      }),
    english: (text) => text.replace(/\b[A-Z][a-z]+\b/g, (word) => (byEnglish.has(word) ? capital(byEnglish.get(word)!) : word)),
  };
}

/** The verb descriptions, each line as its morph gloss; throws on one whose gloss does not spell it back. */
function toolLines(descriptions: string, tables: ClassifyTables): Line[] {
  const names = namesOf(tables);
  const { entries, problems } = parseEntries("descriptions", descriptions);
  invariant(!problems.length, () => problems.join("; "));
  return entries.map(({ id, gloss: said, english }) => {
    const gloss = names.slots(morphGlossLine(said.replace(/\.$/, ""), tables));
    const spelled = spellGloss(gloss, tables);
    invariant("text" in spelled && spelled.text === closed(said), () => `${id}: ${gloss} does not spell ${said}`);
    invariant(english, () => `${id} has no English line`);
    return { id, gloss, english: names.english(english) };
  });
}

/** The adjective that says a state, by the tables the game reads one with: the abstract sense of its root, or the concrete one. */
function stateWord(state: EntityState): { concrete: string; ending: Sense } {
  const named = (table: Readonly<Record<string, EntityState>>): string | undefined => Object.keys(table).find((c) => table[c] === state);
  const abstract = named(ABSTRACT_STATES);
  const concrete = abstract ?? named(STATE_ADJECTIVES);
  invariant(concrete, () => `no adjective says the state ${state}`);
  return { concrete, ending: abstract ? ENDING.abstract : ENDING.concrete };
}

/** How the world stands, one fact a line, thing by thing. The player is *I*, whoever uses the pack. */
function factLines(world: World, lex: GameLexicon): Line[] {
  const names = namesOf(lex.tables);
  const voice = createVoice(lex.tables);
  const gen = createGenerator(voice, lex);
  const view = { speaker: world.player };
  const all = Object.values(world.entities);
  // A thing is named by its noun alone, so two of one kind would be one thing to a reader of the pack.
  const nouns = all.filter((e) => !e.name).map((e) => e.root);
  invariant(new Set(nouns).size === nouns.length, "the wizard pack: two things of the scene share a noun");

  const word = (role: typeof ROLE.adjective | typeof ROLE.verb, concrete: string, ending: Sense): string => voice.leaf(role, lex.root(concrete), ending);
  const adjective = (concrete: string, ending: Sense = ENDING.concrete): string => word(ROLE.adjective, concrete, ending);
  const verb = (concrete: string, ending: Sense = ENDING.concrete): string => word(ROLE.verb, concrete, ending);
  const at = (id: EntityId, front: typeof ROLE.subject | typeof ROLE.object): string => gen.mention(world, id, front, view);
  const landmark = (id: EntityId): string => gen.mention(world, id, HOSTED, view);
  const english = (id: EntityId): string => names.english(gen.english(world, id, view));
  const have = (id: EntityId): string => (id === world.player ? "I" : capital(english(id)));
  const isWord = (id: EntityId): string => (id === world.player ? "I am" : `${have(id)} is`);
  const article = (noun: string): string => `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;

  function place({ id, place: where, joins }: Entity): Line[] {
    const lines: Line[] = [];
    if (where.rel === "held") lines.push({ id: `${id}.held`, gloss: `${at(where.by, ROLE.subject)} | ${at(id, ROLE.object)} | ${verb("hold")}`, english: `${have(where.by)} ${where.by === world.player ? "hold" : "holds"} ${english(id)}.` });
    else {
      const [hook, of] = where.rel === "room" ? (["in", where.room] as const) : [where.rel, where.of];
      lines.push({ id: `${id}.${hook}`, gloss: `${at(id, ROLE.subject)} | [${gen.hookLeaf(placeHook(hook))} | ${landmark(of)}]`, english: `${isWord(id)} ${hook} ${english(of)}.` });
    }
    // A door is in each room that it leads out of.
    for (const room of joins ?? [])
      if (where.rel !== "room" || where.room !== room) lines.push({ id: `${id}.in-${room}`, gloss: `${at(id, ROLE.subject)} | [${gen.hookLeaf(placeHook("in"))} | ${landmark(room)}]`, english: `${isWord(id)} in ${english(room)}.` });
    if (joins) lines.push({ id: `${id}.joins`, gloss: `${at(id, ROLE.subject)} | [g-between | [${joins.map(landmark).join(" | ")} | b-and]]`, english: `${isWord(id)} between ${joins.map(english).join(" and ")}.` });
    return lines;
  }

  return all.flatMap((e): Line[] => {
    const { id } = e;
    const of = traits(world, id, lex);
    const z = at(id, ROLE.subject);
    const is = (what: string, leaf: string, said: string): Line => ({ id: `${id}.${what}`, gloss: `${z} | ${leaf}`, english: `${isWord(id)} ${said}.` });
    const concrete = lex.concrete(e.root);
    return [
      ...(e.name && id !== world.player ? [is("kind", adjective(concrete), article(gen.nounEnglish(e.root)))] : []),
      ...Object.keys(WIDE_KINDS).filter((kind) => WIDE_KINDS[kind]!(of)).map((kind) => is(kind, adjective(kind), article(kind))),
      ...Object.keys(SIZES).filter((c) => SIZES[c] === of.size).map((c) => is(of.size, adjective(c, ENDING.abstract), of.size)),
      ...(!isRoom(e) ? place(e) : concrete === ROOM ? [] : [is(ROOM, adjective(ROOM), article(ROOM))]),
      ...e.props.map((root) => is(lex.concrete(root), adjective(lex.concrete(root)), lex.concrete(root))),
      ...e.state.map((state): Line => {
        const { concrete: names, ending } = stateWord(state === "closed" ? "open" : state);
        if (state !== "closed") return is(state, adjective(names, ending), state);
        return { id: `${id}.closed`, gloss: `${z} | [${adjective(names, ending)} | g-not]`, english: `${isWord(id)} not open.` };
      }),
      ...(e.critical?.length ? [is("important", adjective(NEEDED, ENDING.abstract), "important")] : []),
      ...(e.talks ? [{ id: `${id}.talks`, gloss: `${z} | ${verb("speech")}-able`, english: `${have(id)} can talk.` }] : []),
      ...(e.knows ?? []).map((known) => ({ id: `${id}.knows-${known}`, gloss: `${z} | ${at(known, ROLE.object)} | ${verb(KNOWS, ENDING.abstract)}`, english: `${have(id)} knows ${english(known)}.` })),
      ...Object.keys(CAN_BE)
        .filter((act) => id !== world.player && CAN_BE[act]!(of))
        .map((act) => {
          const [does] = HANDLERS[act]!.english;
          return { id: `${id}.can-${does}`, gloss: `${at(id, ROLE.object)} | ${verb(act)}-able`, english: `It is possible to ${does} ${english(id)}.` };
        }),
    ].map((line) => ({ ...line, gloss: names.slots(line.gloss) }));
  });
}

/** The pack's files, by name. */
export function wizardPack(data: ApplicationData, tables: ClassifyTables): PackFiles {
  const lex = gameLexicon(tables);
  const world = buildWorld(SANDBOX, lex, lex.root(PLAYER_KIND));
  const verbs = worldManifest(data, tables).functions.map((fn) => lex.concrete(fn.root));
  const declaration: PackDeclaration = { name: WIZARD_PACK, layer: "domain", roots: [...new Set(verbs)].sort(), closed: true };
  return {
    "pack.json": json(declaration),
    "facts.gloss": entriesText(factLines(world, lex)),
    "tools.gloss": entriesText(toolLines(data.descriptions, tables)),
    "tools.binding.json": json(data.binding),
  };
}
