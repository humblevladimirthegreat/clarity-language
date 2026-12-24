/**
 * Packs (docs/meta/knowledge-store.md#packs): a folder of entry files in morph gloss, loaded as one interpreter log.
 * Everything wrong with a pack is reported at once. Browser-safe: the caller passes the files' texts (read-pack.ts reads
 * a folder in Node) and the tables.
 */
import { loadManifest, ManifestError, type BindingFile, type Manifest } from "../generic-ui/manifest.js";
import { inForce } from "../interpret/in-force.js";
import { buildLog, type Log } from "../interpret/log.js";
import { allReadings } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { readPlanGloss } from "../plan/read-gloss.js";
import { refusalText } from "../plan/read-plan.js";
import { rootOf } from "../realize/words.js";
import { parseEntries, type EntryText } from "./entries.js";
import { callFault, clauseStandings, entryStanding, isCall, isHow, isPlan, readMethod, taskOf, type EntryStanding, type EntryType } from "./entry-type.js";
import { askingStep, methodCycles } from "./methods.js";
import { spellGloss } from "./spell.js";

/** Who says every entry: the store. An entry's *I* is whoever uses the pack. */
export const STORE_SPEAKER = "store";

/** `pack.json`: the pack's name, its layer, the concrete senses of the roots it gives rules for, and whether what it does not say is false. */
export type PackDeclaration = { name: string; layer: "core" | "domain"; roots: readonly string[]; closed: boolean };

/** What the sidecar may say of an entry: the ids it was derived from, and the import batch it came in. */
export type SidecarRow = { from?: readonly string[]; batch?: string };

/** What gave an entry's claim: the name it came under, and that entry's sidecar row. */
export type Source = SidecarRow & { id: string };

/**
 * One entry, loaded. `turn` is its place in the pack's log; `tool` names the manifest function a tool's line describes;
 * `joined` is each other source of the same claim, whose entry the gate did not store again.
 */
export type Entry = EntryText & EntryStanding & SidecarRow & { type: EntryType; text: string; turn: number; readings: Reading[]; tool?: string; joined?: readonly Source[] };

export type Pack = { declaration: PackDeclaration; entries: Entry[]; log: Log; manifests: Manifest[] };

/** A pack's files by name: `pack.json`, `*.gloss`, `<file>.binding.json`, `sidecar.json`. */
export type PackFiles = Readonly<Record<string, string>>;

/** The files do not make a pack: every problem, each naming its file or entry. */
export class PackError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(problems.join("; "));
    this.name = "PackError";
  }
}

const GLOSS = ".gloss";
const bindingOf = (file: string): string => `${file.slice(0, -GLOSS.length)}.binding.json`;
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isStrings = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === "string");

const DECLARED: Record<keyof PackDeclaration, (x: unknown) => boolean> = {
  name: (x) => typeof x === "string" && x !== "",
  layer: (x) => x === "core" || x === "domain",
  roots: isStrings,
  closed: (x) => typeof x === "boolean",
};
const SIDECAR: Record<keyof SidecarRow, (x: unknown) => boolean> = { from: isStrings, batch: (x) => typeof x === "string" && x !== "" };

/** Each field of `row` that `fields` does not name or that has another shape. */
const fieldProblems = (where: string, row: Record<string, unknown>, fields: Record<string, (x: unknown) => boolean>): string[] =>
  Object.entries(row).flatMap(([key, value]) => (!Object.hasOwn(fields, key) ? [`${where}: no field \`${key}\``] : fields[key]!(value) ? [] : [`${where}: \`${key}\` has the wrong shape`]));

function readJson(files: PackFiles, file: string, problems: string[]): Record<string, unknown> | undefined {
  const text = files[file];
  if (text === undefined) return undefined;
  try {
    const data: unknown = JSON.parse(text);
    if (isObject(data)) return data;
    problems.push(`${file}: not an object`);
  } catch (error) {
    // fallback: a pack's file is input, and the loader reports it with the pack's other problems
    if (!(error instanceof SyntaxError)) throw error;
    problems.push(`${file}: ${error.message}`);
  }
  return undefined;
}

