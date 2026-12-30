// Fails on a string literal in engine code that equals a member of a spelling set
// (docs/meta/form-tables.md#by-id): engine code names a closed form by its set and job, never by its spelling. The
// sets are every set of the default inventory (src/forms/inventory.ts): the data sets (`closed.*`, `overlay.*`) and the
// form tables (`parser.*`, `form.*`). A member shorter than the shortest checked length also matches ordinary strings,
// so it is left to `lint inventory sides` outside the spelling boundary (src/forms/boundary.ts) and to the drill
// (`npm run forms -- --drill`) inside it. Read: the TypeScript and JavaScript files under the engine folders, outside the
// inventories, generated files and tests. A literal whose line carries `// form: <reason>` (an IPA table, a message that
// quotes a form) is not a finding; a `// form:` marker with no reason is one.
// A regular expression that lists the letters of word endings (`/[lr]$/`, `(?:ln|l)`) tests an ending by its letter. Such a
// list is a finding in every file of `src/` and `scripts/`, the engine folders or not, with the same marker: a class or a
// group of two or more, in a literal or in the text given to `RegExp`. So is one ending alone that a pattern wants at the
// end (`/ln$/`, `/x.*l(?=x?$)/`), and one that `endsWith` looks for (`word.endsWith("l")`).
// A regular expression of the engine folders or the truth check that spells a closed word (`/ (?:xul|vuorn) /`) is a
// finding too, with the same marker: a word the word grammar reads as no root's, or as an overlay's sense form after its
// role letter. A member is a part of such a word, so the literal check above does not see one, nor does it read a pattern.
// A template literal that puts an ending's letters right after a root, a stem, a form or a name (`${root}n`) writes the
// ending by its letter, and is a finding in the same files and the site's (`.vitepress`), with the same marker. What is
// put in is known by its name in the code (`oldRoot`, `root.form`), so minutes (`${min}m`) are none. An ending that a gap
// chooses (`${named ? "n" : "l"}`) is one after whatever stands before it. A Vue component's template is read for these
// too: the values of its bound attributes, its `{{ … }}`, and the letters right after a `{{ root }}`.
// Tests are read for the endings alone, since a trade leaves such a test green while it tries another ending than it means;
// there a hole of any name counts (`${dog}l`). The tests that hold both spellings of a trade (HOLDS_BOTH) are not read.
// The word grammar (`src/forms/word.peggy`, docs/meta/form-tables.md#word-grammar) is read as a grammar: a literal or
// class of its rules that holds a letter, outside a generated block, is a finding unless its line carries
// `// form: <reason>`, and so is a generated block that differs from what `npm run grammar-sets -- --write` writes.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import peggy from "peggy";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { defaultFormInventory, type FormInventory, membersByJob } from "../src/forms/inventory.ts";
import { blockSpans, fillWordGrammar } from "../src/forms/word-blocks.ts";
import { tryParseWord } from "../src/parse/try-parse.ts";
import { posPrefix } from "../src/parse/written-forms.ts";
import { isViteTemp } from "./lib/vite-temp.ts";

/** The folders of engine code: the spelling boundary, the parser, the reader and solver, the realizer and the round trip. */
export const ENGINE_DIRS = ["src/forms", "src/parse", "src/interpret", "src/realize", "src/round-trip"];
/** The folders whose regular expressions may spell no closed word: the engine's, and the truth check, which reads the rows' patterns by their words. */
export const PATTERN_DIRS = [...ENGINE_DIRS, "src/truth-check"];
/**
 * The shortest member length checked, set from the false matches (a literal that equals a member but names no form: an
 * English word, a job name, an ordinal suffix). Measured 2026-12-17 over the engine folders: length 3, 49 matches, none
 * false; length 2, 389 matches, 22 false (`"or"` as a clause job and a parser rule, `"on"` and `"an"` as English, `"th"`
 * as an ordinal suffix); length 1, 1,993 matches, an English article or a single letter among them. Below this length
 * `lint inventory sides` is the check outside the spelling boundary, and the drill (`npm run forms -- --drill`) inside it.
 */
