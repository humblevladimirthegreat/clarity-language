/**
 * Where each word of a passage sits in its source text (docs/meta/structure-highlighting.md#positions): the word index a
 * `LexWord`'s `at` gives, mapped to a character range of the text as written, `SELF` slots unfilled. Browser-safe.
 */
import type { FormInventory } from "../forms/inventory.js";
import { DEFAULT_SELF_ROOT, fillSelf } from "../learner-name.js";
import { lowerNative } from "../parse/span-scan.js";
import { segmentUtterance } from "../parse/tokenize.js";

/** A character range of the source text: `start` inclusive, `end` exclusive. */
export type TextRange = { start: number; end: number };

/** `SELF` inside an Ageben word (`zSELFn`), as `fillSelf` fills it. */
const WORD_SLOT = /SELF(?=[a-z])/g;

/**
 * The text with its `SELF` slots filled, as the parser reads it, and for each of its characters where it starts and
 * ends in the source. Undefined when the fill is not `fillSelf`'s (a free-standing `SELF`, which no Ageben word holds).
 */
function filled(source: string): { text: string; starts: number[]; ends: number[] } | undefined {
  const starts: number[] = [];
  const ends: number[] = [];
  let text = "";
  let at = 0;
  for (const match of source.matchAll(WORD_SLOT)) {
    for (; at < match.index; at++) {
      text += source[at];
      starts.push(at);
      ends.push(at + 1);
    }
    for (const char of DEFAULT_SELF_ROOT) {
      text += char;
      starts.push(at);
      ends.push(at + match[0].length);
    }
    at += match[0].length;
  }
  for (; at < source.length; at++) {
    text += source[at];
    starts.push(at);
    ends.push(at + 1);
  }
  return text === fillSelf(source) ? { text, starts, ends } : undefined;
}

/**
 * Each word's character range in `source`, by word index (the parse's `at`): the words the tokenizer splits off the
 * filled text, each found in turn after the one before it. Undefined when a word is not found where it should be, so
 * the caller draws nothing rather than draw it in the wrong place.
 */
export function wordRanges(source: string, inventory: FormInventory): TextRange[] | undefined {
  const fill = filled(source);
  if (!fill) return undefined;
  const lower = lowerNative(fill.text);
  if (lower.length !== fill.text.length) return undefined;
  const ranges: TextRange[] = [];
  let cursor = 0;
  for (const segment of segmentUtterance(fill.text, inventory)) {
    if (segment.kind !== "word") continue;
    const at = lower.indexOf(segment.text, cursor);
    // The word is found only past text that holds no other word: spaces, end and tone marks, braces and their letters.
    if (at < 0 || /[a-z0-9]/.test(lower.slice(cursor, at).replace(/[a-z]?[{}][a-z]?/g, ""))) return undefined;
    cursor = at + segment.text.length;
    ranges.push({ start: fill.starts[at]!, end: fill.ends[cursor - 1]! });
  }
  return ranges;
}
