/**
 * The structure highlighting's entry (docs/meta/structure-highlighting.md): a passage's text to its flat annotation
 * list. Browser-safe: the caller passes the lexicon tables; nothing here loads them (docs/meta/code-layout.md#browser-entries).
 */
import type { FormInventory } from "../forms/inventory.js";
import { readParse } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import { fillSelf } from "../learner-name.js";
import type { ClassifyTables } from "../parse/classify.js";
import { tryParseWithTables } from "../parse/parse-core.js";
import { annotate, type Annotation } from "./annotate.js";
import { wordRanges } from "./ranges.js";

export type { Annotation, ClauseFenceAnnotation, FenceAnnotation, PronounAnnotation, Stretch, TopicAnnotation } from "./annotate.js";
export type { TextRange } from "./ranges.js";
export { escapeMarkupText, markupText, type MarkElement } from "./markup.js";
export { annotationMarks, clipAnnotations, passageMarks, splitMarks, textMarks, tokenMarks } from "./passage.js";

/** The annotations of a passage already read: its readings and the text they were read from, `SELF` slots unfilled. */
export function highlightReadings(text: string, readings: Reading[], inventory: FormInventory): Annotation[] {
  const ranges = wordRanges(text, inventory);
  return ranges ? annotate(readings, ranges, inventory) : [];
}

/** A passage's annotations: its `SELF` slots filled, parsed whole and read; none when it does not parse. */
export function highlight(text: string, tables: ClassifyTables): Annotation[] {
  const parsed = tryParseWithTables(fillSelf(text), tables);
  return parsed ? highlightReadings(text, readParse(parsed, { tables }), tables.inventory) : [];
}
