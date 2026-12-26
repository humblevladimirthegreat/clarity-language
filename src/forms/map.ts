/**
 * The forms map (`npm run forms -- --map REV`): the members whose spelling differs between the inventories of a git
 * revision and of the working tree, set by set, with what each changed set's members are made of, so that
 * `retie-docs --forms MAP` builds the respeller's inventory from the map alone.
 *
 * An inventory is every spelling set's spelling by job: each form table under `src/grammar/forms/` (a `parser.*` set or
 * a `form.*` part), each `closed.<kind>` set of `data/closed-words.csv` and each `overlay.<kind>` set of
 * `data/lexicon-overlays.csv`, named as `npm run grammar-sets` names them. A revision's form tables are read from their
 * text with the TypeScript parser, never imported, and their `same` and `parts` references resolve against
 * that revision's own tables and data.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";

import ts from "typescript";

import { camelKind, dataForms } from "../../scripts/grammar-sets.ts";
import { parseClosedWordsCsv } from "../closed-words.js";
import { listDirRequired, readRequired } from "../fs-required.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { FormMember, FormTable } from "../grammar/types.js";
import { parseOverlayCsv, type OverlayRow } from "../lexicon-search.js";
import { REPO_ROOT } from "../repo-paths.js";
import { HOLDER_HOST_KINDS } from "../parse/classify.js";
import { isTreeRoot } from "../parse/default-tables.js";
import { measureSets, movedInventory, senseRoles, type MadeOf, type PartIndex } from "./drill-sets.js";
import type { Inventory, TradeSlot } from "./respell.js";
import { defaultFormInventory, type FormInventory } from "./inventory.js";
import { memberText } from "./set-jobs.js";
import { asSpelling, type SetForms } from "./spelling.js";
import { memberForm } from "./tables.js";
import { DEFAULT_WORD_PARSER, type WordParser } from "./word.js";
import { endsOn, SENSE_FORM_ENDINGS } from "./word-endings.js";
import { wordParserFor } from "./word-grammar.js";

// ── Inventories ──

/** One revision's inventory: every spelling set's spelling by job, and the overlay rows (an overlay set's sense keys). */
export type SpellingInventory = { sets: Record<string, Record<string, string>>; overlays: readonly OverlayRow[] };

const TABLES_DIR = "src/grammar/forms";
const isTableFile = (path: string): boolean => path.endsWith(".ts") && !path.endsWith(".test.ts");

/** A literal's value: strings, booleans, arrays and plain objects only, through `satisfies`, `as` and parentheses. */
function literalValue(node: ts.Expression, where: (node: ts.Node) => string): unknown {
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node) || ts.isParenthesizedExpression(node)) return literalValue(node.expression, where);
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((element) => literalValue(element, where));
  if (ts.isObjectLiteralExpression(node)) {
    const out: Record<string, unknown> = {};
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property) || !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) {
        throw new Error(`forms map: ${where(property)} is no literal property`);
      }
      out[property.name.text] = literalValue(property.initializer, where);
    }
    return out;
  }
  throw new Error(`forms map: ${where(node)} is no literal (${ts.SyntaxKind[node.kind]})`);
}

/** A member as a form table writes it, checked: a job and a form, a job and a `same` with an optional `part` or `written` twin, or a job and its `parts`, each with an optional `cue`. */
function checkedMember(value: unknown, path: string): FormMember {
  const member = value as Record<string, unknown>;
  const keys = Object.keys(member).filter((key) => key !== "cue");
  const parts = member["parts"];
  const partsShape = keys.length === 2 && Array.isArray(parts) && parts.length > 0 && parts.every((part) => typeof part === "string");
  const strings = Object.entries(member).every(([key, field]) => typeof field === "string" || (partsShape && key === "parts"));
  const formShape = keys.length === 2 && "form" in member;
  const sameShape = "same" in member && keys.every((key) => ["job", "same", "part", "written"].includes(key)) && (member["part"] === undefined || member["part"] === "rootEnding");
  if (!strings || typeof member["job"] !== "string" || !(formShape || sameShape || partsShape)) {
    throw new Error(`forms map: ${path}: member ${JSON.stringify(value)} is none of { job, form }, { job, same, part?, written? } and { job, parts }, each with an optional cue`);
  }
  return member as FormMember;
}

