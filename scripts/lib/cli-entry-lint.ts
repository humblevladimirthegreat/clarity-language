/**
 * The CLI entry lint (docs/meta/code-layout.md#script-arguments), for scripts/lint-cli-entries.ts: every
 * `package.json` script but the listed non-CLIs reads its arguments with `defineCli`, and its entry does no work
 * before that parse, so `--help` and a refused flag end the run before anything is read, written or spawned.
 *
 * The entry is read in the order it runs, from its first statement to the first `parse` or `read` of a `defineCli`
 * result. A call to a function of the same file is followed into its body; a function that is only declared is not
 * read. Up to the parse, work is an `await`, a loop, or a call to anything but a pure builder (`PURE_CALLS`, or a
 * method of `PURE_ROOTS`). A bundled CLI (`runBundled("X")`) answers `--help` from `src/X/cli-args.ts` alone, so
 * that file is read whole and its wrapper and `cli.ts` are not. An entry that keeps its spec in a module it imports
 * (`import { cli } from "./lib/x-cli.ts"`, where `x-cli.ts` exports `cli = defineCli(…)`) has that module read whole
 * the same way, and is itself read to the parse of the imported result.
 */
import ts from "typescript";

import { type ReadSource, RUNNER_LOCK, scriptEntries, specImports } from "./script-specs.ts";

/** The `package.json` scripts that are not repo CLIs: third-party tools and a test runner. */
export const NOT_REPO_CLIS: ReadonlySet<string> = new Set(["generate:word", "dev", "typecheck", "docs:preview", "metaphor-assign-test"]);

/** Calls that build a value and touch nothing outside it: path and URL builders, collections, string and array methods. */
const PURE_CALLS = new Set([
  "defineCli",
  ...["join", "resolve", "dirname", "basename", "relative", "extname", "fileURLToPath", "pathToFileURL", "URL"],
  ...["tmpPath", "tmpRel", "dataPath", "sidebarPath", "epicFile", "contextTokens", "Set", "Map", "WeakMap", "WeakSet", "RegExp", "Error", "String", "Number", "Boolean"],
  ...["slice", "map", "filter", "flatMap", "flat", "concat", "indexOf", "includes", "some", "every", "find", "sort", "reverse", "at"],
  ...["split", "replace", "replaceAll", "trim", "startsWith", "endsWith", "padStart", "padEnd", "toLowerCase", "toUpperCase"],
  ...["repeat", "keys", "values", "entries", "fromEntries", "freeze"],
]);

/** Objects whose methods are all pure builders: zod's schema builders, and the language's own. */
const PURE_ROOTS = new Set(["z", "path", "Object", "Math", "JSON", "Array", "Number", "String"]);

/** One script that breaks the rule: the file and line, and what is wrong there. */
export interface EntryFinding {
  script: string;
  file: string;
  line: number;
  message: string;
}

/** The name a call or `new` is made through: `b` of `a.b(…)`, `f` of `f(…)`. */
function calleeName(callee: ts.Expression): string | undefined {
  if (ts.isIdentifier(callee)) return callee.text;
  if (ts.isPropertyAccessExpression(callee)) return callee.name.text;
  return undefined;
}

/** The identifier a member chain starts from: `z` of `z.string().optional`. */
function rootName(callee: ts.Expression): string | undefined {
  let node: ts.Expression = callee;
  while (ts.isPropertyAccessExpression(node) || ts.isCallExpression(node)) node = node.expression;
  return ts.isIdentifier(node) ? node.text : undefined;
}

const isPure = (callee: ts.Expression): boolean =>
  PURE_CALLS.has(calleeName(callee) ?? "") || PURE_ROOTS.has(rootName(callee) ?? "");

const unparen = (node: ts.Expression): ts.Expression => (ts.isParenthesizedExpression(node) ? unparen(node.expression) : node);

type FunctionNode = ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression;

/** The file's top-level functions by name, and the names its `defineCli` results are bound to, at any depth. */
function bindings(source: ts.SourceFile): { functions: Map<string, FunctionNode>; clis: Set<string> } {
  const functions = new Map<string, FunctionNode>();
  const clis = new Set<string>();
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name && statement.body) functions.set(statement.name.text, statement);
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const value = declaration.initializer && unparen(declaration.initializer);
      if (ts.isIdentifier(declaration.name) && value && (ts.isArrowFunction(value) || ts.isFunctionExpression(value))) {
        functions.set(declaration.name.text, value);
      }
    }
  }
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const value = unparen(node.initializer);
      if (ts.isCallExpression(value) && calleeName(value.expression) === "defineCli") clis.add(node.name.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { functions, clis };
}

