/**
 * The field checks of a number body and of a rejection row's `wordShape` (check.ts runs them per row). A
 * `wordShape` is the word shape, in the shape terms (grammar-tables.md#shape-terms), that the failed-word pass lays
 * over a word the word grammar or the lexicon rejects: each atom has exactly one kind, each set and job a part names
 * exists, each `glyph` part names a spelling, each `body` part passes {@link checkBody}, each `joined` atom joins only
 * sets, letter classes and glyphs, each `shape` part names a shape that is given, each named function (a check, a `fn`
 * value, a `rewrite`) is a key of `WORD_SHAPE_FNS`, each job test names a set part read before it and jobs of its set,
 * a repeat's bounds hold, and each field and `inherit` names a part of the shape. The witness check ({@link checkShapeWitnesses})
 * lays the row's own shape and every other row's shape over each of the row's rejects; {@link wordShapeCoverage} lists
 * the `noWord` rows whose failing reject words no row's shape covers.
 */
import { peelWordChunk } from "../parse/peel.js";
import { ATOM_KINDS, GLYPH_CLASSES, hasSet, matchWordShape, setForms, wordShapeMatches } from "../forms/word-shape.js";
import { WORD_SHAPE_FNS } from "../forms/word-shape-fns.js";
import type { NumberBody, Reject, ShapeAtom, ShapePart, ShapeValue, WordShape } from "./types.js";

type Bound = { min?: number; max?: number };

/** A bound gives a `min`, a `max` or both, and its `min` is no higher than its `max`. */
function checkBound(bound: Bound | undefined, what: string, field: Field): void {
  if (!bound) return;
  if (bound.min === undefined && bound.max === undefined) field(`${what} bounds nothing: give it a min, a max or both`);
  if (bound.min !== undefined && bound.max !== undefined && bound.min > bound.max) field(`${what} min ${bound.min} is above its max ${bound.max}`);
}

/**
 * A slot's number body against itself: each bound gives a `min` no higher than its `max` (and `value` one of them),
 * `notTails` names a tail and none `tails` names, and `value` (read on a plain body only) is not under `plain: false`
 * or beside an `exponent`. An `exponent` never holds under `plain: true`; its `sign` is `+` or `-`, and its `value`
 * and `digits` are bounds, as `digit` is.
 */
export function checkBody(body: NumberBody, what: string, field: (message: string) => void): void {
  for (const [name, bound] of [["digits", body.digits], ["value", body.value], ["groupCount", body.groupCount], ["digit", body.digit]] as const) {
    checkBound(bound, `${what} ${name}`, field);
  }
  if (body.notTails?.length === 0) field(`${what} notTails names no tail; omit it`);
  for (const tail of body.notTails ?? []) if (body.tails?.includes(tail)) field(`${what} tail ${tail} is in both tails and notTails`);
  if (body.value && body.plain === false) field(`${what} value reads a plain body only, so it never holds with plain: false`);
  if (body.sign?.length === 0) field(`${what} sign names no sign; omit it`);
  for (const sign of body.sign ?? []) if (sign !== "+" && sign !== "-") field(`${what} sign ${sign} is not + or -`);
  const exponent = body.exponent;
  if (exponent) {
    if (exponent.sign !== undefined && exponent.sign !== "+" && exponent.sign !== "-") field(`${what} exponent sign ${exponent.sign} is not + or -`);
    checkBound(exponent.value, `${what} exponent value`, field);
    checkBound(exponent.digits, `${what} exponent digits`, field);
    if (body.plain === true) field(`${what} exponent never holds with plain: true, since a plain body has no exponent`);
    if (body.value) field(`${what} value reads a plain body only, so it never holds with an exponent; use digit`);
  }
}

type Field = (message: string) => void;

/**
 * What a part check reads besides the part: the shapes a `shape` part may name, the part names seen so far, and the set
 * each named set part reads, for the job tests after it.
 */
type ShapeScope = { shapes?: ReadonlySet<string>; names: Set<string>; sets: Map<string, string> };

