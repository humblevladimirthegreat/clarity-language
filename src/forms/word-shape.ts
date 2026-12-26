// A word shape laid over a string: which reservation rows' shapes a string the word grammar or the lexicon rejects has
// (after-the-tables.md#words), and which shape rows of the word grammar (shape-rows.md#shape-rows) lay over a
// string. The shape's parts, in the shape terms (shape-rows.md#shape-terms), are read off the raw letters,
// backtracking over the whole word, with no word grammar: `set` a member of a set, `letters` one letter of a class,
// `glyph` a listed spelling, `shape` another shape (a rule of the shape rows is any one of its rows, and a rule that
// stays hand-written reads where its named function says), `root` a content root, `body` a number body the part's
// `NumberBody` picks out, `rest` any letters left, `joined` one spelling of each of its atoms read as one; a job test
// (`jobOf`) reads the job of the member a named set part read. The matcher answers which shapes a string has; it fills
// no field and reads no priority or rewrite, which the word grammar's generator reads.
import { defaultFormInventory, type FormInventory, membersByJob } from "./inventory.js";
import { assertNever } from "../assert.js";
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import type { NumberBody, ShapeAtom, ShapePart, ShapeRow, WordShape } from "../grammar/types.js";
import { asSpelling } from "./spelling.js";
import { isJobList, listGroups } from "./job-lists.js";
import { type DataForms, FORM_TABLES, formsByJob } from "./tables.js";
import { bodyMatches } from "./number-body.js";
import type { LexWord } from "../parse/types.js";
import { parseNumberStem } from "./word.js";
import { type PartSpans, WORD_SHAPE_FNS, type WordShapeFn } from "./word-shape-fns.js";

/** A content root's letters: vowels, and the onsets a root reads between them (`Onset` in word.peggy). */
const ROOT_VOWELS = "aeou";
const ROOT_ONSETS = "hwdybgzmnvlr";

/** The letters of each glyph class a `letters` part may name. */
export const GLYPH_CLASSES: Readonly<Record<string, readonly string[]>> = { digit: "0123456789".split("") };

/** What a shape is laid with: the shapes a `shape` part may name, by name, the named functions, and the inventory the word is spelled in, the tree's when none is given. */
export type ShapeContext = { shapes?: ReadonlyMap<string, WordShape>; fns?: Readonly<Record<string, WordShapeFn>>; inventory?: FormInventory };

const SET_JOBS = new Map<string, Readonly<Record<string, string>>>(FORM_TABLES.map((table) => [table.name, formsByJob(table)]));

/** Whether a set is a form table, a data set or a job list, so `setForms` reads it. */
export function hasSet(set: string): boolean {
  return SET_JOBS.has(set) || set in DATA_FORMS || isJobList(set);
}

/** A set's spellings by job: a form table's, a data set's, or those of the jobs a job list names, as `inventory` spells them (the tree's when none is given); any other set throws. */
export function setForms(set: string, inventory?: FormInventory): Readonly<Record<string, string>> {
  if (isJobList(set)) return Object.fromEntries(listGroups(set).flatMap((group) => group.jobs.map((job) => [job, setForms(group.set, inventory)[job]!])));
  if (inventory) return membersByJob(inventory, set);
  const forms = SET_JOBS.get(set) ?? (DATA_FORMS as DataForms)[set];
  if (!forms) throw new Error(`word shape: ${set} is neither a form table nor a data set`);
  return forms;
}

/** The spellings of a set's members, all of them, only `jobs`, or all but `notJobs`; a job the set lacks throws. */
export function setSpellings(set: string, jobs?: readonly string[], notJobs?: readonly string[], inventory?: FormInventory): string[] {
  const forms = setForms(set, inventory);
  for (const job of [...(jobs ?? []), ...(notJobs ?? [])]) if (!(job in forms)) throw new Error(`word shape: ${set} has no member with job ${job}`);
  return Object.entries(forms)
    .filter(([job]) => (!jobs || jobs.includes(job)) && !notJobs?.includes(job))
    .map(([, form]) => form);
}

/** A word's letters, `th` one letter. */
export function lettersOf(text: string): string[] {
  return text.match(/th|./gsu) ?? [];
}

/** The letters a `letters` part reads: a glyph class's, or those the set's members are spelled with. */
export function classLetters(part: { letters: string; jobs?: string[]; notJobs?: string[] }): string[] {
  const glyphs = GLYPH_CLASSES[part.letters];
  if (glyphs) return [...glyphs];
  return [...new Set(setSpellings(part.letters, part.jobs, part.notJobs).flatMap(lettersOf))];
}

