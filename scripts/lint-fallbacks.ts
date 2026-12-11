// Fails on a fallback that hides an unexpected state (docs/meta/code-layout.md#fail-loudly), on the compiler API as
// scripts/lint-unused-results.ts is. Its rules, each a key of the baseline:
//   catch-all       a `catch` clause that neither rethrows nor narrows: nothing in it (outside a nested function)
//                   throws, calls a function that returns `never`, or exits non-zero (`process.exit(n)`,
//                   `process.exitCode = n`, n not 0).
//   hook-exit-zero  under scripts/hooks/, a `process.exit(0)` (or `process.exit()`) inside a `catch` clause.
//   switch-default  a `switch` over a closed union (string, number or enum literals) whose `default` returns or
//                   assigns a value, and neither throws nor calls a function that returns `never` (`assertNever`).
//   literal-default `?? ""`, `?? []`, `?? 0`, `?? "<placeholder>"` or `|| "<string>"` on an element access or a
//                   `Map.get` whose key is a closed union, or whose table is a module-level constant.
//   bare-marker     a `// fallback:` marker with no reason.
// A hit with `// fallback: <reason>` on its line or the line above is not a finding. Test files are not read.
// Old hits sit in scripts/lint-fallbacks-baseline.json, a count per file and rule: the lint fails when a count
// rises above its entry, and when it falls below it, until `--write-baseline` lowers the entry. The baseline
// only goes down: `--write-baseline` never raises an entry or adds one.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { readProject } from "./lib/deps.ts";

const cli = defineCli({
  summary:
    "Fails on a fallback that hides an unexpected state: a catch-all `catch`, a hook's `process.exit(0)` in a\n" +
    "`catch`, a `switch` default over a closed union that returns a value, a literal default on a closed lookup,\n" +
    "and a `// fallback:` marker with no reason. Old hits are counted per file and rule in the baseline, which only\n" +
    "goes down; prints each finding as `file:line: rule: message`.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  flags: {
    "write-baseline": { type: "boolean", help: "lower each baseline entry to its current count and drop the zeros; never raises one" },
  },
  exits: { 0: "no count above or below its baseline entry", 1: "a count rose or fell; each is listed on stdout" },
});

export const RULES = ["catch-all", "hook-exit-zero", "switch-default", "literal-default", "bare-marker"] as const;
export type Rule = (typeof RULES)[number];
export type Finding = { file: string; line: number; rule: Rule; message: string };
/** File → rule → count. */
export type Counts = Record<string, Partial<Record<Rule, number>>>;

export const BASELINE = "scripts/lint-fallbacks-baseline.json";
export const WRITE_BASELINE = "npm run lint:fallbacks -- --write-baseline";
/** The TypeScript projects read, each linting only its own files. */
export const PROJECTS = ["tsconfig.json", "scripts/runner-ui/tsconfig.json", "docs/grammar/.vitepress/tsconfig.json"];
/** The folders whose `.mjs`, `.js` and `.cjs` files are read too. */
export const JS_DIRS = ["src", "scripts", "docs/grammar/.vitepress"];
const SKIP_DIRS = new Set(["node_modules", "dist", "cache", ".temp", "generated"]);
const MARKER = /^\/\/\s*fallback:(.*)$/;

const MESSAGES: Record<Rule, string> = {
  "catch-all": "a `catch` that neither rethrows nor narrows; catch only what you expect and rethrow the rest",
  "hook-exit-zero": "a hook's `catch` exits 0, so a crash lets the call through; run the hook under `failClosed`",
  "switch-default": "a `switch` over a closed union gives a value in its `default`; end it in `return assertNever(x)`",
  "literal-default": "a literal default on a lookup that must hit; throw on a miss (`invariant`, `rowOf`, `membersOf`)",
  "bare-marker": "a `// fallback:` marker with no reason; say which case it is",
};

/** True for a test file, which the lint does not read. */
function isTest(file: string): boolean {
  return /\.test\.[cm]?[jt]s$/.test(file);
}