/** The fields a job list may hold beside its name (`JobList`, src/grammar/types.ts). */
const LIST_KEYS: readonly string[] = ["name", "of", "jobs", "where"];

/**
 * The one form table a form table file's text exports, read from its object literal without running the file; undefined
 * for a file that exports a job list, which spells nothing.
 */
export function formTableOfSource(text: string, path: string): FormTable | undefined {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const where = (node: ts.Node): string => `${path}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`;
  const tables: (FormTable | undefined)[] = [];
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (!declaration.initializer) continue;
      const value = literalValue(declaration.initializer, where) as { name?: unknown; written?: unknown; members?: unknown };
      if (typeof value.name === "string" && "of" in value && Object.keys(value).every((key) => LIST_KEYS.includes(key))) {
        tables.push(undefined);
        continue;
      }
      const keysOk = Object.keys(value).every((key) => ["name", "written", "members"].includes(key));
      if (typeof value.name !== "string" || !Array.isArray(value.members) || !keysOk || (value.written !== undefined && value.written !== true)) {
        throw new Error(`forms map: ${where(declaration)} is no form table`);
      }
      const members = value.members.map((member) => checkedMember(member, path));
      tables.push(value.written ? { name: value.name as FormTable["name"], written: true, members } : { name: value.name as FormTable["name"], members });
    }
  }
  if (tables.length !== 1) throw new Error(`forms map: ${path} declares ${tables.length} form tables, not one`);
  return tables[0];
}

/**
 * The inventory of these form tables and data files: each table's spelling by job, its references resolved against
 * these tables and data; each data set's spelling by job (a row with no job is in no set's map).
 */
export function spellingInventory(tables: readonly FormTable[], closedWordsCsv: string, overlaysCsv: string): SpellingInventory {
  const overlays = parseOverlayCsv(overlaysCsv);
  const data = dataForms([
    ...parseClosedWordsCsv(closedWordsCsv).map((row) => ({ set: `closed.${camelKind(row.kind)}`, member: row.form, job: row.job })),
    ...overlays.map((row) => ({ set: `overlay.${camelKind(row.kind)}`, member: row.senseForm, job: row.job })),
  ]);
  const byName = new Map(tables.map((table) => [table.name as string, table]));
  const sets: Record<string, Record<string, string>> = {};
  for (const [set, forms] of Object.entries(data)) sets[set] = { ...forms };
  for (const table of tables) {
    sets[table.name] = Object.fromEntries(table.members.map((member) => [member.job, memberForm(member, data, [], byName)]));
  }
  return { sets, overlays };
}

/** `git` in the repo, its output; a failing git throws with its message. */
function gitOut(...args: string[]): string {
  return execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
}

/** The commit hash `rev` names; undefined when it names none, and git failing to run throws. */
export function commitOf(rev: string): string | undefined {
  const run = spawnSync("git", ["rev-parse", "--verify", "--quiet", `${rev}^{commit}`], { cwd: REPO_ROOT, encoding: "utf8" });
  if (run.error) throw run.error;
  return run.status === 0 ? run.stdout.trim() : undefined;
}

/** The file of each form table in the tree, from the repo root, by the set it spells. */
export function formTableFiles(): Map<string, string> {
  const paths = listDirRequired(join(REPO_ROOT, TABLES_DIR)).filter(isTableFile).sort().map((name) => `${TABLES_DIR}/${name}`);
  return new Map(paths.flatMap((path): [string, string][] => {
    const table = formTableOfSource(readRequired(join(REPO_ROOT, path)), path);
    return table ? [[table.name, path]] : [];
  }));
}

