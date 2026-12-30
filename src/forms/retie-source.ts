/**
 * The closed-form retie of source files and JSON (retie.ts has the pages'): each string literal and pattern respelled by
 * what it is.
 *
 * - **Markdown** in a string, as a page.
 * - **Ageben:** a literal whose every word the old word grammar reads, when one of them is no common English word: a
 *   sentence (`zazozon zol dal.`) or one word (`"yel"`, `"azozon"`), in a test, a row or an engine list alike.
 * - **Ageben spelled as English** (`"hal"`, `"al"`): only in a test or a grammar row, by the Ageben around it
 *   ({@link LiteralReader.byContext}).
 * - **A template's text beside a payload with a gap** (`` `yol dual bl<${folder}> vovonal.` ``), as the same text in a plain
 *   string: each part is read with the payload it cuts given an end ({@link LiteralReader.cutEnds}).
 * - **An ending alone** (`"l"`): only in a test, by the word beside it ({@link LiteralReader.endingBeside}).
 * - **Text that quotes another:** a row's `quote` of a page and a test's pattern on a row's message move as what they
 *   quote moved (moved-text.ts), the part of a claim's quote that a fill's `said` repeats as the quote did, and a heading
 *   id as its heading did.
 * - **A row's reject witness,** which shows a wrong form no word grammar reads, by the shape of that form (witness.ts);
 *   and in a test, any other literal's word that repeats one, as that witness moved.
 * - **A text between `« »`** in a text of another kind, which quotes Ageben: as a sentence, though a word of it is
 *   English too ({@link respellLoneWords}). A text whose only words stand there is one too.
 * - **A sentence beside a label or a sign** (`give: zezuyon dual vowurol.`, `(al el ol ul)`) in a text of another kind: each
 *   stretch between two signs by itself, and a word left beside other Ageben is listed (lone-words.ts).
 * - **A truth rule's pattern** (`{A} {P} th(yel {B} {Q}).`), by its words, one inside an aside too, and the ending a gap
 *   gives its word (`{P:v:thul}`).
 * - **Endings in a row's message** (`takes -l / -m / -r`), in a word group's phrase (``no `-n` ``) or in a test's title
 *   (`a join -l as no blank`), which carry no tag, by the word endings.
 * - **A foreign payload in a row** (`d<onuren>`) that repeats an Ageben word of its own claim or pair (`d[onuren]`), as
 *   that word ({@link LiteralReader.repeatedBeside}); any other keeps its letters.
 *
 * Names move in the English and the glosses of every literal, and so does an Ageben word that a text of another kind
 * quotes ({@link respellLoneWords}). A literal that would change and is none of these is listed
 * for review, never rewritten, and so is a hook of two letters alone (`"ul"`, `/ el /`) in engine code. A test's object key that is an Ageben word (`{ azozon: [] }`) moves with the properties read
 * by it; any other key and a comment are not walked.
 */
import ts from "typescript";

import { fillSelf } from "../learner-name.js";
import { classifyAgebenSpan } from "../lint/ageben-docs.js";
import { tryParseWord } from "../parse/try-parse.js";
import { respellRoundGap, type GapHolds } from "./elided.js";
import { headingIdRenames } from "../retie/anchors.js";
import { followNames } from "../retie/follow.js";
import { decodeLiteral, decodeRegexLiteral, encodeValue, isMarkdown, rewritableClass, sourceLiterals, vueLiterals, type SourceLiteral } from "../retie/source.js";
import { transformMarkdown } from "../retie/tokens.js";
import type { WordGroup, WordSlot } from "../grammar/types.js";
import { WORD_GROUPS } from "../grammar/word-groups.js";
import { quotesOf } from "./moved-text.js";
import { respellWitness, WitnessRecord } from "./witness.js";
import { followNamesInPage, listOldNameLabels, listSyllables, nameMoves, respellHints, respellMarkdownForms, respellWords, REWRITE_CLASSES, type FormsRetieChange, type FormsRetieContext, type FormsRetieLine, type FormsRetieResult, type WitnessMoves } from "./retie.js";
import { endingMoves, endingSpellings, listStrayEndings, listTextEndings, respellBareEndings, respellTextEndings } from "./bare-endings.js";
import { type Reading, readingOf, GAP_RE, respellLoneWords, namesForm, CODE_WORDS, ENGLISH_HOOKS } from "./lone-words.js";

