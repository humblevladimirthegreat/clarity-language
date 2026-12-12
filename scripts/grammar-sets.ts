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
 * - `parser.<EXPORT_NAME>`: each exported parser inventory the sets probe lists (`PARSER_INVENTORIES` below), named
 *   by its export as written. Members are a set's or an array's values (an object element gives its `name`), or a
 *   record's keys; jobs are the records' `job` fields, where they have one (`JOIN_SERIES`).
 * Each set's type names are the set name in PascalCase plus `Member` or `Job` (`closed.discourseHook` →
 * `ClosedDiscourseHookMember`, `ClosedDiscourseHookJob`). Sets, members and jobs are sorted by code point, so the
 * output depends only on the inventories.
 *
 * It also writes `src/grammar/ids.generated.ts`: the union `RejectionId` and the list `REJECTION_IDS` of the rejection
 * ids the row registry gives (`REJECTIONS`, src/grammar/registry.ts: one per row with a `message`), sorted by code
 * point.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { CLOSED_ENTRIES } from "../src/closed-roots.js";
import { loadClosedWords } from "../src/closed-words.js";
import { defineCli } from "../src/define-cli.mjs";
import { REJECTIONS as ROW_REJECTIONS } from "../src/grammar/registry.js";
import { parseOverlayCsv } from "../src/lexicon-search.js";
import { NESTED_KINDS } from "../src/parse/boundaries.js";
import { HOLDER_HOST_KINDS } from "../src/parse/classify.js";
import {
  FORCE_CONSTRUCTIONS,
  HOOK_FORM_CONSTRUCTIONS,
  JOIN_PLURAL_CONSTRUCTIONS,
  JOIN_SERIES_CONSTRUCTIONS,
  NUMBER_FEATURE_CONSTRUCTIONS,
  POLAR_CONSTRUCTIONS,
  RANGE_MEMBER_CONSTRUCTIONS,
  RESTRICTOR_CONSTRUCTIONS,
  SAKE_FEATURE_CONSTRUCTIONS,
  STAND_IN_CONSTRUCTIONS,
  WORD_ENDING_CONSTRUCTIONS,
  WORD_FAMILY_CONSTRUCTIONS,
  WORD_PLURAL_CONSTRUCTIONS,
  WORD_READING_CONSTRUCTIONS,
  WORD_XFAMILY_CONSTRUCTIONS,
} from "../src/parse/construction-sets.js";
import { ENDINGS } from "../src/parse/gloss-inverse.js";
import { EXTRA_NOUN_HOOKS } from "../src/parse/hook-compounds.js";
import { HOOK_JOBS, SPAN_ENDPOINT_KIND, SPAN_VOWELS } from "../src/parse/hook-jobs.js";
import { CLEARING_LINKERS, LINKER_ENGLISH } from "../src/parse/linkers.js";
import { HOOK_EXTRA_NOUN, HOOK_IN_CLAUSE, JOIN_JOB_STANDALONE } from "../src/parse/morph-gloss-tables.js";
import { PAIRING_JOINS } from "../src/parse/enforce.js";
import { DIRECTIVE_ACTS, ENFORCE_TIME_HINGES, LIVE_CHANNELS, MEMORY_CHANNELS, REPORTED_CHANNELS } from "../src/parse/enforce-structure.js";
import { RESOLVE_TIME_HINGES } from "../src/parse/resolve.js";
import { SCOPE_TIME_HINGES } from "../src/parse/scope.js";
import { READ_TIME_HINGES } from "../src/interpret/read-terms.js";
import { JOIN_BY_POS } from "../src/parse/tokens.js";
import { GRADED_STANCE_KINDS } from "../src/parse/overlay-grade.js";
import { BAR_SERIES, BINDER_SERIES, JOIN_SERIES, KIND_SERIES, POINT_BACK_HOOKS, RANK_SERIES, RESPECTIVELY_ENDINGS, SCALE_SERIES, SEQUENCE_SERIES, STACKED_JOIN_R_POS, STACKED_R_EXEMPT_VOWELS, TIME_HOOKS, TIME_JOINS } from "../src/parse/series.js";
import { readData } from "../src/repo-paths.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/** The generated file, relative to the repo root. */
export const OUTPUT = "src/grammar/sets.generated.ts";
/** The generated rejection ids, relative to the repo root. */
export const IDS_OUTPUT = "src/grammar/ids.generated.ts";

