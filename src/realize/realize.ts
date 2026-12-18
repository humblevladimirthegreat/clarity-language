/**
 * The realizer's entry point (docs/meta/realizer.md#round-trip): a meaning-view reading in, a morph gloss and its
 * Ageben spelling out, or a gap that says why not. Each area's rules come in their own file; until one does, every
 * reading is a `noRule` gap keyed by its first construction.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { checkLine, spell } from "../interpret/reply.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { claimGloss, movedGlosses } from "./claim.js";
import type { MeaningReading } from "./meaning.js";
import { collecting, isSpellMiss, keepError, PLACEHOLDER, Unrealized, type FoundGap } from "./gaps.js";
import { saidPart } from "./replies.js";

/**
 * Why the realizer wrote nothing: `noRule`, no rule for this key yet; `missingValue`, the view lacks what is needed to
 * choose a word (a reader gap); `noSpell`, the gloss does not spell; `noParse`, the spelled line does not parse to one
 * tree.
 */
export type GapKind = "noRule" | "missingValue" | "noSpell" | "noParse";

/**
 * A gap: its kind, the key it is filed under (a frame, detail, stance-list or link key, or `claim`), and a detail. `error`,
 * non-enumerable (`keepError`), is the `Unrealized` it came from, for `gapSite` (gaps.ts).
 */
export type Gap = { kind: GapKind; key: string; detail: string; error?: Error };

/** A realized reading, or a gap. */
export type Realized = { gloss: string; ageben: string } | { gap: Gap };

/**
 * The key a reading's first unrealized part is filed under: its first frame's key, else its first claim detail's, its
 * first stance list's or its first link's; a reading with none of these is the bare clause, `claim`.
 */
export function firstKey(view: MeaningReading): string {
  return view.frames[0]?.key ?? view.claim.details[0]?.key ?? view.stanceLists?.[0]?.key ?? view.links[0]?.key ?? "claim";
}

/**
 * How to spell a reading: `phrase`, the reading is a phrase (its source has no end mark), so its line gets none.
 * Unset: the line ends with a period. `before`, the line a short reply follows:
 * the reply is checked after it, since a reply with nothing before it is rejected (fill-ask-jobs.md#short-replies).
 * `context`, the turn's earlier realized lines, in order: a line that does not spell alone (a resume, a call that
 * resumes, a hook that points back) is spelled after them (`inContext`).
 */
export type RealizeOptions = { phrase?: boolean; before?: string; context?: readonly Line[] };

/** A realized line: its gloss and its spelling. */
export type Line = { gloss: string; ageben: string };

/**
 * Realize one reading of the meaning view: the bare clause (`claim.ts`), a short reply as the parts it said
 * (`replies.ts`), else a gap under the reading's first key.
 */
export function realize(full: MeaningReading, tables: ClassifyTables, options: RealizeOptions = {}): Realized {
  const key = firstKey(full);
  const view = saidPart(full);
  let gloss: string;
  try {
    gloss = claimGloss(view, tables);
  } catch (error) {
    if (!(error instanceof Unrealized)) throw error;
    return { gap: keepError({ kind: error.kind, key, detail: `${key}: ${error.message}` }, error) };
  }
  if (full.replyTo && options.before === undefined) {
    const before = spelledWithBefore(full.replyTo, tables);
    if (before !== undefined) options = { ...options, before };
  }
  const out = spellGloss(gloss, key, tables, options);
  if (!("gap" in out)) return out;
  // A join with no items glosses by its standalone job (*none*, *everything*) in a clause, and by its listed job in a
  // bare fragment (`zual.`); when the first does not spell, the second is tried.
  const listed = claimGloss(view, tables, { standalone: false });
  const again = listed === gloss ? out : spellGloss(listed, key, tables, options);
  if (!("gap" in again)) return again;
  // The placement check (docs/meta/realizer.md#canonical-choices): a line that reads back otherwise puts a word where
  // the parser attaches it to another part, so each word in turn takes the next position its own allows
  // (`PLACEMENT_FALLBACKS`, body-order.ts), and the first line that reads back is kept.
  for (const moved of movedGlosses(view, tables)) {
    const placed = spellGloss(moved, key, tables, options);
    if (!("gap" in placed)) return placed;
  }
  return out;
}

/** A reading's line with the lines its chain of replies reaches back to (`a. b. c.`), or undefined when one has a gap. */
function spelledWithBefore(view: MeaningReading, tables: ClassifyTables): string | undefined {
  const before = view.replyTo ? spelledWithBefore(view.replyTo, tables) : undefined;
  if (view.replyTo && before === undefined) return undefined;
  const out = realize(view, tables, before === undefined ? {} : { before });
  if ("gap" in out) return undefined;
  return before === undefined ? out.ageben : `${before} ${out.ageben}`;
}

/**
 * A morph gloss spelled with `spell` (reply.ts), as a realized line; when it does not spell, a `noSpell` gap, and when the
 * spelling does not parse to one tree, a `noParse` gap, each filed under `key`. With `phrase`, the line has no end mark.
 */