/** What a source file may quote, as the walk moved it: a page by its name (`restrictors.md`), the rows' messages, and the wrong forms of the rows' witnesses. */
export type MovedQuotes = {
  /** A quote of the page a cite's anchor names, moved with the page, or undefined when it stays. */
  page: (page: string, quote: string) => string | undefined;
  /** Text a message holds, a row's or the code's, moved with the message. */
  message: (text: string) => string | undefined;
  /** The wrong forms of the row files' witnesses, as those moved. */
  witnesses?: WitnessMoves;
};

/** A respelled source file, with each message it changed, a row's or the code's, before and after, and the wrong forms of its rows' witnesses. */
export type SourceFormsResult = FormsRetieResult & { messages: { before: string; after: string }[]; witnesses: WitnessMoves };

const NO_QUOTES: MovedQuotes = { page: () => undefined, message: () => undefined };
/** An overlay construction id (`overlay.soThat.adverb`): it names the row's job, which no trade moves. */
const OVERLAY_ID_RE = /^overlay\.([A-Za-z]+)\.([a-z]+)$/;
/** The hooks of two letters are HTML tags and settings in code (`ul`, `ol`, `on`), so outside a test or a row one alone is only listed. */
const SHORT_HOOK_RE = /^[aeou][ln]$/; // form: the shape of such a name in code, whatever hook it spells
/** A payload with a role letter before it that a text leaves open at its end (`gwedovonal bl<`), up to the gap that fills it. */
const OPEN_PAYLOAD_RE = /(?<![A-Za-z])((?:gl|bl|th|[a-z])[~@^]*([<[(]))[^<>[\]()`]*$/; // form: a word's front, as PAYLOAD_RES has it
const CLOSERS: Readonly<Record<string, string>> = { "<": ">", "[": "]", "(": ")" };
/** The functions whose first argument is a title. */
const TITLED_RE = /^(?:describe|it|test)(?:\.\w+)?$/;
/** A field that holds jobs. */
const JOB_FIELD_RE = /^(?:job|jobs|notJobs|kind|id)$/;
/** The fields of a grammar row whose text names endings bare. */
const MESSAGE_FIELDS: ReadonlySet<string> = new Set(["message", "advice"]);
/** The fields of a grammar row that are English of its own, quoting no page: a bare ending outside their code spans moves. */
const OWN_TEXT_FIELDS: ReadonlySet<string> = new Set(["feature", "note", "why", "untestable", "classNote", "pending"]);

export const isTestFile = (file: string): boolean => /\.test\.[mc]?ts$/.test(file);
/** A file of the product's code, whose text names endings; in a tool's (`scripts/`), `-n` may be an option of a command. */
const isProductFile = (file: string): boolean => /(?:^|\/)src\//.test(file);
const isGrammarFile = (file: string): boolean => /(?:^|\/)src\/grammar\//.test(file);
/** The word groups' file, whose phrases quote the pages' text. */
const isGroupsFile = (file: string): boolean => /(?:^|\/)src\/grammar\/word-groups\.ts$/.test(file);

/** The endings the gaps of a pattern give their words (`{P:v:thul}`), a plain ending or a scope word, as the map moves them. */
function respellGapEndings(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[]): string {
  return text.replace(/(?<=\{[A-Z]:[a-z]*:)[a-z]+(?=\})/g, (tail, index: number) => {
    const ending = endingMoves(ctx).get(tail);
    if (ending === undefined) return respellWords(tail, ctx, index, changes);
    changes.push({ from: tail, to: ending, index });
    return ending;
  });
}

/** A role letter and an ending, or one of them, round the gap that a set row's member fills (`d{member}rl`, `z{other}l`). */
const MEMBER_GAP_RE = /(?<![A-Za-z}])(th|[gb]l|[a-z])?\{(?:member|other)\}([^aeou\W\d_A-Z]*)(?![A-Za-z{])/g; // form: the letters of any role letter, ending and vowel

/** The words of a set row's text that its member's gap stands in, respelled round it; one whose letters could be of two forms is listed. */
function respellMemberGaps(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(MEMBER_GAP_RE, (whole, front: string | undefined, back: string, index: number) => {
    if (back === "") return whole;
    const next = respellRoundGap({ front: front ?? "", back }, "member", ctx.inventory); // fallback: a gap with no role letter before it
    if (typeof next === "string") lines.push({ level: "review", index, text: whole, detail: "its letters could be of two forms, or of none; left as written, respell it by hand" });
    else if (next.back !== back || next.front !== (front ?? "")) {
      const to = `${next.front}${whole.slice(front?.length ?? 0, whole.length - back.length)}${next.back}`;
      changes.push({ from: whole, to, index });
      return to;
    }
    return whole;
  });
}

/** What stands in for the text a template's gaps cut off: before its text, ending in a `0`, and after it, starting with one; each empty where nothing is cut. */
type CutEnds = { lead: string; tail: string };
const UNCUT: CutEnds = { lead: "", tail: "" };

/** The texts of the template that `node` is one of, in order; the literal alone when it is no template's. */
function partsOf(node: ts.Node): readonly ts.LiteralLikeNode[] {
  if (!ts.isTemplateHead(node) && !ts.isTemplateMiddleOrTemplateTail(node)) return [node as ts.LiteralLikeNode];
  const template = (ts.isTemplateHead(node) ? node.parent : node.parent.parent) as ts.TemplateExpression;
  return [template.head, ...template.templateSpans.map((span) => span.literal)];
}

/** The literals of one file, each read by itself and by what stands around it. */
class LiteralReader {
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
    const ends = this.endsOf(node);
    const alone = readingOf(`${ends.lead}${node.text}${ends.tail}`, this.ctx);
    return alone || ends === UNCUT ? alone : readingOf(partsOf(node).map((part) => part.text).join("0"), this.ctx);
  }

  /** What a template's text needs on each side to be read alone ({@link endsOf}); nothing for any other literal. */
  cutEnds(literal: SourceLiteral): CutEnds {
    const node = this.nodes.get(literal.index);
    return node ? this.endsOf(node) : UNCUT;
  }

  /**
   * The ends that a gap cuts off a template's text: a payload that the gap stands in (`bl<` before `${folder}`, `>` after
   * it), and the code span around it, or around both ends of the text (`` ` on ` ``). A `0` stands for the gap.
   */
  private endsOf(node: ts.Node): CutEnds {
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

  /** Whether a literal names a job, not a form (`jobs: ["on"]`, the first of a pair `["on", "ol"]`): a job may be spelled as a hook is. */
  namesJob(literal: SourceLiteral): boolean {
    const node = this.nodes.get(literal.index);
    if (!node) return false;
    let list: ts.Node = node;
    while (ts.isArrayLiteralExpression(list.parent)) list = list.parent;
    if (ts.isPropertyAssignment(list.parent) && list.parent.initializer === list && JOB_FIELD_RE.test(list.parent.name.getText())) return true;
    const pair = node.parent;
    return ts.isArrayLiteralExpression(pair) && pair.elements.length === 2 && pair.elements[0] === node && (this.readings.get(pair.elements[1]!)?.words.length === 1);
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
      const one = ts.isPropertyAssignment(child) ? child.initializer : child;
      const words = one === node ? undefined : this.readings.get(one)?.words;
      if (words?.length === 1 && this.endingOf(words[0]!) === ending) beside = true;
    });
    return beside;
  }

  /** A test's arrays of bare endings (`["l", "m", "n"]`), each with where its first one stands: nothing beside them says that its letters are endings. */
  endingArrays(): { index: number; items: string[] }[] {
    if (!isTestFile(this.file)) return [];
    const endings = endingSpellings(this.ctx);
    const arrays = new Set([...this.nodes.values()].map((node) => node.parent).filter((parent) => ts.isArrayLiteralExpression(parent)));
    return [...arrays].flatMap(({ elements }) => {
      const items = elements.flatMap((one) => (ts.isStringLiteralLike(one) && endings.has(one.text) ? [one.text] : []));
      return items.length === elements.length && new Set(items).size > 1 ? [{ index: elements[0]!.getStart(this.tree) + 1, items }] : [];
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
  const { parent } = node;
  if (ts.isCallExpression(parent) && ts.isIdentifier(parent.expression)) return `${parent.expression.text}(${parent.arguments.indexOf(node as ts.Expression)})`;
  if (ts.isPropertyAssignment(parent) && parent.initializer === node) return `.${parent.name.getText()}`;
  if (ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken && ts.isPropertyAccessExpression(parent.left)) return `.${parent.left.name.text}`;
  return undefined;
}

/** Why a list of bare endings that holds one the map moves is left for a person, or undefined when it holds none. */
function endingListLine(items: readonly string[], ctx: FormsRetieContext): string | undefined {
  const moves = endingMoves(ctx);
  const moved = [...new Set(items.filter((item) => moves.has(item)))];
  return moved.length === 0 ? undefined : `a list of word endings with no mark; not respelled (${moved.map((item) => `${item} → ${moves.get(item)!}`).join(", ")})`;
}

/** Short words with a comma between, as a help text lists the word endings (*l, n, rl*). */
const LETTER_LIST_RE = /(?<![A-Za-z'-])[a-z]{1,2}(?:, (?:(?:and|or) )?[a-z]{1,2})+(?![A-Za-z'-])/g;

/** Lists each list of the word endings, bare, that holds one the map moves: no tag and no `-` says that its letters are endings. */
function listEndingLists(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  const endings = endingSpellings(ctx);
  return [...text.matchAll(LETTER_LIST_RE)].flatMap(({ 0: list, index }) => {
    const items = list.split(/, (?:and |or )?/);
    const detail = new Set(items).size > 1 && items.every((item) => endings.has(item)) ? endingListLine(items, ctx) : undefined;
    return detail === undefined ? [] : [{ level: "review" as const, index, text: list, detail }];
  });
}

/** Lists what an HTML comment of a Markdown string holds that the map would move, since a comment is not walked: in a test it may be what the test reads. */
function listInComments(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  return [...text.matchAll(/<!--(?!\s*(?:gloss|Agent summary):)([\s\S]*?)-->/g)].flatMap((comment) => {
    const moved: FormsRetieChange[] = [];
    respellLoneWords(comment[1]!, ctx, 3, moved, [], comment.index + 4);
    return moved.map(({ from, to, index }) => ({ level: "review" as const, index, text: from, detail: `in a comment, which is not walked; not respelled (${from} → ${to})` }));
  });
}

/** A row's text with each foreign payload that repeats an Ageben word beside it (`repeated`) respelled as that word; one that is English too is listed. */
function respellRepeatedPayloads(text: string, ctx: FormsRetieContext, repeated: (word: string) => boolean, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(/(?<=<)[a-z]+(?=>)/g, (word, index: number) => {
    if (!repeated(word) || !tryParseWord(word, ctx.source)) return word;
    if (!ctx.english.has(word)) return respellWords(word, ctx, index, changes);
    const next = respellWords(word, ctx);
    if (next !== word) lines.push({ level: "review", index, text: word, detail: `a foreign payload spelled like English and like a word beside it; not respelled (${word} → ${next})` });
    return word;
  });
}

/** A text that is Ageben, respelled: what stands between `« »` apart from the words around it, whose marks no word holds. */
function respellQuotedWords(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(/[^«»]+/g, (part, index: number) => respellWords(part, ctx, index, changes, lines));
}

/**
 * A source or JSON file's literals respelled, as the module says. Row witnesses under `src/grammar/` are literals too.
 * `names` holds each name the walk moved on the pages; the file's own words add theirs.
 */
export function respellSourceForms(source: string, fileName: string, moves: FormsRetieContext, names: ReadonlyMap<string, string> = new Map(), quotes: MovedQuotes = NO_QUOTES): SourceFormsResult {
  const isTest = isTestFile(fileName);
  const isGrammar = isGrammarFile(fileName);
  // A test's text may repeat the wrong forms of the rows' witnesses, and of its own fixtures' rows, which are respelled below first.
  let ctx: FormsRetieContext = isTest && quotes.witnesses ? { ...moves, witnesses: quotes.witnesses } : moves;
  let reader = new LiteralReader(source, fileName, ctx);
  const record = new WitnessRecord();
  const lines: FormsRetieLine[] = [];
  const messages: SourceFormsResult["messages"] = [];
  const headingIds = new Map<string, string>();

  /** A text that quotes another, moved as that one moved: a row's `quote`, the part of a claim's quote its `said` repeats, a test's pattern on a message. */
  const quotedIn = (literal: SourceLiteral, value: string, field: ReturnType<LiteralReader["field"]>): string | undefined => {
    const pageOf = (anchor: string): string => anchor.split("#")[0]!;
    if (field?.name === "quote") return quotes.page(pageOf(field.sibling("anchor") ?? ""), value); // fallback: a quote with no anchor quotes no page
    const cite = field?.name === "said" ? reader.claimCite(literal) : undefined;
    const moved = cite && quotes.page(pageOf(cite.anchor), cite.quote);
    if (moved !== undefined) return quotesOf([{ before: cite!.quote, after: moved }])(value) ?? value; // fallback: a part of the quote that did not move
    return isTest && /\s/.test(value.trim()) ? quotes.message(value) : undefined;
  };

  type Place = { literal: SourceLiteral; decoded: NonNullable<ReturnType<typeof decodeLiteral>>; value: string; local: FormsRetieChange[]; settled: boolean };
  const places: Place[] = [];
  const listAt = ({ literal, decoded }: Place, own: readonly FormsRetieLine[]): void => void lines.push(...own.map((l) => ({ ...l, index: literal.index + (decoded.at[l.index] ?? l.index) })));
  const rejects = new Set<Place>();
  for (const literal of fileName.endsWith(".vue") ? vueLiterals(source) : sourceLiterals(source, fileName)) {
    if (!/[a-z]/.test(literal.body)) continue;
    const decoded = literal.regex ? decodeRegexLiteral(literal.body) : decodeLiteral(literal.body);
    if (!decoded || OVERLAY_ID_RE.test(decoded.value)) continue;
    const place: Place = { literal, decoded, value: decoded.value, local: [], settled: false };
    places.push(place);
    const row = isGrammar && !GAP_RE.test(place.value) && !/\{[a-z]/.test(place.value) ? reader.rejectRow(literal) : undefined;
    if (row === undefined) continue;
    const unspelled: FormsRetieLine[] = [];
    place.value = respellWitness(place.value, row, moves, place.local, unspelled, record);
    listAt(place, unspelled);
    rejects.add(place);
  }
  if (isTest && record.moves.size > 0) {
    ctx = { ...moves, witnesses: new Map([...(quotes.witnesses ?? []), ...record.moves]) };
    reader = new LiteralReader(source, fileName, ctx);
  }

  for (const place of places) {
    if (rejects.has(place)) continue;
    const { literal, value } = place;

    // A candidate's trade takes another member's spelling, so it follows that member.
    const set = reader.tradedSet(literal);
    const traded = set === undefined ? undefined : [...ctx.moved].find(([ref, { from }]) => ref.startsWith(`${set}.`) && from === value)?.[1].to;
    if (traded !== undefined) {
      place.value = traded;
      place.local.push({ from: value, to: traded, index: 0 });
      place.settled = true;
      continue;
    }
    const ending = endingMoves(ctx).get(value);
    if (ending !== undefined && value.length === 1) {
      if (!reader.endingBeside(literal, value)) continue;
      place.value = ending;
      place.local.push({ from: value, to: ending, index: 0 });
      place.settled = true;
      continue;
    }
    const field = isGrammar ? reader.field(literal) : undefined;
    // A group's phrase quotes the pages as a message does, its bare endings with it.
    const isMessage = (field !== undefined && MESSAGE_FIELDS.has(field.name)) || isGroupsFile(fileName);
    const quoted = quotedIn(literal, value, field);
    if (quoted !== undefined) {
      place.value = quoted;
      if (quoted !== value) {
        place.local.push({ from: value, to: quoted, index: 0 });
        listAt(place, listSyllables(value, ctx));
      }
      place.settled = true;
      continue;
    }
    // Read with its cut ends, which are then taken off again: the text up to the `0` of `lead`, and from that of `tail`.
    const { lead, tail } = reader.cutEnds(literal);
    const text = `${lead}${value}${tail}`;
    const own = <T extends { index: number }>(found: readonly T[]): T[] => found.map((one) => ({ ...one, index: one.index - lead.length })).filter(({ index }) => index >= 0 && index < value.length);
    const listed = (found: readonly FormsRetieLine[]): void => listAt(place, own(found));
    const moved: FormsRetieChange[] = [];
    const isTitle = reader.isTitle(literal);
    let respelled = text;
    if (isMarkdown(text)) {
      const md = respellMarkdownForms(text, ctx);
      // In a tool's own text `on` is a setting's value, not the hook.
      if (!isTest && !isGrammar && !fileName.endsWith(".json") && md.changes.length > 0 && md.changes.every((change) => ENGLISH_HOOKS.has(change.from))) {
        listAt(place, [{ level: "review", index: 0, text: value, detail: "a hook spelled like English in a tool's text; not respelled" }]);
        continue;
      }
      moved.push(...md.changes);
      for (const [from, to] of headingIdRenames(text, md.text)) headingIds.set(from, to);
      // The words a test's message or table quotes in its prose, and its untagged endings, are its subject's; in any other
      // file only the prose between `« »` is Ageben.
      const kept: FormsRetieLine[] = [];
      respelled = transformMarkdown(md.text, 0, (code) => code, (prose, at) => respellLoneWords(prose, ctx, isTest || isMessage ? 3 : Infinity, moved, kept, at, text, isTest || isGrammar), { htmlCode: true });
      listed(kept);
      if (isTest) respelled = respellBareEndings(respelled, ctx, moved);
      if (isTest || isGrammar) listed(listInComments(text, ctx));
      // A message's untagged endings are respelled below.
      listed(isTest || isMessage ? md.lines.filter((l) => !/^-[a-z]+$/.test(l.text)) : md.lines);
    } else {
      const reading = reader.reading(literal, value);
      if (reading?.words.length === 1 && ENGLISH_HOOKS.has(reading.words[0]!) && reader.namesJob(literal)) continue;
      const isOwn = isTest || isGrammar || !SHORT_HOOK_RE.test(value.trim());
      const ageben = reading ? (reading.kind === "ageben" && isOwn) || (reading.kind === "spelledSo" && reader.byContext(literal, reading.words)) || reader.usedBeside(literal, value) : rewritableClass(text, isTest, ctx, ctx.source) !== undefined;
      const kept: FormsRetieLine[] = [];
      if (isTest || isGrammar) {
        const stray: FormsRetieLine[] = [];
        listStrayEndings(text, ctx, 0, stray);
        listed(stray);
      }
      if (ageben) {
        respelled = respellQuotedWords(text, text.includes("…") ? { ...ctx, gap: reader.gapHolds(literal) } : ctx, moved, kept);
        listed(kept);
      } else {
        if (!reading || value.includes("«")) respelled = respellLoneWords(text, ctx, isTest ? 2 : isMessage ? 3 : 4, moved, kept, 0, text, isTest || isGrammar);
        listed(kept);
        if (isTitle) respelled = respellBareEndings(respelled, ctx, moved);
        const probe: FormsRetieChange[] = [];
        respellWords(respelled === text ? text : "", ctx, 0, probe);
        // In a text no grammar reads whole, an English word is English.
        const words = own(probe).filter((change) => !CODE_WORDS.has(change.from) && (reading || !ctx.english.has(change.from)));
        if (words.length > 0 && REWRITE_CLASSES.has(classifyAgebenSpan(fillSelf(text.trim())))) {
          lines.push({ level: "review", index: literal.index, text: value, detail: `literal not read as Ageben (English, or a word spelled like it); not respelled (${words.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
        }
      }
    }
    if ((isTest || isGrammar) && !isMarkdown(text)) respelled = respellHints(respelled, ctx, moved);
    // A row's summary starts with the form it is of (`al including`, `yal yel rhetorical question`, `-rl stand-in`).
    if (field?.name === "summary") {
      const forms = value.split(" ").findIndex((word) => !namesForm(word, ctx) && !(word.length === 3 && readingOf(word, ctx)?.kind === "ageben"));
      // `on` and `an` at its start may be the row's hook or English.
      const first = value.split(" ")[0]!;
      if (ENGLISH_HOOKS.has(first) && respellWords(first, ctx) !== first) listAt(place, [{ level: "review", index: 0, text: first, detail: `a hook spelled like English, at the start of a row's summary; not respelled (${first} → ${respellWords(first, ctx)})` }]);
      const head = forms > 0 ? value.split(" ").slice(0, forms).join(" ") : "";
      if (head !== "" && respelled.startsWith(head)) {
        respelled = respellWords(head, ctx, 0, moved) + respelled.slice(head.length);
        for (let at = lines.length - 1; at >= 0 && lines[at]!.index >= literal.index; at -= 1) if (lines[at]!.index < literal.index + head.length) lines.splice(at, 1);
      }
      respelled = respellBareEndings(respelled, ctx, moved);
    }
    listed(listEndingLists(text, ctx));
    place.value = respelled.slice(lead ? respelled.indexOf("0") + 1 : 0, tail ? respelled.lastIndexOf("0") : undefined);
    place.local.push(...own(moved));
    if (isGrammar) {
      const kept: FormsRetieLine[] = [];
      place.value = respellMemberGaps(place.value, ctx, place.local, kept);
      place.value = respellRepeatedPayloads(place.value, ctx, (word) => reader.repeatedBeside(literal, word), place.local, kept);
      listAt(place, kept);
    }
    if (isGrammar && GAP_RE.test(value)) place.value = respellGapEndings(place.value, ctx, place.local);
    if (isMessage) {
      place.value = respellBareEndings(place.value, ctx, place.local);
      if (place.value !== value) messages.push({ before: value, after: place.value });
    } else if (/\S\s+\S/.test(value) && !literal.regex && field?.name !== "summary" && !isTitle && !(isTest && isMarkdown(text))) {
      // A bare ending in any other text of several words: English that the code or its data says, or a title.
      if (!isProductFile(fileName) && !fileName.endsWith(".json")) listAt(place, listTextEndings(place.value, ctx));
      else if (!isGrammar || isTest || OWN_TEXT_FIELDS.has(field?.name ?? "")) { // fallback: a literal that is no field's value
        const own: FormsRetieChange[] = [];
        place.value = respellTextEndings(place.value, ctx, own);
        place.local.push(...own);
        if (own.length > 0 && !isTest) messages.push({ before: value, after: place.value });
      }
    }
  }

  for (const { index, items } of reader.endingArrays()) {
    const detail = endingListLine(items, ctx);
    if (detail !== undefined) lines.push({ level: "review", index, text: items.join(", "), detail });
  }

  const keys: { at: number; from: string; to: string }[] = [];
  for (const name of reader.keys()) {
    const local: FormsRetieChange[] = [];
    const to = respellWords(name.text, ctx, 0, local);
    if (local.length > 0) keys.push({ at: name.getStart(), from: name.text, to });
  }

  // The names the file's own words move, with the pages'.
  const moved = new Map([...names, ...nameMoves(places.flatMap(({ local }) => local), ctx)]);
  const changes: FormsRetieChange[] = [];
  const edits: { at: number; end: number; body: string }[] = keys.map(({ at, from, to }) => ({ at, end: at + from.length, body: to }));
  changes.push(...keys.map(({ at, from, to }) => ({ from, to, index: at })));
  for (const place of places) {
    const { literal, decoded, local } = place;
    const id = /^(.*#)?([a-z0-9-]+)$/.exec(place.value);
    const nextId = id ? headingIds.get(id[2]!) : undefined;
    if (nextId !== undefined && !place.settled) {
      place.value = `${id![1] ?? ""}${nextId}`; // fallback: an id with no page before it
      local.push({ from: id![2]!, to: nextId, index: 0 });
    } else if (!place.settled) {
      const followed = isMarkdown(place.value) ? followNamesInPage(place.value, moved) : followNames(place.value, moved);
      place.value = followed.text;
      local.push(...followed.changes);
      listAt(place, listOldNameLabels(place.value, ctx));
    }
    if (local.length === 0) continue;
    const body = encodeValue(decoded, place.value);
    if (body === null) {
      lines.push({ level: "review", index: literal.index, text: decoded.value, detail: `its escapes cannot be written back; respell it by hand (${local.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
      continue;
    }
    edits.push({ at: literal.index, end: literal.index + literal.body.length, body });
    changes.push(...local.map((c) => ({ ...c, index: literal.index + (decoded.at[c.index] ?? c.index) })));
  }
  // From the last edit back, so each one's offset still holds.
  let out = source;
  for (const { at, end, body } of edits.sort((a, b) => b.at - a.at)) out = out.slice(0, at) + body + out.slice(end);
  return { text: out, changes: changes.sort((a, b) => a.index - b.index), lines: lines.sort((a, b) => a.index - b.index), messages, witnesses: record.moves };
}

/**
 * A text file's lines respelled, a TSV's by cell (a pack's `.gloss`, an engine's cases): a line or cell that reads as
 * Ageben by its words, and in any other the names, which a gloss writes as they are spelled (`z-Azozon | v-walk`).
 */
export function respellTextForms(text: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>): FormsRetieResult {
  const changes: FormsRetieChange[] = [];
  const lines: FormsRetieLine[] = [];
  let index = 0;
  const cells = text.split(/([\t\n])/).map((cell) => {
    const at = index;
    index += cell.length;
    if (readingOf(cell, ctx)?.kind === "ageben") return respellWords(cell, ctx, at, changes);
    const own: FormsRetieChange[] = [];
    const kept: FormsRetieLine[] = [];
    const followed = followNames(respellLoneWords(cell, ctx, 4, own, kept), names);
    changes.push(...own.map((change) => ({ ...change, index: at + change.index })));
    lines.push(...kept.map((line) => ({ ...line, index: at + line.index })));
    changes.push(...followed.changes.map((change) => ({ ...change, index: at + change.index })));
    lines.push(...listOldNameLabels(followed.text, ctx).map((line) => ({ ...line, index: at + line.index })));
    return followed.text;
  });
  return { text: cells.join(""), changes, lines };
}