/** The inventory of git revision `rev`, read with `git show`, or of the working tree when `rev` is undefined. */
export function readSpellingInventory(rev?: string): SpellingInventory {
  const read = (path: string): string => (rev === undefined ? readRequired(join(REPO_ROOT, path)) : gitOut("show", `${rev}:${path}`));
  const paths = rev === undefined
    ? listDirRequired(join(REPO_ROOT, TABLES_DIR)).map((name) => `${TABLES_DIR}/${name}`)
    : gitOut("ls-tree", "--name-only", rev, `${TABLES_DIR}/`).split("\n");
  const tables = paths
    .filter(isTableFile)
    .sort()
    .flatMap((path) => formTableOfSource(read(path), path) ?? []);
  return spellingInventory(tables, read("data/closed-words.csv"), read("data/lexicon-overlays.csv"));
}

// ── The map ──

/** A member whose spelling moved; `roles`, for a sense set, are the role letters the old sense form is spelled after. */
export type MovedMember = { job: string; from: string; to: string; roles?: string[] };

/**
 * One set whose spelling changed between the two inventories: what its members are made of (measured as the forms drill
 * measures it), the members moved, and the jobs only one side has (`added` in the tree, `removed` from it).
 */
export type SetChange = {
  set: string;
  madeOf: { kind: MadeOf["kind"]; slot?: TradeSlot };
  moved: MovedMember[];
  added: { job: string; to: string }[];
  removed: { job: string; from: string }[];
};

/** The forms map: the revision as given and its commit, and each changed set, sorted by name. */
export type FormsMap = { rev: string; commit: string; sets: SetChange[] };

const byCodePoint = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The map from inventory `from` (the revision's) to `to` (the tree's). Each changed set's made-of is measured on
 * `indexOf(parser)` (built only when a set changed, over the corpus as `parser` reads it, {@link sourceParserOf}) over the spellings both sides give its members, since the corpus is still
 * spelled as `from` spells it; a sense set's roles come from `from`'s overlay rows for an overlay set, from the corpus
 * for any other. `source` is the parser of `from`, for a caller whose `to` is not the tree's inventory.
 */
export function formsMap(rev: string, commit: string, from: SpellingInventory, to: SpellingInventory, indexOf: (parser: WordParser) => PartIndex, source?: WordParser): FormsMap {
  const changes: Omit<SetChange, "madeOf">[] = [];
  for (const set of [...new Set([...Object.keys(from.sets), ...Object.keys(to.sets)])].sort(byCodePoint)) {
    const was = from.sets[set] ?? {};
    const now = to.sets[set] ?? {};
    const change: Omit<SetChange, "madeOf"> = { set, moved: [], added: [], removed: [] };
    for (const [job, form] of Object.entries(was)) {
      const next = now[job];
      if (next === undefined) change.removed.push({ job, from: form });
      else if (next !== form) change.moved.push({ job, from: form, to: next });
    }
    for (const [job, form] of Object.entries(now)) if (!Object.hasOwn(was, job)) change.added.push({ job, to: form });
    if (change.moved.length || change.added.length || change.removed.length) changes.push(change);
  }
  if (changes.length === 0) return { rev, commit, sets: [] };
  const index = indexOf(source ?? sourceParserOf(changes));
  const spellings = (set: string): string[] => [...new Set([...Object.values(from.sets[set] ?? {}), ...Object.values(to.sets[set] ?? {})])];
  const measured = new Map(measureSets(index, Object.fromEntries(changes.map(({ set }) => [set, { members: spellings(set) }]))).map((m) => [m.set, m]));
  return {
    rev,
    commit,
    sets: changes.map(({ set, moved, added, removed }) => {
      const { kind, slot } = measured.get(set)!;
      if (kind !== "senses") return { set, madeOf: { kind, ...(slot ? { slot } : {}) }, moved, added, removed };
      const rolesOf = senseRoles(set, index, from.overlays);
      const roles = (m: MovedMember): string[] => {
        const found = set.startsWith("overlay.") ? rolesOf(m.from) : [...rolesOf(m.from), ...rolesOf(m.to)];
        return [...new Set(found)].sort(byCodePoint);
      };
      return { set, madeOf: { kind }, moved: moved.map((m) => ({ ...m, roles: roles(m) })), added, removed };
    }),
  };
}

