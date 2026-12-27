/**
 * The world as an application of the generic UI (wizard-game.md#application): its manifest from the verb descriptions, its
 * binding file, and an in-process adapter that does each act as the player and answers each query from what they see. A tool
 * is found by its function's verb root, so a described verb with a binding is a tool with no code here. Browser-safe:
 * the caller passes the texts ({@link ApplicationData}, which build.ts reads) and the tables.
 */
import { invariant } from "../assert.js";
import { inProcessAdapter, type Adapter, type Args, type CallResult, type Look, type RawValue } from "../generic-ui/adapter.js";
import type { Application } from "../generic-ui/host.js";
import { loadManifest, type BindingFile, type Manifest, type Slot, type UiFunction } from "../generic-ui/manifest.js";
import { isNameWord } from "../generic-ui/values.js";
import { readText } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import type { Engine } from "./engine.js";
import { placeHook } from "./generate.js";
import type { Entity, EntityId, Line } from "./types.js";
import { HANDLERS } from "./verbs.js";
import { entity, heldBy, sees } from "./world.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { onEnding } from "../forms/word-endings.js";

/** The protocol of the in-process adapter in the binding file. */
export const GAME = "game";

/** The two texts that make the application: the action descriptions, and the binding file. */
export type ApplicationData = { descriptions: string; binding: BindingFile };

/** What the player may name, as a lookup finds it: its handle, a label to show, its noun, its adjectives, and its name word. */
export type Thing = { handle: string; label: string; noun: string; traits: readonly string[]; name?: string };

export type WorldApplication = Application & {
  adapter: Adapter;
  /** What the player sees or was told of now, themself, and the rooms here and through each door. */
  things: () => Thing[];
};

/** The handle that the application gives for an entity. */
export const handleOf = (id: EntityId): string => `wizard:${id}`;

/** The same words for a thing that is not there and for one the player does not know of. */
const absent = (value: string | number): CallResult => ({ ok: false, reason: `There is no ${value} here.` });

/** What a line of the game says, in English. */
const said = (line: Line): string => {
  invariant(line.kind === "narration" || line.kind === "speech" || line.kind === "refusal" || line.kind === "quest", () => `an act wrote a line of kind ${line.kind}`);
  return line.kind === "speech" ? line.spoken.english : line.english;
};

/** What each query answers, by its verb's concrete sense: things the player sees or was told of, or why they can't tell. */
const QUERIES: Readonly<Record<string, (engine: Engine, at: Partial<Record<Slot, EntityId>>) => Entity[] | { why: string }>> = {
  hold({ world, gen }, { z: who }) {
    invariant(who !== undefined, "the binding of hold requires who holds");
    if (!sees(world, world.player, who)) return { why: `You do not see ${gen.english(world, who, { listener: world.player })} here.` };
    return heldBy(world, who).filter((e) => sees(world, world.player, e.id));
  },
  point({ world, gen, placeOf }, { d: what }) {
    invariant(what !== undefined, "the binding of point requires what is asked about");
    const at = placeOf(what);
    return at === undefined ? { why: `You do not know where ${gen.english(world, what, { listener: world.player })} is.` } : [entity(world, at)];
  },
};

/** The application's manifest; throws a `ManifestError` naming every verb whose description and binding do not agree. */
export const worldManifest = ({ descriptions, binding }: ApplicationData, tables: ClassifyTables): Manifest => loadManifest(descriptions, binding, tables);

