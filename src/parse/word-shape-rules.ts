/**
 * The word grammar's shape rules, generated from the shape rows (docs/meta/grammar-tables.md#shape-rows): each rule of
 * `GENERATED_SHAPE_RULES` is written from its rows, each row as the alternative it mirrors, part for part, with each
 * predicate where the row states it, so peggy tries the same terminals at the same places as the hand-written rule did
 * and a rejection keeps its message. A set part is written as its members' alternatives in the inventory, longest first,
 * each returning its job's code, as a generated block writes them (word-members.ts), so the rules sit in the grammar's
 * `shapes` block (word-blocks.ts) and are written again for another inventory. An action builds the row's fields with
 * the template's `shapeFields`, which drops a field whose value is missing or `false`. The site bundles the parser, so
 * this module uses no Node API.
 */
import type { FormInventory } from "../forms/inventory.js";
import { grammar as shapeRowsFile } from "../grammar/shape-rows.js";
import type { ShapeAtom, ShapePart, ShapeRow, ShapeValue } from "../grammar/types.js";
import { jobsOf, longestFirst, returned } from "./word-members.js";

/** The rules generated from their rows, in the order the shapes block writes them; every other rule is hand-written. */
export const GENERATED_SHAPE_RULES: readonly string[] = [
  "xWord", "RolePointer", "RoleCompound", "HookPrefix", "HookPrefixVowels", "SeamVowel", "ValueCompound",
  "LateralCompound", "AbilityCompound", "CompoundHost", "NumericPrefix", "OrdinaryCompound", "ContentRoot", "RootTail",
];

/** A name a part binds, as the action reads it, and the part that names it. */
type Bound = { js: string; part: ShapePart };

/** One element of a sequence: its expression (a primary, so a suffix may follow), its label, and the names it binds. */
type Element = { body: string; label?: string; names: Map<string, Bound> };

/** What compiling one alternative carries: where it is, for messages, and the count of group labels given. */
type Alternative = { id: string; groups: number };

const lit = (text: string): string => JSON.stringify(text);

function unsupported(at: Alternative, what: string): never {
  throw new Error(`word shape rules: ${at.id}: ${what} is not generated yet`);
}

/** A set atom's jobs: those it names, the table's less those it leaves out, or all of them. */
function atomJobs(inventory: FormInventory, atom: { set: string; jobs?: readonly string[]; notJobs?: readonly string[] }): readonly string[] | undefined {
  if (atom.jobs) return atom.jobs;
  if (atom.notJobs) return jobsOf(inventory, atom.set).filter((job) => !atom.notJobs!.includes(job));
  return undefined;
}

/** An atom as a primary expression: a set's alternatives, a rule, or a glyph's spellings. */
function atomBody(atom: ShapeAtom, inventory: FormInventory, at: Alternative): string {
  if ("set" in atom) {
    const members = longestFirst(inventory, atom.set, atomJobs(inventory, atom));
    return `(${members.map(({ spelling, job }) => `${lit(spelling)} { return ${lit(returned(atom.set, job, "code"))}; }`).join(" / ")})`;
  }
  if ("shape" in atom) return atom.shape;
  if ("glyph" in atom) return atom.glyph.length === 1 ? lit(atom.glyph[0]!) : `(${atom.glyph.map(lit).join(" / ")})`;
  return unsupported(at, `the atom ${Object.keys(atom).join(", ")}`);
}

/** `body` as a primary, which a suffix or a prefix may take: parenthesized when it is suffixed or prefixed itself. */
const primary = (body: string): string => (/[+*?]$|^[&!]/.test(body) ? `(${body})` : body);

/** A sequence element as text: its label, if any, before its body. */
const elementText = (element: Element): string => (element.label === undefined ? element.body : `${element.label}:${element.body}`);

/** The JS object literal of `names`, which a group's action returns. */
const namesObject = (names: Map<string, Bound>): string =>
  (names.size === 0 ? "{}" : `{ ${[...names].map(([name, bound]) => `${name}: ${bound.js}`).join(", ")} }`);

