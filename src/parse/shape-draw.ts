// Strings drawn from the word grammar's shape rows (grammar-tables.md#shape-rows), for the rows' checks: a random walk
// of a row's parts with a fixed seed, so a run draws the same strings. A set gives one of its members, a letter class
// one of its letters, a glyph part one of its glyphs, a `shape` part naming a rule one of its rows (walked in turn), and
// one naming a rule that stays hand-written one of its named function's `samples`; an optional part is read or left,
// a repeat read its least to two more times. A drawn string is kept only when the matcher lays the row over it
// (`matchWordShape`), since a walk ignores lookaheads and checks; each kept string carries the rows its walk passed
// through, so a row that only lays inside another (a hook followed by the seam after it) is reached through that one.
import { assertNever } from "../assert.js";
import type { ShapePart, ShapeRow, WordShape } from "../grammar/types.js";
import { atomKind, atomSpellings, classLetters, matchWordShape, ruleOf, shapeRules } from "./word-shape.js";
import { WORD_SHAPE_FNS } from "./word-shape-fns.js";

/** A string drawn from a row, with the ids of the rows its walk passed through: the row's own, then each row a `shape` part took. */
export type ShapeDraw = { text: string; rows: readonly string[] };

/** How many walks to try for a row, how many distinct kept strings to keep, and the seed every row's walks start from. */
export type DrawOptions = { tries?: number; keep?: number; seed?: number };

// Enough strings that the overlap check (src/grammar/check-shape-rows.ts) finds the overlaps of the rows' priorities.
const DEFAULTS = { tries: 300, keep: 40, seed: 1 } as const;

/** The deepest a walk goes through `shape` parts; the shape rows nest far less, so a deeper walk is a cycle. */
const MAX_DEPTH = 24;

/** A content root's vowels; the other letters of `form.letter` stand between them, and the matcher drops a misfit. */
const ROOT_VOWELS = ["a", "e", "o", "u"];

/** A seeded generator in [0, 1) (mulberry32): the same seed, the same walks. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

/** A row's own seed, from the run's seed and the row's id, so a row added or moved changes no other row's strings. */
function rowSeed(seed: number, id: string): number {
  let hash = seed >>> 0;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return hash;
}

type Walk = { random: () => number; byRule: ReadonlyMap<string, readonly ShapeRow[]>; rows: string[]; depth: number };

function pick<T>(walk: Walk, of: readonly T[]): T {
  if (of.length === 0) throw new Error("shape draw: nothing to pick from");
  return of[Math.floor(walk.random() * of.length)]!;
}

/** A count from `min` to `max`, both included. */
const between = (walk: Walk, min: number, max: number) => min + Math.floor(walk.random() * (max - min + 1));

let LETTERS: string[] | undefined;
const letters = () => (LETTERS ??= classLetters({ letters: "form.letter" }));

function drawParts(parts: readonly ShapePart[], walk: Walk): string {
  return parts.map((part) => drawPart(part, walk)).join("");
}

function drawPart(part: ShapePart, walk: Walk): string {
  if ("seq" in part) return drawParts(part.seq, walk);
  if ("choice" in part) return drawPart(pick(walk, part.choice), walk);
  if ("optional" in part) return walk.random() < 0.5 ? drawPart(part.optional, walk) : "";
  if ("repeat" in part) {
    const min = part.min ?? 1;
    const count = between(walk, min, Math.min(part.max ?? Infinity, Math.max(min, 1) + 2));
    const times = Array.from({ length: count }, () => drawPart(part.repeat, walk));
    return part.separator ? times.reduce((text, time, i) => (i === 0 ? time : text + drawPart(part.separator!, walk) + time), "") : times.join("");
  }
  if ("followedBy" in part || "notFollowedBy" in part || "check" in part) return "";
  if ("capture" in part) return drawPart(part.capture, walk);
  if ("shape" in part) {
    if (walk.depth >= MAX_DEPTH) throw new Error(`shape draw: ${part.shape} is more than ${MAX_DEPTH} shapes deep`);
    const rows = walk.byRule.get(part.shape);
    if (rows) {
      const row = pick(walk, rows);
      walk.rows.push(row.id);
      walk.depth++;
      const text = drawParts(row.shape.parts, walk);
      walk.depth--;
      return text;
    }
    const samples = WORD_SHAPE_FNS[part.shape]?.samples;
    if (!samples?.length) throw new Error(`shape draw: ${part.shape} is no rule of the rows and no hand-written rule with samples (WORD_SHAPE_FNS)`);
    return pick(walk, samples);
  }
  const kind = atomKind(part);
  switch (kind) {
    case "set":
    case "letters":
    case "glyph":
      return pick(walk, atomSpellings(part)!.filter(Boolean));
    case "root":
      return pick(walk, ROOT_VOWELS) + Array.from({ length: between(walk, 1, 3) }, () => pick(walk, letters()) + pick(walk, ROOT_VOWELS)).join("");
    case "body":
      return pick(walk, WORD_SHAPE_FNS["PoslessNumberStem"]!.samples!);
    case "rest":
      return Array.from({ length: between(walk, 1, 3) }, () => pick(walk, letters())).join("");
    case "shape":
      throw new Error("shape draw: a `shape` part is drawn above");
    default:
      return assertNever(kind, "word shape part kind");
  }
}

/** Each rule's rows, by rule, in their order. */
function rowsByRule(rows: readonly ShapeRow[]): Map<string, ShapeRow[]> {
  const byRule = new Map<string, ShapeRow[]>();
  for (const row of rows) byRule.set(ruleOf(row), [...(byRule.get(ruleOf(row)) ?? []), row]);
  return byRule;
}

/**
 * The distinct strings drawn from one row that the matcher lays the row over, at most `keep` of them from `tries`
 * walks, each with the rows its walk passed through; `shapes` are the rules of `rows` as shapes (`shapeRules`).
 */
export function drawRow(row: ShapeRow, rows: readonly ShapeRow[], options: DrawOptions = {}, shapes: ReadonlyMap<string, WordShape> = shapeRules(rows), byRule: ReadonlyMap<string, readonly ShapeRow[]> = rowsByRule(rows)): ShapeDraw[] {
  const { tries, keep, seed } = { ...DEFAULTS, ...options };
  const random = seeded(rowSeed(seed, row.id));
  const kept = new Map<string, ShapeDraw>();
  for (let i = 0; i < tries && kept.size < keep; i++) {
    const walk: Walk = { random, byRule, rows: [row.id], depth: 0 };
    const text = drawParts(row.shape.parts, walk);
    if (kept.has(text) || !matchWordShape(row.shape, text, { shapes })) continue;
    kept.set(text, { text, rows: walk.rows });
  }
  return [...kept.values()];
}

/** The strings drawn from every row ({@link drawRow}), by row id. */
export function drawShapeRows(rows: readonly ShapeRow[], options: DrawOptions = {}): Map<string, ShapeDraw[]> {
  const shapes = shapeRules(rows);
  const byRule = rowsByRule(rows);
  return new Map(rows.map((row) => [row.id, drawRow(row, rows, options, shapes, byRule)]));
}

/** The rows no kept string's walk passed through: rows the draws never reach, alone or inside another row. */
export function unreachedRows(rows: readonly ShapeRow[], draws: ReadonlyMap<string, readonly ShapeDraw[]>): string[] {
  const reached = new Set([...draws.values()].flatMap((of) => of.flatMap((draw) => draw.rows)));
  return rows.map((row) => row.id).filter((id) => !reached.has(id));
}
