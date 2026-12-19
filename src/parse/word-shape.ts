// A word shape laid over a string the word grammar or the lexicon rejects (after-the-tables.md#words): which
// reservation rows' shapes the string has. The shape's parts, in the shape terms (grammar-tables.md#shape-terms), are
// read off the raw letters, backtracking over the whole word, with no word grammar: `set` a member of a set, `letters`
// one letter of a class, `glyph` a listed spelling, `shape` another shape, `root` a content root, `body` a number body
// the part's `NumberBody` picks out, `rest` any letters left. The matcher answers which shapes a string has; it fills
// no field and reads no priority, which the word grammar's generator reads.
import { assertNever } from "../assert.js";
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import type { NumberBody, ShapeAtom, ShapePart, WordShape } from "../grammar/types.js";
import { type DataForms, FORM_TABLES, formsByJob } from "../forms/tables.js";
import { bodyMatches } from "./number-body.js";
import type { LexWord } from "./types.js";
import { parseNumberStem } from "./word.js";
import { WORD_SHAPE_FNS, type WordShapeFn } from "./word-shape-fns.js";

/** A content root's letters: vowels, and the onsets a root reads between them (`Onset` in word.peggy). */
const ROOT_VOWELS = "aeou";
const ROOT_ONSETS = "hwdybgzmnvlr";

/** The letters of each glyph class a `letters` part may name. */
export const GLYPH_CLASSES: Readonly<Record<string, readonly string[]>> = { digit: "0123456789".split("") };

/** What a shape is laid with: the shapes a `shape` part may name, by name, and the named functions. */
export type ShapeContext = { shapes?: ReadonlyMap<string, WordShape>; fns?: Readonly<Record<string, WordShapeFn>> };

const SET_JOBS = new Map<string, Readonly<Record<string, string>>>(FORM_TABLES.map((table) => [table.name, formsByJob(table)]));

/** Whether a set is a form table or a data set, so `setForms` reads it. */
export function hasSet(set: string): boolean {
  return SET_JOBS.has(set) || set in DATA_FORMS;
}

/** A set's spellings by job: a form table's, or a data set's; a set that is neither throws. */
export function setForms(set: string): Readonly<Record<string, string>> {
  const forms = SET_JOBS.get(set) ?? (DATA_FORMS as DataForms)[set];
  if (!forms) throw new Error(`word shape: ${set} is neither a form table nor a data set`);
  return forms;
}

/** The spellings of a set's members, all of them, only `jobs`, or all but `notJobs`; a job the set lacks throws. */
export function setSpellings(set: string, jobs?: readonly string[], notJobs?: readonly string[]): string[] {
  const forms = setForms(set);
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

/** The spellings an atom reads, for a part that reads one of a list: a set's members, a class's letters, glyphs. */
export function atomSpellings(atom: ShapeAtom): string[] | undefined {
  if ("glyph" in atom) return atom.glyph;
  if (!("set" in atom) && !("letters" in atom)) return undefined;
  let spellings = SPELLINGS.get(atom);
  if (!spellings) SPELLINGS.set(atom, (spellings = "set" in atom ? setSpellings(atom.set, atom.jobs, atom.notJobs) : classLetters(atom)));
  return spellings;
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
    if (stem && bodyMatches(body, { raw: text, family: { kind: "number", stem } } as LexWord)) ends.push(end);
  }
  return ends;
}

type Next = (at: number) => boolean;

/** The atoms' kinds, exactly one of which an atom has (`checkWordShape` holds a row's shape to it). */
export const ATOM_KINDS = ["set", "letters", "glyph", "shape", "root", "body", "rest"] as const;

/** An atom's one kind; an atom with none or several throws. */
export function atomKind(atom: ShapeAtom): (typeof ATOM_KINDS)[number] {
  const kinds = ATOM_KINDS.filter((key) => key in atom);
  if (kinds.length !== 1) throw new Error(`word shape part ${atom.name ?? "(unnamed)"}: one of ${ATOM_KINDS.join(", ")} (has ${kinds.join(", ") || "none"})`);
  return kinds[0]!;
}