/** Every `//` comment of the file, by its 0-based line. */
function lineComments(sf: ts.SourceFile): Map<number, string[]> {
  const out = new Map<number, string[]>();
  const seen = new Set<number>();
  const add = (ranges: ts.CommentRange[] | undefined): void => {
    for (const r of ranges ?? []) {
      if (r.kind !== ts.SyntaxKind.SingleLineCommentTrivia || seen.has(r.pos)) continue;
      seen.add(r.pos);
      const line = sf.getLineAndCharacterOfPosition(r.pos).line;
      const list = out.get(line) ?? [];
      list.push(sf.text.slice(r.pos, r.end));
      out.set(line, list);
    }
  };
  if (!sf.text.includes("fallback:")) return out;
  // Every token, not only every node: a comment in an empty block or before a closing brace is a token's trivia.
  const visit = (node: ts.Node): void => {
    add(ts.getLeadingCommentRanges(sf.text, node.pos));
    add(ts.getTrailingCommentRanges(sf.text, node.end));
    for (const child of node.getChildren(sf)) visit(child);
  };
  visit(sf);
  return out;
}

/** The marker's reason, trimmed, when `comment` is a `// fallback:` marker. */
function markerReason(comment: string): string | undefined {
  return MARKER.exec(comment)?.[1]?.trim();
}

/** True when a function's body begins at `node`, so what runs in it is not the enclosing code's. */
function isFunctionBoundary(node: ts.Node): boolean {
  return ts.isFunctionLike(node) || ts.isClassLike(node);
}

/** Visits the nodes under `root` that run as part of it, not inside a nested function; stops when `visit` returns true. */
function anyRunning(root: ts.Node, visit: (node: ts.Node) => boolean): boolean {
  const walk = (node: ts.Node): boolean => {
    if (node !== root && isFunctionBoundary(node)) return false;
    return visit(node) || (ts.forEachChild(node, walk) ?? false);
  };
  return walk(root);
}

/** True when `call` is `process.exit(...)`. */
function isProcessExit(call: ts.CallExpression): boolean {
  const callee = call.expression;
  return ts.isPropertyAccessExpression(callee) && callee.name.text === "exit" && ts.isIdentifier(callee.expression) && callee.expression.text === "process";
}

/** True when `e` is the numeric literal 0. */
function isZero(e: ts.Expression | undefined): boolean {
  return !!e && ts.isNumericLiteral(e) && Number(e.text) === 0;
}

/** True when `node` ends the code loudly: a throw, a non-zero exit or exit code, or a call that returns `never`. */
function isLoud(node: ts.Node, checker: ts.TypeChecker): boolean {
  if (ts.isThrowStatement(node)) return true;
  if (ts.isCallExpression(node)) {
    if (isProcessExit(node)) return node.arguments.length > 0 && !isZero(node.arguments[0]);
    const signature = checker.getResolvedSignature(node);
    return !!signature && !!(checker.getReturnTypeOfSignature(signature).flags & ts.TypeFlags.Never);
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    const left = node.left;
    const exitCode = ts.isPropertyAccessExpression(left) && left.name.text === "exitCode" && ts.isIdentifier(left.expression) && left.expression.text === "process";
    return exitCode && !isZero(node.right);
  }
  return false;
}

const LITERAL_FLAGS = ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral | ts.TypeFlags.EnumLiteral;

/** True when `type` is a closed set of string, number or enum literals (`undefined` and `null` allowed beside them). */
function isClosed(type: ts.Type, unionOnly: boolean): boolean {
  const members = type.isUnion() ? type.types : unionOnly ? [] : [type];
  const literal = members.filter((m) => m.flags & LITERAL_FLAGS);
  return literal.length > 0 && members.every((m) => m.flags & (LITERAL_FLAGS | ts.TypeFlags.BooleanLiteral | ts.TypeFlags.Undefined | ts.TypeFlags.Null));
}

