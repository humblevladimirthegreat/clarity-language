/**
 * How the generic UI host reaches an application (docs/meta/generic-ui-adapters.md#adapters): one adapter per protocol. The
 * in-process adapter calls plain functions: it is the stub the tests use, and the home of a tool with no effect on the
 * world, which a binding gives the protocol `pure`.
 */
import type { ResourceKind } from "../agent/permissions/act.js";

/** How a tool writes a value, in a parameter or a result: an id of its own, a string, or a number. */
export type WrittenAs = "handle" | "string" | "number";

/** What an adapter says of a value beside the value: its name word, a label to show, and what kind of resource it is. */
export type About = { name?: string; label?: string; resource?: ResourceKind; folders?: readonly string[] };

/** A value as an application gives it; the binding's `returns` says what it is. */
export type RawValue = About & { value: string | number };

/** An entity an application knows: a portable value, or with `own` an id that only this application understands. */
export type Found = RawValue & { own?: true };

/** What a command or question calls something: a name word (`alazun`), or a noun's root with its adjectives' roots. */
export type Look = { name: string } | { noun: string; traits: readonly string[] };

/** One path in every spelling a rule may use for it, and every folder it sits in, at any depth, in every spelling too. */
export type PathSpellings = { paths: readonly string[]; folders: readonly string[] };

export type Args = Readonly<Record<string, string | number>>;

/**
 * What a call gave: a query's values, or what an action's tool said of it as `text`; or why it was refused. `lost`: no
 * answer came, so the call may still have happened.
 */
export type CallResult = { ok: true; values?: readonly RawValue[]; text?: string } | { ok: false; reason: string; lost?: true };

/**
 * One protocol's way to an application. `call` is told what a query's values are (`returns`), and nothing for an action.
 * `find` answers from what the adapter already knows, and calls no tool. `spellings` is there when the application's
 * strings can be paths, and tells the gate what else a path is called; it calls no tool either.
 */
export type Adapter = {
  call: (tool: string, args: Args, returns?: WrittenAs) => CallResult | Promise<CallResult>;
  find?: (look: Look) => readonly Found[] | Promise<readonly Found[]>;
  spellings?: (path: string) => PathSpellings | Promise<PathSpellings>;
};

/** The protocol of a tool with no effect on the world, run in process. */
export const PURE = "pure";

/** An adapter over functions in this process; a tool it lacks throws, since the binding names it. */
export function inProcessAdapter(tools: Readonly<Record<string, (args: Args) => CallResult | Promise<CallResult>>>, find?: Adapter["find"]): Adapter {
  return {
    call: (tool, args) => {
      const run = tools[tool];
      if (!run) throw new Error(`the in-process adapter has no tool ${tool}`);
      return run(args);
    },
    ...(find ? { find } : {}),
  };
}