export const MIN_LENGTH = 3;
/** The folders read for ending letters: all code, since a flashcard, an English helper row or a page's component reads and writes endings too. */
export const ENDING_DIRS = ["src", "scripts", "docs/grammar/.vitepress"];
/** Folders of installed or built code, which no lint reads. */
const SKIPPED_DIRS: ReadonlySet<string> = new Set(["node_modules", "generated", "cache", "dist"]);
const MARKER = /\/\/\s*form:(.*)$/;
/** The tests that hold both spellings of a trade, as the closed-form retie leaves them (FORMS_SOURCE_SKIP, scripts/lib/retie-forms.ts), and the lexicon retie's. */
const HOLDS_BOTH = /^(?:src\/(?:forms|retie)\/|scripts\/lib\/(?:retie-forms|design-search\/oracle)\.test\.ts$)/;
/** The word grammar, which the lint reads as a grammar rather than as code. */
export const WORD_GRAMMAR = "src/forms/word.peggy";

const cli = defineCli({
  summary:
    "Fails on a string literal in engine code (src/parse, src/interpret, src/realize, src/round-trip) that equals a\n" +
    "member of a spelling set, outside the inventories, generated files and tests, and on a regular expression under\n" +
    "src, scripts or the site's .vitepress, tests included, that names word endings by their letters (`/[lr]$/`, `/ln$/`), or a template literal there that\n" +
    "writes one after a root, a stem, a form or a name (`${root}n`) or picks one in a gap (`${named ? 'n' : 'l'}`), a Vue template's included, and on a regular expression of the engine or src/truth-check\n" +
    "that spells a closed word (`/ xul /`), unless its line carries `// form: <reason>`; prints each finding as `file:line: form-literal: message`.",
  flags: {
    "min-length": {
      type: "string",
      value: "N",
      check: (v: string) => /^[1-9]\d*$/.test(v) || "a whole number from 1",
      help: `check members of at least N characters (default ${MIN_LENGTH})`,
    },
    counts: { type: "boolean", help: "print the count of matches by member length, from 1, instead of failing" },
  },
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no finding, or --counts", 1: "a finding; each is listed on stdout", 2: "a bad argument" },
});

export type Finding = { file: string; line: number; value: string; sets: string[]; marker?: "bare" | "letter" | "stale" | "endings" | "written" | "word" };

/** Every member of every set of `inventory`, with the sets (as `set.job`) that spell it. */
export function spellingMembers(inventory: FormInventory): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [set, forms] of Object.entries(inventory.sets)) {
    for (const [job, form] of Object.entries(forms)) {
      if (!form) continue;
      const ids = out.get(form) ?? [];
      ids.push(`${set}.${job}`);
      out.set(form, ids);
    }
  }
  return out;
}

const isTest = (file: string): boolean => /\.test\.[cm]?[jt]s$/.test(file);

/** True for a file the lint reads: TypeScript, JavaScript or a Vue component, not a test (unless `tests` says so), a declaration, a generated file or the site build's temp bundle. */
export function isRead(file: string, tests = false): boolean {
  return /\.(?:[cm]?[jt]s|vue)$/.test(file) && (tests || !isTest(file)) && !file.endsWith(".d.ts") && !/[./]generated[./]/.test(file) && !isViteTemp(file);
}

function* sourceFiles(dir: string, tests = false): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) yield* sourceFiles(path, tests);
    } else if (isRead(entry.name, tests)) yield path;
  }
}

/**
 * The literals of one source file that equal a member of at least `minLength` characters, `file` its repo-relative
 * path; a string literal or a literal type, never a module path. A bare `// form:` marker is a finding of its own.
 */
export function fileFindings(file: string, text: string, members: ReadonlyMap<string, readonly string[]>, minLength: number): Finding[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lines = text.split("\n");
  const out: Finding[] = [];
  const bare = new Set<number>();
  lines.forEach((line, i) => {
    const marker = MARKER.exec(line);
    if (marker && !marker[1]!.trim()) bare.add(i);
  });
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isExternalModuleReference(node)) return;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const sets = node.text.length >= minLength ? members.get(node.text) : undefined;
      if (sets) {
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
        if (!MARKER.exec(lines[line]!)?.[1]!.trim()) out.push({ file, line: line + 1, value: node.text, sets: [...sets] });
      }
      return;
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) return;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  for (const line of bare) out.push({ file, line: line + 1, value: "", sets: [], marker: "bare" });
  return out.sort((a, b) => a.line - b.line);
}

/** The word endings' spellings and the plural's, which may stand after one. */
export function endingSpellings(inventory: FormInventory): { endings: Set<string>; plural: Set<string> } {
  const of = (set: string) => new Set<string>(Object.values(membersByJob(inventory, set)));
  return { endings: of("parser.WORD_ENDING_CONSTRUCTIONS"), plural: of("form.pluralMark") };
}