/** True when the `default` clause gives a value (a `return` with one, or an assignment) and nothing in it is loud. */
function defaultGivesValue(clause: ts.DefaultClause, checker: ts.TypeChecker): boolean {
  if (anyRunning(clause, (n) => isLoud(n, checker))) return false;
  return anyRunning(clause, (n) => (ts.isReturnStatement(n) && !!n.expression) || (ts.isBinaryExpression(n) && n.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && n.operatorToken.kind <= ts.SyntaxKind.LastAssignment));
}

/** True when `right` is a literal default: `""` or any string, `[]`, `0`; for `||`, a string only. */
function isLiteralDefault(right: ts.Expression, op: ts.SyntaxKind): boolean {
  if (ts.isStringLiteral(right) || ts.isNoSubstitutionTemplateLiteral(right)) return true;
  if (op === ts.SyntaxKind.BarBarToken) return false;
  return isZero(right) || (ts.isArrayLiteralExpression(right) && right.elements.length === 0);
}

/** The expression under parentheses, `as`, `satisfies` and `!`. */
function bare(e: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e) || ts.isNonNullExpression(e) || ts.isTypeAssertionExpression(e)) e = e.expression;
  return e;
}

/** True when `e` names a module-level constant table, directly or through an import: a `const` whose value is an object or array literal, or a `new Map(...)` built from entries. */
function isConstantTable(e: ts.Expression, checker: ts.TypeChecker): boolean {
  if (!ts.isIdentifier(e)) return false;
  let symbol = checker.getSymbolAtLocation(e);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const decl = symbol?.valueDeclaration;
  if (!decl || !ts.isVariableDeclaration(decl) || !decl.initializer) return false;
  const list = decl.parent;
  if (!(ts.isVariableDeclarationList(list) && list.flags & ts.NodeFlags.Const && ts.isVariableStatement(list.parent) && ts.isSourceFile(list.parent.parent))) return false;
  const value = bare(decl.initializer);
  if (ts.isObjectLiteralExpression(value) || ts.isArrayLiteralExpression(value)) return true;
  return ts.isNewExpression(value) && ts.isIdentifier(value.expression) && value.expression.text === "Map" && !!value.arguments?.length;
}

/** True when `binary` is an accumulator's start: `(x ?? 0)` added to or taken from. */
function isAccumulator(binary: ts.BinaryExpression): boolean {
  let node: ts.Node = binary;
  while (ts.isParenthesizedExpression(node.parent)) node = node.parent;
  const parent = node.parent;
  return isZero(binary.right) && ts.isBinaryExpression(parent) && (parent.operatorToken.kind === ts.SyntaxKind.PlusToken || parent.operatorToken.kind === ts.SyntaxKind.MinusToken);
}

/**
 * True when `left` is a lookup that must hit: under property accesses, an element access into a constant table or
 * into a table with only named keys (no index signature) by a closed key, or a `get` on a constant `Map` table.
 */
function isClosedLookup(left: ts.Expression, checker: ts.TypeChecker): boolean {
  let e = bare(left);
  while (ts.isPropertyAccessExpression(e)) e = bare(e.expression);
  if (ts.isElementAccessExpression(e)) {
    if (isConstantTable(bare(e.expression), checker)) return true;
    // A table with an index signature (an array, a regex match, a `Record<string, …>`) is open, whatever the key.
    const table = checker.getNonNullableType(checker.getTypeAtLocation(e.expression));
    const parts = table.isUnion() ? table.types : [table];
    if (parts.some((t) => checker.getIndexInfosOfType(t).length)) return false;
    const key = checker.getTypeAtLocation(e.argumentExpression);
    if (!isClosed(key, false)) return false;
    // A table whose type makes the entry optional (`Partial<Record<…>>`, `x?:`) says a miss is expected.
    const names = (key.isUnion() ? key.types : [key]).filter((t) => t.isLiteral()).map((t) => String((t as ts.LiteralType).value));
    return !parts.some((t) => names.some((name) => { const prop = checker.getPropertyOfType(t, name); return !prop || prop.flags & ts.SymbolFlags.Optional; }));
  }
  if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.name.text === "get" && e.arguments.length === 1) {
    return isConstantTable(bare(e.expression.expression), checker);
  }
  return false;
}

