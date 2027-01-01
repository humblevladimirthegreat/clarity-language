/**
 * The marks of a test's Ageben (src/ageben-marks.ts), found in its source and respelled by the closed-form retie: what
 * `ab(…)` marks moves, by the same rules wherever it stands, and no other text of a test does.
 *
 * - **A whole text** by its words, an English-spelled one too, with its bare endings, its names and its syllable hints. A
 *   word beside a sign that no sentence has there (`^zal`, `<blal>`, `g:ul(…)`) moves alone; an HTML tag is no part of it.
 * - **An ending**, alone or after a `-` or a payload (`"l"`, `"-l"`, `"z<Sam>n"`), as the word endings move.
 * - **A text with code spans** as a page, its parts outside the spans or a whole span.
 * - **A text with parts** by those alone, each wherever it stands as a word of its own. The part moves with it.
 */
import ts from "typescript";

import { followNames } from "../retie/follow.js";
import { decodeLiteral, decodeRegexLiteral, encodeValue, isMarkdown, type SourceLiteral } from "../retie/source.js";
import { transformMarkdown } from "../retie/tokens.js";
import { endingMoves, respellBareEndings } from "./bare-endings.js";
import { endsOf, isMark, MARK } from "./literal-reader.js";
import { followNamesInPage, listOldNameLabels, readsBefore, respellHints, respellMarkdownForms, respellWords, WRONG_FORM_RE, type FormsRetieChange, type FormsRetieContext, type FormsRetieLine, type FormsRetieResult } from "./retie.js";
import { textWords } from "./respell.js";
import { respellWitness } from "./witness.js";

/** One mark of a source: the texts of its first argument, a template's in order, and the parts it names. */
export type Mark = { call: ts.CallExpression; isAgeben: boolean; texts: readonly ts.Node[]; parts: readonly ts.StringLiteralLike[] };

/** The literal, pattern or template that an expression is, its texts in order; `String.raw` before a template is a part of it. None for any other expression. */
export function textsOf(node: ts.Expression): readonly ts.Node[] {
  if (ts.isStringLiteralLike(node) || ts.isRegularExpressionLiteral(node)) return [node];
  if (ts.isTemplateExpression(node)) return [node.head, ...node.templateSpans.map((span) => span.literal)];
  return ts.isTaggedTemplateExpression(node) && node.tag.getText() === "String.raw" ? textsOf(node.template) : [];
}

