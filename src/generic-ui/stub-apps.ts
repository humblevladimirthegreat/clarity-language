/**
 * Two stub applications behind stub MCP servers (docs/meta/generic-ui-adapters.md#stubs): the wizard's game, a
 * wrapper over the world's own application (src/game/application.ts), and a file store that shares the root of *burn* with it.
 */
import { worldApplication, worldManifest, type Thing } from "../game/application.js";
import { buildApplicationData, buildGameData } from "../game/build.js";
import { createEngine } from "../game/engine.js";
import { gameLexicon } from "../game/lexicon.js";
import { SANDBOX, type SceneSpec } from "../game/scene.js";
import type { World } from "../game/types.js";
import type { Application } from "./host.js";
import { loadManifest, type BindingFile, type Manifest } from "./manifest.js";
import { connectMcp, MCP } from "./mcp.js";
import { refusal, stubServer, text, written, type StubResource, type StubServer, type StubSpec, type StubTool } from "./stub-server.js";
import { bindingOf, fixture, tables } from "./test-apps.js";

const lex = gameLexicon(tables);

/** What the game reads from the docs, built once a process: a test file builds it in its `before`. */
let built: ReturnType<typeof buildGameData> | undefined;
export const gameData = (): ReturnType<typeof buildGameData> => (built ??= buildGameData(tables));

let wizardFunctions: Manifest | undefined;

/** A server over a game of its own: it hands each call to the world's application, and its resources are what the player may name. */
export function wizardServer(scene: SceneSpec = SANDBOX): StubServer & { world: World } {
  wizardFunctions ??= worldManifest(buildApplicationData(), tables);
  const engine = createEngine(tables, gameData(), { scene });
  const { adapter, things } = worldApplication(engine, wizardFunctions, tables);
  const resource = ({ handle, label, noun, traits, name }: Thing): StubResource => ({ uri: handle, name: label, ageben: { noun, traits: [...traits], ...(name === undefined ? {} : { name }) } });
  const serve = (tool: string): StubTool => async (args) => {
    const result = await adapter.call(tool, args);
    if (!result.ok) return refusal(result.reason);
    if (!result.values) return text(result.text ?? "");
    const given = new Set(result.values.map((v) => v.value));
    return { content: things().flatMap((t) => (given.has(t.handle) ? [{ type: "resource_link", ...written(resource(t)) }] : [])) };
  };
  const tools = Object.fromEntries(wizardFunctions.functions.map(({ binding: { tool } }) => [tool, serve(tool)]));
  return { ...stubServer({ tools, resources: () => things().map(resource) }), world: engine.world };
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

/** A binding file that names MCP in place of the in-process protocol. */
const overMcp = ({ application, functions }: BindingFile): BindingFile => ({ application, functions: Object.fromEntries(Object.entries(functions).map(([name, b]) => [name, { ...b, protocol: MCP }])) });

export function wizardManifest(): Manifest {
  const { descriptions, binding } = buildApplicationData();
  return worldManifest({ descriptions, binding: overMcp(binding) }, tables);
}

export const filesManifest = (): Manifest => loadManifest(fixture("files.txt"), overMcp(bindingOf("files")), tables);

/** An application over a server. */
export const over = async (manifest: Manifest, server: StubServer, timeout?: number): Promise<Application> => ({ manifest, adapters: { [MCP]: await connectMcp(server.transport, timeout === undefined ? {} : { timeout }) } });