/** The application over a game: a tool call and a typed line play in one world and one log. */
export function worldApplication(engine: Engine, manifest: Manifest, tables: ClassifyTables): WorldApplication {
  const { lex, gen } = engine;
  const nameWords = new Map<string, boolean>();
  /** The name word of an entity. A player with no name of their own is called *I*, which names nobody. */
  const nameOf = ({ name }: Entity): string | undefined => {
    const word = name && onEnding(name, ENDING.named);
    if (!word) return undefined;
    if (!nameWords.has(word)) nameWords.set(word, isNameWord(word, tables));
    return nameWords.get(word) ? word : undefined;
  };
  const describe = (e: Entity, name = nameOf(e)): Thing => ({
    handle: handleOf(e.id),
    label: gen.english(engine.world, e.id, { listener: engine.world.player }),
    noun: e.root,
    traits: e.props,
    ...(name === undefined ? {} : { name }),
  });
  const raw = ({ handle, label, name }: Thing): RawValue => ({ value: handle, label, ...(name === undefined ? {} : { name }) });
  const things = (): Thing[] => engine.known().map((e) => describe(e));

  /** What the *make* handler reads its object from: a line that names the kind to make. */
  const making = (kind: string): Reading => {
    const [reading] = readText(glossToAgeben(`z-speaker | d-${kind} | v-construct`, tables, bareGlossIndex(tables)), tables);
    invariant(reading, () => `making ${kind} does not read`);
    return reading;
  };

  /** A call's values by where they sit in the call: the entity of each handle, and each word, a kind of thing by its concrete sense. */
  function given({ name, binding }: UiFunction, args: Args): { at: Partial<Record<Slot, EntityId>>; words: Partial<Record<Slot, string>> } | { lacks: string | number } {
    const known = engine.known();
    const at: Partial<Record<Slot, EntityId>> = {};
    const words: Partial<Record<Slot, string>> = {};
    for (const [param, value] of Object.entries(args)) {
      const p = binding.params[param];
      invariant(p, () => `${name} has no parameter ${param}`);
      if (p.as === "handle") {
        const thing = known.find((e) => handleOf(e.id) === value);
        if (!thing) return { lacks: value };
        at[p.from] = thing.id;
      } else if (lex.has(String(value))) words[p.from] = String(value);
      else return { lacks: value };
    }
    return { at, words };
  }

  function act(fn: UiFunction, args: Args): CallResult {
    const to = given(fn, args);
    if ("lacks" in to) return absent(to.lacks);
    const { at, words } = to;
    // A thing to be made is not there yet, so its word is the kind to make; any other act's word is what is said.
    const makes = HANDLERS[lex.concrete(fn.root)]?.patientScope === "create";
    const { outcome, lines } = engine.act({
      verb: fn.root,
      ...(at.d ? { patient: at.d } : {}),
      ...(at.b ? { recipient: at.b } : {}),
      ...(at.place ? { place: { hook: placeHook("toward"), landmark: at.place } } : {}),
      ...(words.d === undefined ? {} : makes ? { reading: making(words.d) } : { topic: lex.root(words.d) }),
    });
    const text = lines.map(said).join("\n");
    return outcome === "ok" ? { ok: true, text } : { ok: false, reason: text };
  }

  function ask(fn: UiFunction, args: Args): CallResult {
    const query = QUERIES[lex.concrete(fn.root)];
    invariant(query, () => `the query ${fn.name} has no answer here`);
    const to = given(fn, args);
    if ("lacks" in to) return absent(to.lacks);
    const found = query(engine, to.at);
    return "why" in found ? { ok: false, reason: found.why } : { ok: true, values: found.map((e) => raw(describe(e))) };
  }

  const adapter = inProcessAdapter(
    Object.fromEntries(manifest.functions.map((fn) => [fn.binding.tool, (args: Args) => (fn.query ? ask(fn, args) : act(fn, args))])),
    (look: Look) => things().flatMap((t) => (("name" in look ? look.name === t.name : look.noun === t.noun && look.traits.every((trait) => t.traits.includes(trait))) ? [{ ...raw(t), own: true as const }] : [])),
  );
  return {
    manifest,
    adapters: { [GAME]: adapter },
    // A game that starts again has another world.
    get self() {
      return handleOf(engine.world.player);
    },
    adapter,
    things,
  };
}