/** A group's label and its names, each read through the label (null when an optional group read nothing). */
function grouped(body: string, names: Map<string, Bound>, at: Alternative): Element {
  const label = `_g${++at.groups}`;
  return { body, label, names: new Map([...names].map(([name, bound]) => [name, { js: `${label}?.${name}`, part: bound.part }])) };
}

/** Parts in sequence, each name bound once. */
function sequence(parts: readonly ShapePart[], inventory: FormInventory, at: Alternative): { text: string; names: Map<string, Bound> } {
  const names = new Map<string, Bound>();
  const texts: string[] = [];
  for (const part of parts) {
    const element = compile(part, inventory, at, names);
    for (const [name, bound] of element.names) {
      if (names.has(name)) throw new Error(`word shape rules: ${at.id}: the name ${name} is bound twice`);
      names.set(name, bound);
    }
    texts.push(elementText(element));
  }
  return { text: texts.join(" "), names };
}

/** A part that binds no name: one that does fails, since nothing could read it. */
function unnamed(part: ShapePart, inventory: FormInventory, at: Alternative, what: string): string {
  const element = compile(part, inventory, at, new Map());
  if (element.names.size > 0) unsupported(at, `a name inside ${what}`);
  return element.body;
}

/** One part as a sequence element; `scope` holds the names bound before it, which a check reads. */
function compile(part: ShapePart, inventory: FormInventory, at: Alternative, scope: ReadonlyMap<string, Bound>): Element {
  if ("check" in part) {
    const args = (part.of ?? []).map((name) => scope.get(name)?.js ?? unsupported(at, `the check ${part.check} of ${name}, which is not bound before it`));
    return { body: `&{ return ${part.check}(${args.join(", ")}); }`, names: new Map() };
  }
  if ("notFollowedBy" in part) {
    const ahead = part.notFollowedBy;
    if ("rest" in ahead && ahead.rest === true) return { body: "WordEnd", names: new Map() };
    return { body: `!${primary(unnamed(ahead, inventory, at, "a lookahead"))}`, names: new Map() };
  }
  if ("followedBy" in part) return { body: `&${primary(unnamed(part.followedBy, inventory, at, "a lookahead"))}`, names: new Map() };
  const own = "name" in part ? part.name : undefined;
  if ("optional" in part) {
    if (own !== undefined) unsupported(at, `the named optional ${own}`);
    const inner = compile(part.optional, inventory, at, scope);
    return { ...inner, body: `${primary(inner.body)}?` };
  }
  if ("seq" in part) {
    if (own !== undefined) unsupported(at, `the named sequence ${own}`);
    const { text, names } = sequence(part.seq, inventory, at);
    return names.size === 0 ? { body: `(${text})`, names } : grouped(`(${text} { return ${namesObject(names)}; })`, names, at);
  }
  if ("choice" in part) {
    if (own !== undefined) unsupported(at, `the named choice ${own}`);
    const alternatives = part.choice.map((alternative) => sequence("seq" in alternative && alternative.name === undefined ? alternative.seq : [alternative], inventory, at));
    const names = new Map(alternatives.flatMap((alternative) => [...alternative.names]));
    if (names.size === 0) return { body: `(${alternatives.map((a) => a.text).join(" / ")})`, names };
    return grouped(`(${alternatives.map((a) => `${a.text} { return ${namesObject(a.names)}; }`).join(" / ")})`, names, at);
  }
  if ("repeat" in part) {
    const one = primary(unnamed(part.repeat, inventory, at, "a repeat"));
    const min = part.min ?? 1;
    const range = `${min}..${part.max ?? ""}`;
    const body = part.separator
      ? `(${one}|${range}, ${primary(unnamed(part.separator, inventory, at, "a separator"))}|)`
      : part.max === undefined && min <= 1 ? `${one}${min === 1 ? "+" : "*"}` : `(${one}|${range}|)`;
    return own === undefined ? { body, names: new Map() } : { body, label: own, names: new Map([[own, { js: own, part }]]) };
  }
  if ("capture" in part) {
    const body = `(${unnamed(part.capture, inventory, at, "a capture")})`;
    return { body, label: part.name, names: new Map([[part.name, { js: part.name, part }]]) };
  }
  const body = atomBody(part, inventory, at);
  return own === undefined ? { body, names: new Map() } : { body, label: own, names: new Map([[own, { js: own, part }]]) };
}