/** One changed set in a line: `set: N moved (job from → to, …)`, then the jobs added and removed, and its made-of. */
export function changeLine(change: SetChange): string {
  const parts = [`${change.moved.length} moved (${change.moved.map((m) => `${m.job} ${m.from} → ${m.to}`).join(", ")})`];
  if (change.added.length) parts.push(`${change.added.length} added (${change.added.map((m) => `${m.job} ${m.to}`).join(", ")})`);
  if (change.removed.length) parts.push(`${change.removed.length} removed (${change.removed.map((m) => `${m.job} ${m.from}`).join(", ")})`);
  const { kind, slot } = change.madeOf;
  return `${change.set}: ${parts.join("; ")}; made of ${kind}${slot ? ` ${slot}` : ""}`;
}

/** The map's file text: pretty JSON, two spaces, a trailing newline. */
export function serializeFormsMap(map: FormsMap): string {
  return `${JSON.stringify(map, null, 2)}\n`;
}

/** A map file's text read back; throws on a text that is no forms map. */
export function parseFormsMap(text: string): FormsMap {
  const map = JSON.parse(text) as Partial<FormsMap>;
  const sets = map.sets;
  if (typeof map.rev !== "string" || typeof map.commit !== "string" || !Array.isArray(sets)) {
    throw new Error("forms map: the file holds no { rev, commit, sets }");
  }
  for (const change of sets) {
    if (typeof change?.set !== "string" || typeof change.madeOf?.kind !== "string" || !Array.isArray(change.moved) || !Array.isArray(change.added) || !Array.isArray(change.removed)) {
      throw new Error(`forms map: set entry ${JSON.stringify(change).slice(0, 80)} is no { set, madeOf, moved, added, removed }`);
    }
  }
  return map as FormsMap;
}

// ── The map as a respeller inventory ──

/** Every moved member as `[set, job, from, to]`, in the map's order. */
export function mapChanges(map: FormsMap): [string, string, string, string][] {
  return map.sets.flatMap((change) => change.moved.map((m): [string, string, string, string] => [change.set, m.job, m.from, m.to]));
}

/** Adds `entries` into `into`, throwing on a spelling two sets move to different spellings. */
function mergeMoves(into: Map<string, string>, entries: ReadonlyMap<string, string>, owner: Map<string, string>, set: string, place: string): void {
  for (const [from, to] of entries) {
    const had = into.get(from);
    if (had !== undefined && had !== to) throw new Error(`forms map: ${owner.get(from)} moves ${place} ${from} to ${had}, ${set} to ${to}`);
    into.set(from, to);
    owner.set(from, set);
  }
}

/** What {@link sourceParserOf} reads of a changed set. */
type SetMoves = Pick<SetChange, "set" | "moved" | "added">;

/**
 * The inventory a map moves from, as the text it respells is still spelled: the tree's, with each member it spells as
 * the map moves it to put back to its old spelling. On a tree the moves are not made in (a design-search candidate's
 * map, scripts/lib/design-search/landing.ts) that is the tree's own inventory. A member the move adds is set before the
 * others, so that the old spelling of a moved member it now has still names the moved one; a removed member is left
 * out, since no code of the tree names its job.
 */
function sourceInventory(changes: readonly SetMoves[]): FormInventory {
  // default inventory: the tree's spellings are what the map's moves are undone in
  const tree = defaultFormInventory();
  const sets: Record<string, SetForms> = { ...tree.sets };
  let undone = false;
  for (const { set, moved, added } of changes) {
    const forms = Object.hasOwn(tree.sets, set) ? tree.sets[set]! : {};
    const back = new Map(moved.filter(({ job, to }) => Object.hasOwn(forms, job) && forms[job] === to).map(({ job, from }) => [job, asSpelling(from)]));
    if (back.size === 0) continue;
    undone = true;
    const isNew = new Set(added.map(({ job }) => job));
    const jobs = Object.keys(forms);
    sets[set] = Object.fromEntries([...jobs.filter((job) => isNew.has(job)), ...jobs.filter((job) => !isNew.has(job))].map((job) => [job, back.get(job) ?? forms[job]!]));
  }
  return undone ? { name: "the map's old spellings", sets } : tree;
}

