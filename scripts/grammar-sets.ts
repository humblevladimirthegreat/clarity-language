/**
 * Grammar sets: writes, or checks, `src/grammar/sets.generated.ts`: every inventory a grammar row may name as a set
 * (`Slot.set` and the like), as a string-literal union of its members and, where its rows carry jobs, of its job ids,
 * plus `GRAMMAR_SETS`, one `as const` map from set name to its members (and jobs) for tools that read them at run time.
 *
 * Sources, and the naming rule for set names (stable ids):
 * - `closed.<kind>`: each kind of `data/closed-words.csv` (`loadClosedWords()`), the kind in camelCase
 *   (`discourse-hook` → `closed.discourseHook`). Members are the forms; jobs are the `job` column.
 * - `overlay.<kind>`: each kind of `data/lexicon-overlays.csv` (`parseOverlayCsv`), the kind in camelCase
 *   (`join_relation` → `overlay.joinRelation`). Members are the sense forms (a form on two letters counts once);
 *   jobs are the `job` column.
 * - `parser.<EXPORT_NAME>`: each set of spellings has a form table of that name under `src/grammar/forms/`
 *   (`FORM_TABLES`, src/forms/tables.ts): its members are the table's spellings and its jobs the table's. A parser
 *   export of the name that the sets probe lists (`parserInventories` below) must give the same members in the same
 *   order; the engines read most tables by job alone, so most have none. Any other set is an exported parser inventory
 *   of the probe, named by its export as written: its members are a set's or an array's values (an
 *   object element gives its `name`), or a record's keys; jobs are the records' `job` fields, where they have one.
 * - A job list (`JOB_LISTS`, src/forms/job-lists.ts) is a set by its name too: its members are the spellings of the jobs
 *   it names in another set.
 * A table named `form.<part>` is a part other tables name; it is checked like the rest and is no set, but for those of
 * `FORM_SETS`, which no `parser.*` table names, so that the drill trades them.
 * Every member of a spelling set (`closed.*`, `overlay.*`, a form table) has one job, unique in its set, none of whose
 * camelCase words is the member's spelling; a set that breaks this fails the run. So does a form table that spells
 * whole a member other members spell together (`wholeErrors`, scripts/lib/whole-members.ts), and one that only copies
 * members of other sets under their jobs (`copyErrors`).
 * Each set's type names are the set name in PascalCase plus `Member` or `Job` (`closed.discourseHook` →
 * `ClosedDiscourseHookMember`, `ClosedDiscourseHookJob`). Sets, members and jobs are sorted by code point, so the
 * output depends only on the inventories.
 *
 * It writes `src/grammar/jobs.generated.ts` with them: `SetJobs`, each set's job union by set name, the `form.*` tables
 * included, which types the lookups by set and job (`memberCode`, src/forms/set-jobs.ts), and the job constants of
 * `JOB_CONSTANTS` (`ROLE.subject`). It holds no spelling, so an engine module may import it.
 *
 * It writes `src/grammar/data-forms.generated.ts` first: each data set's spellings by job, which a form table's `same`
 * reads, so the parser modules are imported only after it.
 * It also writes `src/grammar/ids.generated.ts`: the union `RejectionId` and the list `REJECTION_IDS` of the rejection
 * ids the row registry gives (`REJECTIONS`, src/grammar/registry.ts: one per row with a `message`), sorted by code
 * point.
 * And it writes the generated blocks of the word grammar, `src/forms/word.peggy` (docs/meta/grammar-tables.md#word-grammar):
 * each rule or preamble table that lists spellings, written from the default inventory's form tables
 * (`fillWordGrammar`, src/forms/word-blocks.ts); the text outside the blocks is kept as it is.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadClosedWords } from "../src/closed-words.js";
import { defineCli } from "../src/define-cli.mjs";
import { groupsOf, JOB_LISTS } from "../src/forms/job-lists.js";
import { FORM_TABLES, formOf, formsOf, memberForm, type DataForms } from "../src/forms/tables.js";
import { REJECTIONS as ROW_REJECTIONS } from "../src/grammar/registry.js";
import type { FormMember, FormTable, JobList } from "../src/grammar/types.js";
import { parseOverlayCsv } from "../src/lexicon-search.js";
import { readData } from "../src/repo-paths.js";
import { tableSources, wholeErrors } from "./lib/whole-members.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/** The generated file, relative to the repo root. */
export const OUTPUT = "src/grammar/sets.generated.ts";
/** The generated jobs, relative to the repo root: each set's job union by set name, and the job constants. */
export const JOBS_OUTPUT = "src/grammar/jobs.generated.ts";
/** The sets whose jobs have a constant (`ENDING.concrete`), by its name: those engine code compares a word's part with. */
export const JOB_CONSTANTS: Readonly<Record<string, string>> = {
  ROLE: "form.roleLetter",
  ENDING: "parser.WORD_ENDING_CONSTRUCTIONS",
  SERIES: "parser.JOIN_SERIES",
  VOWEL: "form.vowelSeries",
};
/**
 * The `form.*` tables that are sets: a word spells their members and no `parser.*` table names those members, so a trade
 * reaches them only as a set of their own.
 */