/**
 * The spellings an atom reads, for a part that reads one of a list: a set's members, a class's letters, glyphs, or
 * each combination of a `joined` atom's atoms' spellings, the first atom's outermost.
 */
export function atomSpellings(atom: ShapeAtom): string[] | undefined {
  if ("glyph" in atom) return atom.glyph;
  if (!("set" in atom) && !("letters" in atom) && !("joined" in atom)) return undefined;
  let spellings = SPELLINGS.get(atom);
  if (!spellings) SPELLINGS.set(atom, (spellings = "set" in atom ? setSpellings(atom.set, atom.jobs, atom.notJobs) : "letters" in atom ? classLetters(atom) : joinedSpellings(atom.joined)));
  return spellings;
}

/** Each combination of the atoms' spellings, as one spelling; an atom that reads no list throws. */
function joinedSpellings(atoms: readonly ShapeAtom[]): string[] {
  return atoms.reduce<string[]>((heads, atom) => {
    const tails = atomSpellings(atom);
    if (!tails || "joined" in atom) throw new Error(`word shape: a joined atom joins only sets, letter classes and glyphs (has ${Object.keys(atom).join(", ")})`);
    return heads.flatMap((head) => tails.map((tail) => head + tail));
  }, [""]);
}

// An atom's spellings, resolved once per atom: the matcher reads them at every place it tries the atom.
const SPELLINGS = new WeakMap<ShapeAtom, string[]>();

/** A cut may not fall inside `th`, which is one letter. */
function cutOk(text: string, at: number): boolean {
  return at <= 0 || at >= text.length || !(text[at - 1] === "t" && text[at] === "h");
}

/** The ends of the content roots `V(CV)+` that start at `from`, with `th` read as one letter (no root onset). */
function rootEnds(text: string, from: number): number[] {
  const ends: number[] = [];
  if (!ROOT_VOWELS.includes(text[from] ?? "-")) return ends;
  // `t` is no onset, so a `th` ends the root.
  for (let at = from + 1; at + 1 < text.length; at += 2) {
    if (!ROOT_ONSETS.includes(text[at]!) || !ROOT_VOWELS.includes(text[at + 1]!)) break;
    ends.push(at + 2);
  }
  return ends;
}

/** The ends of the number bodies that start at `from` and that `body` picks out (`bodyMatches`). */
function bodyEnds(text: string, from: number, body: NumberBody): number[] {
  const ends: number[] = [];
  for (let end = from + 1; end <= text.length; end++) {
    const stem = parseNumberStem(text.slice(from, end));
    // default inventory: the rows write a body's markers as the tree spells them
    if (stem && bodyMatches(body, { raw: asSpelling(text), family: { kind: "number", stem } } as LexWord, defaultFormInventory())) ends.push(end);
  }
  return ends;
}

/** What comes after a part: the rest of the shape from `at`, with the spans of the parts the shape has read. */
type Next = (at: number, parts: PartSpans) => boolean;

/** The atoms' kinds, exactly one of which an atom has (`checkWordShape` holds a row's shape to it). */
export const ATOM_KINDS = ["set", "letters", "glyph", "shape", "root", "body", "rest", "joined"] as const;

/** An atom's one kind; an atom with none or several throws. */
export function atomKind(atom: ShapeAtom): (typeof ATOM_KINDS)[number] {
  const kinds = ATOM_KINDS.filter((key) => key in atom);
  if (kinds.length !== 1) throw new Error(`word shape part ${atom.name ?? "(unnamed)"}: one of ${ATOM_KINDS.join(", ")} (has ${kinds.join(", ") || "none"})`);
  return kinds[0]!;
}

/** Where one reading of an atom that reads letters itself (not `shape`), started at `from`, may end. */
function atomEnds(text: string, from: number, atom: ShapeAtom, inventory: FormInventory | undefined): number[] {
  let ends: number[];
  const kind = atomKind(atom);
  switch (kind) {
    case "set":
    case "letters":
    case "glyph":
    case "joined":
      ends = (inventory && "set" in atom ? setSpellings(atom.set, atom.jobs, atom.notJobs, inventory) : atomSpellings(atom)!).filter((spelling) => spelling && text.startsWith(spelling, from)).map((spelling) => from + spelling.length);
      break;
    case "root":
      ends = rootEnds(text, from);
      break;
    case "body":
      ends = bodyEnds(text, from, (atom as { body: NumberBody }).body);
      break;
    case "rest":
      ends = [];
      for (let end = from + 1; end <= text.length; end++) ends.push(end);
      break;
    case "shape":
      throw new Error("word shape: a `shape` part is laid by matchPart");
    default:
      return assertNever(kind, "word shape part kind");
  }
  return [...new Set(ends)].filter((end) => cutOk(text, end));
}