/** The word parser of the inventory a map moves from ({@link sourceInventory}), which reads the text the map respells. */
export function sourceParserOf(changes: readonly SetMoves[]): WordParser {
  const inventory = sourceInventory(changes);
  // default inventory: whether the map's moves are made in the tree
  if (inventory === defaultFormInventory()) return DEFAULT_WORD_PARSER;
  // A grammar's parser is shared by the inventories that spell its words alike, so it takes this one's other sets.
  return { ...wordParserFor(inventory), inventory };
}

/**
 * The respeller's inventory the map gives: each changed set's moved members in the place its made-of names (a sense
 * set's keys are each stored role letter plus the old sense form, and a set of hooks moves the `hook` slot too). A set
 * no word spells adds nothing; two sets that move one spelling in one place to two spellings throw.
 * Its text is read by `source`, the parser of the inventory the map moves from, and what it spells by `tree`, the
 * tree's parser.
 */
export function mapInventory(map: FormsMap, tree: WordParser = DEFAULT_WORD_PARSER, source: WordParser = sourceParserOf(map.sets)): Inventory {
  const words = new Map<string, string>();
  const senses = new Map<string, string>();
  const slots: Partial<Record<TradeSlot, Map<string, string>>> = {};
  const owners = new Map<string, Map<string, string>>();
  const ownerOf = (place: string): Map<string, string> => owners.get(place) ?? owners.set(place, new Map()).get(place)!;
  for (const change of map.sets) {
    const roles = new Map(change.moved.map((m) => [m.from, m.roles ?? []]));
    const moves = new Map(change.moved.map((m) => [m.from, m.to]));
    const one = movedInventory(change.set, { set: change.set, ...change.madeOf }, moves, (sense) => roles.get(sense) ?? []);
    if (!one) continue;
    mergeMoves(words, one.words, ownerOf("words"), change.set, "the word");
    mergeMoves(senses, one.senses, ownerOf("senses"), change.set, "the sense");
    for (const [slot, moved] of Object.entries(one.slots) as [TradeSlot, ReadonlyMap<string, string>][]) {
      mergeMoves((slots[slot] ??= new Map()), moved, ownerOf(`slot:${slot}`), change.set, `the ${slot} value`);
    }
  }
  const hosts = hostMoves(map, senses, source.inventory);
  return { name: `forms map ${map.rev}`, words, senses, ...(hosts && { hosts }), slots, isRoot: isTreeRoot, parsers: { from: source, to: tree } };
}

/** The stems of the sense forms that host a holder (a channel's, MAY's), each less its graded ending. */
export function holderHostStems(inventory: FormInventory): Set<string> {
  return new Set([...HOLDER_HOST_KINDS].flatMap((kind) => Object.values(inventory.sets[`overlay.${camelKind(kind)}`]!).map((form) => form.slice(0, -1))));
}

/**
 * What a holder compound's host reads (`Inventory.hosts`) when a map moves an ending: the host is a sense form with its
 * own graded ending in the middle of the word (`thebalazozon`), where no ending slot reads it. The hosts are the
 * channels' and MAY's stems, on each graded ending. Undefined when no such ending moves: the senses then say it.
 */
function hostMoves(map: FormsMap, senses: ReadonlyMap<string, string>, from: FormInventory): Map<string, string> | undefined {
  const moved = map.sets.find(({ set }) => set === "parser.WORD_ENDING_CONSTRUCTIONS")?.moved.filter((ending) => endsOn(ending.from, SENSE_FORM_ENDINGS, from)) ?? []; // fallback: a map that moves no ending
  if (moved.length === 0) return undefined;
  const stance = memberText("form.roleLetter", ROLE.stance);
  const hosts = new Map([...holderHostStems(from)].flatMap((stem) => moved.map((ending) => [stance + stem + ending.from, stem + ending.to] as const)));
  for (const [host, sense] of senses) hosts.set(host, sense);
  return hosts;
}
