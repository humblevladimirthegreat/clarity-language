/**
 * What of a test reads as Ageben and has no mark (src/ageben-marks.ts), for the lint that names it and the tool that
 * marks it (scripts/lint-ageben-marks.ts). A literal does not say what it holds, so this is told by its letters and by what
 * stands around it ({@link TestReader}); the retie takes none of it, only the marks (marks.ts). Each word is read under
 * a context that moves every word to itself (`FormsRetieContext.reads`).
 */
import ts from "typescript";

import { tryParseWord } from "../parse/try-parse.js";
import { decodeLiteral, decodeRegexLiteral, isMarkdown, type SourceLiteral } from "../retie/source.js";
import { transformMarkdown } from "../retie/tokens.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { endingMoves, endingSpellings, listStrayEndings, listTextEndings, respellBareEndings } from "./bare-endings.js";
import { endsOf, LiteralReader, MARK, withoutMark } from "./literal-reader.js";
import { CODE_WORDS, ENGLISH_HOOKS, readingOf, respellLoneWords, WORD_RE } from "./lone-words.js";
import { literalAt, marksOf, placesOf, textsOf } from "./marks.js";
import { formsRetieContext, namesWritten, readsBefore, respellMarkdownForms, WRONG_FORM_RE, type FormsRetieChange, type FormsRetieContext, type FormsRetieLine } from "./retie.js";
import { endsOn, PLAIN_ENDINGS } from "./word-endings.js";
import { memberText } from "./set-jobs.js";
import { isWordOrWrongForm } from "./witness.js";

/** What reads a test: the English that a word may be, and the stems a name is spelled on. */
export type UnmarkedContext = { ctx: FormsRetieContext; stems: { has(stem: string): boolean } };

/** An expression of a test that reads as Ageben with no mark: its Ageben parts, or none when it is Ageben as a whole. `doubtful` holds the hooks that are English words as well (`on`, `an`), beside Ageben. `isSure` is false for one that holds nothing else, and `isKey` is a key or a property read by its name. */
export type Unmarked = { start: number; end: number; text: string; parts: string[]; doubtful: string[]; isSure: boolean; isKey: boolean };

export function unmarkedContext(english: ReadonlySet<string>, stems: UnmarkedContext["stems"]): UnmarkedContext {
  return { ctx: { ...formsRetieContext({ rev: "HEAD", commit: "0".repeat(40), sets: [] }, english), reads: true }, stems };
}

/** Words of a text that stand one right after another, joined to the stretch they are, cut to the `range` of the text that the source holds. */
function stretches(text: string, found: readonly { index: number; from: string }[], range: readonly [number, number]): string[] {
  const out: { start: number; end: number }[] = [];
  for (const { index, from } of [...found].sort((a, b) => a.index - b.index || b.from.length - a.from.length)) {
    const last = out.at(-1);
    if (last && index < last.end) continue;
    if (last && /^[.?!,]? $/.test(text.slice(last.end, index))) last.end = index + from.length;
    else out.push({ start: index, end: index + from.length });
  }
  return out.map(({ start, end }) => text.slice(Math.max(start, range[0]), Math.min(end, range[1])));
}