export function spellGloss(gloss: string, key: string, tables: ClassifyTables, options: RealizeOptions = {}): Realized {
  // A resumed `/x/` word after the turn's earlier lines first: spelled alone, with nothing before it to resume, it
  // parses only as one pinned to a sense (resume-sense.md#resume-sense: `xahorm` for `xahor`), which the line does not
  // mean. Any other line alone first: a plain resume's label is its antecedent's, which the line alone keeps.
  const ageben = /(^|[\s[|])x-←/.test(gloss)
    ? (inContext(gloss, tables, options) ?? spell({ gloss, english: "" }, tables, options))
    : (spell({ gloss, english: "" }, tables, options) ?? inContext(gloss, tables, options));
  if (ageben) return { gloss, ageben };
  const index = bareGlossIndex(tables);
  let line: string;
  try {
    line = glossToAgeben(gloss, tables, index);
  } catch (error) {
    // A gloss no form spells is the line's gap; any other throw is a bug.
    if (!isSpellMiss(error)) throw error;
    return { gap: { kind: "noSpell", key, detail: `${gloss}: ${error.message.split("\n")[0]}` } };
  }
  const closedLine = options.phrase || /[.?!]$/.test(line) ? line : `${line}.`;
  const check = checkLine(options.before?.trim() ? `${options.before.trim()} ${closedLine}` : closedLine, tables);
  return { gap: { kind: "noParse", key, detail: `${gloss} → ${line}: ${check.ok ? "does not spell" : check.why}` } };
}

/**
 * A gloss spelled after the turn's earlier lines (`options.context`): their glosses and this one joined with ` . `, as
 * the parser glosses a turn, spelled and checked as one line; the part after the earlier lines' own spelling is this
 * line's. Undefined with no context, or when the joined line does not spell or does not start with the earlier lines.
 * A resume parses only after what it resumes, so it spells only here.
 */
function inContext(gloss: string, tables: ClassifyTables, options: RealizeOptions): string | undefined {
  const context = options.context ?? [];
  if (!context.length) return undefined;
  const joined = spell({ gloss: [...context.map((line) => line.gloss), gloss].join(" . "), english: "" }, tables, { ...(options.phrase !== undefined && { phrase: options.phrase }) });
  const earlier = `${context.map((line) => line.ageben).join(" ")} `;
  return joined?.startsWith(earlier) ? joined.slice(earlier.length) : undefined;
}

// ── Every gap ──

/** A gloss's units at its top level, split at each `|` outside brackets (`a | [b | c]` → `a`, `[b | c]`). */
function unitsOf(gloss: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < gloss.length; i++) {
    if (gloss[i] === "[") depth++;
    else if (gloss[i] === "]") depth--;
    else if (gloss[i] === "|" && depth === 0) {
      out.push(gloss.slice(from, i).trim());
      from = i + 1;
    }
  }
  return [...out, gloss.slice(from).trim()].filter(Boolean);
}

/** A bracketed unit's inside (`[d-dog | g-big]` → `d-dog | g-big`), or undefined for a word. */
function insideOf(unit: string): string | undefined {
  if (!unit.startsWith("[")) return undefined;
  let depth = 0;
  for (let i = 0; i < unit.length; i++) {
    if (unit[i] === "[") depth++;
    else if (unit[i] === "]" && --depth === 0) return i === unit.length - 1 ? unit.slice(1, -1) : undefined;
  }
  return undefined;
}

/** A word with a part-of-speech letter (`z-dog`, `bl-speaker`, `?d-wh`); a hook's label (`at`) spells only in its unit. */
const hasLetter = (word: string): boolean => /^\W*[a-z]{1,2}-/.test(word);

/**
 * The parts of a unit that do not spell alone: none when it spells; else its parts that do not, a word with no letter
 * only when it stands alone; a unit whose parts each spell is itself the part. A unit holding a placeholder is judged
 * only by its parts.
 */
function unspelled(unit: string, tables: ClassifyTables): string[] {
  if (unit === PLACEHOLDER) return [];
  const gapped = unit.includes(PLACEHOLDER);
  if (!gapped && spellsAlone(unit, tables)) return [];
  const inside = insideOf(unit);
  if (inside === undefined) return [unit];
  const own = unitsOf(inside).flatMap((part) => unspelled(part, tables)).filter(hasLetter);
  return own.length || gapped ? own : [unit];
}

const spelled = new WeakMap<ClassifyTables, Map<string, boolean>>();

/** True when one unit's gloss spells alone against the bare gloss index, as `spellGloss` spells a line. */
function spellsAlone(word: string, tables: ClassifyTables): boolean {
  let seen = spelled.get(tables);
  if (!seen) spelled.set(tables, (seen = new Map()));
  const known = seen.get(word);
  if (known !== undefined) return known;
  const index = bareGlossIndex(tables);
  let ok = true;
  try {
    glossToAgeben(word, tables, index);
  } catch (error) {
    // A unit no form spells is a gap; any other throw is a bug.
    if (!isSpellMiss(error)) throw error;
    ok = false;
  }
  seen.set(word, ok);
  return ok;
}

/**
 * Every gap of one reading (docs/meta/realizer.md#round-trip), where `realize` returns only the first: each item that
 * fails is recorded and written as a placeholder (`collecting`, gaps.ts), and each written word or unit that does not
 * spell alone (`unspelled`) is a `noSpell` gap under the reading's first key, its gloss as the detail. A gloss with no gap that still does not
 * spell or parse as a line, though each word spells, is the line's own gap, as `realize` files it. Empty when the
 * reading realizes. `options` as for `realize` (the turn's earlier lines as `context`).
 */
export function allGaps(full: MeaningReading, tables: ClassifyTables, options: RealizeOptions = {}): FoundGap[] {
  const key = firstKey(full);
  const view = saidPart(full);
  const { value: gloss, gaps } = collecting(key, () => claimGloss(view, tables));
  const line = gloss !== undefined && !gaps.length ? realize(full, tables, options) : undefined;
  if (line && !("gap" in line)) return [];
  const words = gloss === undefined ? [] : unitsOf(gloss).flatMap((unit) => unspelled(unit, tables));
  const noSpell = words.map((word): FoundGap => ({ kind: "noSpell", key, detail: word, nested: false }));
  if (gaps.length || noSpell.length) return [...gaps, ...noSpell];
  return line && "gap" in line ? [{ ...line.gap, nested: false }] : [];
}