/** What a field value reads, as JS over the names bound. */
function valueJs(value: ShapeValue, names: ReadonlyMap<string, Bound>, at: Alternative): string {
  const bound = (name: string): Bound => names.get(name) ?? unsupported(at, `a value of ${name}, which no part names`);
  if ("constant" in value) return JSON.stringify(value.constant);
  if ("code" in value) {
    const { js, part } = bound(value.code);
    if ("capture" in part) return `shapeCode(${js})`;
    if ("set" in part || "glyph" in part) return js;
    return unsupported(at, `the code of ${value.code}, which is no set, glyph or capture`);
  }
  if ("present" in value) return `(${bound(value.present).js} != null)`;
  if ("list" in value) {
    const { js, part } = bound(value.list);
    return "repeat" in part ? js : `(${js} == null ? undefined : [${js}])`;
  }
  if ("given" in value) {
    const { js } = bound(value.given);
    return value.field === undefined ? js : `${js}?.${value.field}`;
  }
  if ("concat" in value) {
    const parts = value.concat.map((v) => valueJs(v, names, at)).join(", ");
    return value.default === undefined ? `shapeConcat([${parts}])` : `shapeConcat([${parts}], ${lit(value.default)})`;
  }
  if ("first" in value) {
    const values = value.first.map((v) => valueJs(v, names, at));
    if (value.default !== undefined) values.push(valueJs(value.default, names, at));
    return `(${values.join(" ?? ")})`;
  }
  return unsupported(at, `the value ${Object.keys(value).join(", ")}`);
}

/** One row as one alternative of its rule: its parts in sequence, then the action that gives its analysis. */
function alternativeText(row: ShapeRow, inventory: FormInventory): string {
  const at: Alternative = { id: row.id, groups: 0 };
  const { shape } = row;
  if (shape.inherit) unsupported(at, "inherit");
  const { text, names } = sequence(shape.parts, inventory, at);
  let result: string;
  if (shape.value !== undefined) result = valueJs(shape.value, names, at);
  else {
    const fields = Object.entries(shape.fields ?? {}).map(([path, value]) => `[${lit(path)}, ${valueJs(value, names, at)}]`);
    result = `shapeFields([${fields.join(", ")}])`;
  }
  return `${text}\n    { return ${result}; }`;
}

/** The rows of each generated rule, in their order; throws on a rule with no rows, a row out of its place or priorities out of order. */
function rowsByRule(rows: readonly ShapeRow[]): Map<string, ShapeRow[]> {
  const byRule = new Map<string, ShapeRow[]>(GENERATED_SHAPE_RULES.map((rule) => [rule, []]));
  for (const row of rows) byRule.get(row.id.slice(0, row.id.lastIndexOf(".")))?.push(row);
  for (const [rule, ruleRows] of byRule) {
    if (ruleRows.length === 0) throw new Error(`word shape rules: ${rule} has no shape rows`);
    ruleRows.forEach((row, i) => {
      if (row.id !== `${rule}.${i + 1}`) throw new Error(`word shape rules: ${row.id} stands at ${rule}.${i + 1}`);
      const before = ruleRows.slice(0, i).map((r) => r.shape.priority).filter((p) => p !== undefined);
      const priority = row.shape.priority;
      if (priority !== undefined && before.some((p) => p < priority)) throw new Error(`word shape rules: ${row.id} has priority ${priority}, above a row before it`);
    });
  }
  return byRule;
}

/** The generated rules written from `rows` for `inventory`: the text between the grammar's shapes markers. */
export function renderShapeRules(inventory: FormInventory, rows: readonly ShapeRow[] = shapeRowsFile.wordShapes): string {
  return [...rowsByRule(rows)]
    .map(([rule, ruleRows]) => `${rule}\n  = ${ruleRows.map((row) => alternativeText(row, inventory)).join("\n  / ")}\n`)
    .join("\n");
}