/** The words of a Markdown text's headings that stand in code spans, which the heading's id repeats. */
function headingWords(text: string): string[] {
  return [...text.matchAll(/^#{1,6} (?!.*\{#).*$/gm)].flatMap(([line]) => [...line.matchAll(/`([^`]+)`/g)].flatMap(([, code]) => code!.match(/[a-z]+/g) ?? []));
}

/** The functions whose first argument is a title. */
const TITLED_RE = /^(?:describe|it|test)(?:\.\w+)?$/;

/** The literals of a test, with what only a test's are told by. */
class TestReader extends LiteralReader {
  /**
   * A test's object keys that are Ageben words (`{ azozon: [], vowurol: 1 }`), and each property read by one of them
   * (`gifts.azozon`). One that a shorthand names too stays, since its variable does.
   */
  keys(): ts.Identifier[] {
    const found: ts.Identifier[] = [];
    const read: ts.Identifier[] = [];
    const kept = new Set<string>();
    const visit = (node: ts.Node): void => {
      if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) found.push(node.name);
      else if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.name)) read.push(node.name);
      else if (ts.isShorthandPropertyAssignment(node) || ts.isPropertySignature(node) || (ts.isBindingElement(node) && !node.propertyName)) kept.add(node.name.getText());
      ts.forEachChild(node, visit);
    };
    if (this.tree) visit(this.tree);
    const keys = new Set(found.map((name) => name.text).filter((text) => !kept.has(text) && /^[a-z]+$/.test(text) && readingOf(text, this.ctx)?.kind === "ageben"));
    return [...found, ...read].filter((name) => keys.has(name.text));
  }

  /** Whether a literal is the title of a suite or a test (`it("marks a join -l as no blank", …)`) of a file that holds Ageben, where `-l` is an ending and no option of a command. */
  isTitle(literal: SourceLiteral): boolean {
    const node = this.nodes.get(literal.index);
    const call = node?.parent;
    return this.holdsAgeben && call !== undefined && ts.isCallExpression(call) && call.arguments[0] === node && TITLED_RE.test(call.expression.getText(this.tree));
  }

  /**
   * Whether a test's literal that is one ending alone (`"l"`) is that ending: a word beside it, in the same call, list or
   * object, ends in it (`tag("zwal", "l")`, `{ raw: "azozon", ending: "n" }`).
   */
  endingBeside(literal: SourceLiteral, ending: string): boolean {
    const node = this.nodes.get(literal.index);
    if (!node) return false;
    const group = ts.isPropertyAssignment(node.parent) ? node.parent.parent : node.parent;
    let beside = false;
    ts.forEachChild(group, (child) => {
      const one = withoutMark(ts.isPropertyAssignment(child) ? child.initializer : child);
      const words = one === node ? undefined : this.readings.get(one)?.words;
      if (words?.length === 1 && this.endingOf(words[0]!) === ending) beside = true;
    });
    return beside;
  }

  /** A test's arrays of bare endings (`["l", "m", "n"]`), where each of their items stands: nothing beside them says that its letters are endings. */
  endingArrays(): number[] {
    const endings = endingSpellings(this.ctx);
    const arrays = new Set([...this.nodes.values()].map((node) => node.parent).filter((parent) => ts.isArrayLiteralExpression(parent)));
    return [...arrays].flatMap(({ elements }) => {
      const items = elements.flatMap((one) => (ts.isStringLiteralLike(one) && endings.has(one.text) ? [one.text] : []));
      return items.length === elements.length && new Set(items).size > 1 ? elements.map((one) => one.getStart(this.tree) + 1) : [];
    });
  }

  /** The letters a word ends in after its last vowel, its ending as the old grammar spells it. */
  private endingOf(word: string): string | undefined {
    return tryParseWord(word, this.ctx.source) ? /[^aeou]+$/.exec(word)?.[0] : undefined; // form: the vowel letters, no form
  }
}

/** What one text holds: nothing, Ageben as a whole (a page's spans with it), or Ageben parts. */
type Found = { whole: boolean; parts: string[]; doubtful: string[] };

