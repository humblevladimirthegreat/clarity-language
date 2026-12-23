/**
 * Rules for converted checkpoint items (docs/meta/translation-exercises.md#item-types):
 * **Pick one**, **Fix it**, **What changes**, and **Also correct:** variants. Morph lines are
 * compared to the parser in [morph-gloss-docs.ts](morph-gloss-docs.ts); this file checks
 * that each item has its parts, that its forms parse, and how its forms relate.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { normalizeAgeben } from "../parse/morph-gloss-blocks.js";
import { parseWithTables } from "../parse/parse-core.js";
import type { LexWord } from "../parse/types.js";
import { sameReadings, sameText } from "../interpret/equal.js";
import { assertNever } from "../assert.js";
import { isParseRejection } from "../parse/try-parse.js";
import { ConstructionError } from "../parse/enforce.js";
import { WordParseError } from "../forms/word.js";
import { SentenceParseError } from "../parse/sentence-shapes.js";
import { ERROR_MARKER, practiceItems, type PracticeItem, type SpoilerLine } from "./practice-items.js";

export type PracticeItemFinding = { index: number; detail: string };

/**
 * Whether a rejection is taught on the page or an earlier one in reading order (translation-exercises.md#item-types):
 * `id` is the rejection id (or the reservation row a failed word's shape matches), `anchor` the section its entry
 * names. With none given, a Fix it form's rejection is not checked.
 */
export type RejectionTaught = (id: string, anchor: string | undefined) => boolean;

export function lintPracticeItems(
  markdown: string,
  tables: ClassifyTables,
  options: { review?: boolean; page?: string; rejectionTaught?: RejectionTaught } = {},
): PracticeItemFinding[] {
  const { items, findings } = practiceItems(markdown, options);
  const out: PracticeItemFinding[] = [...findings];
  for (const item of items) {
    const push = (detail: string, index = item.index) => out.push({ index, detail: `${LABEL[item.type]} ${item.number}: ${detail}` });
    if (item.alsoCorrect.length > 0 && item.type !== "en-ag") push("**Also correct:** belongs only in English → Ageben answers");
    switch (item.type) {
      case "en-ag":
        lintAlsoCorrect(item, tables, push);
        break;
      case "pick":
        lintPickOne(item, tables, push);
        break;
      case "fix":
        lintFixIt(item, tables, push, options.rejectionTaught);
        break;
      case "changes":
        lintWhatChanges(item, tables, push);
        break;
    }
  }
  return out;
}

const LABEL: Record<PracticeItem["type"], string> = {
  "en-ag": "English → Ageben",
  "ag-en": "Ageben → English",
  pick: "Pick one",
  fix: "Fix it",
  changes: "What changes",
};

/** An unsettled pair fails the item: no page orders it (frame order, docs/meta/interpreter.md#reader-rules). */
function unsettledMessage(pairs: [string, string][] | undefined): string {
  const named = (pairs ?? []).map(([x, y]) => `${x} / ${y}`).join("; ");
  return `the two forms write an unsettled pair in different text order (${named}); see frame order in docs/meta/interpreter.md#reader-rules`;
}

type Push = (detail: string, index?: number) => void;

function lintAlsoCorrect(item: PracticeItem, tables: ClassifyTables, push: Push): void {
  if (item.alsoCorrect.length === 0) return;
  const answer = item.spoiler.find((line) => line.kind === "ageben");
  if (!answer) return push("**Also correct:** with no Ageben answer line");
  // A level review answer ends with its **Rule:** link, after **Also correct:**.
  const last = item.spoiler.filter((line) => line.kind !== "rule").at(-1);
  if (last?.kind !== "also") push("**Also correct:** must be the last line of the answer (before **Rule:** in a level review)");
  for (const variant of item.alsoCorrect) {
    if (same(variant.text, answer.text)) {
      push(`variant \`${variant.text}\` repeats the main answer`, variant.index);
      continue;
    }
    const compare = sameReadings(answer.text, variant.text, tables);
    if (compare.error) push(`does not parse (${compare.error})`, variant.index);
    else if (compare.verdict === "unsettled") push(unsettledMessage(compare.pairs), variant.index);
    else if (compare.verdict !== "same") push(`variant \`${variant.text}\` has a different morph reading from \`${answer.text}\``, variant.index);
  }
}

