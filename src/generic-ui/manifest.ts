/**
 * An application's manifest and its binding (docs/meta/generic-ui.md#manifests). The manifest is a description text
 * that `readActions` reads, one record per function; the binding is a sidecar that says, per function, which tool to
 * call and how each role is written. The two must name the same functions, and everything wrong is reported at once.
 */
import { ACTION_SENSES, KIND_SENSES, type ActionClass, type ResourceKind } from "../agent/permissions/act.js";
import { isRules, readActions, type ActionRecord, type ActionRole, type ActionRule } from "../interpret/actions.js";
import { memberText } from "../forms/set-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { WrittenAs } from "./adapter.js";
import { askedSite, oneQuestion, sameVerb, type Site } from "./sites.js";
import { isNameWord } from "./values.js";

/** Where a parameter's value sits in the call: a role letter, or the landmark of the call's place detail. */
export type Slot = "z" | "d" | "b" | "place";

/**
 * `resource` says what the value is to the permissions check: the path of a file or a folder, or a command. `act`, on a
 * query's input, names a second act that the query amounts to, with this value in `role`: listing a folder reads it. The
 * check is asked about that act too, since the query's own has the host on `/z/` and may have no place for the input.
 * `word`: the text is a word for a kind of thing, so a call can be about a thing that nothing else names to the tool.
 */
export type ParamBinding = { from: Slot; as: WrittenAs; optional?: boolean; word?: true; resource?: ResourceKind; act?: ActBinding };
export type ActBinding = { class: ActionClass; role: "d" | "b" };

/**
 * How a query's text lists its values, one to a line: `kinds` gives what each line starts with, and the kind of resource
 * that says the rest of the line is. With `under`, each is a path relative to the folder that this parameter was given.
 */
export type LinesBinding = { kinds: Readonly<Record<string, ResourceKind>>; under?: string };

/**
 * One function's binding: the protocol, its tool, its parameters by name, and on a query what its values are. `repeat`:
 * making a call twice does no more than making it once. `try`, on an act: a call that the application refuses does no harm,
 * so the act may be tried without knowing that it will be taken.
 */
export type FunctionBinding = { protocol: string; tool: string; params: Readonly<Record<string, ParamBinding>>; returns?: WrittenAs; lines?: LinesBinding; repeat?: true; try?: true };

/** The sidecar file: the application's name word, and one binding per name of the manifest's labels. */
export type BindingFile = { application: string; functions: Readonly<Record<string, FunctionBinding>> };

/** One function the host can call. `query`: it has a yields line and no gives line, so it answers and is never commanded. */
export type UiFunction = { application: string; name: string; root: string; record: ActionRecord; binding: FunctionBinding; query: boolean };

/** `rules`: what follows in the application from how things are, whatever act brought it about. */
export type Manifest = { application: string; functions: UiFunction[]; rules: ActionRule[] };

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

export const slotAt = (site: Site): Slot => (site === "place" ? "place" : (memberText("form.roleLetter", site) as Slot));
export const slotOf = (role: ActionRole): Slot => slotAt("role" in role.place ? role.place.role : "place");