/** Every unmarked expression of a test that reads as Ageben, in order. */
export function unmarkedIn(source: string, fileName: string, { ctx, stems }: UnmarkedContext): Unmarked[] {
  const tree = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  const reader = new TestReader(source, fileName, ctx);
  const marks = marksOf(tree);
  const marked = new Set<ts.Node>(marks.flatMap(({ call }) => call.arguments));
  const endings = endingMoves(ctx);
  const named = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named);
  const lists = new Set(reader.endingArrays());
  const ids = new Set<string>();
  const out: Unmarked[] = [];

  /** Whether every word of a text is Ageben or a wrong form of it, and one is no English word, though the grammar reads not each. */
  const isWhole = (text: string): boolean => {
    const words = [...text.matchAll(WORD_RE)].map(([word]) => word).filter((word) => !word.startsWith("<"));
    const isWrong = (word: string): boolean => WRONG_FORM_RE.test(word) && !ctx.english.has(word) && !CODE_WORDS.has(word) && (isWordOrWrongForm(word, ctx) || (word.length > 4 && endsOn(word, PLAIN_ENDINGS, ctx.source.inventory)));
    return words.some((word) => word.length > 2 && !ctx.english.has(word) && !CODE_WORDS.has(word) && readsBefore(word, ctx)) && words.every((word) => (!CODE_WORDS.has(word) && readsBefore(word, ctx)) || isWrong(word)) && !/[A-Z][a-z]/.test(text.replace(/<[^<>]*>/g, ""));
  };

  const findIn = (node: ts.Node, isTitle: boolean): Found | undefined => {
    const literal = literalAt(node, source, tree);
    const decoded = literal.regex ? decodeRegexLiteral(literal.body) : decodeLiteral(literal.body);
    if (!decoded || !/[a-z]/.test(decoded.value)) return undefined;
    const { value } = decoded;
    const { lead, tail } = endsOf(node);
    const text = `${lead}${value}${tail}`;
    const sure: FormsRetieChange[] = [];
    const maybe: { index: number; from: string }[] = [];
    const listed: FormsRetieLine[] = [];
    const note = (lines: readonly FormsRetieLine[]): void => void maybe.push(...lines.filter((line) => ENGLISH_HOOKS.has(line.text)).map(({ index, text: from }) => ({ index, from })));
    const own = <One extends { index: number }>(found: readonly One[]): One[] => found.filter(({ index }) => index >= lead.length && index < lead.length + value.length);
    const result = (whole: boolean): Found => {
      const range = [lead.length, lead.length + value.length] as const;
      const parts = stretches(text, [...own(sure), ...strays()], range);
      return { whole, parts, doubtful: stretches(text, own(maybe), range).filter((word) => !parts.some((part) => placesOf(word, part).length > 0)) };
    };
    /** An ending after a payload or a gloss label, with the sign before it. */
    const strays = (): { index: number; from: string }[] => {
      const lines: FormsRetieLine[] = [];
      listStrayEndings(text, ctx, 0, lines);
      return lines.map(({ index }) => {
        const end = index + /^[a-z]+/.exec(text.slice(index))![0].length;
        const start = text[index - 1] === "-" ? index - /\S*$/.exec(text.slice(0, index))![0].length : index - 1;
        return { index: start, from: text.slice(start, end) };
      });
    };
    for (const { word, index } of namesWritten(text, named, stems)) if (!ctx.english.has(word.toLowerCase())) sure.push({ from: word, to: word, index });
    const idWords = /^(?:.*#)?[a-z0-9-]+$/.test(value) ? value.split(/[#-]/).filter((word) => ids.has(word) && placesOf(word, value).length > 0) : [];
    if (idWords.length > 0 && /[#-]/.test(value)) return { whole: false, parts: idWords, doubtful: [] };
    if (/\S\s+\S/.test(value) || isTitle) {
      if (isTitle || isMarkdown(text)) respellBareEndings(text, ctx, sure);
      else sure.push(...listTextEndings(text, ctx).map(({ index, text: from }) => ({ index, from, to: from })));
    }
    if (isMarkdown(text)) {
      const page = respellMarkdownForms(text, ctx);
      const spans: [number, number][] = [];
      const span = (code: string, index: number): string => {
        spans.push([index, index + code.length]);
        return code;
      };
      const loose: FormsRetieChange[] = [];
      transformMarkdown(text, 0, span, (prose, at) => respellLoneWords(prose, ctx, 3, loose, listed, at, text, true), { htmlCode: true });
      for (const comment of text.matchAll(/<!--(?!\s*(?:gloss|Agent summary):)([\s\S]*?)-->/g)) respellLoneWords(comment[1]!, ctx, 3, loose, [], comment.index + 4);
      // A tagged ending moves by its tag, and what a span says as a page's span does.
      const inSpan = ({ index }: { index: number }): boolean => spans.some(([start, end]) => index >= start && index < end);
      const bare = sure.filter((change) => !inSpan(change) || (change.from.startsWith("-") && text[change.index + change.from.length + 1] !== "{" && spans.some(([start, end]) => start === change.index && end === start + change.from.length)));
      sure.splice(0, sure.length, ...bare, ...loose);
      note(listed);
      const holds = own(page.changes).length > 0;
      // A name's gloss label in a span moves as the page's do.
      const names = own(namesWritten(text, named, stems)).some((one) => inSpan(one) && !ctx.english.has(one.word.toLowerCase()));
      return holds || names || own(sure).length > 0 || own(maybe).length > 0 ? result(holds || names) : undefined;
    }
    const ending = endings.has(value);
    if (ending && (reader.endingBeside(literal, value) || lists.has(literal.index))) return { whole: true, parts: [], doubtful: [] };
    if (value.length === 1) return undefined;
    const reading = literal.regex && !/[a-z]{2}/.test(value) ? undefined : reader.reading(literal, value);
    if (reading?.words.length === 1 && ENGLISH_HOOKS.has(reading.words[0]!) && reader.namesJob(literal)) return undefined;
    if (reading?.kind === "ageben" || (reading?.kind === "spelledSo" && reader.byContext(literal, reading.words)) || (!reading && isWhole(text))) return { whole: true, parts: [], doubtful: [] };
    if (!reading || value.includes("«")) respellLoneWords(text, ctx, 2, sure, listed, 0, text, true);
    note(listed);
    return own(sure).length + own(maybe).length + strays().length > 0 ? result(false) : undefined;
  };

  const weigh = (node: ts.Expression): void => {
    const texts = textsOf(node);
    const first = literalAt(texts[0]!, source, tree);
    const found = texts.map((text) => ({ text, found: findIn(text, text === node && reader.isTitle(first)) }));
    const held = found.flatMap(({ found: one }) => (one ? [one] : []));
    if (held.length === 0) return;
    const isPage = texts.some((text) => isMarkdown(`${endsOf(text).lead}${(text as ts.LiteralLikeNode).text}`));
    // Every text with a word in it is Ageben, or a page's: the expression is, as a whole.
    const isAll = found.every(({ text, found: one }) => one?.whole === true || !/[a-z]{2}/i.test((text as ts.LiteralLikeNode).text));
    const partsIn = (one: (typeof found)[number]): string[] => (one.found?.whole && one.found.parts.length === 0 && !isAll && !isPage ? [(one.text as ts.LiteralLikeNode).text.trim()] : one.found?.parts ?? []); // fallback: a text that holds no Ageben
    const parts = [...new Set(isAll && !isPage ? [] : found.flatMap(partsIn))];
    out.push({ start: node.getStart(tree), end: node.getEnd(), text: node.getText(tree), parts, doubtful: [...new Set(held.flatMap(({ doubtful }) => doubtful))], isSure: held.some(({ whole, parts: own }) => whole || own.length > 0), isKey: false });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isLiteralTypeNode(node)) return;
    if (ts.isExpression(node) && !marked.has(node) && textsOf(node).length > 0) {
      weigh(node);
      // What a template's gaps hold is read by itself.
      if (ts.isStringLiteralLike(node) || ts.isRegularExpressionLiteral(node)) return;
      const template = ts.isTaggedTemplateExpression(node) ? node.template : node;
      if (ts.isTemplateExpression(template)) for (const span of template.templateSpans) visit(span.expression);
      return;
    }
    if (marked.has(node)) {
      if (ts.isTemplateExpression(node)) for (const span of node.templateSpans) visit(span.expression);
      return;
    }
    ts.forEachChild(node, visit);
  };
  const noteHeadings = (node: ts.Node): void => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) for (const word of headingWords(node.text)) if (readsBefore(word, ctx)) ids.add(word);
    ts.forEachChild(node, noteHeadings);
  };
  noteHeadings(tree);
  visit(tree);
  for (const name of reader.keys()) out.push({ start: name.getStart(tree), end: name.getEnd(), text: name.text, parts: [], doubtful: [], isSure: true, isKey: true });
  return out.sort((a, b) => a.start - b.start);
}

