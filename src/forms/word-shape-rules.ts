/**
 * The word grammar's shape rules, generated from the shape rows (docs/meta/grammar-tables.md#shape-rows): every rule
 * with rows is written from them, each row as the alternative it mirrors, part for part, with each
 * predicate where the row states it, so peggy tries the same terminals at the same places as the hand-written rule did
 * and a rejection keeps its message. A set part is written as its members' alternatives in the inventory, longest first,
 * each returning its text, as a generated block writes them (word-members.ts), so the rules sit in the grammar's
 * `shapes` block (word-blocks.ts) and are written again for another inventory. An action builds the row's fields with
 * the template's `shapeFields`, which drops a field whose value is missing or `false`. The frame is written from no row:
 * the word's `raw` on each top-level word (a rule `Word`'s rows name) and the probes the ambiguity checker reads. The
 * site bundles the parser, so this module uses no Node API.
 */
import type { FormInventory } from "./inventory.js";
import { grammar as shapeRowsFile } from "../grammar/shape-rows.js";
import type { GlyphClass, ShapeAtom, ShapePart, ShapeRow, ShapeValue } from "../grammar/types.js";
import { VOWEL_PARTS, type VowelJob } from "./vowel-parts.js";
import { jobsOf, longestFirst, returned } from "./word-members.js";

/** The rule a row's id names: the id less its place. */
const ruleOf = (row: ShapeRow): string => row.id.slice(0, row.id.lastIndexOf("."));

/** The rules generated from their rows: every rule with rows, in the rows' order; every other rule is hand-written. */
export const GENERATED_SHAPE_RULES: readonly string[] = [...new Set(shapeRowsFile.wordShapes.map(ruleOf))];

/** The rule whose rows are the word's families: the rules its rows name are the top-level words, each with its `raw`. */
const WORD_RULE = "Word";

/** The prefixed word's rule and the part of its rows that reads the body. */
const PREFIXED_RULE = "prefixedWord";
const PREFIXED_BODY = "PrefixedBody";

/**
 * The prefixed probes the ambiguity checker reads (src/parse/ambiguity.ts): `prefixedWord`'s rows with one body family
 * in place of `PrefixedBody`, then the end of input, less the checks the family makes always true; the join probe has
 * no hosted `bl-` row, which would add a `bodyJoin` hit for `blar`.
 */