function declarationOf(files: PackFiles, tables: ClassifyTables, problems: string[]): void {
  const data = readJson(files, "pack.json", problems);
  if (!data) return void (files["pack.json"] === undefined && problems.push("pack.json: missing"));
  problems.push(...fieldProblems("pack.json", data, DECLARED), ...Object.keys(DECLARED).flatMap((key) => (key in data ? [] : [`pack.json: \`${key}\` is missing`])));
  if (isStrings(data["roots"])) for (const sense of data["roots"]) if (rootOf({ sense }, tables) === undefined) problems.push(`pack.json: no one published root has the sense ${sense}`);
}

/** What an entry's readings say it is, or why no type fits. `tasks`: those the pack has a method for. */
function typed(id: string, text: string, readings: readonly Reading[], tasks: ReadonlySet<string>, tables: ClassifyTables): (EntryStanding & { type: EntryType }) | { why: string } {
  const all = readings.flatMap(clauseStandings);
  const { type } = all[0]!;
  const standing = entryStanding(all);
  if (isHow(id)) {
    const method = readMethod(text, tables);
    return "why" in method ? method : { ...standing, type: "method" };
  }
  if (isCall(id) && tasks.has(taskOf(id))) {
    const why = callFault(text, tables);
    return why ? { why } : { ...standing, type: "method" };
  }
  if (isPlan(id)) return { ...standing, type: "plan" };
  if (all.some((s) => s.type !== type)) return { why: "its clauses are of more than one type" };
  return type ? { ...standing, type } : { why: "it is no fact, rule or policy" };
}