/** A test with a mark on each of `found`, and the import of the marks from `path` after its last import. */
export function withMarks(source: string, fileName: string, found: readonly Unmarked[], path: string): string {
  if (found.length === 0) return source;
  const tree = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  const imports = tree.statements.filter(ts.isImportDeclaration);
  const last = imports.at(-1);
  const quote = last?.moduleSpecifier.getText(tree)[0] ?? '"'; // fallback: a test with no import yet
  const say = (text: string): string => (quote === "'" && !/['\\\n]/.test(text) ? `'${text}'` : JSON.stringify(text));
  const edits = found.flatMap(({ start, end, text, parts, isKey }): { at: number; end: number; text: string }[] => {
    // A key is a computed one with its mark, and what reads it takes brackets for its `.` (a `?.` stays).
    if (isKey) return [{ at: source[start - 1] === "." && source[start - 2] !== "?" ? start - 1 : start, end, text: `[${MARK}(${say(text)})]` }];
    const [open, close] = isPropertyName(tree, start) ? ["[", "]"] : ["", ""];
    const named = defaultOf(tree, start);
    return [
      { at: start, end: start, text: `${open}${MARK}(` },
      { at: end, end, text: `${parts.map((part) => `, ${say(part)}`).join("")})${close}` },
      // A mark keeps the type its text has as written, which a parameter would then take from its default.
      ...(named === undefined ? [] : [{ at: named, end: named, text: ": string" }]),
    ];
  });
  if (!imports.some((one) => /\/ageben-marks\.[jt]s$/.test((one.moduleSpecifier as ts.StringLiteral).text))) {
    const at = last?.getEnd() ?? 0; // fallback: a test with no import yet
    const line = `import { ${MARK} } from ${quote}${path}${quote}${last?.getText(tree).endsWith(";") === false ? "" : ";"}`;
    edits.push({ at, end: at, text: last ? `\n${line}` : `${line}\n` });
  }
  let out = source;
  for (const { at, end, text } of edits.sort((one, other) => other.at - one.at)) out = out.slice(0, at) + text + out.slice(end);
  return out;
}

/** The innermost node around `start` that `test` holds of. */
function around<Kind extends ts.Node>(tree: ts.SourceFile, start: number, test: (node: ts.Node) => node is Kind): Kind | undefined {
  let found: Kind | undefined;
  const visit = (node: ts.Node): void => {
    if (start < node.pos || start >= node.end) return;
    if (test(node)) found = node;
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** Whether the string at `start` names a property of an object literal. */
const isPropertyName = (tree: ts.SourceFile, start: number): boolean => around(tree, start, ts.isPropertyAssignment)?.name.getStart(tree) === start;

/** Where the name ends of a parameter with no type whose default is the string or the template at `start`. */
function defaultOf(tree: ts.SourceFile, start: number): number | undefined {
  const parameter = around(tree, start, ts.isParameter);
  const isText = parameter?.initializer?.getStart(tree) === start && !ts.isRegularExpressionLiteral(parameter.initializer);
  return isText && !parameter.type && ts.isIdentifier(parameter.name) ? parameter.name.getEnd() : undefined;
}