export const FORM_SETS: ReadonlySet<string> = new Set(["form.roleLetter", "form.vowelSeries"]);
/** The generated rejection ids, relative to the repo root. */
export const IDS_OUTPUT = "src/grammar/ids.generated.ts";
/** The generated data spellings by job, relative to the repo root: what a form table's `same` reads for a data set. */
export const DATA_FORMS_OUTPUT = "src/grammar/data-forms.generated.ts";
/** The generated memory cues by job, relative to the repo root: what a summary's `cue` entry renders for a data set. */
export const DATA_CUES_OUTPUT = "src/grammar/data-cues.generated.ts";
/** The word grammar, relative to the repo root: its generated blocks are written from the form tables. */
export const WORD_GRAMMAR = "src/forms/word.peggy";

/** The word grammar's text with its generated blocks written from the default inventory. */
export async function renderWordGrammar(root: string = ROOT): Promise<string> {
  const [{ fillWordGrammar }, { defaultFormInventory }] = await Promise.all([import("../src/forms/word-blocks.js"), import("../src/forms/inventory.js")]);
  return fillWordGrammar(readFileSync(resolve(root, WORD_GRAMMAR), "utf8"), defaultFormInventory());
}

/**
 * The exported parser inventories of the sets probe, by export name. Unexported ones are not reachable here. The
 * modules are imported only when called, after the data spellings are written, since a parser module that reads a form
 * table resolves its members as it loads.
 */
export async function parserInventories(): Promise<Record<string, unknown>> {
  const [closedRoots, boundaries, classify, constructions, hookJobs, enforce, enforceStructure, resolvePointers, scope, readTerms, overlayGrade] = await Promise.all([
    import("../src/closed-roots.js"),
    import("../src/parse/boundaries.js"),
    import("../src/parse/classify.js"),
    import("../src/parse/construction-sets.js"),
    import("../src/parse/hook-jobs.js"),
    import("../src/parse/enforce.js"),
    import("../src/parse/enforce-structure.js"),
    import("../src/parse/resolve-pointers.js"),
    import("../src/parse/scope.js"),
    import("../src/interpret/read-terms.js"),
    import("../src/parse/overlay-grade.js"),
  ]);
  return {
    CLOSED_ENTRIES: closedRoots.CLOSED_ENTRIES,
    ENFORCE_TIME_HINGES: enforceStructure.ENFORCE_TIME_HINGES,
    FORCE_CONSTRUCTIONS: constructions.FORCE_CONSTRUCTIONS,
    GRADED_STANCE_KINDS: overlayGrade.GRADED_STANCE_KINDS,
    HOLDER_HOST_KINDS: classify.HOLDER_HOST_KINDS,
    HOOK_JOBS: hookJobs.HOOK_JOBS,
    JOIN_PLURAL_CONSTRUCTIONS: constructions.JOIN_PLURAL_CONSTRUCTIONS,
    NESTED_KINDS: boundaries.NESTED_KINDS,
    NUMBER_FEATURE_CONSTRUCTIONS: constructions.NUMBER_FEATURE_CONSTRUCTIONS,
    PAIRING_JOINS: enforce.PAIRING_JOINS,
    POLAR_CONSTRUCTIONS: constructions.POLAR_CONSTRUCTIONS,
    READ_TIME_HINGES: readTerms.READ_TIME_HINGES,
    RESOLVE_TIME_HINGES: resolvePointers.RESOLVE_TIME_HINGES,
    RESTRICTOR_CONSTRUCTIONS: constructions.RESTRICTOR_CONSTRUCTIONS,
    SAKE_FEATURE_CONSTRUCTIONS: constructions.SAKE_FEATURE_CONSTRUCTIONS,
    SCOPE_TIME_HINGES: scope.SCOPE_TIME_HINGES,
    WORD_FAMILY_CONSTRUCTIONS: constructions.WORD_FAMILY_CONSTRUCTIONS,
    WORD_READING_CONSTRUCTIONS: constructions.WORD_READING_CONSTRUCTIONS,
    WORD_XFAMILY_CONSTRUCTIONS: constructions.WORD_XFAMILY_CONSTRUCTIONS,
  };
}