/** The findings in one source file, `file` its repo-relative path. */
export function fileFindings(sf: ts.SourceFile, checker: ts.TypeChecker, file: string): Finding[] {
  const hits: { line: number; rule: Rule }[] = [];
  const lineOf = (node: ts.Node): number => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
  const hook = file.startsWith("scripts/hooks/");
  const visit = (node: ts.Node): void => {
    if (ts.isCatchClause(node) && !anyRunning(node.block, (n) => isLoud(n, checker))) hits.push({ line: lineOf(node), rule: "catch-all" });
    if (hook && ts.isCatchClause(node)) {
      anyRunning(node.block, (n) => {
        if (ts.isCallExpression(n) && isProcessExit(n) && (n.arguments.length === 0 || isZero(n.arguments[0]))) hits.push({ line: lineOf(n), rule: "hook-exit-zero" });
        return false;
      });
    }
    if (ts.isSwitchStatement(node) && isClosed(checker.getTypeAtLocation(node.expression), true)) {
      const clause = node.caseBlock.clauses.find(ts.isDefaultClause);
      if (clause && defaultGivesValue(clause, checker)) hits.push({ line: lineOf(clause), rule: "switch-default" });
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if ((op === ts.SyntaxKind.QuestionQuestionToken || op === ts.SyntaxKind.BarBarToken) && isLiteralDefault(node.right, op) && !isAccumulator(node) && isClosedLookup(node.left, checker)) hits.push({ line: lineOf(node.operatorToken), rule: "literal-default" });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  const comments = lineComments(sf);
  const reasons = (line: number): (string | undefined)[] => (comments.get(line) ?? []).map(markerReason);
  const marked = (line: number): boolean => [...reasons(line), ...reasons(line - 1)].some((r) => !!r);
  const out: Finding[] = hits.filter((h) => !marked(h.line)).map((h) => ({ file, line: h.line + 1, rule: h.rule, message: MESSAGES[h.rule] }));
  for (const [line, texts] of comments) {
    if (texts.some((t) => markerReason(t) === "")) out.push({ file, line: line + 1, rule: "bare-marker", message: MESSAGES["bare-marker"] });
  }
  return out;
}

/** The `.mjs`, `.js` and `.cjs` files under `dir`, test files left out. */
function jsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...jsFiles(path));
    } else if (/\.[cm]?js$/.test(entry.name) && !isTest(entry.name)) out.push(path);
  }
  return out;
}