/** The class or group of a regular expression's source that lists two or more endings, and nothing else but the plural; undefined when it has none. */
export function endingList(source: string, { endings, plural }: ReturnType<typeof endingSpellings>): string | undefined {
  const lists = (items: readonly string[]) => items.every((item) => endings.has(item) || plural.has(item)) && new Set(items.filter((item) => endings.has(item))).size > 1;
  for (const m of source.matchAll(/(?<!\\)\[\^?([a-z]+)\]|(?<!\\)\((?:\?(?::|<?[=!]|<\w+>))?([a-z]+(?:\|[a-z]+)+)\)/g)) {
    if (lists(m[1] === undefined ? m[2]!.split("|") : [...m[1]])) return m[0];
  }
  return undefined;
}

/** The one ending, with the plural after it or not, that a regular expression's source wants at the end after no letter (`ln$`, `x.*l(?=x?$)`); undefined when it has none. */
export function endingAtEnd(source: string, { endings, plural }: ReturnType<typeof endingSpellings>): string | undefined {
  for (const m of source.matchAll(/(?<![A-Za-z\\|[-])([a-z]+)[)?]*(?:\(\?=[a-z]\?)?\$/g)) {
    const letters = m[1]!;
    if (endings.has(letters) || [...plural].some((mark) => letters.endsWith(mark) && endings.has(letters.slice(0, -mark.length)))) return m[0];
  }
  return undefined;
}

/** A bound attribute's value (`:title="…"`, `v-if="…"`, `@click="…"`) or a `{{ … }}` with the letters right after it. */
const VUE_CODE_RE = /(?<=\s(?:[:@#]|v-)[^\s"'=<>]*)="([^"]*)"|\{\{([\s\S]*?)\}\}([a-z]*)/g;

/**
 * A Vue component as one text of code on the file's own lines: its script as it stands, and each expression of its
 * template in parentheses, a `{{ … }}` as a template literal's gap with the letters right after it. Any other file's text as it is.
 */
function codeText(file: string, text: string): string {
  if (!file.endsWith(".vue")) return text;
  let inScript = false;
  let inStyle = false;
  const template: string[] = [];
  const script = text.split("\n").map((line) => {
    const opens = /^<script\b/.test(line);
    if (opens || /^<\/script>/.test(line)) inScript = opens;
    if (/^<\/?style\b/.test(line)) inStyle = !line.startsWith("</");
    template.push(inScript || inStyle || /^<\/script>/.test(line) ? "" : line);
    return inScript && !opens ? line : "";
  });
  let at = 0;
  let expressions = "";
  const page = template.join("\n").replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, " "));
  for (const { 0: whole, 1: value, 2: shown, 3: after, index } of page.matchAll(VUE_CODE_RE)) {
    expressions += page.slice(at, index).replace(/[^\n]/g, "") + (value === undefined ? `;(\`\${${shown!}}${after!}\`);` : `;(${value});`);
    at = index + whole.length;
  }
  const lines = (expressions + page.slice(at).replace(/[^\n]/g, "")).split("\n");
  return script.map((line, i) => `${line}${lines[i]!}`).join("\n");
}

/** A name for what a word ending goes on: its last word is a root, a stem, a form or a name (`oldRoot`, `DEFAULT_SELF_ROOT`, `rootOf`). */
const STEM_NAME = /(?:^|_|[a-z\d])(?:root|stem|form|name)(?:Of)?$/i;

/** The ending, and the plural after it, that a template literal's text opens with right after a hole; undefined when it opens with none. */
function openingEnding(text: string, { endings, plural }: ReturnType<typeof endingSpellings>): string | undefined {
  const letters = /^[a-z]+(?![A-Za-z\d_])/.exec(text)?.[0];
  if (letters === undefined) return undefined;
  return endings.has(letters) || [...plural].some((mark) => letters.endsWith(mark) && endings.has(letters.slice(0, -mark.length))) ? letters : undefined;
}

/** Whether what a hole holds is named as a root, a stem, a form or a name: the value itself, a field, or a function's result. */
function holdsStem(node: ts.Expression): boolean {
  if (ts.isIdentifier(node)) return STEM_NAME.test(node.text);
  if (ts.isPropertyAccessExpression(node)) return STEM_NAME.test(node.name.text);
  if (ts.isCallExpression(node) || ts.isNonNullExpression(node) || ts.isParenthesizedExpression(node) || ts.isElementAccessExpression(node)) return holdsStem(node.expression);
  return false;
}

/** The endings that a gap chooses between and holds nothing else (`named ? "n" : "l"`), as written; undefined when it holds anything else. */
function chosenEnding(node: ts.Expression, spellings: ReturnType<typeof endingSpellings>): string | undefined {
  const leaves = (one: ts.Expression): ts.Expression[] =>
    ts.isParenthesizedExpression(one) ? leaves(one.expression) : ts.isConditionalExpression(one) ? [...leaves(one.whenTrue), ...leaves(one.whenFalse)] : [one];
  const found = leaves(node);
  const texts = found.map((one) => (ts.isStringLiteralLike(one) ? one.text : undefined));
  const isEnding = (text: string | undefined): boolean => text === "" || (text !== undefined && openingEnding(text, spellings) === text);
  return found.length > 1 && texts.every(isEnding) && texts.some((text) => text !== "") ? texts.filter((text) => text !== "").join(" / ") : undefined;
}

/**
 * The letters of word endings one source file writes: the regular expressions, in a literal or in the text given to
 * `RegExp`, that list them or end in one, the text given to `endsWith` that is one, and the template literals that put one right after a root, a stem, a form or a
 * name, or in a test after a hole of any name, or that hold a gap which chooses one.
 */
export function endingFindings(file: string, source: string, spellings: ReturnType<typeof endingSpellings>): Finding[] {
  const text = codeText(file, source);
  if (endingList(text, spellings) === undefined && endingAtEnd(text, spellings) === undefined && !/\.endsWith\(\s*["'`]|\$\{[^`]*\}[a-z]|\$\{[^`]*\?/.test(text)) return [];
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lines = text.split("\n");
  const out: Finding[] = [];
  const add = (node: ts.Node, value: string | undefined, marker: "endings" | "written"): void => {
    const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
    if (value !== undefined && !MARKER.exec(lines[line]!)?.[1]!.trim()) out.push({ file, line: line + 1, value, sets: [], marker });
  };
  const check = (node: ts.Node, source: string): void => {
    add(node, endingList(source, spellings) ?? endingAtEnd(source, spellings), "endings");
  };
  const visit = (node: ts.Node, inRegExp: boolean): void => {
    if (ts.isRegularExpressionLiteral(node)) check(node, node.text);
    else if (inRegExp && (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node))) check(node, node.text);
    if (ts.isTemplateSpan(node) && (isTest(file) || holdsStem(node.expression))) add(node.literal, openingEnding(node.literal.text, spellings), "written");
    if (ts.isTemplateSpan(node)) add(node.expression, chosenEnding(node.expression, spellings), "written");
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "endsWith") {
      const wanted = node.arguments[0];
      if (wanted && ts.isStringLiteralLike(wanted) && openingEnding(wanted.text, spellings) === wanted.text) add(wanted, wanted.text, "endings");
    }
    const isRegExp = (ts.isNewExpression(node) || ts.isCallExpression(node)) && ts.isIdentifier(node.expression) && node.expression.text === "RegExp";
    ts.forEachChild(node, (child) => visit(child, inRegExp || isRegExp));
  };
  visit(sf, false);
  return out;
}

/** Whether the word grammar reads `letters` as a closed word: one built on no root, or an overlay's sense form after its role letter. */
function isClosedWord(letters: string, members: ReadonlyMap<string, readonly string[]>): boolean {
  const word = tryParseWord(letters);
  if (word === undefined) return false;
  return word.family.kind !== "content" || (members.get(letters.slice(posPrefix(word).length))?.some((id) => id.startsWith("overlay.")) ?? false); // fallback: a root's word, which spells no member
}

/** The closed words of three letters or more that one source file's regular expressions spell, in a literal or in the text given to `RegExp`. */
export function patternWordFindings(file: string, text: string, members: ReadonlyMap<string, readonly string[]>): Finding[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lines = text.split("\n");
  const out: Finding[] = [];
  const visit = (node: ts.Node, inRegExp: boolean): void => {
    if (ts.isRegularExpressionLiteral(node) || (inRegExp && (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)))) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
      const words = MARKER.exec(lines[line]!)?.[1]!.trim() ? [] : [...node.text.matchAll(/(?<![A-Za-z\\])[a-z]{3,}(?![A-Za-z])/g)].map((match) => match[0]);
      for (const value of new Set(words)) if (isClosedWord(value, members)) out.push({ file, line: line + 1, value, sets: [], marker: "word" });
    }
    const isRegExp = (ts.isNewExpression(node) || ts.isCallExpression(node)) && ts.isIdentifier(node.expression) && node.expression.text === "RegExp";
    ts.forEachChild(node, (child) => visit(child, inRegExp || isRegExp));
  };
  visit(sf, false);
  return out;
}

/** Every such finding under `root`'s `dirs`, tests left out. */
export function patternWords(root: string, members: ReadonlyMap<string, readonly string[]>, dirs: readonly string[] = PATTERN_DIRS): Finding[] {
  return dirs.flatMap((dir) => [...sourceFiles(resolve(root, dir))].flatMap((path) => patternWordFindings(relative(root, path).split(sep).join("/"), readFileSync(path, "utf8"), members)));
}

/** Every finding of {@link endingFindings} under `root`'s `dirs`, tests included. */
export function endingLists(root: string, inventory: FormInventory = defaultFormInventory(), dirs: readonly string[] = ENDING_DIRS): Finding[] {
  const spellings = endingSpellings(inventory);
  return dirs.flatMap((dir) =>
    [...sourceFiles(resolve(root, dir), true)].flatMap((path) => {
      const file = relative(root, path).split(sep).join("/");
      return isTest(file) && HOLDS_BOTH.test(file) ? [] : endingFindings(file, readFileSync(path, "utf8"), spellings);
    }),
  );
}

/** A peggy expression node that matches letters as written: a literal, or a class. */
type LetterNode = { type: "literal"; value: string; location: { start: { line: number } } } | { type: "class"; parts: (string | string[])[]; location: { start: { line: number } } };

/** The literal and class nodes of a peggy grammar's rules, in no order. */
function letterNodes(node: unknown, out: LetterNode[] = []): LetterNode[] {
  if (Array.isArray(node)) for (const child of node) letterNodes(child, out);
  else if (node && typeof node === "object") {
    const type = (node as { type?: unknown }).type;
    if (type === "literal" || type === "class") out.push(node as LetterNode);
    else for (const value of Object.values(node)) letterNodes(value, out);
  }
  return out;
}

/** True when a literal's or a class's letters hold a lowercase letter (a range counts when it reaches one). */
function holdsLetter(node: LetterNode): boolean {
  if (node.type === "literal") return /[a-z]/.test(node.value);
  return node.parts.some((part) => (typeof part === "string" ? /[a-z]/.test(part) : part[0]! <= "z" && part[1]! >= "a"));
}

/**
 * The findings of the word grammar's text, `file` its repo-relative path: each literal or class of its rules that holds
 * a letter, outside a generated block, on a line with no `// form: <reason>`; a bare `// form:` marker; and, when a
 * generated block differs from what the default inventory writes, one finding at the first such block.
 */
export function grammarFindings(file: string, text: string, inventory: FormInventory = defaultFormInventory()): Finding[] {
  const lines = text.split("\n");
  const spans = blockSpans(text);
  const inBlock = (line: number): boolean => spans.some((span) => line > span.open && line < span.close);
  const out: Finding[] = [];
  const ast = peggy.parser.parse(text, { grammarSource: file, reservedWords: [] });
  const seen = new Set<number>();
  for (const node of letterNodes(ast.rules)) {
    const line = node.location.start.line - 1;
    if (seen.has(line) || inBlock(line) || !holdsLetter(node)) continue;
    const marker = MARKER.exec(lines[line]!);
    if (marker?.[1]!.trim()) continue;
    seen.add(line);
    out.push({ file, line: line + 1, value: lines[line]!.trim(), sets: [], marker: "letter" });
  }
  lines.forEach((line, i) => {
    const marker = MARKER.exec(line);
    if (marker && !marker[1]!.trim()) out.push({ file, line: i + 1, value: "", sets: [], marker: "bare" });
  });
  const filled = fillWordGrammar(text, inventory).split("\n");
  const stale = spans.find((span) => lines.slice(span.open, span.close + 1).join("\n") !== filled.slice(span.open, span.close + 1).join("\n") || filled.length !== lines.length);
  if (stale) out.push({ file, line: stale.open + 1, value: stale.name, sets: [], marker: "stale" });
  return out.sort((a, b) => a.line - b.line);
}

/** Every finding under `root`'s engine folders `dirs`, for members of at least `minLength` characters. */
export function formLiterals(root: string, members: ReadonlyMap<string, readonly string[]>, minLength: number = MIN_LENGTH, dirs: readonly string[] = ENGINE_DIRS): Finding[] {
  const out: Finding[] = [];
  for (const dir of dirs) {
    for (const path of sourceFiles(resolve(root, dir))) {
      const file = relative(root, path).split(sep).join("/");
      out.push(...fileFindings(file, readFileSync(path, "utf8"), members, minLength));
    }
  }
  if (dirs === ENGINE_DIRS) out.push(...grammarFindings(WORD_GRAMMAR, readFileSync(resolve(root, WORD_GRAMMAR), "utf8")));
  return out;
}

/** One line per finding, `file:line: form-literal: message`. */
export function report(findings: readonly Finding[]): string[] {
  return findings.map((f) =>
    f.marker === "bare"
      ? `${f.file}:${f.line}: form-literal: a \`// form:\` marker with no reason; say why the line spells a form`
      : f.marker === "letter"
      ? `${f.file}:${f.line}: form-literal: a letter written outside a generated block (\`${f.value}\`); name the generated rule of its form table (src/forms/word-blocks.ts), or mark the line \`// form: <reason>\``
      : f.marker === "endings"
      ? `${f.file}:${f.line}: form-literal: \`${f.value}\` names word endings by their letters; name them by job (\`endsOn\`, \`endingPattern\`, src/forms/word-endings.ts), or mark the line \`// form: <reason>\``
      : f.marker === "word"
      ? `${f.file}:${f.line}: form-literal: a pattern spells the closed word \`${f.value}\`; write it by its jobs (\`memberText\`, src/forms/set-jobs.ts; \`onEnding\`, src/forms/word-endings.ts), or mark the line \`// form: <reason>\``
      : f.marker === "written"
      ? `${f.file}:${f.line}: form-literal: \`${f.value}\` after or in a \`\${…}\` writes a word ending by its letters; write it by job (\`onEnding\`, src/forms/word-endings.ts), or mark the line \`// form: <reason>\``
      : f.marker === "stale"
      ? `${f.file}:${f.line}: form-literal: the generated block ${f.value} is stale; Fix: npm run grammar-sets -- --write`
      : `${f.file}:${f.line}: form-literal: "${f.value}" spells ${f.sets.slice(0, 3).join(", ")}${f.sets.length > 3 ? ` and ${f.sets.length - 3} more` : ""}; name it by its set and job (src/forms/inventory.ts)`,
  );
}

/** The lint's output for its findings, and its exit code. */
export function formLiteralsOutput(findings: readonly Finding[]): { lines: string[]; code: number } {
  const n = findings.length;
  if (!n) return { lines: ["OK: no engine literal spells a closed form."], code: 0 };
  return {
    lines: [...report(findings), `form literals: ${n} finding${n === 1 ? "" : "s"}; name each form by its job, or mark a line that must spell one \`// form: <reason>\` (docs/meta/form-tables.md#by-id)`],
    code: 1,
  };
}

/** The matches by member length (1 up), each length's count of literals and of files. */
export function countsByLength(findings: readonly Finding[]): string[] {
  const byLength = new Map<number, Finding[]>();
  for (const f of findings) if (!f.marker) byLength.set(f.value.length, [...(byLength.get(f.value.length) ?? []), f]);
  return [...byLength.keys()].sort((a, b) => a - b).map((n) => {
    const at = byLength.get(n)!;
    return `length ${n}: ${at.length} literals in ${new Set(at.map((f) => f.file)).size} files`;
  });
}

function main(): void {
  const { args, flags } = cli.parse(process.argv.slice(2));
  const root = resolve(args.root ?? process.cwd());
  const members = spellingMembers(defaultFormInventory());
  if (flags.counts) {
    for (const line of countsByLength(formLiterals(root, members, 1))) console.log(line);
    return;
  }
  const minLength = flags["min-length"] === undefined ? MIN_LENGTH : Number(flags["min-length"]);
  const { lines, code } = formLiteralsOutput([...formLiterals(root, members, minLength), ...endingLists(root), ...patternWords(root, members)]);
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
