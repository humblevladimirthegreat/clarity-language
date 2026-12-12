/**
 * Finds the ways a process a test starts could load a test file, for scripts/lint-test-children.ts
 * (docs/meta/testing.md#lean-tests, *A child process that cannot multiply*). Plain `node` runs the `node:test` tests
 * of every file it imports, so a child that imports a test file starts that file's children again, without end.
 *
 * Three findings:
 * - `import`: an `import`, `export … from`, `import()` or `require()` whose path names a test file;
 * - `source`: a string, template or `+` chain that reads as module source importing a test file, whether the path is
 *   written in it or put in by an expression that names one (`from ${JSON.stringify(join(HERE, "a.test.ts"))}`);
 * - `own path`, in a test file only: `import.meta.filename`, `__filename`, or `import.meta.url` anywhere but as the
 *   base of `new URL(…, import.meta.url)` or inside `dirname(…)` or `createRequire(…)`.
 */
import ts from "typescript";

export type TestChildFinding = { line: number; kind: "import" | "source" | "own path"; message: string };

/** A path that names a test file. */
const TEST_PATH = /\.test\.[cm]?[jt]sx?$/;

/** An expression in flattened source text: one that names a test file, and any other. */
const TEST_MARK = "\u0000T\u0000";
const OTHER_MARK = "\u0000X\u0000";

/** Module source that imports a test file: the path in quotes, or an expression that names one. */
const SOURCE_IMPORT = new RegExp(
  `(?:\\b(?:import|export)\\b[^;\\n]*?\\bfrom\\s*|\\bimport\\s*\\(?\\s*|\\brequire\\s*\\(\\s*)(?:(["'\`])[^"'\`\\n]*\\.test\\.[cm]?[jt]sx?\\1|${TEST_MARK})`,
);

/** Calls whose result is no longer the file's own path. */
const PATH_SAFE_CALLS = new Set(["dirname", "createRequire"]);

/** A cheap test that a file can hold no finding, so it need not be parsed. */
export const mayHoldFinding = (source: string, isTest: boolean): boolean =>
  source.includes(".test.") || (isTest && /import\.meta\.(?:url|filename)|__filename/.test(source));

const isText = (node: ts.Node): node is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);

const isPlus = (node: ts.Node): node is ts.BinaryExpression => ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken;

const calleeName = (call: ts.CallExpression | ts.NewExpression): string =>
  ts.isIdentifier(call.expression) ? call.expression.text : ts.isPropertyAccessExpression(call.expression) ? call.expression.name.text : "";

const isImportMeta = (node: ts.Node, name: string): boolean =>
  ts.isPropertyAccessExpression(node) && node.name.text === name && ts.isMetaProperty(node.expression) && node.expression.keywordToken === ts.SyntaxKind.ImportKeyword;

export function testChildFindings(file: string, source: string, isTest: boolean): TestChildFinding[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const found: TestChildFinding[] = [];
  const add = (node: ts.Node, kind: TestChildFinding["kind"], message: string): void => {
    found.push({ line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1, kind, message });
  };

  /** Names declared with a value that names a test file, found to a fixed point. */
  const named = new Set<string>();
  const namesTest = (node: ts.Node): boolean => {
    if (isText(node)) return TEST_PATH.test(node.text);
    if (ts.isTemplateExpression(node) && TEST_PATH.test(node.templateSpans.at(-1)!.literal.text)) return true;
    if (ts.isIdentifier(node)) return named.has(node.text);
    if (ts.isCallExpression(node) && calleeName(node) === "dirname") return false;
    return ts.forEachChild(node, (child) => namesTest(child) || undefined) ?? false;
  };
  for (let grew = true; grew; ) {
    grew = false;
    const collect = (node: ts.Node): void => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && !named.has(node.name.text) && namesTest(node.initializer)) {
        named.add(node.name.text);
        grew = true;
      }
      ts.forEachChild(node, collect);
    };
    collect(tree);
  }

  /** A string, template or `+` chain as one text, each expression in it a mark; the expressions are left in `inner`. */
  const flatten = (node: ts.Node, inner: ts.Node[]): string => {
    if (isText(node)) return node.text;
    if (ts.isParenthesizedExpression(node)) return flatten(node.expression, inner);
    if (isPlus(node)) return flatten(node.left, inner) + flatten(node.right, inner);
    if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((span) => flatten(span.expression, inner) + span.literal.text).join("");
    inner.push(node);
    return namesTest(node) ? TEST_MARK : OTHER_MARK;
  };

  const ownPathAllowed = (node: ts.Node): boolean => {
    for (let up = node.parent; up && !ts.isStatement(up); up = up.parent) {
      if (ts.isNewExpression(up) && calleeName(up) === "URL" && up.arguments?.[1] === node && !namesTest(up.arguments[0]!)) return true;
      if (ts.isCallExpression(up) && PATH_SAFE_CALLS.has(calleeName(up))) return true;
      node = up;
    }
    return false;
  };

  const visit = (node: ts.Node): void => {
    const specifier =
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier
        ? node.moduleSpecifier
        : ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || calleeName(node) === "require")
          ? node.arguments[0]
          : undefined;
    if (specifier && isText(specifier) && TEST_PATH.test(specifier.text)) {
      add(node, "import", `imports the test file ${specifier.text}`);
      return;
    }
    if (isText(node) || ts.isTemplateExpression(node) || isPlus(node)) {
      const inner: ts.Node[] = [];
      if (SOURCE_IMPORT.test(flatten(node, inner))) add(node, "source", "builds source that imports a test file");
      for (const expression of inner) visit(expression);
      return;
    }
    if (isTest) {
      const own = isImportMeta(node, "filename") || (ts.isIdentifier(node) && node.text === "__filename") || (isImportMeta(node, "url") && !ownPathAllowed(node));
      if (own) {
        add(node, "own path", `takes the test file's own path (${node.getText(tree)})`);
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}