/** English, two forms that differ only in the decision; answer: the right form, its morph, one line on why. */
function lintPickOne(item: PracticeItem, tables: ClassifyTables, push: Push): void {
  if (!item.promptEnglish) push("prompt needs the English sentence");
  if (item.promptSpans.length !== 2) return push(`prompt needs two Ageben forms, found ${item.promptSpans.length}`);
  const [a, b] = item.promptSpans as [PracticeItem["promptSpans"][0], PracticeItem["promptSpans"][0]];
  const compare = sameReadings(a.text, b.text, tables);
  if (compare.error) push(`both forms must parse (${compare.error})`);
  else if (compare.verdict === "unsettled") push(unsettledMessage(compare.pairs));
  else if (compare.verdict === "same") push("the two forms have the same reading, so neither is wrong");
  else if (!sameMultiset(contentRoots(a.text, tables), contentRoots(b.text, tables))) {
    push("the two forms use different content roots; use the same content words in both, so they differ only in this stage's decision");
  }
  const { answer, morphs, prose } = answerParts(item.spoiler);
  if (!answer) push("answer needs the right form as an Ageben line");
  else if (!same(answer.text, a.text) && !same(answer.text, b.text)) push(`answer \`${answer.text}\` is neither prompt form`, answer.index);
  if (morphs.length === 0) push("answer needs a morph line after the right form");
  if (prose.length === 0) push("answer needs one line on why");
}

/** English meaning and the wrong form; answer: the corrected form, its morph, one line naming the error. */
function lintFixIt(item: PracticeItem, tables: ClassifyTables, push: Push, taught?: RejectionTaught): void {
  if (!item.promptEnglish) push("prompt needs the English meaning");
  if (item.promptSpans.length !== 1) return push(`prompt needs one Ageben sentence, found ${item.promptSpans.length}`);
  const wrong = item.promptSpans[0]!;
  if (wrong.marker !== ERROR_MARKER) push(`mark the wrong form <!-- ${ERROR_MARKER} -->`, wrong.index);
  const { answer, morphs, prose } = answerParts(item.spoiler);
  if (!answer) push("answer needs the corrected sentence as an Ageben line");
  if (morphs.length === 0) push("answer needs a morph line after the corrected sentence");
  if (prose.length === 0) push("answer needs one line naming the error");
  if (!answer) return;
  if (same(wrong.text, answer.text)) return push("the corrected sentence is the same as the wrong one", answer.index);
  const error = parseError(answer.text, tables);
  if (error) return push(`corrected sentence does not parse (${error})`, answer.index);
  // A wrong form the parser rejects is fine; one that parses must read differently.
  const compare = sameReadings(answer.text, wrong.text, tables);
  if (compare.error) {
    // The error is the wrong form's, unless the corrected sentence itself does not read.
    const own = sameText(answer.text, tables);
    if (own.error) push(`corrected sentence does not read (${own.error})`, answer.index);
    else if (taught) lintRejectionTaught(wrong.text, wrong.index, tables, taught, push);
  } else if (compare.verdict === "unsettled") push(unsettledMessage(compare.pairs), wrong.index);
  else if (compare.verdict === "same") push("the wrong form has the same reading as the correction, so nothing is wrong", wrong.index);
}

/** A rejected Fix it form fails when no row teaches its rejection on this page or an earlier one. */
function lintRejectionTaught(text: string, index: number, tables: ClassifyTables, taught: RejectionTaught, push: Push): void {
  const rejection = rejectionOf(text, tables);
  if (!rejection) return push("the wrong form's rejection names no row, so no page teaches it; choose an error the grammar names", index);
  if (!taught(rejection.id, rejection.anchor))
    push(`the wrong form raises \`${rejection.id}\` (${rejection.anchor ?? "no anchor"}), which no row teaches on this page or an earlier one; choose an error taught by now`, index);
}