/** Where one reading of an atom that reads letters itself (not `shape`), started at `from`, may end. */
function atomEnds(text: string, from: number, atom: ShapeAtom): number[] {
  let ends: number[];
  const kind = atomKind(atom);
  switch (kind) {
    case "set":
    case "letters":
    case "glyph":
      ends = atomSpellings(atom)!.filter((spelling) => spelling && text.startsWith(spelling, from)).map((spelling) => from + spelling.length);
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
function repeatFrom(at: number, count: number, min: number, max: number | undefined, one: (at: number, next: Next) => boolean, separator: ((at: number, next: Next) => boolean) | undefined, next: Next): boolean {
  if (count >= min && next(at)) return true;
  if (max !== undefined && count >= max) return false;
  const again: Next = (end) => end > at && repeatFrom(end, count + 1, min, max, one, separator, next);
  return count > 0 && separator ? separator(at, (sepEnd) => one(sepEnd, again)) : one(at, again);
}

function matchPart(text: string, part: ShapePart, at: number, next: Next, context: ShapeContext): boolean {
  if ("seq" in part) return matchSequence(text, part.seq, 0, at, next, context);
  if ("choice" in part) return part.choice.some((alternative) => matchPart(text, alternative, at, next, context));
  if ("optional" in part) return matchPart(text, part.optional, at, next, context) || next(at);
  if ("repeat" in part) {
    const one = (from: number, then: Next) => matchPart(text, part.repeat, from, then, context);
    const separator = part.separator && ((from: number, then: Next) => matchPart(text, part.separator!, from, then, context));
    return repeatFrom(at, 0, part.min ?? 1, part.max, one, separator, next);
  }
  if ("followedBy" in part) return matchPart(text, part.followedBy, at, () => true, context) && next(at);
  if ("notFollowedBy" in part) return !matchPart(text, part.notFollowedBy, at, () => true, context) && next(at);
  if ("capture" in part) return matchPart(text, part.capture, at, next, context);
  if ("check" in part) {
    const fn = (context.fns ?? WORD_SHAPE_FNS)[part.check];
    if (!fn?.test) throw new Error(`word shape: check ${part.check} is no named function with a test (WORD_SHAPE_FNS)`);
    return fn.test(text, at) && next(at);
  }
  if ("shape" in part) {
    const shape = context.shapes?.get(part.shape);
    if (!shape) throw new Error(`word shape: part ${part.name ?? "(unnamed)"} names the shape ${part.shape}, which is not given`);
    return matchSequence(text, shape.parts, 0, at, next, context);
  }
  return atomEnds(text, at, part).some((end) => next(end));
}

function matchSequence(text: string, parts: readonly ShapePart[], index: number, at: number, next: Next, context: ShapeContext): boolean {
  if (index === parts.length) return next(at);
  return matchPart(text, parts[index]!, at, (end) => matchSequence(text, parts, index + 1, end, next, context), context);
}

/** Whether a word shape lays over the whole of `text`, part by part (backtracking). */
export function matchWordShape(shape: WordShape, text: string, context: ShapeContext = {}): boolean {
  return matchSequence(text, shape.parts, 0, 0, (end) => end === text.length, context);
}

/** The ids of the rows whose `wordShape` lays over `text`; a `shape` part names one of these rows by its id. */
export function wordShapeMatches(text: string, rows: readonly { id: string; wordShape?: WordShape }[], context: ShapeContext = {}): string[] {
  const shapes = context.shapes ?? new Map(rows.flatMap((row) => (row.wordShape ? [[row.id, row.wordShape] as const] : [])));
  return rows.filter((row) => row.wordShape && matchWordShape(row.wordShape, text, { ...context, shapes })).map((row) => row.id);
}
