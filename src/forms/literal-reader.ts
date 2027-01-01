/** The string literals of one source file, each read by itself and by what stands around it, for the closed-form retie (retie-source.ts) and for what finds unmarked Ageben in a test (unmarked.ts). */
import ts from "typescript";
import type { WordSlot, WordGroup } from "../grammar/types.js";
import { WORD_GROUPS } from "../grammar/word-groups.js";
import { tryParseWord } from "../parse/try-parse.js";
import { type SourceLiteral, isMarkdown } from "../retie/source.js";
import { endingSpellings } from "./bare-endings.js";
import type { GapHolds } from "./elided.js";
import { type Reading, ENGLISH_HOOKS, readingOf } from "./lone-words.js";
import type { FormsRetieContext } from "./retie.js";

/** A payload with a role letter before it that a text leaves open at its end (`gwedovonal bl<`), up to the gap that fills it. */
const OPEN_PAYLOAD_RE = /(?<![A-Za-z])((?:gl|bl|th|[a-z])[~@^]*([<[(]))[^<>[\]()`]*$/; // form: a word's front, as PAYLOAD_RES has it
const CLOSERS: Readonly<Record<string, string>> = { "<": ">", "[": "]", "(": ")" };

/** The functions whose first argument is a title. */
const TITLED_RE = /^(?:describe|it|test)(?:\.\w+)?$/;

/** A field that holds jobs. */
const JOB_FIELD_RE = /^(?:job|jobs|notJobs|kind|id)$/;

export const isTestFile = (file: string): boolean => /\.test\.[mc]?ts$/.test(file);

export const isGrammarFile = (file: string): boolean => /(?:^|\/)src\/grammar\//.test(file);

/** The function that marks Ageben, and the one that marks a text that only reads as it (src/ageben-marks.ts). */
export const MARK = "ab";
const NOT_MARK = "notAgeben";

/** Whether a node is a mark: a call of one of the two functions. */
export const isMark = (node: ts.Node): node is ts.CallExpression & { expression: ts.Identifier } => ts.isCallExpression(node) && ts.isIdentifier(node.expression) && (node.expression.text === MARK || node.expression.text === NOT_MARK);

/** The mark around a literal, or the literal: what stands in its place among what is around it. */
const withMark = (node: ts.Node): ts.Node => (isMark(node.parent) && node.parent.arguments[0] === node ? node.parent : node);

/** The literal inside a mark, or the node as it is. */
const withoutMark = (node: ts.Node): ts.Node => (isMark(node) ? node.arguments[0]! : node); // a mark takes a text

/** What stands in for the text a template's gaps cut off: before its text, ending in a `0`, and after it, starting with one; each empty where nothing is cut. */
export type CutEnds = { lead: string; tail: string };

const UNCUT: CutEnds = { lead: "", tail: "" };

/** The texts of the template that `node` is one of, in order; the literal alone when it is no template's. */
function partsOf(node: ts.Node): readonly ts.LiteralLikeNode[] {
  if (!ts.isTemplateHead(node) && !ts.isTemplateMiddleOrTemplateTail(node)) return [node as ts.LiteralLikeNode];
  const template = (ts.isTemplateHead(node) ? node.parent : node.parent.parent) as ts.TemplateExpression;
  return [template.head, ...template.templateSpans.map((span) => span.literal)];
}

/**
 * The ends that a gap cuts off a template's text: a payload that the gap stands in (`bl<` before `${folder}`, `>` after
 * it), and the code span around it, or around both ends of the text (`` ` on ` ``). A `0` stands for the gap.
 */
export function endsOf(node: ts.Node): CutEnds {
  if (!ts.isTemplateHead(node) && !ts.isTemplateMiddleOrTemplateTail(node)) return UNCUT;
  const parts = partsOf(node);
  const at = parts.indexOf(node);
  const textOf = (some: readonly ts.LiteralLikeNode[]): string => some.map((part) => part.text).join("0");
  const inSpan = (text: string): boolean => (text.match(/`/g)?.length ?? 0) % 2 === 1; // fallback: a text with no tick
  const [before, through, after] = [textOf(parts.slice(0, at)), textOf(parts.slice(0, at + 1)), textOf(parts.slice(at + 1))];
  const closes = (open: RegExpExecArray | null, rest: string): boolean => open !== null && /[<>[\]()`]/.exec(rest)?.[0] === CLOSERS[open[2]!];
  const [opened, left] = [OPEN_PAYLOAD_RE.exec(before), OPEN_PAYLOAD_RE.exec(through)];
  const cut = { start: at > 0 && closes(opened, `${node.text}0${after}`), end: at < parts.length - 1 && closes(left, after) };
  if (!cut.start && !cut.end && !(isMarkdown(node.text) && inSpan(before))) return UNCUT;
  const [startTick, endTick] = [inSpan(before) ? "`" : "", inSpan(through) ? "`" : ""];
  return {
    lead: cut.start ? `${startTick}${opened![1]}0` : startTick && `${startTick}0`,
    tail: cut.end ? `0${CLOSERS[left![2]!]}${endTick}` : endTick && `0${endTick}`,
  };
}

/** The literals of one file, each read by itself and by what stands around it. */
export class LiteralReader {
  private readonly nodes = new Map<number, ts.Node>();
  private readonly readings = new Map<ts.Node, Reading>();
  /** Whether the file holds Ageben: a literal of several words, or one word, that is not English. */
  private readonly holdsAgeben: boolean;
  /** The places ({@link placeOf}) where some literal of the file is an Ageben word for certain. */
  private readonly agebenPlaces = new Set<string>();
  private readonly tree: ts.SourceFile | undefined;

  constructor(
    source: string,
    private readonly file: string,
    private readonly ctx: FormsRetieContext,
  ) {
    // The literals of a Vue file's scripts are read by themselves alone.
    if (!file.endsWith(".vue")) {
      const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
      this.tree = tree;
      const visit = (node: ts.Node): void => {
        if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
          this.nodes.set(node.getStart(tree) + 1, node);
          this.readings.set(node, this.readingAt(node));
        }
        ts.forEachChild(node, visit);
      };
      visit(tree);
    }
    this.holdsAgeben = [...this.readings.values()].some((reading) => reading?.kind === "ageben");
    for (const [node, reading] of this.readings) {
      const place = reading?.words.length === 1 && !ENGLISH_HOOKS.has(reading.words[0]!) && (reading.kind === "ageben" || this.isClosed(reading.words[0]!)) ? placeOf(node) : undefined;
      if (place !== undefined) this.agebenPlaces.add(place);
    }
  }

  /** Whether a word is one of the closed grammar, and none of the two {@link ENGLISH_HOOKS}. */
  private isClosed(word: string): boolean {
    return !ENGLISH_HOOKS.has(word) && tryParseWord(word, this.ctx.source)?.family.kind !== "content";
  }

  /**
   * A test's object keys that are Ageben words (`{ azozon: [], vowurol: 1 }`), and each property read by one of them
   * (`gifts.azozon`). One that a shorthand names too stays, since its variable does.
   */
  keys(): ts.Identifier[] {
    if (!isTestFile(this.file)) return [];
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

  /** The field a literal is the value of (`quote`), and the string its sibling field `other` holds. */
  field(literal: SourceLiteral): { name: string; sibling: (other: string) => string | undefined } | undefined {
    const parent = this.nodes.get(literal.index)?.parent;
    if (!parent || !ts.isPropertyAssignment(parent)) return undefined;
    const sibling = (other: string): string | undefined => {
      for (const property of parent.parent.properties) {
        if (ts.isPropertyAssignment(property) && property.name.getText() === other && ts.isStringLiteralLike(property.initializer)) return property.initializer.text;
      }
      return undefined;
    };
    return { name: parent.name.getText(), sibling };
  }

  /** The id of the row a literal is a reject witness of (`reject: ["…", { text: "…" }]`). */
  rejectRow(literal: SourceLiteral): string | undefined {
    let node = this.nodes.get(literal.index);
    if (node && ts.isPropertyAssignment(node.parent) && node.parent.name.getText() === "text") node = node.parent.parent;
    const field = node && ts.isArrayLiteralExpression(node.parent) ? node.parent.parent : undefined;
    if (!field || !ts.isPropertyAssignment(field) || field.name.getText() !== "reject") return undefined;
    const id = field.parent.properties.find((one): one is ts.PropertyAssignment => ts.isPropertyAssignment(one) && one.name.getText() === "id")?.initializer;
    return id && ts.isStringLiteralLike(id) ? id.text : "a row with no id of its own";
  }

  /** The cite of the claim that a literal of one of its fills stands in: that of the nearest object around it that has one. */
  claimCite(literal: SourceLiteral): { anchor: string; quote: string } | undefined {
    const textOf = (object: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined =>
      object.properties.find((one): one is ts.PropertyAssignment => ts.isPropertyAssignment(one) && one.name.getText() === name)?.initializer;
    for (let node = this.nodes.get(literal.index)?.parent; node; node = node.parent) {
      const cite = ts.isObjectLiteralExpression(node) ? textOf(node, "cite") : undefined;
      if (!cite) continue;
      const [anchor, quote] = ts.isObjectLiteralExpression(cite) ? [textOf(cite, "anchor"), textOf(cite, "quote")] : [];
      return anchor && quote && ts.isStringLiteralLike(anchor) && ts.isStringLiteralLike(quote) ? { anchor: anchor.text, quote: quote.text } : undefined;
    }
    return undefined;
  }

  /** What the gap of a claim's frame holds: a hook alone when every pick of the claim's fill is one (`{ kind: "hook" }`, a group of hooks such as `{ group: "gridHook" }`), else any word. */
  gapHolds(literal: SourceLiteral): GapHolds {
    const claim = this.nodes.get(literal.index)?.parent.parent;
    const fill = claim && ts.isObjectLiteralExpression(claim) ? claim.properties.find((one): one is ts.PropertyAssignment => ts.isPropertyAssignment(one) && one.name.getText() === "fill")?.initializer : undefined;
    if (!fill || !ts.isArrayLiteralExpression(fill)) return "word";
    const namesHooks = (field: string, value: string): boolean => {
      if (field === "kind") return value === "hook";
      const pick: WordSlot | undefined = field === "group" ? (WORD_GROUPS as Readonly<Record<string, WordGroup>>)[value]?.pick : undefined;
      return pick?.kind === "hook";
    };
    const isHook = (pick: ts.Node): boolean =>
      ts.isObjectLiteralExpression(pick) && pick.properties.some((one) => ts.isPropertyAssignment(one) && ts.isStringLiteralLike(one.initializer) && namesHooks(one.name.getText(), one.initializer.text));
    return fill.elements.every(isHook) ? "hook" : "word";
  }

  /** What a literal's words say of it: a template's part beside a payload's gap may be no phrase alone (`> dual vowurol.`), and is then what the whole template is. */
  reading(literal: SourceLiteral, value: string): Reading {
    const node = this.nodes.get(literal.index);
    return node ? this.readings.get(node) : readingOf(value, this.ctx);
  }

  private readingAt(node: ts.LiteralLikeNode): Reading {
    const ends = endsOf(node);
    const alone = readingOf(`${ends.lead}${node.text}${ends.tail}`, this.ctx);
    return alone || ends === UNCUT ? alone : readingOf(partsOf(node).map((part) => part.text).join("0"), this.ctx);
  }

  /** What a template's text needs on each side to be read alone ({@link endsOf}); nothing for any other literal. */
  cutEnds(literal: SourceLiteral): CutEnds {
    const node = this.nodes.get(literal.index);
    return node ? endsOf(node) : UNCUT;
  }

  /** Whether a literal names a job, not a form (`jobs: ["on"]`, the first of a pair `["on", "ol"]`): a job may be spelled as a hook is. */
  namesJob(literal: SourceLiteral): boolean {
    const node = this.nodes.get(literal.index);
    if (!node) return false;
    let list: ts.Node = node;
    while (ts.isArrayLiteralExpression(list.parent)) list = list.parent;
    if (ts.isPropertyAssignment(list.parent) && list.parent.initializer === list && JOB_FIELD_RE.test(list.parent.name.getText())) return true;
    const pair = node.parent;
    return ts.isArrayLiteralExpression(pair) && pair.elements.length === 2 && pair.elements[0] === node && (this.readings.get(withoutMark(pair.elements[1]!))?.words.length === 1);
  }

  /**
   * Whether a literal whose every word is an English word too is Ageben, told by what is around it, in a test or a
   * grammar row alone. A word of the closed grammar (`hal`, `ul`) is, in a file that holds other Ageben, and so is any
   * word where the file writes Ageben words elsewhere (`hook("on")` beside `hook("ul")`); a root's word (`barrel`) or one
   * of the two {@link ENGLISH_HOOKS} otherwise only when its own statement holds other Ageben.
   */
  byContext(literal: SourceLiteral, words: readonly string[]): boolean {
    if (!isTestFile(this.file) && !isGrammarFile(this.file)) return false;
    const node = this.nodes.get(literal.index);
    if (!node) return false;
    if (words.some((word) => this.isClosed(word)) && this.holdsAgeben) return true;
    if (words.length === 1 && this.agebenPlaces.has(placeOf(node) ?? "")) return true; // fallback: a literal in no place the file names
    return this.statementHolds(node, (word) => this.isClosed(word));
  }

  /** Whether a JSON string, a field or in a field's list, is a form that another string of its object uses in an Ageben sentence (`"form": "en"` beside `"sentence": "en zalazul vowuron."`). */
  usedBeside(literal: SourceLiteral, value: string): boolean {
    let parent = this.nodes.get(literal.index)?.parent;
    while (parent && ts.isArrayLiteralExpression(parent)) parent = parent.parent;
    if (!this.file.endsWith(".json") || !parent || !ts.isPropertyAssignment(parent)) return false;
    const whole = (text: string): string => ` ${text.replace(/[^a-z]+/g, " ").trim()} `;
    return parent.parent.properties.some((one) => ts.isPropertyAssignment(one) && one !== parent && ts.isStringLiteralLike(one.initializer) && this.readings.get(one.initializer)?.kind === "ageben" && whole(one.initializer.text).includes(whole(value)));
  }

  /** The set whose member a JSON string spells anew, as a candidate of the design search trades it (`"parser.WORD_ENDING_CONSTRUCTIONS": { "nameInstance": "l" }`). */
  tradedSet(literal: SourceLiteral): string | undefined {
    const member = this.nodes.get(literal.index)?.parent;
    const set = member && ts.isPropertyAssignment(member) ? member.parent.parent : undefined;
    return this.file.endsWith(".json") && set && ts.isPropertyAssignment(set) && ts.isStringLiteralLike(set.name) && /^[a-z]+\.[A-Za-z_]+$/.test(set.name.text) ? set.name.text : undefined;
  }

  /** Whether a literal is the title of a suite or a test (`it("marks a join -l as no blank", …)`) of a file that holds Ageben, where `-l` is an ending and no option of a command. */
  isTitle(literal: SourceLiteral): boolean {
    const node = this.nodes.get(literal.index);
    const call = node?.parent;
    return isTestFile(this.file) && this.holdsAgeben && call !== undefined && ts.isCallExpression(call) && call.arguments[0] === node && TITLED_RE.test(call.expression.getText(this.tree));
  }

  /**
   * Whether a test's literal that is one ending alone (`"l"`) is that ending: a word beside it, in the same call, list or
   * object, ends in it (`tag("zwal", "l")`, `{ raw: "azozon", ending: "n" }`).
   */
  endingBeside(literal: SourceLiteral, ending: string): boolean {
    const node = this.nodes.get(literal.index);
    if (!node || !isTestFile(this.file)) return false;
    const group = ts.isPropertyAssignment(node.parent) ? node.parent.parent : node.parent;
    let beside = false;
    ts.forEachChild(group, (child) => {
      const one = withoutMark(ts.isPropertyAssignment(child) ? child.initializer : child);
      const words = one === node ? undefined : this.readings.get(one)?.words;
      if (words?.length === 1 && this.endingOf(words[0]!) === ending) beside = true;
    });
    return beside;
  }

  /** A test's arrays of bare endings (`["l", "m", "n"]`), each with where its items stand: nothing beside them says that its letters are endings. */
  endingArrays(): { index: number; items: string[]; indexes: number[] }[] {
    if (!isTestFile(this.file)) return [];
    const endings = endingSpellings(this.ctx);
    const arrays = new Set([...this.nodes.values()].map((node) => node.parent).filter((parent) => ts.isArrayLiteralExpression(parent)));
    return [...arrays].flatMap(({ elements }) => {
      const items = elements.flatMap((one) => (ts.isStringLiteralLike(one) && endings.has(one.text) ? [one.text] : []));
      return items.length === elements.length && new Set(items).size > 1 ? [{ index: elements[0]!.getStart(this.tree) + 1, items, indexes: elements.map((one) => one.getStart(this.tree) + 1) }] : [];
    });
  }

  /**
   * Whether an Ageben word repeats `word` in the claim or the pair a literal is of: a string beside it, a field of its
   * object or an item of its list, has the word outside a foreign payload, alone or after a role letter (`d[onuren]`,
   * `dogozel`).
   */
  repeatedBeside(literal: SourceLiteral, word: string): boolean {
    const parent = this.nodes.get(literal.index)?.parent;
    if (!parent) return false;
    const group = ts.isPropertyAssignment(parent) ? parent.parent.properties.map((one) => (ts.isPropertyAssignment(one) ? one.initializer : one)) : ts.isArrayLiteralExpression(parent) ? parent.elements : [];
    const repeats = new RegExp(`(?<![a-z])(?:[gb]l|th|[a-z])?${word}(?![a-z])`); // form: the letters of any role letter
    return group.some((one) => ts.isStringLiteralLike(one) && repeats.test(one.text.replace(/<[^<>]*>/g, " ")));
  }

  /** The letters a word ends in after its last vowel, its ending as the old grammar spells it. */
  private endingOf(word: string): string | undefined {
    return tryParseWord(word, this.ctx.source) ? /[^aeou]+$/.exec(word)?.[0] : undefined; // form: the vowel letters, no form
  }

  /** Whether the statement around `node`, inside its own function, holds another literal that is Ageben, or a closed word. */
  private statementHolds(node: ts.Node, closed: (word: string) => boolean): boolean {
    let top = node;
    while (top.parent && !ts.isBlock(top.parent) && !ts.isSourceFile(top.parent)) top = top.parent;
    const holds = (one: ts.Node): boolean => {
      if (ts.isBlock(one)) return false;
      const reading = one === node ? undefined : this.readings.get(one);
      return reading?.kind === "ageben" || reading?.words.some(closed) || (ts.forEachChild(one, holds) ?? false);
    };
    return holds(top);
  }
}

/**
 * Where a one-word literal stands, by the names around it, so that two literals in one place are taken for one kind of
 * thing: an argument of a named function (`hook("on")`, not a method's, such as `assert.equal`), a field's value
 * (`spelling: "on"`), or what a field is compared with (`hole.spelling === "on"`). A test's own names decide.
 */
function placeOf(node: ts.Node): string | undefined {
  const own = withMark(node);
  const { parent } = own;
  if (ts.isCallExpression(parent) && ts.isIdentifier(parent.expression)) return `${parent.expression.text}(${parent.arguments.indexOf(own as ts.Expression)})`;
  if (ts.isPropertyAssignment(parent) && parent.initializer === own) return `.${parent.name.getText()}`;
  if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken && ts.isPropertyAccessExpression(parent.left)) return `.${parent.left.name.text}`;
  return undefined;
}