/** A set part's or a letter class's set and jobs: the set exists, and each job it names is one of its members'. */
function checkSet(set: string, jobs: readonly string[] | undefined, notJobs: readonly string[] | undefined, at: string, field: Field): void {
  if (!hasSet(set)) return field(`${at} names the set ${set}, which is neither a form table nor a data set`);
  const forms = setForms(set);
  if (jobs && notJobs) field(`${at} names both jobs and notJobs; give one`);
  for (const [key, list] of [["jobs", jobs], ["notJobs", notJobs]] as const) {
    if (list?.length === 0) field(`${at} ${key} names no job; omit it`);
    for (const job of list ?? []) if (!(job in forms)) field(`${at} names the job ${job}, which ${set} has no member with`);
  }
}

/** One atom: exactly one kind, and what that kind names exists. */
function checkAtom(atom: ShapeAtom, at: string, scope: ShapeScope, field: Field): void {
  const kinds = ATOM_KINDS.filter((key) => key in atom);
  if (kinds.length !== 1) return field(`${at}: one of ${ATOM_KINDS.join(", ")} (has ${kinds.join(", ") || "none"})`);
  if ("set" in atom) checkSet(atom.set, atom.jobs, atom.notJobs, at, field);
  else if ("letters" in atom) {
    if (atom.letters in GLYPH_CLASSES) {
      if (atom.jobs || atom.notJobs) field(`${at} names jobs of the glyph class ${atom.letters}, which has none`);
    } else checkSet(atom.letters, atom.jobs, atom.notJobs, at, field);
  } else if ("glyph" in atom) {
    if (atom.glyph.length === 0 || atom.glyph.some((g) => g === "")) field(`${at} glyph names no spelling`);
  } else if ("body" in atom) checkBody(atom.body, `${at} body`, field);
  else if ("joined" in atom) {
    if (atom.joined.length === 0) field(`${at} joined names no atom`);
    for (const one of atom.joined) {
      if (!("set" in one || "letters" in one || "glyph" in one)) field(`${at} joined joins ${Object.keys(one).join(", ")}, which is no set, letter class or glyph`);
      else checkAtom(one, `${at} joined`, scope, field);
    }
  }
  else if ("shape" in atom && !scope.shapes?.has(atom.shape) && !WORD_SHAPE_FNS[atom.shape]?.ends) {
    field(`${at} names the shape ${atom.shape}, which is no shape given and no hand-written rule of WORD_SHAPE_FNS`);
  }
  if (kinds[0] === "rest" && (atom as { rest: unknown }).rest !== true) field(`${at} rest is not true`);
}

/** Each part under a part, its names gathered into `scope.names` for the fields. */
function walkPart(part: ShapePart, what: string, scope: ShapeScope, field: Field): void {
  const name = "name" in part ? part.name : undefined;
  if (name !== undefined) scope.names.add(name);
  if (name !== undefined && "set" in part) scope.sets.set(name, part.set);
  const at = name === undefined ? what : `${what} ${name}`;
  if ("seq" in part) for (const it of part.seq) walkPart(it, at, scope, field);
  else if ("choice" in part) for (const it of part.choice) walkPart(it, at, scope, field);
  else if ("optional" in part) walkPart(part.optional, at, scope, field);
  else if ("repeat" in part) {
    checkBound({ min: part.min ?? 1, ...(part.max !== undefined && { max: part.max }) }, `${at} repeat`, field);
    walkPart(part.repeat, at, scope, field);
    if (part.separator) walkPart(part.separator, `${at} separator`, scope, field);
  } else if ("followedBy" in part) walkPart(part.followedBy, at, scope, field);
  else if ("notFollowedBy" in part) walkPart(part.notFollowedBy, at, scope, field);
  else if ("capture" in part) walkPart(part.capture, at, scope, field);
  else if ("check" in part) {
    if (!WORD_SHAPE_FNS[part.check]?.test) field(`${at} check ${part.check} is no key of WORD_SHAPE_FNS with a test`);
    for (const name of part.of ?? []) if (!scope.names.has(name)) field(`${at} check ${part.check} takes ${name}, which no part read before it names`);
  } else if ("jobOf" in part) {
    const set = scope.sets.get(part.jobOf);
    if (set === undefined) field(`${at} job test of ${part.jobOf} names no set part read before it`);
    else if (!part.jobs && !part.notJobs) field(`${at} job test of ${part.jobOf} names no jobs and no notJobs`);
    else checkSet(set, part.jobs, part.notJobs, `${at} job test of ${part.jobOf}`, field);
  } else checkAtom(part, at, scope, field);
}