/** Load a pack from its files; throws a {@link PackError} with everything wrong in them. */
export function loadPack(files: PackFiles, tables: ClassifyTables): Pack {
  const problems: string[] = [];
  const known = (file: string): boolean => file === "pack.json" || file === "sidecar.json" || file.endsWith(GLOSS) || (file.endsWith(".binding.json") && Object.keys(files).some((f) => f.endsWith(GLOSS) && bindingOf(f) === file));
  for (const file of Object.keys(files)) if (!known(file)) problems.push(`${file}: a pack has no such file`);
  declarationOf(files, tables, problems);
  const sidecar = readJson(files, "sidecar.json", problems) ?? {};
  const entries: Entry[] = [];
  const manifests: Manifest[] = [];
  const log: Log = { options: { window: 0 }, entries: [], rejected: [], readings: [] };
  const seen = new Map<string, EntryText>();
  const texts = Object.keys(files).filter((f) => f.endsWith(GLOSS)).sort().map((file) => ({ file, read: parseEntries(file, files[file]!) }));
  const tasks = new Set(texts.flatMap(({ read }) => read.entries.filter((e) => isHow(e.id)).map((e) => taskOf(e.id))));
  for (const { file, read } of texts) {
    problems.push(...read.problems);
    const binding = readJson(files, bindingOf(file), problems);
    const described: string[] = [];
    for (const entry of read.entries) {
      const bad = (why: string): void => void problems.push(`${file}:${entry.line}: ${entry.id}: ${why}`);
      const before = seen.get(entry.id);
      if (before) {
        bad(`the id is already the entry at ${before.file}:${before.line}`);
        continue;
      }
      seen.set(entry.id, entry);
      const plan = !binding && isPlan(entry.id) ? readPlanGloss(entry.gloss, tables, entry.id) : undefined;
      if (plan && !("sentences" in plan)) {
        for (const why of "why" in plan ? [plan.why] : plan.refusals.map(refusalText)) bad(why);
        continue;
      }
      const spelled = spellGloss(entry.gloss, tables);
      if ("why" in spelled) {
        bad((!binding && isHow(entry.id) && askingStep(entry.gloss)) || spelled.why);
        continue;
      }
      const { text } = spelled;
      const turn = log.entries.length;
      // Each entry is read alone, so what it says never depends on its neighbours; its id starts its reading ids.
      const own = buildLog([{ speaker: STORE_SPEAKER, at: turn, text }], tables, { window: 0, text: entry.id });
      const { readings } = own;
      const unread = allReadings(readings).flatMap((r) => r.unread.map((u) => u.construction));
      if (own.rejected.length || !readings.length) bad(own.rejected[0]?.error.split("\n")[0] ?? "it holds no sentence");
      else if (unread.length) bad(`the reader could not place ${unread.join(", ")}`);
      else {
        const what = binding ? { ...entryStanding(readings.flatMap(clauseStandings)), type: "tool" as const, tool: entry.id.split(".")[0]! } : typed(entry.id, text, readings, tasks, tables);
        if ("why" in what) bad(what.why);
        else {
          const row = Object.hasOwn(sidecar, entry.id) ? (sidecar[entry.id] as SidecarRow) : {};
          entries.push({ ...entry, ...what, ...row, text, turn, readings });
          log.entries.push(...(plan ? own.entries.map((e) => ({ ...e, plan: true as const })) : own.entries));
          log.readings.push(...readings);
          described.push(`@ ${entry.id}\n${text}\n`);
        }
      }
    }
    if (binding)
      try {
        manifests.push(loadManifest(described.join("\n"), binding as BindingFile, tables));
      } catch (error) {
        // fallback: the manifest's problems are the pack's, reported with the rest
        if (!(error instanceof ManifestError)) throw error;
        problems.push(...error.problems.map((p) => `${file}: ${p}`));
      }
  }
  const described = entries.filter((e) => tasks.has(taskOf(e.id)) && (isHow(e.id) || isCall(e.id)));
  for (const cycle of tasks.size ? methodCycles(described, tables) : []) {
    const { file, line } = seen.get(cycle[0]!)!;
    problems.push(`${file}:${line}: ${cycle[0]}: a method may not use itself, directly or through others: ${cycle.join(", ")}`);
  }
  for (const [id, row] of Object.entries(sidecar))
    if (!seen.has(id)) problems.push(`sidecar.json: no entry \`${id}\``);
    else problems.push(...(isObject(row) ? fieldProblems(`sidecar.json: ${id}`, row, SIDECAR) : [`sidecar.json: ${id}: not an object`]));
  if (problems.length) throw new PackError(problems);
  return { declaration: JSON.parse(files["pack.json"]!) as PackDeclaration, entries, log, manifests };
}

/** Each name of an entry: its own, and those its claim came under again. */
export const namesOf = (entry: Pick<Entry, "id" | "joined">): string[] => [entry.id, ...(entry.joined ?? []).map((s) => s.id)];

/** The entry an `@ id` names, live or withdrawn. */
export const entryById = (pack: Pick<Pack, "entries">, id: string): Entry | undefined => pack.entries.find((e) => namesOf(e).includes(id));

/**
 * The entries that stand: those with no reading a later entry withdraws ({@link inForce}; nothing withdraws a plan), and with a source that still
 * holds. A source holds while everything it was derived from stands, so two entries derived only from each other do not.
 */
export function liveEntries(pack: Pick<Pack, "entries" | "log">): Entry[] {
  const standing = new Set(inForce(pack.log, () => true));
  const kept = pack.entries.filter((e) => e.type === "plan" || e.readings.every((r) => standing.has(r)));
  const live = new Set<Entry>();
  const names = new Set<string>();
  for (let before = -1; before < live.size; ) {
    before = live.size;
    for (const entry of kept) {
      if (live.has(entry) || ![entry, ...(entry.joined ?? [])].some(({ from }) => (from ?? []).every((id) => names.has(id)))) continue;
      live.add(entry);
      for (const name of namesOf(entry)) names.add(name);
    }
  }
  return kept.filter((e) => live.has(e));
}