/** One set: its members and the job ids its rows carry (empty when none). */
export type GrammarSet = { name: string; members: string[]; jobs: string[] };

/** A row of a data inventory: its kind, the member it gives, and its job, if any. */
export type KindRow = { kind: string; member: string; job?: string | undefined };

const byCodePoint = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = (values: Iterable<string>): string[] => [...new Set(values)].sort(byCodePoint);

/** `discourse-hook` → `discourseHook`, `join_relation` → `joinRelation`. */
export function camelKind(kind: string): string {
  return kind.replace(/[-_]+([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

/** Groups data rows by kind into sets named `<source>.<camelKind>`. */
export function kindSets(source: string, rows: readonly KindRow[]): GrammarSet[] {
  const groups = new Map<string, KindRow[]>();
  for (const row of rows) groups.set(row.kind, [...(groups.get(row.kind) ?? []), row]);
  return [...groups].map(([kind, group]) => ({
    name: `${source}.${camelKind(kind)}`,
    members: sortedUnique(group.map((row) => row.member)),
    jobs: sortedUnique(group.flatMap((row) => (row.job ? [row.job] : []))),
  }));
}

/** The members and jobs of one parser inventory value (see the header for the rule), sorted. */
export function inventorySet(name: string, value: unknown): GrammarSet {
  const { members, jobs } = inventoryMembers(name, value);
  return { name: `parser.${name}`, members: sortedUnique(members), jobs: sortedUnique(jobs) };
}

/** The members and jobs of one parser inventory value, in its iteration order. */
export function inventoryMembers(name: string, value: unknown): { members: string[]; jobs: string[] } {
  const members: string[] = [];
  const jobs: string[] = [];
  const item = (element: unknown): void => {
    if (typeof element === "string") members.push(element);
    else if (element && typeof element === "object" && typeof (element as { name?: unknown }).name === "string")
      members.push((element as { name: string }).name);
    else throw new Error(`parser.${name}: an element is neither a string nor an object with a name`);
  };
  if (value instanceof Set || Array.isArray(value)) for (const element of value) item(element);
  else if (value && typeof value === "object")
    for (const [key, entry] of Object.entries(value)) {
      members.push(key);
      const job = entry && typeof entry === "object" ? (entry as { job?: unknown }).job : undefined;
      if (typeof job === "string") jobs.push(job);
    }
  else throw new Error(`parser.${name}: not a set, an array or a record`);
  return { members, jobs };
}

/** A data row's or a form table member's spelling and job, for {@link jobErrors}. */
export type JobPair = { member: string; job?: string | undefined };

/**
 * What is wrong with a spelling set's jobs: a member with no job, a member with two, a job on two members, a job that is
 * not camelCase (`rank/more`), a job one of whose camelCase words is the member's spelling (`addToEarlier` does not
 * contain `ar`).
 */
export function jobErrors(set: string, pairs: readonly JobPair[]): string[] {
  const errors: string[] = [];
  const jobOf = new Map<string, string>();
  const memberOf = new Map<string, string>();
  for (const { member, job } of pairs) {
    if (!job) {
      errors.push(`${set}: ${member} has no job`);
      continue;
    }
    if (!/^[a-z][a-zA-Z0-9]*$/.test(job)) errors.push(`${set}: job ${job} is not camelCase`);
    const had = jobOf.get(member);
    if (had !== undefined && had !== job) errors.push(`${set}: ${member} has two jobs, ${had} and ${job}`);
    jobOf.set(member, job);
    const other = memberOf.get(job);
    if (other !== undefined && other !== member) errors.push(`${set}: job ${job} is on ${other} and ${member}`);
    memberOf.set(job, member);
    const words = job.match(/[a-z]+|[A-Z][a-z]*/g) ?? [];
    if (words.some((word) => word.toLowerCase() === member)) errors.push(`${set}: job ${job} contains its spelling ${member}`);
  }
  return errors;
}

/** The spellings of the data sets by job (`closed.turn` → `command` → `yol`), from the inventory rows. */
export function dataForms(rows: readonly { set: string; member: string; job?: string | undefined }[]): DataForms {
  const out: Record<string, Record<string, string>> = {};
  for (const { set, member, job } of rows) if (job) (out[set] ??= {})[job] = member;
  return out;
}

/** The text of the generated data spellings file. */
export function renderDataForms(forms: DataForms): string {
  const sets = Object.keys(forms).sort(byCodePoint);
  const out = [
    "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
    "// Each data set's spellings by job (data/closed-words.csv, data/lexicon-overlays.csv): what a form table's `same` reads.",
    "",
    "export const DATA_FORMS = {",
  ];
  for (const set of sets) {
    out.push(`  ${JSON.stringify(set)}: {`);
    for (const job of Object.keys(forms[set]!).sort(byCodePoint)) out.push(`    ${job}: ${JSON.stringify(forms[set]![job])},`);
    out.push("  },");
  }
  out.push("} as const;");
  return `${out.join("\n")}\n`;
}

/** `src/grammar/data-cues.generated.ts`: each data set's memory cues by job, a member left out when its rows give different ones or none; and the role letter of a member whose rows all have one. */
export function renderDataCues(rows: readonly DataCueRow[] = dataCueRows()): string {
  const cues = new Map<string, Map<string, Set<string>>>();
  const letters = new Map<string, Set<string>>();
  for (const { set, job, cue, letter } of rows) {
    if (!job) continue;
    (letters.get(`${set}.${job}`) ?? letters.set(`${set}.${job}`, new Set()).get(`${set}.${job}`)!).add(letter);
    const jobs = cues.get(set) ?? cues.set(set, new Map()).get(set)!;
    (jobs.get(job) ?? jobs.set(job, new Set()).get(job)!).add(cue);
  }
  const out = [
    "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
    "// Each data set's memory cues by job (`cue` of data/closed-words.csv, `mnemonic` of data/lexicon-overlays.csv), where a",
    "// job's rows agree on one: what an agent summary's `cue` entry renders (src/grammar/summary-homes.ts).",
    "",
    "export const DATA_CUES: Readonly<Record<string, Readonly<Record<string, string>>>> = {",
  ];
  const oneLetter: string[] = [];
  for (const set of [...cues.keys()].sort(byCodePoint)) {
    const held = [...cues.get(set)!].filter(([, c]) => c.size === 1 && ![...c][0]!.match(/^\s*$/)).sort(([a], [b]) => byCodePoint(a, b));
    if (!held.length) continue;
    out.push(`  ${JSON.stringify(set)}: {`, ...held.map(([job, c]) => `    ${job}: ${JSON.stringify([...c][0])},`), "  },");
    for (const [job] of held) {
      const own = letters.get(`${set}.${job}`)!;
      if (own.size === 1 && !own.has("")) oneLetter.push(`  ${JSON.stringify(`${set}.${job}`)}: ${JSON.stringify([...own][0])},`);
    }
  }
  out.push("};", "", "/** The role letter of each member above whose rows all have the one, which the cue writes the word with. */", "export const DATA_CUE_LETTERS: Readonly<Partial<Record<string, string>>> = {", ...oneLetter, "};");
  return `${out.join("\n")}\n`;
}

/** A data row's memory cue, with its set, its job and the role letter it is for (empty for none: a closed word, an overlay's bare stem). */
type DataCueRow = { set: string; job?: string | undefined; cue: string; letter: string };

/** The memory cue of each row of the two data files. */
export const dataCueRows = (): DataCueRow[] => [
  ...loadClosedWords().map((row) => ({ set: `closed.${camelKind(row.kind)}`, job: row.job, cue: row.cue, letter: "" })),
  ...parseOverlayCsv(readData("lexicon-overlays.csv")).map((row) => ({ set: `overlay.${camelKind(row.kind)}`, job: row.job, cue: row.mnemonic, letter: row.pos === "cite" ? "" : row.pos })),
];

/** The inventory rows of the two data files, each with its set name. */
export function dataRows(): { set: string; member: string; job?: string | undefined }[] {
  return [
    ...loadClosedWords().map((row) => ({ set: `closed.${camelKind(row.kind)}`, member: row.form, job: row.job })),
    ...parseOverlayCsv(readData("lexicon-overlays.csv")).map((row) => ({ set: `overlay.${camelKind(row.kind)}`, member: row.senseForm, job: row.job })),
  ];
}

/**
 * A form table's set, and what is wrong with it: its jobs ({@link jobErrors}), and for a `parser.*` table, any
 * difference from the parser export of that name, member for member in order (`value`, undefined when none is probed).
 */
export function tableSet(table: FormTable, data: DataForms, value: unknown): { set: GrammarSet; errors: string[] } {
  const forms = formsOf(table, data);
  const errors = jobErrors(table.name, table.members.map((m) => ({ member: memberForm(m, data), job: m.job })));
  const set = { name: table.name, members: sortedUnique(forms), jobs: sortedUnique(table.members.map((m) => m.job)) };
  if (table.name.startsWith("parser.") && value !== undefined) {
    const exported = inventoryMembers(table.name.slice("parser.".length), value).members;
    if (exported.join(" ") !== forms.join(" ")) errors.push(`${table.name}: the table gives ${forms.join(" ")}, the parser export ${exported.join(" ")}`);
  }
  return { set, errors };
}

/**
 * The tables that should be job lists: each whose every member is another set's whole member (`same`, with no `part` and
 * no written twin) under the job it has there, whether of one set or of several, so that the table spells nothing and
 * gives no spelling a job of its own.
 */
export function copyErrors(tables: readonly FormTable[]): string[] {
  const copies = (member: FormMember): boolean => "same" in member && member.part === undefined && member.written === undefined && member.same.endsWith(`.${member.job}`);
  return tables
    .filter((table) => table.members.length > 0 && table.members.every(copies))
    .map((table) => {
      const sets = sortedUnique(table.members.map((m) => ("same" in m ? m.same.slice(0, m.same.lastIndexOf(".")) : "")));
      return `${table.name}: every member is one of ${sets.join(", ")} under the same job; write it as a job list (src/forms/job-lists.ts)`;
    });
}

/** A job list's set, its members the spellings of the jobs it names (`groupsOf`), and what is wrong with those jobs, one named twice included. */
export function listSet(list: JobList, data: DataForms): { set: GrammarSet; errors: string[] } {
  const pairs = groupsOf(list, data).flatMap(({ set, jobs }) => jobs.map((job) => ({ member: formOf(`${set}.${job}`, data), job })));
  const jobs = sortedUnique(pairs.map((p) => p.job));
  const errors = jobs.length === pairs.length ? [] : [`${list.name}: names a job twice`];
  return { set: { name: list.name, members: sortedUnique(pairs.map((p) => p.member)), jobs }, errors };
}

/**
 * Every set from the repo's data, form tables and parser modules, sorted by name, and what is wrong with their jobs or
 * tables, a member a table spells whole that is made of others included (`wholeErrors`). A parser set with a form table
 * or a job list is read from it; a `form.*` table is checked, and is a set only in {@link FORM_SETS}.
 */
export async function collectSets(data: DataForms = dataForms(dataRows())): Promise<{ sets: GrammarSet[]; errors: string[] }> {
  const rows = dataRows();
  const errors: string[] = [];
  const bySet = new Map<string, JobPair[]>();
  for (const row of rows) bySet.set(row.set, [...(bySet.get(row.set) ?? []), row]);
  for (const [set, pairs] of bySet) errors.push(...jobErrors(set, pairs));
  const inventories = await parserInventories();
  const tables = new Map<string, GrammarSet>();
  for (const table of FORM_TABLES) {
    const checked = tableSet(table, data, inventories[table.name.slice("parser.".length)]);
    errors.push(...checked.errors);
    if (table.name.startsWith("parser.") || FORM_SETS.has(table.name)) tables.set(table.name, checked.set);
  }
  for (const list of JOB_LISTS) {
    const checked = listSet(list, data);
    errors.push(...checked.errors);
    if (list.name.startsWith("parser.")) tables.set(list.name, checked.set);
  }
  errors.push(...copyErrors(FORM_TABLES));
  errors.push(...wholeErrors(FORM_TABLES, data, tableSources(ROOT)));
  const sets = [
    ...kindSets("closed", rows.filter((r) => r.set.startsWith("closed.")).map((r) => ({ kind: r.set.slice("closed.".length), member: r.member, job: r.job }))),
    ...kindSets("overlay", rows.filter((r) => r.set.startsWith("overlay.")).map((r) => ({ kind: r.set.slice("overlay.".length), member: r.member, job: r.job }))),
    ...tables.values(),
    ...Object.entries(inventories).flatMap(([name, value]) => (tables.has(`parser.${name}`) ? [] : [inventorySet(name, value)])),
  ].sort((a, b) => byCodePoint(a.name, b.name));
  return { sets, errors };
}

/** `closed.discourseHook` → `ClosedDiscourseHook`, `parser.JOIN_SERIES` → `ParserJoinSeries`. */
export function typeBase(setName: string): string {
  return setName
    .split(/[._]/)
    .filter(Boolean)
    .map((part) => (/^[A-Z0-9]+$/.test(part) ? part.charAt(0) + part.slice(1).toLowerCase() : part))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

const WIDTH = 120;

/** `export type NAME = "a" | "b";`, wrapped one member per line past {@link WIDTH}. */
function union(name: string, values: readonly string[]): string {
  const head = `export type ${name} =`;
  if (values.length === 0) return `${head} never;`;
  const literals = values.map((value) => JSON.stringify(value));
  const oneLine = `${head} ${literals.join(" | ")};`;
  if (oneLine.length <= WIDTH) return oneLine;
  return `${head}\n${literals.map((literal) => `  | ${literal}`).join("\n")};`;
}

/** An array literal at the given indent, packed into lines up to {@link WIDTH}. */
function array(values: readonly string[], indent: string): string {
  const literals = values.map((value) => JSON.stringify(value));
  const oneLine = `[${literals.join(", ")}]`;
  if (indent.length + oneLine.length + 12 <= WIDTH) return oneLine;
  const lines: string[] = [];
  let line = "";
  for (const literal of literals) {
    const next = line ? `${line} ${literal},` : `${literal},`;
    if (line && indent.length + 2 + next.length > WIDTH) {
      lines.push(line);
      line = `${literal},`;
    } else line = next;
  }
  if (line) lines.push(line);
  return `[\n${lines.map((l) => `${indent}  ${l}`).join("\n")}\n${indent}]`;
}

/** The text of the generated file for these sets. */
export function renderSets(sets: readonly GrammarSet[]): string {
  const sorted = [...sets].sort((a, b) => byCodePoint(a.name, b.name));
  const out: string[] = [
    "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
    "// Every inventory set a grammar row may name: its members and, where its rows carry jobs, its job ids.",
    "",
  ];
  for (const set of sorted) {
    out.push(`/** The members of the \`${set.name}\` set. */`);
    out.push(union(`${typeBase(set.name)}Member`, set.members));
    if (set.jobs.length > 0) {
      out.push(`/** The job ids the \`${set.name}\` set's rows carry. */`);
      out.push(union(`${typeBase(set.name)}Job`, set.jobs));
    }
    out.push("");
  }
  out.push("/** Every set name. */");
  out.push(union("SetName", sorted.map((set) => set.name)));
  out.push("");
  out.push("/** Every job id on an inventory row (\`closed.*\`, \`overlay.*\`); a form table's jobs keep their own union. */");
  out.push(union("JobId", sortedUnique(sorted.filter((set) => /^(closed|overlay)\./.test(set.name)).flatMap((set) => set.jobs))));
  out.push("");
  out.push("/** Each set's members (and jobs, where it has them), for tools that read them at run time. */");
  out.push("export const GRAMMAR_SETS = {");
  for (const set of sorted) {
    out.push(`  ${JSON.stringify(set.name)}: {`);
    out.push(`    members: ${array(set.members, "    ")},`);
    if (set.jobs.length > 0) out.push(`    jobs: ${array(set.jobs, "    ")},`);
    out.push("  },");
  }
  out.push("} as const satisfies Record<SetName, { members: readonly string[]; jobs?: readonly string[] }>;");
  out.push("");
  out.push("/** A set's members; throws on a name that is no set, so a typo or a renamed set never reads as empty. */");
  out.push("export function membersOf(set: string): readonly string[] {");
  out.push("  if (!Object.hasOwn(GRAMMAR_SETS, set)) throw new Error(`no grammar set ${set}`);");
  out.push("  return GRAMMAR_SETS[set as SetName].members;");
  out.push("}");
  return `${out.join("\n")}\n`;
}

/**
 * The text of the generated jobs file: `SetJobs` over the sets an inventory holds (the data sets and the form tables),
 * `ListJobs` over the job lists, and each constant of `constants`, its keys in its table's order.
 */
export function renderJobs(sets: readonly GrammarSet[], tables: readonly FormTable[] = FORM_TABLES, constants: Readonly<Record<string, string>> = JOB_CONSTANTS): string {
  const jobsOf = new Map(tables.map((table): [string, string[]] => [table.name, table.members.map((m) => m.job)]));
  const named = sets.filter((set) => set.jobs.length > 0 && (/^(closed|overlay)\./.test(set.name) || jobsOf.has(set.name))).map((set) => set.name);
  const parts = [...jobsOf.keys()].filter((name) => !named.includes(name)).sort(byCodePoint);
  const types = named.map((name) => `${typeBase(name)}Job`).sort(byCodePoint);
  const out = [
    "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
    "// Each spelling set's jobs by set name, and the job constants; it holds no spelling.",
    "",
    `import type {\n${types.map((type) => `  ${type},`).join("\n")}\n} from "./sets.generated.js";`,
    "",
    "/** Each spelling set and its members' jobs. */",
    "export type SetJobs = {",
    ...[...named, ...parts].sort(byCodePoint).map((name) => `  ${JSON.stringify(name)}: ${jobsOf.has(name) && !named.includes(name) ? sortedUnique(jobsOf.get(name)!).map((job) => JSON.stringify(job)).join(" | ") : `${typeBase(name)}Job`};`),
    "};",
  ];
  out.push("", "/** Each job list's jobs, by the set they are of. */", "export type ListJobs = {");
  for (const list of [...JOB_LISTS].sort((a, b) => byCodePoint(a.name, b.name))) {
    const groups = groupsOf(list).map(({ set, jobs }) => `${JSON.stringify(set)}: ${sortedUnique(jobs).map((job) => JSON.stringify(job)).join(" | ")}`);
    out.push(`  ${JSON.stringify(list.name)}: { ${groups.join("; ")} };`);
  }
  out.push("};");
  for (const [constant, set] of Object.entries(constants)) {
    const jobs = jobsOf.get(set);
    if (!jobs) throw new Error(`grammar-sets: ${constant} names ${set}, which is no form table`);
    out.push("", `/** Each member of \`${set}\`, by its job: compare a word's part with \`${constant}.${jobs[0]}\`, never with letters. */`);
    out.push(`export const ${constant} = {`, ...jobs.map((job) => `  ${job}: ${JSON.stringify(job)},`), `} as const satisfies { readonly [J in SetJobs[${JSON.stringify(set)}]]: J };`);
  }
  return `${out.join("\n")}\n`;
}

/** The text of the generated rejection-id file for these ids: the union and the list, sorted by code point. */
export function renderIds(ids: Iterable<string>): string {
  const sorted = sortedUnique(ids);
  return [
    "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
    "// Every rejection id the row registry gives (src/grammar/registry.ts `REJECTIONS`: one per row with a `message`).",
    "",
    "/** A rejection id: the id `ConstructionError` carries. */",
    union("RejectionId", sorted),
    "",
    "/** Every rejection id, sorted by code point. */",
    `export const REJECTION_IDS = ${array(sorted, "")} as const satisfies readonly RejectionId[];`,
    "",
  ].join("\n");
}

/** The rejection ids of the row registry. */
export function collectRejectionIds(): string[] {
  return Object.keys(ROW_REJECTIONS);
}

/** Writes the file (`write`) or reports whether it is current; returns true when the file on disk is current. */
export function syncSets(root: string, text: string, write: boolean, output: string = OUTPUT): boolean {
  const path = resolve(root, output);
  let current = "";
  try {
    current = readFileSync(path, "utf8");
  } catch (error) {
    // fallback: optional data: a missing file is not current, and --write creates it
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  if (current === text) return true;
  if (write) writeFileSync(path, text);
  return false;
}

const cli = defineCli({
  summary:
    "Grammar sets: writes, or checks, src/grammar/sets.generated.ts (every inventory a grammar row may name as a set),\n" +
    "src/grammar/jobs.generated.ts (each set's jobs, and the job constants), src/grammar/ids.generated.ts (the\n" +
    "rejection ids the row registry gives) and the generated blocks of\n" +
    "src/forms/word.peggy (the rules that list spellings, from the form tables). With no flag it writes nothing and\n" +
    "fails when a file on disk differs from what it would write.",
  flags: { write: { type: "boolean", help: "write each file that is stale" } },
  exits: { 0: "every file current, or written", 1: "a file is stale (no --write)" },
});

async function main(argv: string[]): Promise<number> {
  const { write } = cli.parse(argv).flags;
  const data = dataForms(dataRows());
  const dataText = renderDataForms(data);
  // The data spellings go first, so the parser modules that resolve a form table read them as they load.
  const dataCurrent = syncSets(ROOT, dataText, write, DATA_FORMS_OUTPUT);
  const cuesText = renderDataCues();
  if (write) syncSets(ROOT, cuesText, write, DATA_CUES_OUTPUT);
  const { sets, errors } = await collectSets(data);
  if (errors.length > 0) {
    for (const error of errors) console.error(`grammar-sets: ${error}`);
    return 1;
  }
  const ids = collectRejectionIds();
  let stale = false;
  if (dataCurrent) console.log(`grammar-sets: ${DATA_FORMS_OUTPUT} is current.`);
  else if (write) console.log(`grammar-sets: wrote ${DATA_FORMS_OUTPUT}.`);
  else {
    console.error(`grammar-sets: ${DATA_FORMS_OUTPUT} is stale. Fix: npm run grammar-sets -- --write`);
    stale = true;
  }
  for (const [output, text, count] of [
    [DATA_CUES_OUTPUT, cuesText, "each data set's cues"],
    [OUTPUT, renderSets(sets), `${sets.length} sets`],
    [JOBS_OUTPUT, renderJobs(sets), "each set's jobs"],
    [IDS_OUTPUT, renderIds(ids), `${ids.length} rejection ids`],
    [WORD_GRAMMAR, await renderWordGrammar(), "its generated blocks"],
  ] as const) {
    if (syncSets(ROOT, text, write, output)) console.log(`grammar-sets: ${output} is current (${count}).`);
    else if (write) console.log(`grammar-sets: wrote ${output} (${count}).`);
    else {
      console.error(`grammar-sets: ${output} is stale. Fix: npm run grammar-sets -- --write`);
      stale = true;
    }
  }
  return stale ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