/** Every finding under `root`, from `projects` (tsconfig paths) and the JS files of `jsDirs`. */
export function fallbacks(root: string, projects = PROJECTS, jsDirs = JS_DIRS): Finding[] {
  root = resolve(root);
  const programs: { program: ts.Program; files: Set<string> }[] = [];
  for (const path of projects) {
    const project = readProject(resolve(root, path));
    const fileNames = project.fileNames.filter((f) => /\.[cm]?ts$/.test(f));
    programs.push({ program: ts.createProgram(fileNames, { ...project.options, incremental: false, noEmit: true }), files: new Set(fileNames.map((f) => resolve(f))) });
  }
  const js = jsDirs.flatMap((dir) => jsFiles(resolve(root, dir)));
  if (js.length) {
    const options = readProject(resolve(root, projects[0]!)).options;
    programs.push({ program: ts.createProgram(js, { ...options, allowJs: true, checkJs: false, incremental: false, noEmit: true }), files: new Set(js) });
  }
  const out: Finding[] = [];
  for (const { program, files } of programs) {
    const checker = program.getTypeChecker();
    for (const sf of program.getSourceFiles()) {
      const path = resolve(sf.fileName);
      if (!files.has(path) || sf.isDeclarationFile || isTest(path)) continue;
      const file = relative(root, path).split(sep).join("/");
      if (file.startsWith("src/generated/")) continue;
      out.push(...fileFindings(sf, checker, file));
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** The findings counted per file and rule. */
export function countsOf(findings: Finding[]): Counts {
  const out: Counts = {};
  for (const f of findings) {
    const file = (out[f.file] ??= {});
    file[f.rule] = (file[f.rule] ?? 0) + 1;
  }
  return out;
}

/** The baseline as JSON, files and rules in order. */
export function baselineText(counts: Counts): string {
  const sorted: Counts = {};
  for (const file of Object.keys(counts).sort()) {
    const rules = Object.fromEntries(RULES.filter((r) => counts[file]![r]).map((r) => [r, counts[file]![r]]));
    if (Object.keys(rules).length) sorted[file] = rules;
  }
  return `${JSON.stringify(sorted, null, 2)}\n`;
}

/** The baseline with each entry lowered to its current count; no entry rises and none is added. */
export function lowered(baseline: Counts, current: Counts): Counts {
  const out: Counts = {};
  for (const [file, rules] of Object.entries(baseline)) {
    for (const rule of RULES) {
      const base = rules[rule];
      if (base !== undefined) (out[file] ??= {})[rule] = Math.min(base, current[file]?.[rule] ?? 0);
    }
  }
  return out;
}

/** One line per count that differs from its baseline entry, with the findings behind a rise; empty when none does. */
export function compare(findings: Finding[], baseline: Counts): string[] {
  const current = countsOf(findings);
  const out: string[] = [];
  const files = [...new Set([...Object.keys(current), ...Object.keys(baseline)])].sort();
  for (const file of files) {
    for (const rule of RULES) {
      const now = current[file]?.[rule] ?? 0;
      const base = baseline[file]?.[rule] ?? 0;
      if (now > base) {
        out.push(`${file}: ${rule}: ${now} hits, baseline ${base}; fix the new one or mark it \`// fallback: <reason>\` (the baseline only goes down, and \`${WRITE_BASELINE}\` never raises it)`);
        for (const f of findings) if (f.file === file && f.rule === rule) out.push(`  ${f.file}:${f.line}: ${f.rule}: ${f.message}`);
      } else if (now < base) {
        out.push(`${file}: ${rule}: ${now} hits, baseline ${base}; lower the baseline with \`${WRITE_BASELINE}\``);
      }
    }
  }
  return out;
}

function main(): void {
  const { args, flags } = cli.parse(process.argv.slice(2));
  const root = resolve(args.root ?? process.cwd());
  const baselinePath = resolve(root, BASELINE);
  const baseline = JSON.parse(readFileSync(baselinePath, "utf8")) as Counts;
  const findings = fallbacks(root);
  if (flags["write-baseline"]) {
    writeFileSync(baselinePath, baselineText(lowered(baseline, countsOf(findings))));
    console.log(`Wrote ${relative(root, baselinePath)}: each entry lowered to its current count.`);
  }
  const written = flags["write-baseline"] ? (JSON.parse(readFileSync(baselinePath, "utf8")) as Counts) : baseline;
  const lines = compare(findings, written);
  for (const line of lines) console.log(line);
  const differing = lines.filter((l) => !l.startsWith("  ")).length;
  if (differing) {
    console.log(`fallbacks: ${differing} count${differing === 1 ? "" : "s"} differ from ${BASELINE} (docs/meta/code-layout.md#fail-loudly)`);
    process.exitCode = 1;
  } else {
    const held = Object.values(written).reduce((n, rules) => n + Object.values(rules).reduce((m, c) => m + (c ?? 0), 0), 0);
    console.log(`OK: no new fallback; the baseline holds ${held} old hit${held === 1 ? "" : "s"} in ${Object.keys(written).length} files.`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
