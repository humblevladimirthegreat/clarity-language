/**
 * An application's manifest and its binding (docs/meta/generic-ui.md#manifests). The manifest is a description text
 * that `readActions` reads, one record per function; the binding is a sidecar that says, per function, which tool to
 * call and how each role is written. The two must name the same functions, and everything wrong is reported at once.
 */
import { readActions, type ActionRecord, type ActionRole } from "../interpret/actions.js";
import { roleCode } from "../parse/role-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { WrittenAs } from "./adapter.js";
import { isNameWord } from "./values.js";

/** Where a parameter's value sits in the call: a role letter, or the landmark of the call's place detail. */
export type Slot = "z" | "d" | "b" | "place";

export type ParamBinding = { from: Slot; as: WrittenAs; optional?: boolean };

/** One function's binding: the protocol, its tool, its parameters by name, and on a query what its values are. */
export type FunctionBinding = { protocol: string; tool: string; params: Readonly<Record<string, ParamBinding>>; returns?: WrittenAs };

/** The sidecar file: the application's name word, and one binding per name of the manifest's labels. */
export type BindingFile = { application: string; functions: Readonly<Record<string, FunctionBinding>> };

/** One function the host can call. `query`: it has a yields line and no gives line, so it answers and is never commanded. */
export type UiFunction = { application: string; name: string; root: string; record: ActionRecord; binding: FunctionBinding; query: boolean };

export type Manifest = { application: string; functions: UiFunction[] };

/** The manifest and its binding do not make an application: every problem, each naming its function. */
export class ManifestError extends Error {
  constructor(
    readonly application: string,
    readonly problems: readonly string[],
  ) {
    super(`${application}: ${problems.join("; ")}`);
    this.name = "ManifestError";
  }
}

export const slotOf = (role: ActionRole): Slot => ("role" in role.place ? (roleCode(role.place.role) as Slot) : "place");

const SLOTS = new Set<unknown>(["z", "d", "b", "place"]);
const WRITTEN = new Set<unknown>(["handle", "string", "number"]);
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** What is wrong with one function's binding as data, before it is held to its record. */
function shapeProblems(name: string, b: unknown): string[] {
  if (!isObject(b) || typeof b["protocol"] !== "string" || typeof b["tool"] !== "string" || !isObject(b["params"])) return [`${name}: a binding gives a protocol, a tool and params`];
  const out = b["returns"] === undefined || WRITTEN.has(b["returns"]) ? [] : [`${name}: returns is handle, string or number`];
  for (const [param, p] of Object.entries(b["params"]))
    if (!isObject(p) || !SLOTS.has(p["from"]) || !WRITTEN.has(p["as"])) out.push(`${name}: the parameter ${param} gives from (z, d, b or place) and as (handle, string or number)`);
  return out;
}

function functionProblems(record: ActionRecord, binding: FunctionBinding, query: boolean): string[] {
  const { name } = record;
  const out: string[] = [];
  const slots = new Set(record.roles.map(slotOf));
  const taken = new Set(Object.values(binding.params).map((p) => p.from));
  const letter = (slot: Slot): string => (slot === "place" ? "the place" : `/${slot}/`);
  for (const [param, p] of Object.entries(binding.params)) if (!slots.has(p.from)) out.push(`${name}: the parameter ${param} takes ${letter(p.from)}, which no call gives`);
  for (const slot of slots) if (slot !== "z" && !taken.has(slot)) out.push(`${name}: no parameter takes the call's ${letter(slot)}`);
  if (!query && taken.has("z")) out.push(`${name}: a parameter takes /z/, which is the host in a command`);
  if (query && !binding.returns) out.push(`${name}: a query's binding says what it returns`);
  if (!query && binding.returns) out.push(`${name}: only a query returns values, and this has ${record.yields.length ? "a gives line" : "no yields line"}`);
  return out;
}

/** Read a manifest text and its parsed binding file into an application's functions; throws a {@link ManifestError}. */
export function loadManifest(text: string, file: BindingFile, tables: ClassifyTables): Manifest {
  const { application, functions } = file;
  if (typeof application !== "string" || !isNameWord(application, tables)) throw new ManifestError(String(application), ["the binding's application is no name word"]);
  if (!isObject(functions)) throw new ManifestError(application, ["the binding has no functions"]);
  const records = readActions(text, tables);
  const problems: string[] = [];
  const out: UiFunction[] = [];
  for (const name of Object.keys(functions)) if (!records.some((r) => r.name === name)) problems.push(`${name}: a binding with no action description`);
  const byRoot = new Map<string, string>();
  for (const record of records) {
    const { name, verb } = record;
    problems.push(...record.gaps.map((g) => `${name || "the manifest"}: ${g.entry?.label ?? g.part}: ${g.why}`));
    if (!name || !verb) continue;
    const binding = Object.hasOwn(functions, name) ? functions[name] : undefined;
    if (!binding) {
      problems.push(`${name}: an action description with no binding`);
      continue;
    }
    const shape = shapeProblems(name, binding);
    problems.push(...shape);
    if (shape.length) continue;
    const query = record.yields.length > 0 && record.gives.length === 0;
    problems.push(...functionProblems(record, binding, query));
    const same = byRoot.get(verb);
    if (same !== undefined) problems.push(`${name}: its verb \`${verb}\` is ${same}'s too`);
    byRoot.set(verb, name);
    out.push({ application, name, root: verb, record, binding, query });
  }
  if (problems.length) throw new ManifestError(application, problems);
  return { application, functions: out };
}

/** The function's slots a command must fill: those of its parameters that are not optional. */
export const requiredSlots = (fn: UiFunction): Slot[] => Object.values(fn.binding.params).flatMap((p) => (p.optional ? [] : [p.from]));