const SLOTS = new Set<unknown>(["z", "d", "b", "place"]);
const WRITTEN = new Set<unknown>(["handle", "string", "number"]);
const RESOURCES = new Set<unknown>(Object.keys(KIND_SENSES));
const CLASSES = new Set<unknown>(Object.keys(ACTION_SENSES));
const isAct = (x: unknown): boolean => isObject(x) && CLASSES.has(x["class"]) && (x["role"] === "d" || x["role"] === "b");
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** What is wrong with one function's binding as data, before it is held to its record. */
function shapeProblems(name: string, b: unknown): string[] {
  if (!isObject(b) || typeof b["protocol"] !== "string" || typeof b["tool"] !== "string" || !isObject(b["params"])) return [`${name}: a binding gives a protocol, a tool and params`];
  const out = b["returns"] === undefined || WRITTEN.has(b["returns"]) ? [] : [`${name}: returns is handle, string or number`];
  for (const [param, p] of Object.entries(b["params"]))
    if (!isObject(p) || !SLOTS.has(p["from"]) || !WRITTEN.has(p["as"])) out.push(`${name}: the parameter ${param} gives from (z, d, b or place) and as (handle, string or number)`);
    else if (p["word"] !== undefined && (p["word"] !== true || p["as"] !== "string")) out.push(`${name}: the parameter ${param}'s word is true, on a string, or is left out`);
    else if (p["resource"] !== undefined && !RESOURCES.has(p["resource"])) out.push(`${name}: the parameter ${param}'s resource is file, folder or command`);
    else if (p["act"] !== undefined && !isAct(p["act"])) out.push(`${name}: the parameter ${param}'s act gives a class (${[...CLASSES].join(", ")}) and a role (d or b)`);
  for (const key of ["repeat", "try"]) if (b[key] !== undefined && b[key] !== true) out.push(`${name}: ${key} is true, or is left out`);
  const { lines } = b;
  if (lines === undefined) return out;
  if (!isObject(lines) || !isObject(lines["kinds"]) || !Object.values(lines["kinds"]).every((k) => RESOURCES.has(k))) out.push(`${name}: lines gives kinds, each file, folder or command`);
  else if (lines["under"] !== undefined && !Object.hasOwn(b["params"], String(lines["under"]))) out.push(`${name}: lines are under ${String(lines["under"])}, which is no parameter`);
  if (b["returns"] !== "string") out.push(`${name}: lines split a text, so returns is string`);
  return out;
}

function functionProblems(record: ActionRecord, binding: FunctionBinding, query: boolean): string[] {
  const { name } = record;
  const out: string[] = [];
  const slots = new Set(record.roles.map(slotOf));
  const taken = new Set(Object.values(binding.params).map((p) => p.from));
  // What a query is asked for comes back from the tool, so no parameter has to take it. A line with another verb, or none, asks for no part of the call.
  const own = query ? record.yields.filter(({ question }) => sameVerb(question.claim, record.calls[0]!.reading.claim)) : [];
  const asked = new Set(own.flatMap((y) => askedSite(y) ?? []).map(slotAt));
  const letter = (slot: Slot): string => (slot === "place" ? "the place" : `/${slot}/`);
  for (const [param, p] of Object.entries(binding.params)) if (!slots.has(p.from)) out.push(`${name}: the parameter ${param} takes ${letter(p.from)}, which no call gives`);
  for (const slot of slots) if (slot !== "z" && !taken.has(slot) && !asked.has(slot)) out.push(`${name}: no parameter takes the call's ${letter(slot)}`);
  if (!query && taken.has("z")) out.push(`${name}: a parameter takes /z/, which is the host in a command`);
  // The permissions check is told a query's inputs by role, so one in a place would pass it unseen.
  if (query && taken.has("place")) out.push(`${name}: a query's call gives each input in a role, not in the place`);
  for (const [param, p] of Object.entries(binding.params)) if (!query && p.act) out.push(`${name}: the parameter ${param} names an act, and a command is asked about as its own`);
  if (query && binding.try) out.push(`${name}: try is for an act, and this is a query`);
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
  const acts = records.filter((r) => !isRules(r));
  for (const name of Object.keys(functions)) if (!acts.some((r) => r.name === name)) problems.push(`${name}: a binding with no action description`);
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
    // A question goes by the yields line, whose verb need not be the call's, or be there at all.
    const rival = query && same === undefined ? out.find((f) => f.query && f.record.yields.some((a) => record.yields.some((b) => oneQuestion(a, b)))) : undefined;
    if (rival) problems.push(`${name}: a question it answers is ${rival.name}'s too`);
    out.push({ application, name, root: verb, record, binding, query });
  }
  if (problems.length) throw new ManifestError(application, problems);
  return { application, functions: out, rules: records.flatMap((r) => r.rules) };
}

/** The function's slots a command must fill: those of its parameters that are not optional. */
export const requiredSlots = (fn: UiFunction): Slot[] => Object.values(fn.binding.params).flatMap((p) => (p.optional ? [] : [p.from]));