/** Every mark of a source, in order. One whose argument is no text, or a part that is none, throws: nothing could respell it. */
export function marksOf(tree: ts.SourceFile): Mark[] {
  const marks: Mark[] = [];
  const visit = (node: ts.Node): void => {
    if (isMark(node)) {
      const [text, ...parts] = node.arguments;
      const texts = text ? textsOf(text) : [];
      const isText = texts.length > 0 && parts.every(ts.isStringLiteralLike);
      if (!isText) throw new Error(`${tree.fileName}:${tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1}: ${node.expression.text}(…) takes a string, a template or a pattern as written, and its parts as strings`);
      marks.push({ call: node, isAgeben: node.expression.text === MARK, texts, parts: parts as ts.StringLiteralLike[] });
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return marks;
}

/** A text of the source as the retie reads a literal. */
export function literalAt(node: ts.Node, source: string, tree: ts.SourceFile): SourceLiteral {
  const index = node.getStart(tree) + 1;
  if (ts.isRegularExpressionLiteral(node)) return { index, body: source.slice(index, source.lastIndexOf("/", node.getEnd() - 1)), regex: true };
  const cut = ts.isTemplateHead(node) || ts.isTemplateMiddle(node) ? 2 : 1;
  return { index, body: source.slice(index, node.getEnd() - cut) };
}

/** Where `part` stands in `text` as a word of its own: no letter goes on at either end, and nothing that a dash or a payload would join comes before a `-`. */
export function placesOf(part: string, text: string): number[] {
  const before = /^[A-Za-z]/.test(part) ? "(?<![A-Za-z])" : part.startsWith("-") ? "(?<![A-Za-z0-9-])" : "";
  const after = /[A-Za-z]$/.test(part) ? "(?![A-Za-z])" : "";
  return [...text.matchAll(new RegExp(`${before}${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${after}`, "g"))].map((match) => match.index);
}

/** Letters with no vowel, alone, or after a `-` or a `>`: an ending, not a word. */
const ENDING_RE = /^(?:[^A-Za-z]*|.*[->])(?<ending>[^aeou\W\d_A-Z]+)[^A-Za-z]*$/; // form: no vowel letter, so no word

const NO_ENGLISH: ReadonlySet<string> = new Set();

/** The words of a marked text respelled: one that no grammar reads as a wrong form of a row's witness moved, else by the shape some row states. */
function respellPart(text: string, ctx: FormsRetieContext, at: number, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  const isWrong = textWords(text, undefined, ctx.source.inventory).some(({ word }) => WRONG_FORM_RE.test(word) && !ctx.witnesses?.has(word) && !readsBefore(word, ctx));
  if (!isWrong) return respellWords(text, ctx, at, changes, lines);
  const [own, kept]: [FormsRetieChange[], FormsRetieLine[]] = [[], []];
  const respelled = respellWitness(text, undefined, ctx, own, kept);
  for (const one of [...own, ...kept]) one.index += at;
  changes.push(...own);
  lines.push(...kept);
  return respelled;
}

/** What of a marked text is no Ageben, whatever its letters: an HTML tag that closes or has attributes, and a foreign payload. */
const TAG = "</[a-zA-Z]+>|<[a-zA-Z]+ [^<>]*=[^<>]*>";
const TAG_RE = new RegExp(`^(?:${TAG})$`);
const FOREIGN_RE = new RegExp(`${TAG}|(?<=[a-z@])<[^<>]*>`, "g");
/** A tag, or a stretch of text up to the next tag, mark or sign. */
const STRETCH_RE = new RegExp(`${TAG}|(?:(?!${TAG})[^«»=|→])+`, "g");

/** The words of a text, by their places (none of a path or a hyphened name), that stand beside a sign no sentence has there, so that `changes` and `lines`, all that reading it as one gave, leave them as written though each moves alone. */
function missedWords(text: string, ctx: FormsRetieContext, changes: readonly FormsRetieChange[], lines: readonly FormsRetieLine[]): { index: number; part: string }[] {
  const own = text.replace(FOREIGN_RE, (foreign) => " ".repeat(foreign.length));
  return [...own.matchAll(/(?<![A-Za-z0-9#/.-])[a-z]{2,}(?![A-Za-z0-9#/-])/g)].flatMap(({ index, 0: part }) => {
    const meets = (at: number, length: number) => at < index + part.length && index < at + length;
    if (changes.some((one) => meets(one.index, one.from.length)) || lines.some((one) => one.index === index && one.text === part)) return [];
    return respellPart(part, ctx, 0, [], []) === part ? [] : [{ index, part }];
  });
}

/** A marked text that is no page respelled, the same wherever it stands. */
function respellText(text: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  const [own, kept]: [FormsRetieChange[], FormsRetieLine[]] = [[], []];
  const respelled = respellAsOne(text, ctx, names, own, kept);
  const missed = missedWords(text, { ...ctx, english: NO_ENGLISH }, own, kept);
  if (!missed.length) {
    changes.push(...own);
    lines.push(...kept);
    return respelled;
  }
  return respellApart(text, missed, ctx, names, changes, lines, (held) => respellAsOne(held, ctx, names, changes, lines));
}

/** A marked text with no word that stands beside a strange sign respelled. */
function respellAsOne(text: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  const ending = ENDING_RE.exec(text)?.groups!["ending"];
  if (ending !== undefined) {
    const next = endingMoves(ctx).get(ending);
    if (next !== undefined) {
      const index = text.lastIndexOf(ending);
      changes.push({ from: ending, to: next, index });
      return text.slice(0, index) + next + text.slice(index + ending.length);
    }
  }
  // The marks `« »` and a sign are no letters of a word, so what stands between them is read apart. No word is English here, whatever mark stands against it.
  const sure: FormsRetieContext = { ...ctx, english: NO_ENGLISH };
  let out = text.replace(STRETCH_RE, (part, index: number) => (TAG_RE.test(part) ? part : respellPart(part, sure, index, changes, lines)));
  out = respellHints(respellBareEndings(out, ctx, changes), ctx, changes);
  const followed = followNames(out, names);
  changes.push(...followed.changes);
  lines.push(...listOldNameLabels(followed.text, ctx));
  return followed.text;
}

/** The places of a text's parts, the longest part first where two stand, none inside another; in a page, outside its code spans or a whole span with no tag. */
function partPlaces(text: string, parts: readonly string[]): { index: number; part: string }[] {
  const taken = Array.from({ length: text.length }, () => false);
  if (isMarkdown(text)) {
    transformMarkdown(text, 0, (code, index) => {
      const isWhole = parts.includes(code.trim()) && text[index + code.length + 1] !== "{";
      if (!isWhole) taken.fill(true, index, index + code.length);
      return code;
    }, (prose) => prose);
  }
  const places: { index: number; part: string }[] = [];
  for (const part of [...new Set(parts)].sort((a, b) => b.length - a.length)) {
    for (const index of placesOf(part, text)) {
      if (taken.slice(index, index + part.length).includes(true)) continue;
      taken.fill(true, index, index + part.length);
      places.push({ index, part });
    }
  }
  return places.sort((a, b) => a.index - b.index);
}

/** What stands for a part while the page around it is respelled: a private character, which no word, name or span holds. */
const HELD = "\uE000";

/** A text respelled with the words at `places` each by itself, and what is left, in which each is held, by `rest`. */
function respellApart(text: string, places: readonly { index: number; part: string }[], ctx: FormsRetieContext, names: ReadonlyMap<string, string>, changes: FormsRetieChange[], lines: FormsRetieLine[], rest: (held: string) => string): string {
  let held = text;
  const spelled = places.map(({ index, part }) => {
    held = held.slice(0, index) + HELD.repeat(part.length) + held.slice(index + part.length);
    const own: FormsRetieChange[] = [];
    const next = respellText(part, ctx, names, own, lines);
    changes.push(...own.map((change) => ({ ...change, index: index + change.index })));
    return { part, next };
  });
  held = rest(held);
  for (const { part, next } of spelled) held = held.replace(HELD.repeat(part.length), () => next);
  return held;
}

/** A marked text respelled: its parts, and the page or the sentence they stand in as the marks say. */
function respellMarked(text: string, parts: readonly string[], ctx: FormsRetieContext, names: ReadonlyMap<string, string>, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  if (!isMarkdown(text) && parts.length === 0) return respellText(text, ctx, names, changes, lines);
  return respellApart(text, partPlaces(text, parts), ctx, names, changes, lines, (held) => {
    if (!isMarkdown(text)) return held;
    const page = respellMarkdownForms(held, ctx);
    const followed = followNamesInPage(page.text, names);
    changes.push(...page.changes, ...followed.changes);
    lines.push(...page.lines);
    return followed.text;
  });
}

/** A test's marked texts respelled, and nothing else of it. `names` holds each name the walk moved, and `ctx.witnesses` the wrong forms of the rows' witnesses, as those moved. */
export function respellMarks(source: string, fileName: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>): FormsRetieResult {
  const changes: FormsRetieChange[] = [];
  const lines: FormsRetieLine[] = [];
  const edits: { at: number; end: number; body: string }[] = [];
  const tree = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  for (const { isAgeben, texts, parts } of marksOf(tree)) {
    if (!isAgeben) continue;
    const named = parts.map((part) => part.text);
    for (const node of [...texts, ...parts]) {
      const literal = literalAt(node, source, tree);
      const decoded = literal.regex ? decodeRegexLiteral(literal.body) : decodeLiteral(literal.body);
      if (!decoded) {
        lines.push({ level: "review", index: literal.index, text: literal.body, detail: "a marked text with an escape the retie does not read; respell it by hand" });
        continue;
      }
      // A template's text is read with the ends that a gap cuts off it, which are then taken off again.
      const isPart = parts.includes(node as ts.StringLiteralLike);
      const { lead, tail } = isPart ? { lead: "", tail: "" } : endsOf(node);
      const own: FormsRetieChange[] = [];
      const kept: FormsRetieLine[] = [];
      const respelled = respellMarked(`${lead}${decoded.value}${tail}`, isPart ? [] : named, ctx, names, own, kept);
      const value = respelled.slice(lead ? respelled.indexOf("0") + 1 : 0, tail ? respelled.lastIndexOf("0") : undefined);
      const place = <One extends { index: number }>(found: readonly One[]): One[] =>
        found.map((one) => ({ ...one, index: one.index - lead.length })).filter(({ index }) => index >= 0 && index < Math.max(1, decoded.value.length)).map((one) => ({ ...one, index: literal.index + (decoded.at[one.index] ?? one.index) })); // fallback: an empty text
      if (!isPart) lines.push(...place(kept));
      if (value === decoded.value) continue;
      const body = encodeValue(decoded, value);
      if (body === null) {
        lines.push({ level: "review", index: literal.index, text: decoded.value, detail: `its escapes cannot be written back; respell it by hand (${own.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
        continue;
      }
      edits.push({ at: literal.index, end: literal.index + literal.body.length, body });
      changes.push(...place(own));
    }
  }
  let out = source;
  for (const { at, end, body } of edits.sort((a, b) => b.at - a.at)) out = out.slice(0, at) + body + out.slice(end);
  return { text: out, changes: changes.sort((a, b) => a.index - b.index), lines: lines.sort((a, b) => a.index - b.index) };
}