const PREFIXED_PROBES: readonly { rule: string; body: string; without: readonly string[]; skip?: readonly string[] }[] = [
  { rule: "probe_prefixedX", body: "xWord", without: ["blBodyOk"] },
  { rule: "probe_prefixedPlain", body: "plainContent", without: ["blBodyOk", "bodyPosOk"] },
  { rule: "probe_prefixedJoin", body: "joinMarker", without: ["bodyPosOk"], skip: ["prefixedWord.2"] },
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

/** Each glyph class a `letters` part may name, as the class the word grammar writes. */
const GLYPH_CLASS_TEXT: Readonly<Record<GlyphClass, string>> = { digit: "[0-9]" };

/**
 * Whether a member's spelling holds no letter (a written marker `#-`, `%*`): no inventory respells it, so its text is
 * the tree's, and it is written as a plain literal with no action, so peggy merges a run of one-character ones into a
 * class as a hand-written choice of glyphs is merged.
 */
const letterless = (spelling: string): boolean => !/\p{L}/u.test(spelling);

/** The spellings an atom of a `joined` atom reads, in the order the word grammar tries them. */
function joinedSpellings(atom: ShapeAtom, inventory: FormInventory, at: Alternative): string[] {
  if ("set" in atom) return longestFirst(inventory, atom.set, atomJobs(inventory, atom)).map(({ spelling }) => spelling);
  if ("glyph" in atom) return atom.glyph;
  return unsupported(at, `a joined atom of ${Object.keys(atom).join(", ")}`);
}

/** An atom as a primary expression: a set's alternatives, a rule, a glyph's spellings, a glyph class, or joined spellings. */
function atomBody(atom: ShapeAtom, inventory: FormInventory, at: Alternative): string {
  if ("set" in atom) {
    const members = longestFirst(inventory, atom.set, atomJobs(inventory, atom));
    const alternative = ({ spelling, job }: { spelling: string; job: string }) =>
      (letterless(spelling) ? lit(spelling) : `${lit(spelling)} { return ${lit(returned(atom.set, job, "text"))}; }`);
    return `(${members.map(alternative).join(" / ")})`;
  }
  if ("shape" in atom) return atom.shape;
  if ("glyph" in atom) return atom.glyph.length === 1 ? lit(atom.glyph[0]!) : `(${atom.glyph.map(lit).join(" / ")})`;
  if ("letters" in atom && Object.hasOwn(GLYPH_CLASS_TEXT, atom.letters)) return GLYPH_CLASS_TEXT[atom.letters as GlyphClass];
  if ("joined" in atom) {
    const spellings = atom.joined.reduce<string[]>((heads, part) => heads.flatMap((head) => joinedSpellings(part, inventory, at).map((tail) => head + tail)), [""]);
    return spellings.length === 1 ? lit(spellings[0]!) : `(${spellings.map(lit).join(" / ")})`;
  }
  return unsupported(at, `the atom ${Object.keys(atom).join(", ")}`);
}

/** The text each member of a set part returns, by its job: the member as the tree spells it, or as written when it holds no letter. */
function textsByJob(atom: { set: string; jobs?: readonly string[]; notJobs?: readonly string[] }, inventory: FormInventory): [job: string, text: string][] {
  return longestFirst(inventory, atom.set, atomJobs(inventory, atom)).map(({ spelling, job }) => [job, letterless(spelling) ? spelling : returned(atom.set, job, "text")]);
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

/** What a named function reads of a bound part: its value, or a capture's text. */
const argJs = ({ js, part }: Bound): string => ("capture" in part ? `shapeText(${js})` : js);

/** A part that binds no name: one that does fails, since nothing could read it. */
function unnamed(part: ShapePart, inventory: FormInventory, at: Alternative, what: string): string {
  const element = compile(part, inventory, at, new Map());
  if (element.names.size > 0) unsupported(at, `a name inside ${what}`);
  return element.body;
}

/** A lookahead's part: the names bound inside it stay inside it, for its own job tests and checks. */
const ahead = (part: ShapePart, inventory: FormInventory, at: Alternative, scope: ReadonlyMap<string, Bound>): string => primary(compile(part, inventory, at, scope).body);

/** One part as a sequence element; `scope` holds the names bound before it, which a check or a job test reads. */
function compile(part: ShapePart, inventory: FormInventory, at: Alternative, scope: ReadonlyMap<string, Bound>): Element {
  if ("check" in part) {
    const args = (part.of ?? []).map((name) => {
      const bound = scope.get(name);
      return bound ? argJs(bound) : unsupported(at, `the check ${part.check} of ${name}, which is not bound before it`);
    });
    return { body: `&{ return ${part.check}(${args.join(", ")}); }`, names: new Map() };
  }
  if ("jobOf" in part) {
    const bound = scope.get(part.jobOf);
    if (!bound || !("set" in bound.part)) return unsupported(at, `the job test of ${part.jobOf}, which is no set part bound before it`);
    const texts = textsByJob(bound.part, inventory).filter(([job]) => (part.jobs ? part.jobs.includes(job) : part.notJobs?.includes(job))).map(([, text]) => text);
    return { body: `&{ return ${part.jobs ? "" : "!"}${JSON.stringify(texts)}.includes(${bound.js}); }`, names: new Map() };
  }
  if ("notFollowedBy" in part) {
    const not = part.notFollowedBy;
    if ("rest" in not && not.rest === true) return { body: "WordEnd", names: new Map() };
    return { body: `!${ahead(not, inventory, at, scope)}`, names: new Map() };
  }
  if ("followedBy" in part) return { body: `&${ahead(part.followedBy, inventory, at, scope)}`, names: new Map() };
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

/** A value by the text a set part returned: the JS of a lookup, a text no entry names giving `undefined`. */
const byText = (entries: readonly [text: string, value: string | true | readonly string[]][], js: string): string => `(${JSON.stringify(Object.fromEntries(entries))})[${js}]`;

/** What a field value reads, as JS over the names bound. */
function valueJs(value: ShapeValue, names: ReadonlyMap<string, Bound>, inventory: FormInventory, at: Alternative): string {
  const bound = (name: string): Bound => names.get(name) ?? unsupported(at, `a value of ${name}, which no part names`);
  if ("constant" in value) return JSON.stringify(value.constant);
  if ("text" in value) {
    const { js, part } = bound(value.text);
    if ("capture" in part) return `shapeText(${js})`;
    // A glyph class's letter, as a glyph's, is its text.
    if ("set" in part || "glyph" in part || "joined" in part || ("letters" in part && Object.hasOwn(GLYPH_CLASS_TEXT, part.letters))) return js;
    return unsupported(at, `the text of ${value.text}, which is no set, glyph, glyph class, joined or capture`);
  }
  if ("written" in value) {
    const { js, part } = bound(value.written);
    if (!("set" in part)) return unsupported(at, `the spelling of ${value.written}, which is no set part`);
    const spellings = longestFirst(inventory, part.set, atomJobs(inventory, part)).map(({ spelling, job }): [string, string] => [returned(part.set, job, "text"), spelling]);
    // An inventory that writes each member as the tree does needs no lookup.
    return spellings.every(([text, spelling]) => text === spelling) ? js : byText(spellings, js);
  }
  if ("present" in value) return `(${bound(value.present).js} != null)`;
  if ("list" in value) {
    const { js, part } = bound(value.list);
    return "repeat" in part ? js : `(${js} == null ? undefined : [${js}])`;
  }
  if ("given" in value) {
    const { js } = bound(value.given);
    return value.field === undefined ? js : `shapeGiven(${js}, ${lit(value.field)})`;
  }
  if ("unset" in value) return "shapeUnset";
  if ("vowels" in value) {
    const { js, part } = bound(value.vowels);
    if (!("set" in part) || part.set !== "form.vowelSeries") return unsupported(at, `the vowels of ${value.vowels}, which reads no member of form.vowelSeries`);
    return byText(textsByJob(part, inventory).map(([job, text]) => [text, VOWEL_PARTS[job as VowelJob]]), js);
  }
  if ("fn" in value) return `${value.fn}(${(value.of ?? []).map((name) => argJs(bound(name))).join(", ")})`;
  if ("job" in value) {
    const { js, part } = bound(value.job);
    if (!("set" in part)) return unsupported(at, `the job of ${value.job}, which is no set part`);
    return byText(textsByJob(part, inventory).map(([job, text]) => [text, job]), js);
  }
  if ("carried" in value) {
    const { js, part } = bound(value.carried);
    if (!("set" in part)) {
      if ("values" in value) return `(${JSON.stringify(value.values)})[${js}]`;
      return unsupported(at, `the value carried from ${value.from} by ${value.carried}, which is no set part`);
    }
    const texts = textsByJob(part, inventory);
    if ("values" in value) return byText(texts.flatMap(([job, text]) => (Object.hasOwn(value.values, job) ? [[text, value.values[job]!] as const] : [])), js);
    const { from, twin } = value;
    return byText(texts.map(([job, text]) => [text, returned(from, twin && Object.hasOwn(twin, job) ? twin[job]! : job, "text")]), js);
  }
  if ("concat" in value) {
    const parts = value.concat.map((v) => valueJs(v, names, inventory, at)).join(", ");
    return value.default === undefined ? `shapeConcat([${parts}])` : `shapeConcat([${parts}], ${lit(value.default)})`;
  }
  if ("first" in value) {
    const values = value.first.map((v) => valueJs(v, names, inventory, at));
    if (value.default !== undefined) values.push(valueJs(value.default, names, inventory, at));
    return `(${values.join(" ?? ")})`;
  }
  return unsupported(at, `the value ${Object.keys(value).join(", ")}`);
}

/** How the frame writes an alternative: as a top-level word, with its `raw`, and with a part after its row's. */
type Frame = { word?: boolean; end?: string };

/** One row as one alternative of its rule: its parts in sequence, then the action that gives its analysis. */
function alternativeText(row: ShapeRow, inventory: FormInventory, frame: Frame = {}): string {
  const at: Alternative = { id: row.id, groups: 0 };
  const { shape } = row;
  const { text, names } = sequence(shape.parts, inventory, at);
  let result: string;
  if (shape.value !== undefined) {
    if (shape.inherit) unsupported(at, "inherit beside a value");
    result = valueJs(shape.value, names, inventory, at);
  } else {
    const fields = Object.entries(shape.fields ?? {}).map(([path, value]) => `[${lit(path)}, ${valueJs(value, names, inventory, at)}]`);
    result = `shapeFields([${fields.join(", ")}])`;
    // An inherited shape's fields come first, as the shape gave them.
    if (shape.inherit) {
      const inherited = shape.inherit.map((name) => {
        const bound = names.get(name);
        if (!bound || !("shape" in bound.part)) return unsupported(at, `inherit of ${name}, which is no shape part`);
        return `...${bound.js}`;
      });
      result = `{ ${[...inherited, `...${result}`].join(", ")} }`;
    }
  }
  // Each rewrite takes the analysis and returns it, in order.
  for (const fn of shape.rewrite ?? []) result = `${fn}(${result})`;
  if (frame.word) result = `makeWord(text(), ${result})`;
  return `${text}${frame.end === undefined ? "" : ` ${frame.end}`}\n    { return ${result}; }`;
}

/** A rule's text: its alternatives in order. */
const ruleText = (rule: string, alternatives: readonly string[]): string => `${rule}\n  = ${alternatives.join("\n  / ")}\n`;

/** The top-level words: the rules `Word`'s rows name, each row one `shape` part. */
function topLevelWords(byRule: ReadonlyMap<string, readonly ShapeRow[]>): string[] {
  const rows = byRule.get(WORD_RULE) ?? [];
  return rows.map((row) => {
    const [part, ...rest] = row.shape.parts;
    if (!part || rest.length > 0 || !("shape" in part)) throw new Error(`word shape rules: ${row.id} is not one shape part`);
    return part.shape;
  });
}

/** A probe of each top-level word, then the prefixed probes ({@link PREFIXED_PROBES}). */
function probesText(byRule: ReadonlyMap<string, readonly ShapeRow[]>, words: readonly string[], inventory: FormInventory): string[] {
  const probes = words.map((word) => ruleText(`probe_${word}`, [`word:${word} EOF\n    { return word; }`]));
  const prefixed = byRule.get(PREFIXED_RULE) ?? [];
  const isBody = (part: ShapePart): boolean => "shape" in part && part.shape === PREFIXED_BODY;
  for (const { rule, body, without, skip } of PREFIXED_PROBES) {
    const alternatives = prefixed.filter((row) => !skip?.includes(row.id) && row.shape.parts.some(isBody)).map((row) => {
      const parts = row.shape.parts
        .filter((part) => !("check" in part && without.includes(part.check)))
        .map((part) => (isBody(part) ? { ...part, shape: body } : part));
      return alternativeText({ ...row, shape: { ...row.shape, parts } }, inventory, { word: true, end: "EOF" });
    });
    if (alternatives.length === 0) throw new Error(`word shape rules: ${rule} has no row of ${PREFIXED_RULE} with a ${PREFIXED_BODY} part`);
    probes.push(ruleText(rule, alternatives));
  }
  return probes;
}

/** The rows of each rule, in the rows' order; throws on a row out of its place or priorities out of order. */
function rowsByRule(rows: readonly ShapeRow[]): Map<string, ShapeRow[]> {
  const byRule = new Map<string, ShapeRow[]>();
  for (const row of rows) {
    const rule = ruleOf(row);
    if (!byRule.has(rule)) byRule.set(rule, []);
    byRule.get(rule)!.push(row);
  }
  for (const [rule, ruleRows] of byRule) {
    ruleRows.forEach((row, i) => {
      if (row.id !== `${rule}.${i + 1}`) throw new Error(`word shape rules: ${row.id} stands at ${rule}.${i + 1}`);
      const before = ruleRows.slice(0, i).map((r) => r.shape.priority).filter((p) => p !== undefined);
      const priority = row.shape.priority;
      if (priority !== undefined && before.some((p) => p < priority)) throw new Error(`word shape rules: ${row.id} has priority ${priority}, above a row before it`);
    });
  }
  return byRule;
}

/** The generated rules written from `rows` for `inventory`, then the probes: the text between the grammar's shapes markers. */
export function renderShapeRules(inventory: FormInventory, rows: readonly ShapeRow[] = shapeRowsFile.wordShapes): string {
  const byRule = rowsByRule(rows);
  if (!byRule.has(WORD_RULE)) throw new Error(`word shape rules: no rows of ${WORD_RULE}`);
  const words = topLevelWords(byRule);
  const rules = [...byRule].map(([rule, ruleRows]) => ruleText(rule, ruleRows.map((row) => alternativeText(row, inventory, { word: words.includes(rule) }))));
  return [...rules, ...probesText(byRule, words, inventory)].join("\n");
}