/** The part names a field value reads, the named functions it calls, and the members it names (`SET.JOB`). */
function valueRefs(value: ShapeValue): { parts: string[]; fns: string[]; members: string[] } {
  if ("concat" in value || "first" in value) {
    const values = "concat" in value ? value.concat : [...value.first, ...(value.default ? [value.default] : [])];
    const refs = values.map(valueRefs);
    return { parts: refs.flatMap((r) => r.parts), fns: refs.flatMap((r) => r.fns), members: refs.flatMap((r) => r.members) };
  }
  if ("fn" in value) return { parts: value.of ?? [], fns: [value.fn], members: [] };
  if ("member" in value) return { parts: [], fns: [], members: [value.member] };
  if ("constant" in value || "unset" in value) return { parts: [], fns: [], members: [] };
  if ("carried" in value) return { parts: [value.carried], fns: [], members: [] };
  if ("given" in value) return { parts: [value.given], fns: [], members: [] };
  const [ref] = Object.values(value) as string[];
  return { parts: [ref!], fns: [], members: [] };
}

/** A row's `wordShape`: each part passes ({@link walkPart}), and each field, `value`, `inherit` and priority holds. */
export function checkWordShape(shape: WordShape, field: Field, shapes?: ReadonlySet<string>): void {
  const scope: ShapeScope = { ...(shapes && { shapes }), names: new Set(), sets: new Map() };
  if (!Array.isArray(shape.parts) || shape.parts.length === 0) field("wordShape names no part");
  for (const part of shape.parts ?? []) walkPart(part, "wordShape", scope, field);
  if (shape.value && shape.fields) field("wordShape gives both a value and fields; a shape's analysis is one or the other");
  for (const [key, value] of [...Object.entries(shape.fields ?? {}), ...(shape.value ? [["value", shape.value] as const] : [])]) {
    const refs = valueRefs(value);
    for (const ref of refs.parts) if (!scope.names.has(ref)) field(`wordShape field ${key} reads the part ${ref}, which the shape does not name`);
    for (const fn of refs.fns) if (!(fn in WORD_SHAPE_FNS)) field(`wordShape field ${key} names the function ${fn}, which is no key of WORD_SHAPE_FNS`);
    for (const member of refs.members) checkSet(member.slice(0, member.lastIndexOf(".")), [member.slice(member.lastIndexOf(".") + 1)], undefined, `wordShape field ${key}`, field);
    if ("carried" in value && "from" in value) checkSet(value.from, undefined, value.twin && Object.values(value.twin), `wordShape field ${key}`, field);
  }
  for (const fn of shape.rewrite ?? []) if (!(fn in WORD_SHAPE_FNS)) field(`wordShape rewrite names the function ${fn}, which is no key of WORD_SHAPE_FNS`);
  for (const ref of shape.inherit ?? []) if (!scope.names.has(ref)) field(`wordShape inherit names the part ${ref}, which the shape does not name`);
  if (shape.priority !== undefined && !Number.isFinite(shape.priority)) field(`wordShape priority ${shape.priority} is no number`);
}

/** A row's shape fields: its `wordShape` passes {@link checkWordShape}, and `wordShapeMiss` comes only with a `wordShape`. */
export function checkShapeFields(row: { wordShape?: WordShape; wordShapeMiss?: true }, field: Field, shapes?: ReadonlySet<string>): void {
  if (row.wordShape) checkWordShape(row.wordShape, field, shapes);
  else if (row.wordShapeMiss) field("wordShapeMiss without a wordShape: it says where a wordShape is laid, so give the row one");
}

/** A row as the witness check reads it: its id, its shape, its rejects, and whether it gives no word. */
export type ShapedRow = { id: string; wordShape?: WordShape; wordShapeMiss?: true; reject: readonly Reject[]; noWord?: true };

/** The words of a reject, each peeled of its punctuation ({@link peelWordChunk}). */
export function rejectWords(text: string): string[] {
  return text.split(/\s+/).map((chunk) => peelWordChunk(chunk).core).filter((word) => word !== "");
}