/** The rejection a form raises: its rejection id and the anchor its entry names, or the reservation row a failed word's shape matches; undefined when it parses, or when the rejection names no row. */
function rejectionOf(text: string, tables: ClassifyTables): { id: string; anchor: string | undefined } | undefined {
  try {
    parseWithTables(text.normalize("NFC").trim(), tables);
    return undefined;
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    if (error instanceof ConstructionError) return { id: error.rejection, anchor: error.anchor };
    if ((error instanceof WordParseError || error instanceof SentenceParseError) && error.shape) return { id: error.shape.id, anchor: error.shape.site };
    return undefined;
  }
}

/** Two forms that differ in one morph; answer: a morph line for each, then the difference in plain English. */
function lintWhatChanges(item: PracticeItem, tables: ClassifyTables, push: Push): void {
  if (item.promptSpans.length !== 2) return push(`prompt needs two Ageben sentences, found ${item.promptSpans.length}`);
  const [a, b] = item.promptSpans.map((s) => s.text) as [string, string];
  for (const text of [a, b]) {
    const error = parseError(text, tables);
    if (error) push(`\`${text}\` does not parse (${error})`);
  }
  const wa = words(a);
  const wb = words(b);
  const differ = wa.length === wb.length ? wa.filter((w, i) => w !== wb[i]).length : -1;
  if (differ !== 1) push("the two sentences must differ in exactly one word, in the same order");
  const lines = item.spoiler.filter((line) => line.kind === "text" || line.kind === "english");
  if (item.spoiler.some((line) => line.kind === "ageben")) push("answer gives morph lines and English, not Ageben lines");
  if (lines.length < 3 || lines[0]!.kind !== "text" || lines[1]!.kind !== "text") push("answer needs a morph line for each sentence, then the difference in plain English");
}

/** The first Ageben line, the morph line right after it, and the prose lines after that. */
function answerParts(spoiler: readonly SpoilerLine[]): { answer?: SpoilerLine | undefined; morphs: SpoilerLine[]; prose: SpoilerLine[] } {
  const at = spoiler.findIndex((line) => line.kind === "ageben");
  if (at < 0) return { morphs: [], prose: [] };
  const rest = spoiler.slice(at + 1).filter((line) => line.kind === "text" || line.kind === "english");
  const morphs = rest[0]?.kind === "text" ? rest.slice(0, 1) : [];
  return { answer: spoiler[at], morphs, prose: rest.slice(morphs.length) };
}

function same(a: string, b: string): boolean {
  return normalizeAgeben(a) === normalizeAgeben(b);
}

function words(text: string): string[] {
  return normalizeAgeben(text).split(/\s+/);
}

function parseError(text: string, tables: ClassifyTables): string | undefined {
  try {
    parseWithTables(text.normalize("NFC").trim(), tables);
    return undefined;
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return error.message.split("\n")[0]!;
  }
}

/** Content roots of every word in a sentence, sorted. */
function contentRoots(text: string, tables: ClassifyTables): string[] {
  const roots: string[] = [];
  const visit = (value: unknown): void => {
    if (value === null || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(visit);
    const word = value as Partial<LexWord>;
    if (typeof word.raw === "string") roots.push(...familyRoots(word.family));
    for (const child of Object.values(value)) visit(child);
  };
  visit(parseWithTables(text.normalize("NFC").trim(), tables).utterances);
  return roots.sort();
}

/** The content roots a word spells: a plain stem, the host and right roots of an x-family word, a hook compound's left word. */
function familyRoots(family: LexWord["family"] | undefined): string[] {
  switch (family?.kind) {
    case "content":
      return family.roots;
    case "x":
      return [...family.leftRoots, ...(family.rightRoots ?? [])];
    case "hookCompound":
      return [family.leftRoot];
    case "number":
    case "hook":
    case "joinMarker":
    case "writingSpan":
    case "foreign":
    case "tag":
    case "say":
    case undefined:
      return [];
    default:
      return assertNever(family, "word family");
  }
}

function sameMultiset(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