/** The exported parser inventories of the sets probe, by export name. Unexported ones are not reachable here. */
const PARSER_INVENTORIES: Record<string, unknown> = {
  BAR_SERIES,
  BINDER_SERIES,
  CLEARING_LINKERS,
  CLOSED_ENTRIES,
  DIRECTIVE_ACTS,
  ENDINGS,
  ENFORCE_TIME_HINGES,
  EXTRA_NOUN_HOOKS,
  FORCE_CONSTRUCTIONS,
  GRADED_STANCE_KINDS,
  HOLDER_HOST_KINDS,
  HOOK_EXTRA_NOUN,
  HOOK_FORM_CONSTRUCTIONS,
  HOOK_IN_CLAUSE,
  HOOK_JOBS,
  JOIN_BY_POS,
  JOIN_JOB_STANDALONE,
  JOIN_PLURAL_CONSTRUCTIONS,
  JOIN_SERIES,
  JOIN_SERIES_CONSTRUCTIONS,
  KIND_SERIES,
  LINKER_ENGLISH,
  LIVE_CHANNELS,
  MEMORY_CHANNELS,
  NESTED_KINDS,
  NUMBER_FEATURE_CONSTRUCTIONS,
  PAIRING_JOINS,
  POINT_BACK_HOOKS,
  POLAR_CONSTRUCTIONS,
  RANGE_MEMBER_CONSTRUCTIONS,
  RANK_SERIES,
  READ_TIME_HINGES,
  REPORTED_CHANNELS,
  RESOLVE_TIME_HINGES,
  RESPECTIVELY_ENDINGS,
  RESTRICTOR_CONSTRUCTIONS,
  SAKE_FEATURE_CONSTRUCTIONS,
  SCALE_SERIES,
  SCOPE_TIME_HINGES,
  SEQUENCE_SERIES,
  SPAN_ENDPOINT_KIND,
  SPAN_VOWELS,
  STACKED_JOIN_R_POS,
  STACKED_R_EXEMPT_VOWELS,
  STAND_IN_CONSTRUCTIONS,
  TIME_HOOKS,
  TIME_JOINS,
  WORD_ENDING_CONSTRUCTIONS,
  WORD_FAMILY_CONSTRUCTIONS,
  WORD_PLURAL_CONSTRUCTIONS,
  WORD_READING_CONSTRUCTIONS,
  WORD_XFAMILY_CONSTRUCTIONS,
};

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

/** The members and jobs of one parser inventory value (see the header for the rule). */
export function inventorySet(name: string, value: unknown): GrammarSet {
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
  return { name: `parser.${name}`, members: sortedUnique(members), jobs: sortedUnique(jobs) };
}

/** Every set from the repo's data and parser modules, sorted by name. */
export function collectSets(): GrammarSet[] {
  const closed = loadClosedWords().map((row) => ({ kind: row.kind, member: row.form, job: row.job }));
  const overlays = parseOverlayCsv(readData("lexicon-overlays.csv")).map((row) => ({
    kind: row.kind,
    member: row.senseForm,
    job: row.job,
  }));
  return [
    ...kindSets("closed", closed),
    ...kindSets("overlay", overlays),
    ...Object.entries(PARSER_INVENTORIES).map(([name, value]) => inventorySet(name, value)),
  ].sort((a, b) => byCodePoint(a.name, b.name));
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
  out.push("/** Every job id on an inventory row (\`closed.*\`, \`overlay.*\`); a parser set's jobs keep their own union. */");
  out.push(union("JobId", sortedUnique(sorted.filter((set) => !set.name.startsWith("parser.")).flatMap((set) => set.jobs))));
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
    "Grammar sets: writes, or checks, src/grammar/sets.generated.ts (every inventory a grammar row may name as a set)\n" +
    "and src/grammar/ids.generated.ts (the rejection ids the row registry gives). With no flag it writes nothing and\n" +
    "fails when either file on disk differs from what it would write.",
  flags: { write: { type: "boolean", help: "write each file that is stale" } },
  exits: { 0: "both files current, or written", 1: "a file is stale (no --write)" },
});

function main(argv: string[]): number {
  const { write } = cli.parse(argv).flags;
  const sets = collectSets();
  const ids = collectRejectionIds();
  let stale = false;
  for (const [output, text, count] of [
    [OUTPUT, renderSets(sets), `${sets.length} sets`],
    [IDS_OUTPUT, renderIds(ids), `${ids.length} rejection ids`],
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
