/**
 * The wizard's world kept beside a plan run's record (docs/meta/plan-executor.md#record), so that another program can go
 * on in it. A game is a function of the acts done in it: the engine reads no clock and no chance, and what it holds
 * outside its `world` (the log, by which the player knows of things) comes from the acts too. So the acts are what is
 * kept, and they are done again on a new game; the world is kept with them to check that they still give the same one.
 * Browser-safe: the caller reads and writes the file.
 */
import { invariant } from "../assert.js";
import type { Adapter, Args } from "../generic-ui/adapter.js";
import type { Application } from "../generic-ui/host.js";
import { GAME, type WorldApplication } from "./application.js";
import type { Engine } from "./engine.js";
import type { World } from "./types.js";

/** The wizard's world as a file keeps it: each act done in it, in order, and the world they gave. */
export type KeptWorld = { acts: readonly { tool: string; args: Args }[]; world: World };

/**
 * A world's application that is kept: `keep` gets the whole of it after each act and before the act's answer is given,
 * so an answer on record is never ahead of the world. From `kept`, the acts are done again on the new game first.
 */
export function keptWorld(app: WorldApplication, engine: Engine, keep: (now: KeptWorld) => void, kept?: KeptWorld): Application {
  if (kept) doAgain(app, engine, kept);
  const tools = new Set(app.manifest.functions.filter((fn) => !fn.query).map((fn) => fn.binding.tool));
  const acts = [...(kept?.acts ?? [])];
  const adapter: Adapter = {
    ...app.adapter,
    call(tool, args, returns) {
      const answer = app.adapter.call(tool, args, returns);
      if (!tools.has(tool)) return answer;
      invariant(!(answer instanceof Promise), () => `${tool} answers later, so another act could come before it is kept`);
      acts.push({ tool, args: { ...args } });
      keep({ acts: [...acts], world: structuredClone(engine.world) });
      return answer;
    },
  };
  const whole: WorldApplication = {
    ...app,
    adapter,
    adapters: { ...app.adapters, [GAME]: adapter },
    // A getter, as in `worldApplication`: a game that starts again has another world.
    get self() {
      return app.self!;
    },
  };
  return whole;
}

/** Does the kept acts on a new game; throws when they don't give the kept world. */
function doAgain(app: WorldApplication, engine: Engine, { acts, world }: KeptWorld): void {
  invariant(engine.world.turn === 0, "kept acts are done again on a new game only");
  const changed = "The run can't go on in this world: the game has changed since the run stopped";
  for (const { tool, args } of acts) {
    try {
      void app.adapter.call(tool, args);
    } catch (error) {
      throw new Error(`${changed}, and can't do ${tool} again as it was done.`, { cause: error });
    }
  }
  invariant(JSON.stringify(engine.world) === JSON.stringify(world), `${changed}, and what was done in it no longer comes to the same.`);
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isAct = (x: unknown): boolean => isObject(x) && typeof x["tool"] === "string" && isObject(x["args"]) && Object.values(x["args"]).every((v) => typeof v === "string" || typeof v === "number");

/** Read a kept world from its file's text; throws on one that is none. Whether its world is right, `keptWorld` finds out. */
export function readKeptWorld(text: string): KeptWorld {
  const kept: unknown = JSON.parse(text);
  invariant(isObject(kept) && Array.isArray(kept["acts"]) && kept["acts"].every(isAct) && isObject(kept["world"]), "this is no kept world: it has no list of acts, or no world");
  return kept as KeptWorld;
}
