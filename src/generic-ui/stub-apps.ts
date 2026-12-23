/**
 * Two stub applications behind stub MCP servers (docs/meta/generic-ui.md#stubs): the wizard's game, whose ten tools are
 * the verbs of the action description pilot, and a file store that shares the root of *burn* with it.
 */
import { readFileSync } from "node:fs";
import { invariant } from "../assert.js";
import { buildGameData } from "../game/build.js";
import { newCtx } from "../game/context.js";
import { addTurns, takeTold } from "../game/memory.js";
import { emptyLog, type Log } from "../interpret/log.js";
import { createEngine } from "../game/engine.js";
import { SANDBOX, type SceneSpec } from "../game/scene.js";
import type { Entity, EntityId, Line, World } from "../game/types.js";
import { handlerFor, type Doing } from "../game/verbs.js";
import { isRoom, knownTo } from "../game/world.js";
import { gameLexicon } from "../game/lexicon.js";
import { placeHook } from "../game/generate.js";
import type { Args } from "./adapter.js";
import type { Application } from "./host.js";
import { loadManifest, type BindingFile, type Manifest } from "./manifest.js";
import { connectMcp, MCP } from "./mcp.js";
import { refusal, stubServer, text, written, type StubResource, type StubServer, type StubSpec, type StubTool } from "./stub-server.js";
import { bindingOf, fixture, tables } from "./test-apps.js";

const lex = gameLexicon(tables);

/** What the game reads from the docs, built once a process: a test file builds it in its `before`. */
let built: ReturnType<typeof buildGameData> | undefined;
export const gameData = (): ReturnType<typeof buildGameData> => (built ??= buildGameData(tables));

/** The verb each tool runs, by its concrete sense. */
const TOOLS = { look: "eye", find: "magnify", talk: "speech", pay: "money", take: "luggage", go: "footprints", open: "door", eat: "silverware", burn: "fire", give: "present" } as const;

const uriOf = (id: EntityId): string => `wizard:${id}`;

/** What the player may name: what they see or know of, and the rooms here and through each door. */
function inReach(world: World): Entity[] {
  const known = knownTo(world, world.player);
  const rooms = new Set(known.flatMap((e) => e.joins ?? []));
  return [...known, ...Object.values(world.entities).filter((e) => isRoom(e) && rooms.has(e.id))];
}

/** What a line of the game says, in English. */
const said = (line: Line): string => {
  invariant(line.kind === "narration" || line.kind === "speech" || line.kind === "refusal", () => `a verb wrote a line of kind ${line.kind}`);
  return line.kind === "speech" ? line.spoken.english : line.english;
};

/** A server over a game of its own: each tool runs one verb as the player, and the resources are what they may name. */
export function wizardServer(scene: SceneSpec = SANDBOX): StubServer & { world: World } {
  const data = gameData();
  const { world, gen, progress } = createEngine(tables, data, { scene });
  /** What happened in this game: each verb's report lines. */
  let log: Log = emptyLog({ window: 0 });
  const act = (sense: string, args: Args) => {
    const things = inReach(world);
    const at = (param: string): EntityId | undefined => (args[param] === undefined ? undefined : things.find((e) => uriOf(e.id) === args[param])?.id);
    const missing = Object.keys(args).find((param) => at(param) === undefined);
    if (missing) return refusal(`There is no ${String(args[missing])} here.`);
    const ctx = newCtx({ world, lex, gen, gateData: data.gate, progress, tables, logged: () => log });
    world.turn += 1;
    const [patient, recipient, landmark] = [at("what"), at("to"), at("where")];
    const doing: Doing = { ctx, actor: world.player, verb: lex.root(sense), ...(patient ? { patient } : {}), ...(recipient ? { recipient } : {}), ...(landmark ? { place: { hook: placeHook("toward"), landmark } } : {}) };
    const outcome = handlerFor(ctx, doing.verb)!.run(doing);
    log = addTurns(log, takeTold(ctx).told, tables);
    const lines = ctx.lines.map(said).join("\n");
    return outcome === "ok" ? text(lines) : refusal(lines);
  };
  const resource = (e: Entity): StubResource => ({
    uri: uriOf(e.id),
    name: gen.english(world, e.id, { listener: world.player }),
    ageben: { noun: e.root, traits: [...e.props], ...(e.name ? { name: `${e.name}n` } : {}) },
  });
  return { ...stubServer({ tools: Object.fromEntries(Object.entries(TOOLS).map(([tool, sense]): [string, StubTool] => [tool, (args) => act(sense, args)])), resources: () => inReach(world).map(resource) }), world };
}

/** The file store's one file, its noun one that the game's scene may hold too. Azozon gave it to Ahelan. */
const NOTES: StubResource = { uri: "file:///notes", name: "notes", ageben: { noun: lex.root("file-box") } };

/** A server over the file store: one tool deletes a file, and one lists what a person gave. A person's name is portable. */
export function filesServer(tools: StubSpec["tools"] = {}): StubServer {
  let files = [NOTES];
  const people = ["alazun", "azozon", "ahelan"].map((name): StubResource => ({ uri: `person:${name}`, name, ageben: { name, text: name } }));
  const own: StubSpec["tools"] = {
    delete_file: ({ file }) => {
      if (!files.some((f) => f.uri === file)) return refusal(`${String(file)} is not a file here`);
      files = files.filter((f) => f.uri !== file);
      return text(`${String(file)} is deleted`);
    },
    list_gifts: ({ from, to }) => ({ content: from === "azozon" && to === "ahelan" ? files.map((f) => ({ type: "resource_link", ...written(f) })) : [] }),
  };
  return stubServer({ tools: { ...own, ...tools }, resources: () => [...people, ...files] });
}

export function wizardManifest(): Manifest {
  const pilot = readFileSync(new URL("../interpret/fixtures/actions-wizard.txt", import.meta.url), "utf8");
  return loadManifest(pilot, bindingOf("wizard"), tables);
}

/** The file store's manifest, its binding naming MCP in place of the in-process stub. */
export function filesManifest(): Manifest {
  const { application, functions } = bindingOf("files");
  const overMcp: BindingFile = { application, functions: Object.fromEntries(Object.entries(functions).map(([name, b]) => [name, { ...b, protocol: MCP }])) };
  return loadManifest(fixture("files.txt"), overMcp, tables);
}

/** An application over a server. */
export const over = async (manifest: Manifest, server: StubServer, timeout?: number): Promise<Application> => ({ manifest, adapters: { [MCP]: await connectMcp(server.transport, timeout === undefined ? {} : { timeout }) } });