/** Whether `call` reads the command line: `parse` or `read` on a `defineCli` result. */
function isParse(call: ts.CallExpression, clis: ReadonlySet<string>): boolean {
  const callee = call.expression;
  if (!ts.isPropertyAccessExpression(callee) || !["parse", "read"].includes(callee.name.text)) return false;
  const target = unparen(callee.expression);
  if (ts.isIdentifier(target)) return clis.has(target.text);
  return ts.isCallExpression(target) && calleeName(target.expression) === "defineCli";
}

const LOOPS = new Set([
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
]);

/**
 * What a source runs before it reads its command line: each work node's line and text, and whether a parse was
 * reached. A source with no parse of its own (a spec module, or a bundled CLI's `cli-args.ts`) is read to its end.
 * `imported` names the `defineCli` results the source imports from a spec module.
 */
export function workBeforeParse(
  file: string,
  text: string,
  imported: Iterable<string> = [],
): { reached: boolean; work: { line: number; text: string }[] } {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("ts") ? ts.ScriptKind.TS : ts.ScriptKind.JS);
  const { functions, clis } = bindings(source);
  for (const name of imported) clis.add(name);
  const work: { line: number; text: string }[] = [];
  const entered = new Set<ts.Node>();
  let reached = false;
  const note = (node: ts.Node) => {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    if (!work.some((w) => w.line === line)) work.push({ line, text: node.getText(source).split("\n")[0]!.slice(0, 100) });
  };
  const enter = (fn: FunctionNode) => {
    if (entered.has(fn) || !fn.body) return;
    entered.add(fn);
    visit(fn.body);
  };
  const visit = (node: ts.Node): void => {
    if (reached || ts.isTypeNode(node) || ts.isImportDeclaration(node) || ts.isInterfaceDeclaration(node)) return;
    if (ts.isTypeAliasDeclaration(node) || ts.isFunctionLike(node) || ts.isClassLike(node)) return;
    if (ts.isCallExpression(node)) {
      visit(node.expression);
      for (const argument of node.arguments) visit(argument);
      if (reached) return;
      if (isParse(node, clis)) {
        reached = true;
        return;
      }
      const callee = unparen(node.expression);
      if (ts.isArrowFunction(callee) || ts.isFunctionExpression(callee)) return enter(callee);
      const local = ts.isIdentifier(callee) ? functions.get(callee.text) : undefined;
      if (local) return enter(local);
      if (!isPure(callee)) note(node);
      return;
    }
    ts.forEachChild(node, visit);
    if (reached) return;
    if (ts.isNewExpression(node) && !isPure(node.expression)) note(node);
    if (ts.isAwaitExpression(node) || LOOPS.has(node.kind)) note(node);
  };
  for (const statement of source.statements) visit(statement);
  return { reached, work };
}

/** The scripts of `scripts` that break the rule, each with the file and line to fix. A command of the queue runner's package is its repository's to check. */
export function lintCliEntries(scripts: Readonly<Record<string, string>>, read: ReadSource): EntryFinding[] {
  const findings: EntryFinding[] = [];
  for (const [script, value] of Object.entries(scripts)) {
    if (NOT_REPO_CLIS.has(script)) continue;
    const entries = scriptEntries(value, read);
    if (entries.includes(RUNNER_LOCK)) continue;
    const bundled = entries.filter((file) => file.endsWith("/cli-args.ts"));
    const files = bundled.length ? bundled : entries.filter((file) => read(file)?.includes("defineCli("));
    const specs = files.length ? [] : entries.map((file) => ({ file, imports: specImports(file, read) })).filter((e) => e.imports.length);
    if (!files.length && !specs.length) {
      findings.push({ script, file: entries[0] ?? "package.json", line: 1, message: "reads its arguments without defineCli, and is not a listed non-CLI" });
      continue;
    }
    for (const file of files) {
      const { reached, work } = workBeforeParse(file, read(file) ?? "");
      if (!bundled.length && !reached) findings.push({ script, file, line: 1, message: "reaches no parse of its defineCli from its top level" });
      const what = bundled.length ? "in the spec that answers --help" : "before its defineCli parse";
      for (const { line, text } of work) findings.push({ script, file, line, message: `does work ${what}: ${text}` });
    }
    for (const { file, imports } of specs) {
      for (const spec of imports) {
        for (const { line, text } of workBeforeParse(spec.file, read(spec.file) ?? "").work) {
          findings.push({ script, file: spec.file, line, message: `does work in the spec that answers --help: ${text}` });
        }
      }
      const { reached, work } = workBeforeParse(file, read(file) ?? "", imports.flatMap((spec) => spec.names));
      if (!reached) findings.push({ script, file, line: 1, message: "reaches no parse of its imported defineCli from its top level" });
      for (const { line, text } of work) findings.push({ script, file, line, message: `does work before its defineCli parse: ${text}` });
    }
  }
  return findings;
}