/** `count` to `max` more times of `one`, each of which reads at least one letter, then `next`; `separator` between two. */
function repeatFrom(at: number, parts: PartSpans, count: number, min: number, max: number | undefined, one: (at: number, parts: PartSpans, next: Next) => boolean, separator: ((at: number, parts: PartSpans, next: Next) => boolean) | undefined, next: Next): boolean {
  if (count >= min && next(at, parts)) return true;
  if (max !== undefined && count >= max) return false;
  const again: Next = (end, read) => end > at && repeatFrom(end, read, count + 1, min, max, one, separator, next);
  return count > 0 && separator ? separator(at, parts, (sepEnd, read) => one(sepEnd, read, again)) : one(at, parts, again);
}

/** Where a hand-written rule a `shape` part names ends, started at `at`: its named function's `ends`. */
function handWrittenEnds(text: string, name: string, at: number, context: ShapeContext): number[] | undefined {
  return (context.fns ?? WORD_SHAPE_FNS)[name]?.ends?.(text, at);
}

/** What starts the key a set part's span is kept under by its place in the word; no part is named so. */
const AT = "@";

// The set a set part's span was read from, for a job test after it and for `wordShapeMembers`.
const SPAN_SETS = new WeakMap<PartSpans[string], string>();

/** Whether the member a set part read, `span` of `text`, has a job the test lets through. */
function jobTestOk(text: string, span: PartSpans[string] | undefined, test: { jobOf: string; jobs?: string[]; notJobs?: string[] }, inventory: FormInventory | undefined): boolean {
  const set = span && SPAN_SETS.get(span);
  if (!span || !set) throw new Error(`word shape: the job test of ${test.jobOf} names no set part read before it`);
  const spelling = text.slice(span.from, span.to);
  return Object.entries(setForms(set, inventory)).some(([job, form]) => form === spelling && (test.jobs ? test.jobs.includes(job) : !test.notJobs?.includes(job)));
}

function matchPart(text: string, part: ShapePart, at: number, parts: PartSpans, next: Next, context: ShapeContext): boolean {
  // A named part keeps its span for the checks and job tests after it; a set part's span, its set.
  const name = "name" in part ? part.name : undefined;
  const set = "set" in part ? part.set : undefined;
  const span = (end: number) => {
    const it = { from: at, to: end };
    if (set !== undefined) SPAN_SETS.set(it, set);
    return it;
  };
  // Each set part's span is kept by its place too, where two parts of one name (`V`) would keep the last alone.
  const then: Next = name === undefined && set === undefined ? next : (end, read) => next(end, { ...read, ...(set !== undefined && { [`${AT}${at}`]: span(end) }), ...(name !== undefined && { [name]: span(end) }) });
  if ("seq" in part) return matchSequence(text, part.seq, 0, at, parts, then, context);
  if ("choice" in part) return part.choice.some((alternative) => matchPart(text, alternative, at, parts, then, context));
  if ("optional" in part) return matchPart(text, part.optional, at, parts, then, context) || next(at, parts);
  if ("repeat" in part) {
    const one = (from: number, read: PartSpans, after: Next) => matchPart(text, part.repeat, from, read, after, context);
    const separator = part.separator && ((from: number, read: PartSpans, after: Next) => matchPart(text, part.separator!, from, read, after, context));
    return repeatFrom(at, parts, 0, part.min ?? 1, part.max, one, separator, then);
  }
  if ("followedBy" in part) return matchPart(text, part.followedBy, at, parts, () => true, context) && next(at, parts);
  if ("notFollowedBy" in part) return !matchPart(text, part.notFollowedBy, at, parts, () => true, context) && next(at, parts);
  if ("capture" in part) return matchPart(text, part.capture, at, parts, then, context);
  if ("jobOf" in part) return jobTestOk(text, parts[part.jobOf], part, context.inventory) && next(at, parts);
  if ("check" in part) {
    const fn = (context.fns ?? WORD_SHAPE_FNS)[part.check];
    if (!fn?.test) throw new Error(`word shape: check ${part.check} is no named function with a test (WORD_SHAPE_FNS)`);
    return fn.test(text, at, parts) && next(at, parts);
  }
  if ("shape" in part) {
    // Another shape reads its own parts: the checks inside it see its spans, and this shape sees the part's.
    const shape = context.shapes?.get(part.shape);
    if (shape) return matchSequence(text, shape.parts, 0, at, {}, (end) => then(end, parts), context);
    const ends = handWrittenEnds(text, part.shape, at, context);
    if (!ends) throw new Error(`word shape: part ${part.name ?? "(unnamed)"} names the shape ${part.shape}, which is not given and is no hand-written rule (WORD_SHAPE_FNS)`);
    return ends.filter((end) => cutOk(text, end)).some((end) => then(end, parts));
  }
  return atomEnds(text, at, part, context.inventory).some((end) => then(end, parts));
}

