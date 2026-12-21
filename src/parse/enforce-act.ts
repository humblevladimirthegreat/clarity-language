// The act-word reader: a grammar row's `whenAct` (src/grammar/types.ts, `ActCondition`) over an utterance's left edge,
// the act word the turn really does (the outer of two stacked act words, or the only one) and the inner one. A site
// that knows the turn asks whether a row's condition holds (`actRow`) and raises or reads as the code does;
// `stackKind` reads the kind of two stacked act words from the rows.
import type { ActAgree, ActCondition, ConstructionRow } from "../grammar/types.js";
import { grammarRow } from "./enforce-rows.js";
import { actWord, type StackKind } from "./series.js";
import { checkSlot, type SlotTables, slotMatches } from "./slot-match.js";
import type { LeftEdge, LexWord } from "./types.js";

/** The act words of a left edge: the real act (`actWord`) and, under two stacked act words, the inner one. */
type ActWords = Pick<LeftEdge, "leadForce" | "force">;

/** A join series' job, where the word has one (`rankMore` in `yol`). */
const seriesOf = (word: LexWord): string | undefined => (word.family.kind === "joinMarker" ? word.family.series : undefined);

/** Whether two stacked act words agree as `agree` says: the same word, or the same join series. */
const AGREES: Record<ActAgree, (outer: LexWord, inner: LexWord) => boolean> = {
  word: (outer, inner) => outer.raw === inner.raw,
  series: (outer, inner) => seriesOf(outer) !== undefined && seriesOf(outer) === seriesOf(inner),
};

/**
 * Whether a left edge's act words are as a row's `whenAct` says: every field given holds. The slots read sets in the
 * inventory of `tables` (the default spellings with none).
 */
export function actMatches(condition: ActCondition, left: ActWords, tables?: SlotTables): boolean {
  const act = actWord(left);
  // The inner act word is there only under two stacked ones: `force` beside a `leadForce`.
  const inner = left.leadForce ? left.force : undefined;
  if (condition.act && !(act && slotMatches(condition.act, act, undefined, undefined, tables))) return false;
  if (condition.notAct && act && slotMatches(condition.notAct, act, undefined, undefined, tables)) return false;
  if (condition.inner && !(inner && slotMatches(condition.inner, inner, undefined, undefined, tables))) return false;
  if (condition.agree && !(act && inner && AGREES[condition.agree](act, inner))) return false;
  return true;
}

/** A row the reader can run, or a build error that names it: a `whenAct` whose slots the parser reads. */
function actCondition(id: string, row: ConstructionRow | undefined): ActCondition {
  if (!row?.whenAct) throw new Error(`grammar row ${id}: no row with a whenAct`);
  const { act, notAct, inner } = row.whenAct;
  for (const slot of [act, notAct, inner]) if (slot) checkSlot(id, slot);
  return row.whenAct;
}

/**
 * Whether the row `id`'s `whenAct` holds on a left edge. The site decides what follows (a rejection it raises, a
 * reading it gives) and in what order the rows run; a condition no field holds stays the site's.
 */
export function actRow(id: string, left: ActWords, tables?: SlotTables): boolean {
  return actMatches(actCondition(id, grammarRow(id)), left, tables);
}

/** `actRow` with one row given whole, not by the grammar files (the tests' rows). */
export function readActRow(row: ConstructionRow, left: ActWords, tables?: SlotTables): boolean {
  return actMatches(actCondition(row.id, row), left, tables);
}

/** The rows that name a stack's kind, in the order they are tried: the first whose `whenAct` holds gives it. */
const STACK_ROWS: readonly (readonly [string, StackKind])[] = [
  ["sentence.leftEdge.ForceEcho", "emphatic"],
  ["sentence.leftEdge.ForceAnswer", "rhetorical"],
  ["sentence.leftEdge.ForceQuiz", "quiz"],
];

/**
 * Two opening act words: the same word twice is emphasis; otherwise the outer word is the real act and the inner one how
 * the turn sounds. A statement over a question is the rhetorical question, a question over a statement the quiz
 * (questions.md § rhetorical, § quiz). The kind is the first of `STACK_ROWS` whose `whenAct` holds; any other two act
 * words are a plain `stack` (`sentence.leftEdge.ForceStack`, whose `predicate` this is). The rows read the act words in
 * the inventory of `tables` (the default spellings with none).
 */
export function stackKind(lead: LexWord | undefined, force: LexWord | undefined, tables?: SlotTables): StackKind | undefined {
  if (!lead || !force) return undefined;
  const left = { leadForce: lead, force };
  return STACK_ROWS.find(([id]) => actRow(id, left, tables))?.[1] ?? "stack";
}