/**
 * A shaped row's plain-string rejects against the shapes: some word of each reject matches the row's own `wordShape`,
 * and no word of it matches the shape of another row of `shaped` (the rows the check was given that have a
 * `wordShape`, each passing {@link checkWordShape}). Only shapes are compared, never rejects: a word two rows both
 * reject fails here only when both rows' shapes match it, since the failed-word pass would then report both rows.
 * Another row's `wordShapeMiss` shape is laid only over a word that `missesLexicon` says parses and misses the lexicon,
 * as the pass lays it (with no `missesLexicon`, over every word).
 */
export function checkShapeWitnesses(
  row: ShapedRow,
  shaped: readonly ShapedRow[],
  add: (message: string) => void,
  missesLexicon?: (word: string) => boolean,
): void {
  const shape = row.wordShape;
  if (!shape) return;
  const shapes = shapeMap(shaped);
  const others = shaped.filter((other) => other !== row && !(missesLexicon && other.wordShapeMiss));
  const missOthers = missesLexicon ? shaped.filter((other) => other !== row && other.wordShapeMiss) : [];
  for (const reject of row.reject) {
    if (typeof reject !== "string") continue;
    const words = rejectWords(reject);
    // Only rows whose shape passes `wordShapeOk` reach here (check.ts), so the matcher reads each shape; a throw is a bug.
    if (!words.some((word) => matchWordShape(shape, word, { shapes }))) add(`\`${reject}\`: no word of it matches the row's own wordShape`);
    for (const word of words) {
      const ids = wordShapeMatches(word, others, { shapes });
      const missIds = wordShapeMatches(word, missOthers, { shapes });
      if (missIds.length > 0 && missesLexicon?.(word)) ids.push(...missIds);
      for (const id of ids) add(`\`${reject}\`: its word \`${word}\` matches the wordShape of ${id}`);
    }
  }
}

/** How a word of a reject fails: in the word grammar (`grammar`), or after it, by missing the lexicon (`miss`). */
export type WordFailure = "grammar" | "miss";

/**
 * The ids of the `noWord` rows with a plain-string reject and no `wordShape` that no shape covers: the rows whose
 * rejected word the failed-word pass cannot report. Such a row is covered when each of its plain rejects has a word
 * that fails, and some row of `rows` has a shape, its own or another's, that matches every word of it that fails, as
 * the pass lays it (a `wordShapeMiss` shape over a lexicon miss only). `failure` says how a word fails (with none,
 * every word fails in the word grammar); each shape is laid only when it passes {@link wordShapeOk}.
 */
export function wordShapeCoverage(rows: readonly ShapedRow[], failure: (word: string) => WordFailure | undefined = () => "grammar"): string[] {
  const names = new Set(rows.flatMap((row) => (row.wordShape ? [row.id] : [])));
  const shaped = rows.filter((row) => row.wordShape && wordShapeOk(row.wordShape, names));
  const shapes = shapeMap(shaped);
  const grammarShapes = shaped.filter((row) => !row.wordShapeMiss);
  // Every shape here passed `wordShapeOk`, so the matcher reads it; a throw is a bug.
  const covered = (word: string, how: WordFailure) => (how === "miss" ? shaped : grammarShapes).some((row) => matchWordShape(row.wordShape!, word, { shapes }));
  const rejectCovered = (reject: string) => {
    const failing = rejectWords(reject).flatMap((word) => {
      const how = failure(word);
      return how ? [{ word, how }] : [];
    });
    return failing.length > 0 && failing.every(({ word, how }) => covered(word, how));
  };
  return rows
    .filter((row) => row.noWord && !row.wordShape)
    .filter((row) => {
      const plain = row.reject.filter((reject): reject is string => typeof reject === "string");
      return plain.length > 0 && !plain.every(rejectCovered);
    })
    .map((row) => row.id);
}

/** Whether a `wordShape` passes {@link checkWordShape}, so the matcher can lay it over a word. */
export function wordShapeOk(shape: WordShape, shapes?: ReadonlySet<string>): boolean {
  let ok = true;
  checkWordShape(shape, () => (ok = false), shapes);
  return ok;
}

/** The shapes a `shape` part may name: the given rows' shapes, by row id. */
function shapeMap(rows: readonly ShapedRow[]): ReadonlyMap<string, WordShape> {
  return new Map(rows.flatMap((row) => (row.wordShape ? [[row.id, row.wordShape] as const] : [])));
}