function matchSequence(text: string, parts: readonly ShapePart[], index: number, at: number, read: PartSpans, next: Next, context: ShapeContext): boolean {
  if (index === parts.length) return next(at, read);
  return matchPart(text, parts[index]!, at, read, (end, after) => matchSequence(text, parts, index + 1, end, after, next, context), context);
}

/** Whether a word shape lays over the whole of `text`, part by part (backtracking). */
export function matchWordShape(shape: WordShape, text: string, context: ShapeContext = {}): boolean {
  return matchSequence(text, shape.parts, 0, 0, {}, (end) => end === text.length, context);
}

/**
 * The members that the set parts of a word shape laid over the whole of `text` read, in the order of the letters, for
 * each way it lays over it (a letter may be a root's or an ending's); none when it does not.
 */
export function wordShapeMembers(shape: WordShape, text: string, context: ShapeContext = {}): { from: number; to: number; set: string }[][] {
  const ways: { from: number; to: number; set: string }[][] = [];
  matchSequence(text, shape.parts, 0, 0, {}, (end, parts) => {
    if (end === text.length) ways.push(Object.entries(parts).flatMap(([key, span]) => (key.startsWith(AT) ? [{ ...span, set: SPAN_SETS.get(span)! }] : [])).sort((a, b) => a.from - b.from));
    return false;
  }, context);
  return ways;
}

/** Every place a word shape laid from the start of `text` may end, in order: the prefixes of `text` it lays over. */
export function wordShapeEnds(shape: WordShape, text: string, context: ShapeContext = {}): number[] {
  const ends = new Set<number>();
  matchSequence(text, shape.parts, 0, 0, {}, (end) => (ends.add(end), false), context);
  return [...ends].sort((a, b) => a - b);
}

/** The rule a shape row is a row of: its id before the last `.` (`prefixedWord.4` is a row of `prefixedWord`). */
export function ruleOf(row: Pick<ShapeRow, "id">): string {
  const cut = row.id.lastIndexOf(".");
  if (cut <= 0) throw new Error(`shape row ${row.id}: an id is <rule>.<n>`);
  return row.id.slice(0, cut);
}

/** Each rule of the shape rows as one shape, by name: any one of its rows, in their order. */
export function shapeRules(rows: readonly ShapeRow[]): Map<string, WordShape> {
  const byRule = new Map<string, ShapeRow[]>();
  for (const row of rows) byRule.set(ruleOf(row), [...(byRule.get(ruleOf(row)) ?? []), row]);
  return new Map([...byRule].map(([rule, of]) => [rule, { parts: [{ choice: of.map((row) => ({ seq: row.shape.parts })) }] }]));
}

/** The ids of the rows of `rule` that lay over the whole of `text`, a `shape` part naming any rule of `rows`. */
export function shapeRowMatches(text: string, rows: readonly ShapeRow[], rule: string, context: ShapeContext = {}): string[] {
  const shapes = context.shapes ?? shapeRules(rows);
  return rows.filter((row) => ruleOf(row) === rule && matchWordShape(row.shape, text, { ...context, shapes })).map((row) => row.id);
}

/** The ids of the rows whose `wordShape` lays over `text`; a `shape` part names one of these rows by its id. */
export function wordShapeMatches(text: string, rows: readonly { id: string; wordShape?: WordShape }[], context: ShapeContext = {}): string[] {
  const shapes = context.shapes ?? new Map(rows.flatMap((row) => (row.wordShape ? [[row.id, row.wordShape] as const] : [])));
  return rows.filter((row) => row.wordShape && matchWordShape(row.wordShape, text, { ...context, shapes })).map((row) => row.id);
}
